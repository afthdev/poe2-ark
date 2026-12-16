import crypto from 'node:crypto';
import { ALLOWED_ASCENDANCIES, ALLOWED_CLASSES, generateRandomToken, sanitizeText } from './security.js';

const STEAM_OPENID_ENDPOINT = 'https://steamcommunity.com/openid/login';
const STEAM_ID_RE = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/;

const GGG_AUTHORIZE_URL = 'https://www.pathofexile.com/oauth/authorize';
const GGG_TOKEN_URL = 'https://www.pathofexile.com/oauth/token';
const GGG_API_BASE = 'https://api.pathofexile.com';

const ALLOWED_STEAM_AVATAR_PREFIXES = [
  'https://avatars.steamstatic.com/',
  'https://avatars.akamai.steamstatic.com/',
  'https://avatars.fastly.steamstatic.com/',
];

function isSafeSteamAvatarUrl(url) {
  return (
    typeof url === 'string' &&
    ALLOWED_STEAM_AVATAR_PREFIXES.some((prefix) => url.startsWith(prefix)) &&
    url.length < 300
  );
}

/**
 * Fallback public Steam profile lookup when STEAM_API_KEY is not configured.
 * Uses strict regex extraction on the Steam public XML feed (no XML parser / no DTD / no XXE).
 */
async function fetchPublicSteamProfile(steamId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`https://steamcommunity.com/profiles/${steamId}/?xml=1`, {
      signal: controller.signal,
      headers: { Accept: 'application/xml, text/xml;q=0.9' },
    });
    if (!res.ok) return null;
    const text = (await res.text()).slice(0, 32 * 1024);

    const nameMatch =
      /<steamID><!\[CDATA\[([^\]]{1,64})\]\]><\/steamID>/i.exec(text) ||
      /<steamID>([^<]{1,64})<\/steamID>/i.exec(text);
    const avatarMatch =
      /<avatarFull><!\[CDATA\[(https:\/\/[^\]]{1,260})\]\]><\/avatarFull>/i.exec(text) ||
      /<avatarFull>(https:\/\/[^<]{1,260})<\/avatarFull>/i.exec(text);

    const personaName = nameMatch ? sanitizeText(nameMatch[1], 48) : null;
    const avatarCandidate = avatarMatch ? avatarMatch[1].trim() : null;
    const avatarUrl = isSafeSteamAvatarUrl(avatarCandidate) ? avatarCandidate : null;

    return { personaName, avatarUrl };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function buildSteamAuthUrl({ backendOrigin, state }) {
  const returnTo = `${backendOrigin}/api/auth/steam/callback?state=${encodeURIComponent(state)}`;
  const params = new URLSearchParams({
    'openid.ns': 'http://specs.openid.net/auth/2.0',
    'openid.mode': 'checkid_setup',
    'openid.return_to': returnTo,
    'openid.realm': backendOrigin,
    'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
    'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
  });
  return `${STEAM_OPENID_ENDPOINT}?${params.toString()}`;
}

export async function verifySteamOpenIdCallback(searchParams) {
  const claimedId = searchParams.get('openid.claimed_id') || '';
  const match = STEAM_ID_RE.exec(claimedId);
  if (!match) {
    return { error: 'Invalid Steam OpenID claimed identity.' };
  }

  const verifyBody = new URLSearchParams();
  for (const [key, value] of searchParams.entries()) {
    if (key.startsWith('openid.')) {
      verifyBody.set(key, value);
    }
  }
  verifyBody.set('openid.mode', 'check_authentication');

  const response = await fetch(STEAM_OPENID_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: verifyBody.toString(),
  });

  if (!response.ok) {
    return { error: 'Steam OpenID verification service unavailable.' };
  }

  const text = await response.text();
  if (!text.includes('is_valid:true')) {
    return { error: 'Steam OpenID assertion failed cryptographic verification.' };
  }

  const steamId = match[1];
  let personaName = `Steam Exile ${steamId.slice(-4)}`;
  let avatarUrl = null;

  const steamApiKey = process.env.STEAM_API_KEY?.trim();
  if (steamApiKey) {
    try {
      const profileUrl = new URL('https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/');
      profileUrl.searchParams.set('key', steamApiKey);
      profileUrl.searchParams.set('steamids', steamId);
      const profileRes = await fetch(profileUrl.toString());
      if (profileRes.ok) {
        const json = await profileRes.json();
        const player = json?.response?.players?.[0];
        if (player?.personaname) personaName = sanitizeText(String(player.personaname), 48) || personaName;
        if (isSafeSteamAvatarUrl(player?.avatarfull)) {
          avatarUrl = player.avatarfull;
        }
      }
    } catch {
      // Fallback below
    }
  }

  // If STEAM_API_KEY was absent or did not populate profile, try Steam's public profile XML
  if (!avatarUrl || personaName.startsWith('Steam Exile ')) {
    const publicProfile = await fetchPublicSteamProfile(steamId);
    if (publicProfile?.personaName) personaName = publicProfile.personaName;
    if (publicProfile?.avatarUrl) avatarUrl = publicProfile.avatarUrl;
  }

  return { steamId, personaName, avatarUrl };
}

export function createPkcePair() {
  const verifier = generateRandomToken(32);
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function buildGggAuthorizeUrl({ clientId, redirectUri, state, codeChallenge }) {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    scope: 'account:profile account:characters',
    state,
    redirect_uri: redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  return `${GGG_AUTHORIZE_URL}?${params.toString()}`;
}

export async function exchangeGggCode({ code, codeVerifier, clientId, clientSecret, redirectUri, userAgent }) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const res = await fetch(GGG_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': userAgent,
    },
    body: body.toString(),
  });

  if (!res.ok) {
    return { error: 'Grinding Gear Games OAuth token exchange failed.' };
  }

  const data = await res.json();
  if (!data?.access_token) {
    return { error: 'GGG OAuth response did not include an access token.' };
  }

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
    accountName: data.username || 'PoE2 Exile',
  };
}

function normalizeGggClass(rawClass) {
  if (typeof rawClass !== 'string') return { className: 'Ranger', ascendancy: 'None' };
  if (ALLOWED_CLASSES.includes(rawClass)) {
    return { className: rawClass, ascendancy: 'None' };
  }
  if (ALLOWED_ASCENDANCIES.includes(rawClass)) {
    const ascendancyToBase = {
      Deadeye: 'Ranger',
      Pathfinder: 'Ranger',
      Tactician: 'Mercenary',
      'Gemling Legionnaire': 'Mercenary',
      'Witch Hunter': 'Mercenary',
      Titan: 'Warrior',
      Warbringer: 'Warrior',
      'Smith of Kitava': 'Warrior',
      'Martial Artist': 'Monk',
      Invoker: 'Monk',
      'Acolyte of Chayula': 'Monk',
      'Blood Mage': 'Witch',
      Infernalist: 'Witch',
      Lich: 'Witch',
      Stormweaver: 'Sorceress',
      Chronomancer: 'Sorceress',
      Disciple: 'Sorceress',
      Amazon: 'Huntress',
      'Spirit Walker': 'Huntress',
      Ritualist: 'Huntress',
      Shaman: 'Druid',
      Oracle: 'Druid',
      Assassin: 'Shadow',
      Infiltrator: 'Shadow',
      Knight: 'Duelist',
      'Master at Arms': 'Duelist',
    };
    return { className: ascendancyToBase[rawClass] || 'Ranger', ascendancy: rawClass };
  }
  return { className: 'Ranger', ascendancy: 'None' };
}

function estimateActFromLevel(level) {
  if (level >= 65) return 7;
  if (level >= 55) return 6;
  if (level >= 45) return 5;
  if (level >= 36) return 4;
  if (level >= 28) return 3;
  if (level >= 16) return 2;
  return 1;
}

export async function fetchGggPoe2Characters({ accessToken, userAgent }) {
  const res = await fetch(`${GGG_API_BASE}/character/poe2`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': userAgent,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    return { error: 'Could not retrieve PoE 2 characters from Grinding Gear Games API.' };
  }

  const payload = await res.json();
  const list = Array.isArray(payload?.characters) ? payload.characters : [];
  const characters = list.map((raw) => {
    const level = Math.max(1, Math.min(100, Number(raw.level) || 1));
    const { className, ascendancy } = normalizeGggClass(raw.class);
    return {
      id: `ggg_${generateRandomToken(6)}`,
      name: String(raw.name || 'Unnamed Exile').slice(0, 40),
      className,
      ascendancy,
      level,
      currentAct: estimateActFromLevel(level),
      league: String(raw.league || 'Conquerors of Wraeclast (1.0)').slice(0, 48),
      source: 'ggg',
      targetBuildId: null,
      stats: {
        life: Math.max(120, 80 + level * 26),
        energyShield: 0,
        spirit: level >= 50 ? 100 : level >= 30 ? 60 : 30,
        fireRes: 35,
        coldRes: 35,
        lightningRes: 35,
        chaosRes: 0,
      },
      completedQuests: [],
      notes: 'Synced from Grinding Gear Games Path of Exile 2 profile.',
      updatedAt: new Date().toISOString(),
    };
  });

  return { characters };
}
