import zlib from 'node:zlib';
import {
  ALLOWED_ASCENDANCIES,
  ALLOWED_CLASSES,
  clampNumber,
  sanitizeText,
} from './security.js';

const MAX_POB_INPUT_LEN = 64 * 1024;
const MAX_POB_INFLATED_BYTES = 512 * 1024;

// Strict SSRF-proof allow-list for pobb.in links ONLY
const POBBIN_STD_RE = /^https:\/\/pobb\.in\/([A-Za-z0-9_-]{6,32})(?:\/raw)?\/?$/;
const POBBIN_USER_RE = /^https:\/\/pobb\.in\/u\/([A-Za-z0-9_.-]{1,40})\/([A-Za-z0-9_-]{4,32})(?:\/raw)?\/?$/;

function estimateActFromLevel(level) {
  if (level >= 66) return 7;
  if (level >= 58) return 6;
  if (level >= 48) return 5;
  if (level >= 40) return 4;
  if (level >= 30) return 3;
  if (level >= 16) return 2;
  return 1;
}

function readXmlAttr(tag, attrName) {
  const re = new RegExp(`\\b${attrName}="([^"]{1,160})"`, 'i');
  const m = re.exec(tag);
  return m ? m[1].trim() : null;
}

function readPlayerStat(xml, statName) {
  const re = new RegExp(
    `<PlayerStat[^>]*\\bstat="${statName}"[^>]*\\bvalue="(-?\\d+(?:\\.\\d+)?)"`,
    'i',
  );
  const m = re.exec(xml);
  if (m) return Number(m[1]);

  const revRe = new RegExp(
    `<PlayerStat[^>]*\\bvalue="(-?\\d+(?:\\.\\d+)?)"[^>]*\\bstat="${statName}"`,
    'i',
  );
  const m2 = revRe.exec(xml);
  return m2 ? Number(m2[1]) : null;
}

function extractEquippedSkills(xml) {
  const groups = [];
  const skillBlockRe = /<Skill\b([^>]{0,600})>([\s\S]{0,6000}?)<\/Skill>/gi;
  let blockMatch;

  while ((blockMatch = skillBlockRe.exec(xml)) !== null && groups.length < 4) {
    const skillAttrs = blockMatch[1];
    const inner = blockMatch[2];
    const enabled = readXmlAttr(skillAttrs, 'enabled');
    if (enabled === 'false') continue;

    const gems = [];
    const gemRe = /<Gem\b([^>]{1,600})\/?>/gi;
    let gemMatch;
    while ((gemMatch = gemRe.exec(inner)) !== null && gems.length < 7) {
      const attrs = gemMatch[1];
      if (readXmlAttr(attrs, 'enabled') === 'false') continue;
      const nameSpec = readXmlAttr(attrs, 'nameSpec') || readXmlAttr(attrs, 'skillId');
      if (!nameSpec) continue;
      const cleanName = sanitizeText(nameSpec, 48);
      if (cleanName) gems.push(cleanName);
    }

    if (gems.length > 0) {
      groups.push({
        mainSkill: gems[0],
        supports: gems.slice(1, 6),
      });
    }
  }
  return groups;
}

function extractEquippedGear(xml) {
  const itemById = new Map();
  const itemRe = /<Item\b[^>]*\bid="(\d{1,5})"[^>]*>([\s\S]{1,1200}?)<\/Item>/gi;
  let itemMatch;
  while ((itemMatch = itemRe.exec(xml)) !== null && itemById.size < 40) {
    const id = itemMatch[1];
    const lines = itemMatch[2]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const rarityLine = lines.find((l) => l.startsWith('Rarity:'));
    const rarityIdx = rarityLine ? lines.indexOf(rarityLine) : -1;
    const itemName =
      rarityIdx >= 0 && lines[rarityIdx + 1]
        ? sanitizeText(lines[rarityIdx + 1], 48)
        : sanitizeText(lines[0] || '', 48);
    if (itemName) {
      itemById.set(id, itemName);
    }
  }

  const wantedSlots = new Set([
    'Weapon 1',
    'Weapon 2',
    'Helmet',
    'Body Armour',
    'Gloves',
    'Boots',
    'Amulet',
    'Ring 1',
    'Ring 2',
  ]);
  const gear = [];
  const slotRe = /<Slot\b([^>]{1,200})\/?>/gi;
  let slotMatch;
  while ((slotMatch = slotRe.exec(xml)) !== null && gear.length < 9) {
    const attrs = slotMatch[1];
    const slotName = readXmlAttr(attrs, 'name');
    const itemId = readXmlAttr(attrs, 'itemId');
    if (slotName && itemId && wantedSlots.has(slotName) && itemById.has(itemId)) {
      gear.push({ slot: slotName, itemName: itemById.get(itemId) });
    }
  }
  return gear;
}

/**
 * Resolves a strict allow-listed pobb.in URL into its raw PoB2 export payload.
 */
export async function resolvePobInput(rawInput) {
  if (typeof rawInput !== 'string') {
    return { error: 'Please paste a pobb.in link or Path of Building 2 export code.' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { error: 'Please paste a pobb.in link or Path of Building 2 export code.' };
  }

  const stdMatch = POBBIN_STD_RE.exec(trimmed);
  const userMatch = POBBIN_USER_RE.exec(trimmed);

  if (stdMatch || userMatch) {
    const rawUrl = stdMatch
      ? `https://pobb.in/${stdMatch[1]}/raw`
      : `https://pobb.in/u/${userMatch[1]}/${userMatch[2]}/raw`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(rawUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'poe2-ark/1.0.0 (Path of Exile 2 companion; https://poe2-ark.vercel.app)',
          Accept: 'text/plain',
        },
      });
      if (!res.ok) {
        return { error: `Could not fetch build from pobb.in (HTTP ${res.status}). Check that the link is public.` };
      }
      const text = (await res.text()).slice(0, MAX_POB_INPUT_LEN + 1);
      if (text.length > MAX_POB_INPUT_LEN) {
        return { error: 'Build export from pobb.in is too large.' };
      }
      return { rawCode: text, sourceUrl: rawUrl.replace(/\/raw$/, '') };
    } catch {
      return { error: 'Could not reach pobb.in right now. Try pasting the raw PoB2 export code instead.' };
    } finally {
      clearTimeout(timer);
    }
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return {
      error: 'Only https://pobb.in/... share links are supported for URL import. For other sites, paste the raw PoB2 export code directly.',
    };
  }

  return { rawCode: trimmed, sourceUrl: null };
}

/**
 * Safely decodes a Path of Building 2 (PoB2) share/export code (base64url + zlib XML)
 * without invoking an XML DOM parser (prevents XXE / DTD entity expansion attacks).
 */
export function parsePob2Code(rawCode, customName = '', sourceUrl = null) {
  if (typeof rawCode !== 'string') {
    return { error: 'Please paste a Path of Building 2 export code.' };
  }

  let xml = '';
  const trimmed = rawCode.trim();

  if (trimmed.startsWith('<?xml') || trimmed.startsWith('<PathOfBuilding')) {
    if (trimmed.length > MAX_POB_INFLATED_BYTES) {
      return { error: 'PoB2 XML payload exceeds maximum allowed size.' };
    }
    xml = trimmed;
  } else {
    const compact = trimmed.replace(/\s+/g, '');
    if (compact.length < 16 || compact.length > MAX_POB_INPUT_LEN) {
      return { error: 'Invalid PoB2 code length. Copy the full export string or pobb.in link from Path of Building 2.' };
    }
    if (!/^[A-Za-z0-9+/_=-]+$/.test(compact)) {
      return { error: 'Invalid characters in PoB2 code. Paste a https://pobb.in/... link or raw export code.' };
    }
    try {
      const standardB64 = compact.replace(/-/g, '+').replace(/_/g, '/');
      const compressed = Buffer.from(standardB64, 'base64');
      const inflated = zlib.inflateSync(compressed, { maxOutputLength: MAX_POB_INFLATED_BYTES });
      xml = inflated.toString('utf-8');
    } catch {
      return { error: 'Could not decompress PoB2 code. Make sure you copied the full export code.' };
    }
  }

  const buildTagMatch = /<Build\b[^>]{1,2000}>/i.exec(xml);
  if (!buildTagMatch) {
    return { error: 'Decoded payload does not look like a valid Path of Building 2 character export.' };
  }

  const buildTag = buildTagMatch[0];
  const rawClass = readXmlAttr(buildTag, 'className') || '';
  const rawAsc = readXmlAttr(buildTag, 'ascendClassName') || 'None';
  const rawLevel = readXmlAttr(buildTag, 'level') || '1';
  const rawCharName =
    sanitizeText(customName, 40) ||
    sanitizeText(readXmlAttr(buildTag, 'characterName') || '', 40) ||
    `${rawClass || 'Exile'}_PoB2`;

  const matchedClass =
    ALLOWED_CLASSES.find((c) => c.toLowerCase() === rawClass.toLowerCase()) || 'Ranger';
  const matchedAsc =
    ALLOWED_ASCENDANCIES.find((a) => a.toLowerCase() === rawAsc.toLowerCase()) || 'None';
  const level = clampNumber(rawLevel, 1, 100, 1);

  const life = clampNumber(readPlayerStat(xml, 'Life') ?? 80 + level * 26, 50, 25000, 450);
  const energyShield = clampNumber(readPlayerStat(xml, 'EnergyShield') ?? 0, 0, 25000, 0);
  const spirit = clampNumber(
    readPlayerStat(xml, 'Spirit') ?? (level >= 52 ? 100 : level >= 34 ? 60 : 30),
    0,
    1000,
    30,
  );
  const fireRes = clampNumber(readPlayerStat(xml, 'FireResist') ?? 25, -60, 90, 25);
  const coldRes = clampNumber(readPlayerStat(xml, 'ColdResist') ?? 25, -60, 90, 25);
  const lightningRes = clampNumber(readPlayerStat(xml, 'LightningResist') ?? 25, -60, 90, 25);
  const chaosRes = clampNumber(readPlayerStat(xml, 'ChaosResist') ?? 0, -60, 90, 0);

  const rawDps =
    readPlayerStat(xml, 'CombinedDPS') ??
    readPlayerStat(xml, 'FullDPS') ??
    readPlayerStat(xml, 'TotalDPS') ??
    null;
  const dps = rawDps !== null ? clampNumber(rawDps, 0, 500_000_000, 0) : null;

  const skills = extractEquippedSkills(xml);
  const gear = extractEquippedGear(xml);

  return {
    character: {
      name: rawCharName.length >= 2 ? rawCharName : 'Exile_PoB2',
      className: matchedClass,
      ascendancy: matchedAsc,
      level,
      currentAct: estimateActFromLevel(level),
      league: 'Conquerors of Wraeclast (1.0)',
      source: 'pob',
      targetBuildId: null,
      stats: {
        life,
        energyShield,
        spirit,
        fireRes,
        coldRes,
        lightningRes,
        chaosRes,
      },
      pobData: {
        dps,
        skills,
        gear,
        sourceUrl,
        importedAt: new Date().toISOString(),
      },
      completedQuests: [],
      notes: sourceUrl
        ? `Synced from Path of Building 2 (${sourceUrl}).`
        : 'Synced from Path of Building 2 export code.',
    },
  };
}
