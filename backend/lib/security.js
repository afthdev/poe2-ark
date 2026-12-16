import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const ALLOWED_CLASSES = [
  'Ranger',
  'Mercenary',
  'Warrior',
  'Monk',
  'Witch',
  'Sorceress',
  'Huntress',
  'Druid',
  'Shadow',
  'Duelist',
];

export const ALLOWED_ASCENDANCIES = [
  'None',
  'Deadeye',
  'Pathfinder',
  'Tactician',
  'Gemling Legionnaire',
  'Witch Hunter',
  'Titan',
  'Warbringer',
  'Smith of Kitava',
  'Martial Artist',
  'Invoker',
  'Acolyte of Chayula',
  'Blood Mage',
  'Infernalist',
  'Lich',
  'Stormweaver',
  'Chronomancer',
  'Disciple',
  'Amazon',
  'Spirit Walker',
  'Ritualist',
  'Shaman',
  'Oracle',
  'Assassin',
  'Infiltrator',
  'Knight',
  'Master at Arms',
];

export const ALLOWED_METHODS = new Set(['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']);

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * Resolve session signing secret via secure multi-tier lookup:
 * Environment -> Local secret file (dev only) -> Cryptographic ephemeral key + warning.
 * Never falls back to a hardcoded literal string.
 */
export function resolveSessionSecret(dataDir) {
  const envSecret = process.env.POE2_ARK_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'POE2_ARK_SESSION_SECRET must be set to a cryptographically strong (>=32 char) value in production.',
    );
  }

  const resolvedDataDir = path.resolve(dataDir);
  const secretFile = path.resolve(resolvedDataDir, 'session_secret.txt');
  if (secretFile.startsWith(resolvedDataDir + path.sep) && fs.existsSync(secretFile)) {
    const fileSecret = fs.readFileSync(secretFile, 'utf-8').trim();
    if (fileSecret.length >= 32) {
      return fileSecret;
    }
  }

  console.warn(
    '[SECURITY WARNING] POE2_ARK_SESSION_SECRET is not set. Generating an ephemeral instance-isolated secret. Do not use in horizontally scaled production deployments.',
  );
  return crypto.randomBytes(32).toString('hex');
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf-8');
}

/**
 * Signs a compact HS256 JWT-like session token with mandatory expiration.
 */
export function signSessionToken(payload, secret, ttlSeconds = 60 * 60 * 24) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const body = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedBody = base64UrlEncode(JSON.stringify(body));
  const signingInput = `${encodedHeader}.${encodedBody}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest('base64url');
  return `${signingInput}.${signature}`;
}

/**
 * Verifies an HS256 token strictly: rejects 'none' or mismatched algorithms and enforces exp.
 */
export function verifySessionToken(token, secret) {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedBody, providedSig] = parts;
  let header;
  let body;
  try {
    header = JSON.parse(base64UrlDecode(encodedHeader));
    body = JSON.parse(base64UrlDecode(encodedBody));
  } catch {
    return null;
  }

  // Hardcode expected algorithm HS256; strictly reject 'none' or any other algorithm.
  if (!header || header.alg !== 'HS256' || header.typ !== 'JWT') {
    return null;
  }

  const signingInput = `${encodedHeader}.${encodedBody}`;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  const now = Math.floor(Date.now() / 1000);
  if (typeof body?.exp !== 'number' || body.exp <= now) {
    return null;
  }
  return body;
}

/**
 * Signs a zlib-compressed JSON payload with HS256 for cold-start-safe HttpOnly state cookies.
 */
export function signCompressedPayload(payload, secret, ttlSeconds = 60 * 60 * 24 * 7) {
  const now = Math.floor(Date.now() / 1000);
  const wrapped = { d: payload, exp: now + ttlSeconds };
  const compressed = zlib.deflateRawSync(Buffer.from(JSON.stringify(wrapped), 'utf-8'));
  const encodedBody = compressed.toString('base64url');
  const signingInput = `v1z.${encodedBody}`;
  const sig = crypto.createHmac('sha256', secret).update(signingInput).digest('base64url');
  const token = `${signingInput}.${sig}`;
  // Stay safely below browser 4KB per-cookie limit
  if (token.length > 3600) return null;
  return token;
}

export function verifyCompressedPayload(token, secret) {
  if (typeof token !== 'string' || token.length > 3900) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1z') return null;

  const signingInput = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(signingInput).digest('base64url');
  const providedBuf = Buffer.from(parts[2]);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const raw = zlib.inflateRawSync(Buffer.from(parts[1], 'base64url'), { maxOutputLength: 64 * 1024 });
    const parsed = JSON.parse(raw.toString('utf-8'));
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed?.exp !== 'number' || parsed.exp <= now) return null;
    return parsed.d ?? null;
  } catch {
    return null;
  }
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function timingSafeStringEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader) return cookies;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function getCookieName(baseName, isHttps) {
  // TODO(security): In local HTTP development (http://127.0.0.1), browsers reject
  // __Host- cookies because they require Secure over HTTPS. In HTTPS deployments
  // (such as Vercel production), __Host- prefix + Secure flag are enforced automatically.
  return isHttps ? `__Host-${baseName}` : baseName;
}

export function getSessionCookieName(isHttps) {
  return getCookieName('poe2_ark_sid', isHttps);
}

export function buildCookieString(name, value, isHttps, maxAgeSeconds = 60 * 60 * 24) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  return attrs.join('; ');
}

export function buildSessionCookie(token, isHttps, maxAgeSeconds = 60 * 60 * 24) {
  return buildCookieString(getSessionCookieName(isHttps), token, isHttps, maxAgeSeconds);
}

export function buildClearSessionCookie(isHttps) {
  return buildCookieString(getSessionCookieName(isHttps), '', isHttps, 0);
}

export function appendSetCookie(res, cookieStr) {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

export function applySecurityHeaders(res, allowedOrigins, requestOrigin) {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://avatars.steamstatic.com https://avatars.akamai.steamstatic.com https://avatars.fastly.steamstatic.com data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');

  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token');
    res.setHeader('Vary', 'Origin');
  }
}

export class RateLimiter {
  constructor({ windowMs = 60_000, maxRequests = 120 } = {}) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.buckets = new Map();
  }

  check(key) {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const timestamps = this.buckets.get(key) || [];
    const recent = timestamps.filter((t) => t > cutoff);
    if (recent.length >= this.maxRequests) {
      this.buckets.set(key, recent);
      return { allowed: false, remaining: 0 };
    }
    recent.push(now);
    this.buckets.set(key, recent);
    return { allowed: true, remaining: this.maxRequests - recent.length };
  }
}

export function isValidSafeId(value) {
  return typeof value === 'string' && SAFE_ID_RE.test(value);
}

export function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function sanitizeText(value, maxLen = 80, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLen);
}

export function validateCharacterPayload(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Invalid character payload.' };
  }

  const out = {};

  if (!partial || input.name !== undefined) {
    const name = sanitizeText(input.name, 40);
    if (!name || name.length < 2) {
      return { error: 'Character name must be between 2 and 40 characters.' };
    }
    out.name = name;
  }

  if (!partial || input.className !== undefined) {
    if (!ALLOWED_CLASSES.includes(input.className)) {
      return { error: 'Invalid Path of Exile 2 class.' };
    }
    out.className = input.className;
  }

  if (!partial || input.ascendancy !== undefined) {
    const asc = input.ascendancy ?? 'None';
    if (!ALLOWED_ASCENDANCIES.includes(asc)) {
      return { error: 'Invalid Ascendancy selection.' };
    }
    out.ascendancy = asc;
  }

  if (!partial || input.level !== undefined) {
    out.level = clampNumber(input.level, 1, 100, 1);
  }

  if (!partial || input.currentAct !== undefined) {
    out.currentAct = clampNumber(input.currentAct, 1, 7, 1);
  }

  if (!partial || input.league !== undefined) {
    out.league = sanitizeText(input.league, 48, 'Conquerors of Wraeclast (1.0)');
  }

  if (input.targetBuildId !== undefined) {
    if (input.targetBuildId === null || input.targetBuildId === '') {
      out.targetBuildId = null;
    } else if (isValidSafeId(input.targetBuildId)) {
      out.targetBuildId = input.targetBuildId;
    } else {
      return { error: 'Invalid targetBuildId format.' };
    }
  }

  if (input.stats !== undefined) {
    if (typeof input.stats !== 'object' || input.stats === null || Array.isArray(input.stats)) {
      return { error: 'Invalid stats object.' };
    }
    out.stats = {
      life: clampNumber(input.stats.life, 50, 25000, 450),
      energyShield: clampNumber(input.stats.energyShield, 0, 25000, 0),
      spirit: clampNumber(input.stats.spirit, 0, 1000, 30),
      fireRes: clampNumber(input.stats.fireRes, -60, 90, 25),
      coldRes: clampNumber(input.stats.coldRes, -60, 90, 25),
      lightningRes: clampNumber(input.stats.lightningRes, -60, 90, 25),
      chaosRes: clampNumber(input.stats.chaosRes, -60, 90, 0),
    };
  }

  if (input.completedQuests !== undefined) {
    if (!Array.isArray(input.completedQuests) || input.completedQuests.length > 200) {
      return { error: 'Invalid completedQuests list.' };
    }
    const cleanQuests = [];
    for (const qId of input.completedQuests) {
      if (!isValidSafeId(qId)) {
        return { error: 'Invalid quest ID in completedQuests.' };
      }
      if (!cleanQuests.includes(qId)) cleanQuests.push(qId);
    }
    out.completedQuests = cleanQuests;
  }

  if (input.notes !== undefined) {
    out.notes = sanitizeText(input.notes, 500, '');
  }

  if (input.setActive !== undefined) {
    out.setActive = Boolean(input.setActive);
  }

  return { data: out };
}
