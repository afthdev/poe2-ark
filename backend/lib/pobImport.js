import zlib from 'node:zlib';
import {
  ALLOWED_ASCENDANCIES,
  ALLOWED_CLASSES,
  clampNumber,
  sanitizeText,
} from './security.js';

const MAX_POB_INPUT_LEN = 64 * 1024;
const MAX_POB_INFLATED_BYTES = 512 * 1024;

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
  const re = new RegExp(`\\b${attrName}="([^"]{1,120})"`, 'i');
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

/**
 * Safely decodes a Path of Building 2 (PoB2) share/export code (base64url + zlib XML)
 * without invoking an XML DOM parser (prevents XXE / DTD entity expansion attacks).
 */
export function parsePob2Code(rawCode, customName = '') {
  if (typeof rawCode !== 'string') {
    return { error: 'Please paste a Path of Building 2 export code.' };
  }

  const trimmed = rawCode.trim().replace(/\s+/g, '');
  if (trimmed.length < 16 || trimmed.length > MAX_POB_INPUT_LEN) {
    return { error: 'Invalid PoB2 code length. Copy the full export string from Path of Building 2.' };
  }

  // Only allow base64 / base64url characters
  if (!/^[A-Za-z0-9+/_=-]+$/.test(trimmed)) {
    return { error: 'PoB2 code contains invalid characters. Paste the raw export code (not a URL).' };
  }

  let xml;
  try {
    const standardB64 = trimmed.replace(/-/g, '+').replace(/_/g, '/');
    const compressed = Buffer.from(standardB64, 'base64');
    // Guard against zip bombs via maxOutputLength
    const inflated = zlib.inflateSync(compressed, { maxOutputLength: MAX_POB_INFLATED_BYTES });
    xml = inflated.toString('utf-8');
  } catch {
    return { error: 'Could not decompress PoB2 code. Make sure you copied the full export string.' };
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
    sanitizeText(readXmlAttr(buildTag, 'targetVersion') ? `${rawClass || 'Exile'}_PoB2` : '', 40) ||
    `${rawClass || 'Exile'}_Imported`;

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
      completedQuests: [],
      notes: 'Imported from Path of Building 2 export code.',
    },
  };
}
