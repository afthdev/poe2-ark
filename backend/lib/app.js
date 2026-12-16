import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALLOWED_METHODS,
  RateLimiter,
  appendSetCookie,
  applySecurityHeaders,
  buildClearSessionCookie,
  buildCookieString,
  buildSessionCookie,
  getCookieName,
  getSessionCookieName,
  isValidSafeId,
  parseCookies,
  resolveSessionSecret,
  signCompressedPayload,
  signSessionToken,
  timingSafeStringEqual,
  validateCharacterPayload,
  verifyCompressedPayload,
  verifySessionToken,
} from './security.js';
import { ArkStore } from './store.js';
import { parsePob2Code, resolvePobInput } from './pobImport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_BODY_BYTES = 64 * 1024;

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return req.body ? JSON.parse(req.body) : {};
    } catch {
      throw new Error('INVALID_JSON');
    }
  }

  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8')));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('READ_ERROR')));
  });
}

export function createRequestHandler(options = {}) {
  const defaultDataDir = process.env.VERCEL
    ? path.join(os.tmpdir(), 'poe2-ark-data')
    : path.join(__dirname, '..', 'data');
  const dataDir = options.dataDir || defaultDataDir;

  const store = new ArkStore(dataDir);
  const sessionSecret = options.sessionSecret || resolveSessionSecret(dataDir);
  const apiLimiter = new RateLimiter({ windowMs: 60_000, maxRequests: 180 });
  const sessionLimiter = new RateLimiter({ windowMs: 60_000, maxRequests: 40 });

  function resolveOrigins(req) {
    const appOrigin =
      options.appOrigin ||
      process.env.APP_ORIGIN?.trim() ||
      (process.env.VERCEL ? 'https://poe2-ark.vercel.app' : 'http://127.0.0.1:5178');
    const backendOrigin =
      options.backendOrigin ||
      process.env.BACKEND_ORIGIN?.trim() ||
      appOrigin;

    const proto = String(req.headers['x-forwarded-proto'] || '');
    const isHttps = appOrigin.startsWith('https://') || proto === 'https';

    const allowedOrigins = [
      appOrigin,
      'https://poe2-ark.vercel.app',
      'http://localhost:5178',
      'http://127.0.0.1:5178',
    ].filter(Boolean);

    return { appOrigin, backendOrigin, isHttps, allowedOrigins };
  }

  function getAppMeta() {
    return {
      latestPatch: '1.0.0c',
      league: 'Conquerors of Wraeclast (1.0)',
      importMode: 'pob2',
    };
  }

  function buildSessionClaims(session, user) {
    return {
      sid: session.sessionId,
      uid: user.id,
      csrf: session.csrfToken,
      dn: user.displayName,
      md: user.mode || 'exile',
    };
  }

  function attachSessionCookies(res, session, user, isHttps) {
    const token = signSessionToken(buildSessionClaims(session, user), sessionSecret, 60 * 60 * 24 * 7);
    appendSetCookie(res, buildSessionCookie(token, isHttps, 60 * 60 * 24 * 7));

    const rosterCookieName = getCookieName('poe2_ark_roster', isHttps);
    const rosterToken = signCompressedPayload(
      {
        activeCharacterId: user.activeCharacterId,
        characters: user.characters,
        updatedAt: user.rosterUpdatedAt || new Date().toISOString(),
      },
      sessionSecret,
    );
    if (rosterToken) {
      appendSetCookie(res, buildCookieString(rosterCookieName, rosterToken, isHttps, 60 * 60 * 24 * 7));
    }
  }

  function clearAllSessionCookies(res, isHttps) {
    appendSetCookie(res, buildClearSessionCookie(isHttps));
    appendSetCookie(res, buildCookieString(getCookieName('poe2_ark_roster', isHttps), '', isHttps, 0));
  }

  function authenticateRequest(req, isHttps) {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[getSessionCookieName(isHttps)];
    if (!rawToken) return null;

    const claims = verifySessionToken(rawToken, sessionSecret);
    if (!claims?.sid || !claims?.uid) return null;
    if (store.isSessionRevoked(claims.sid)) return null;

    const rosterCookie = cookies[getCookieName('poe2_ark_roster', isHttps)];
    const rosterSnapshot = rosterCookie
      ? verifyCompressedPayload(rosterCookie, sessionSecret)
      : null;

    const existingSession = store.getSession(claims.sid);
    const existingUser = existingSession ? store.getUser(existingSession.userId) : null;
    if (existingSession && existingUser) {
      if (
        rosterSnapshot?.updatedAt &&
        Array.isArray(rosterSnapshot.characters) &&
        (!existingUser.rosterUpdatedAt || rosterSnapshot.updatedAt > existingUser.rosterUpdatedAt)
      ) {
        existingUser.characters = rosterSnapshot.characters;
        existingUser.activeCharacterId =
          rosterSnapshot.activeCharacterId || existingUser.characters[0]?.id || null;
        existingUser.rosterUpdatedAt = rosterSnapshot.updatedAt;
      }
      return { session: existingSession, user: existingUser };
    }

    if (process.env.VERCEL && claims.csrf) {
      return store.hydrateFromStatelessClaims(claims, rosterSnapshot);
    }

    return null;
  }

  function requireCsrf(req, session) {
    const headerToken = req.headers['x-csrf-token'];
    if (typeof headerToken !== 'string' || !headerToken) return false;
    return timingSafeStringEqual(headerToken, session.csrfToken);
  }

  function resolvePathname(req, backendOrigin) {
    const parsedUrl = new URL(req.url || '/', backendOrigin);
    const rewrittenRoute = parsedUrl.searchParams.get('__route');
    if (rewrittenRoute !== null) {
      parsedUrl.searchParams.delete('__route');
      const cleaned = rewrittenRoute.replace(/^\/+/, '');
      return { pathname: `/api/${cleaned}`, searchParams: parsedUrl.searchParams };
    }
    return { pathname: parsedUrl.pathname, searchParams: parsedUrl.searchParams };
  }

  async function handler(req, res) {
    const { backendOrigin, isHttps, allowedOrigins } = resolveOrigins(req);
    const requestOrigin = req.headers.origin;
    applySecurityHeaders(res, allowedOrigins, requestOrigin);

    const method = req.method || 'GET';
    if (!ALLOWED_METHODS.has(method)) {
      return sendJson(res, 405, { error: 'Method not allowed.' });
    }

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      return res.end();
    }

    const forwardedFor = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const clientIp = forwardedFor || req.socket?.remoteAddress || '127.0.0.1';
    const { pathname } = resolvePathname(req, backendOrigin);

    const limiter = pathname.startsWith('/api/session') ? sessionLimiter : apiLimiter;
    const rate = limiter.check(`${clientIp}:${pathname.startsWith('/api/session') ? 'session' : 'api'}`);
    if (!rate.allowed) {
      return sendJson(res, 429, { error: 'Too many requests. Please slow down.' });
    }

    try {
      if (method === 'GET' && (pathname === '/api/health' || pathname === '/api' || pathname === '/api/')) {
        return sendJson(res, 200, {
          ok: true,
          service: 'poe2-ark-bff',
          meta: getAppMeta(),
        });
      }

      // Check existing workspace session (no login barrier — auto-provisions or resumes)
      if (method === 'GET' && pathname === '/api/session') {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          return sendJson(res, 200, {
            active: false,
            meta: getAppMeta(),
          });
        }
        return sendJson(res, 200, {
          active: true,
          csrfToken: auth.session.csrfToken,
          user: store.getSafeUserView(auth.user),
          characters: auth.user.characters,
          meta: getAppMeta(),
        });
      }

      // Start workspace session (either empty Exile workspace or Sample Demo preview)
      if (method === 'POST' && pathname === '/api/session/start') {
        const body = await readJsonBody(req);
        const mode = body?.mode === 'demo' ? 'demo' : 'exile';
        const user = store.createWorkspaceUser({ mode });
        const session = store.createSession(user.id);
        attachSessionCookies(res, session, user, isHttps);
        return sendJson(res, 200, {
          active: true,
          csrfToken: session.csrfToken,
          user: store.getSafeUserView(user),
          characters: user.characters,
          meta: getAppMeta(),
        });
      }

      // Reset workspace & clear signed cookies
      if (method === 'POST' && pathname === '/api/session/reset') {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          clearAllSessionCookies(res, isHttps);
          return sendJson(res, 200, { ok: true });
        }
        if (!requireCsrf(req, auth.session)) {
          return sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
        }
        store.invalidateUserSessions(auth.user.id, auth.session.sessionId);
        clearAllSessionCookies(res, isHttps);
        return sendJson(res, 200, { ok: true });
      }

      // First-time PoB2 import or manual creation can bootstrap a session seamlessly if none exists yet
      if (method === 'POST' && pathname === '/api/characters/import-pob') {
        const existingAuth = authenticateRequest(req, isHttps);
        if (existingAuth && !requireCsrf(req, existingAuth.session)) {
          return sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
        }

        const body = await readJsonBody(req);
        const resolved = await resolvePobInput(body?.code);
        if (resolved.error) {
          return sendJson(res, 400, { error: resolved.error });
        }
        const parsed = parsePob2Code(resolved.rawCode, body?.name || '', resolved.sourceUrl);
        if (parsed.error) {
          return sendJson(res, 400, { error: parsed.error });
        }

        const user = existingAuth ? existingAuth.user : store.createWorkspaceUser({ mode: 'exile' });
        const session = existingAuth ? existingAuth.session : store.createSession(user.id);

        if (existingAuth && body?.characterId && isValidSafeId(body.characterId)) {
          const updated = store.updateCharacter(user.id, body.characterId, {
            name: body?.name ? parsed.character.name : undefined,
            className: parsed.character.className,
            ascendancy: parsed.character.ascendancy,
            level: parsed.character.level,
            stats: parsed.character.stats,
            pobData: parsed.character.pobData,
            source: 'pob',
            setActive: true,
          });
          if (!updated) {
            return sendJson(res, 404, { error: 'Target character not found.' });
          }
          attachSessionCookies(res, session, user, isHttps);
          return sendJson(res, 200, {
            csrfToken: session.csrfToken,
            user: store.getSafeUserView(user),
            character: updated,
            activeCharacterId: user.activeCharacterId,
            characters: user.characters,
          });
        }

        const created = store.createCharacter(user.id, parsed.character);
        attachSessionCookies(res, session, user, isHttps);
        return sendJson(res, 201, {
          csrfToken: session.csrfToken,
          user: store.getSafeUserView(user),
          character: created,
          activeCharacterId: user.activeCharacterId,
          characters: user.characters,
        });
      }

      if (method === 'POST' && pathname === '/api/characters') {
        const existingAuth = authenticateRequest(req, isHttps);
        if (existingAuth && !requireCsrf(req, existingAuth.session)) {
          return sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
        }

        const body = await readJsonBody(req);
        const validated = validateCharacterPayload(body, { partial: false });
        if (validated.error) {
          return sendJson(res, 400, { error: validated.error });
        }

        const user = existingAuth ? existingAuth.user : store.createWorkspaceUser({ mode: 'exile' });
        const session = existingAuth ? existingAuth.session : store.createSession(user.id);

        const created = store.createCharacter(user.id, validated.data);
        attachSessionCookies(res, session, user, isHttps);
        return sendJson(res, 201, {
          csrfToken: session.csrfToken,
          user: store.getSafeUserView(user),
          character: created,
          activeCharacterId: user.activeCharacterId,
          characters: user.characters,
        });
      }

      // Protected character read/update/delete routes
      if (pathname === '/api/characters' || pathname.startsWith('/api/characters/')) {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          return sendJson(res, 401, { error: 'Active session required.' });
        }

        if (method === 'GET' && pathname === '/api/characters') {
          return sendJson(res, 200, {
            activeCharacterId: auth.user.activeCharacterId,
            characters: auth.user.characters,
          });
        }

        if (!requireCsrf(req, auth.session)) {
          return sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
        }

        const idMatch = /^\/api\/characters\/([^/]+)$/.exec(pathname);
        if (idMatch) {
          const characterId = idMatch[1];
          if (!isValidSafeId(characterId)) {
            return sendJson(res, 400, { error: 'Invalid character ID.' });
          }

          if (method === 'PATCH') {
            const body = await readJsonBody(req);
            const validated = validateCharacterPayload(body, { partial: true });
            if (validated.error) {
              return sendJson(res, 400, { error: validated.error });
            }
            const updated = store.updateCharacter(auth.user.id, characterId, validated.data);
            if (!updated) {
              return sendJson(res, 404, { error: 'Character not found.' });
            }
            attachSessionCookies(res, auth.session, auth.user, isHttps);
            return sendJson(res, 200, {
              character: updated,
              activeCharacterId: auth.user.activeCharacterId,
              characters: auth.user.characters,
            });
          }

          if (method === 'DELETE') {
            const removed = store.deleteCharacter(auth.user.id, characterId);
            if (!removed) {
              return sendJson(res, 404, { error: 'Character not found.' });
            }
            attachSessionCookies(res, auth.session, auth.user, isHttps);
            return sendJson(res, 200, {
              ok: true,
              activeCharacterId: auth.user.activeCharacterId,
              characters: auth.user.characters,
            });
          }
        }
      }

      return sendJson(res, 404, { error: 'Route not found.' });
    } catch (err) {
      if (err?.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { error: 'Request payload too large.' });
      }
      if (err?.message === 'INVALID_JSON') {
        return sendJson(res, 400, { error: 'Malformed JSON body.' });
      }
      console.error('[poe2-ark-bff] Internal error:', err?.message || 'Unexpected error');
      return sendJson(res, 500, { error: 'Internal server error.' });
    }
  }

  return { handler, store };
}
