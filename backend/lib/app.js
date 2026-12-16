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
  generateRandomToken,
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
import {
  buildGggAuthorizeUrl,
  buildSteamAuthUrl,
  createPkcePair,
  exchangeGggCode,
  fetchGggPoe2Characters,
  verifySteamOpenIdCallback,
} from './authProviders.js';
import { parsePob2Code, resolvePobInput } from './pobImport.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_BODY_BYTES = 64 * 1024;

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function redirect(res, location) {
  res.statusCode = 302;
  res.setHeader('Location', location);
  res.end();
}

async function readJsonBody(req) {
  // Support pre-parsed body from serverless runtimes if present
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
  const authLimiter = new RateLimiter({ windowMs: 60_000, maxRequests: 30 });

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

  function getProviderStatus() {
    const gggClientId = process.env.GGG_CLIENT_ID?.trim() || '';
    const gggClientSecret = process.env.GGG_CLIENT_SECRET?.trim() || '';
    const steamApiKey = process.env.STEAM_API_KEY?.trim() || '';
    return {
      steamOpenIdEnabled: true,
      steamWebApiConfigured: Boolean(steamApiKey),
      gggOAuthConfigured: Boolean(gggClientId && gggClientSecret),
      latestPatch: '1.0.0c',
      league: 'Conquerors of Wraeclast (1.0)',
    };
  }

  function buildSessionClaims(session, user) {
    return {
      sid: session.sessionId,
      uid: user.id,
      csrf: session.csrfToken,
      dn: user.displayName,
      av: user.avatarUrl,
      ap: user.authProvider,
      st: user.linkedProviders?.steam || null,
      gg: user.linkedProviders?.ggg || null,
    };
  }

  function attachSessionCookies(res, session, user, isHttps) {
    const token = signSessionToken(buildSessionClaims(session, user), sessionSecret);
    appendSetCookie(res, buildSessionCookie(token, isHttps));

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

  function clearAllAuthCookies(res, isHttps) {
    appendSetCookie(res, buildClearSessionCookie(isHttps));
    appendSetCookie(res, buildCookieString(getCookieName('poe2_ark_roster', isHttps), '', isHttps, 0));
    appendSetCookie(res, buildCookieString(getCookieName('poe2_ark_oauth', isHttps), '', isHttps, 0));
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
      // If a newer roster snapshot exists in the signed cookie (from another serverless instance), sync it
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

    // Serverless cold-start hydration from cryptographically verified HS256 cookie claims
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
    const { appOrigin, backendOrigin, isHttps, allowedOrigins } = resolveOrigins(req);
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
    const { pathname, searchParams } = resolvePathname(req, backendOrigin);

    const limiter = pathname.startsWith('/api/auth/') ? authLimiter : apiLimiter;
    const rate = limiter.check(`${clientIp}:${pathname.startsWith('/api/auth/') ? 'auth' : 'api'}`);
    if (!rate.allowed) {
      return sendJson(res, 429, { error: 'Too many requests. Please slow down.' });
    }

    try {
      if (method === 'GET' && (pathname === '/api/health' || pathname === '/api' || pathname === '/api/')) {
        return sendJson(res, 200, {
          ok: true,
          service: 'poe2-ark-bff',
          providers: getProviderStatus(),
        });
      }

      if (method === 'GET' && pathname === '/api/auth/session') {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          return sendJson(res, 200, {
            authenticated: false,
            providers: getProviderStatus(),
          });
        }
        return sendJson(res, 200, {
          authenticated: true,
          csrfToken: auth.session.csrfToken,
          user: store.getSafeUserView(auth.user),
          characters: auth.user.characters,
          providers: getProviderStatus(),
        });
      }

      if (method === 'POST' && pathname === '/api/auth/demo') {
        const user = store.ensureDemoUser('demo_exile');
        const session = store.createSession(user.id);
        attachSessionCookies(res, session, user, isHttps);
        return sendJson(res, 200, {
          authenticated: true,
          csrfToken: session.csrfToken,
          user: store.getSafeUserView(user),
          characters: user.characters,
          providers: getProviderStatus(),
        });
      }

      if (method === 'GET' && pathname === '/api/auth/steam/start') {
        const state = generateRandomToken(20);
        const statePayload = { provider: 'steam', state };
        store.saveOAuthState(state, statePayload);
        const oauthToken = signSessionToken(statePayload, sessionSecret, 600);
        appendSetCookie(
          res,
          buildCookieString(getCookieName('poe2_ark_oauth', isHttps), oauthToken, isHttps, 600),
        );
        const steamUrl = buildSteamAuthUrl({ backendOrigin, state });
        return redirect(res, steamUrl);
      }

      if (method === 'GET' && pathname === '/api/auth/steam/callback') {
        const state = searchParams.get('state') || '';
        const cookies = parseCookies(req.headers.cookie);
        const oauthCookie = cookies[getCookieName('poe2_ark_oauth', isHttps)];
        const cookieState = oauthCookie ? verifySessionToken(oauthCookie, sessionSecret) : null;
        const pending =
          store.consumeOAuthState(state) ||
          (cookieState?.provider === 'steam' && timingSafeStringEqual(cookieState.state || '', state)
            ? cookieState
            : null);

        appendSetCookie(res, buildCookieString(getCookieName('poe2_ark_oauth', isHttps), '', isHttps, 0));

        if (!pending || pending.provider !== 'steam') {
          return redirect(res, `${appOrigin}/?authError=invalid_steam_state`);
        }

        const verified = await verifySteamOpenIdCallback(searchParams);
        if (verified.error) {
          return redirect(res, `${appOrigin}/?authError=steam_verification_failed`);
        }

        const user = store.upsertSteamUser(verified);
        const session = store.createSession(user.id);
        attachSessionCookies(res, session, user, isHttps);
        return redirect(res, `${appOrigin}/?connected=steam`);
      }

      if (method === 'GET' && pathname === '/api/auth/ggg/start') {
        const clientId = process.env.GGG_CLIENT_ID?.trim();
        const clientSecret = process.env.GGG_CLIENT_SECRET?.trim();
        if (!clientId || !clientSecret) {
          return redirect(res, `${appOrigin}/?authError=ggg_not_configured`);
        }

        const existingAuth = authenticateRequest(req, isHttps);
        const state = generateRandomToken(20);
        const { verifier, challenge } = createPkcePair();
        const statePayload = {
          provider: 'ggg',
          state,
          codeVerifier: verifier,
          linkUserId: existingAuth?.user?.id || null,
        };
        store.saveOAuthState(state, statePayload);
        const oauthToken = signSessionToken(statePayload, sessionSecret, 600);
        appendSetCookie(
          res,
          buildCookieString(getCookieName('poe2_ark_oauth', isHttps), oauthToken, isHttps, 600),
        );

        const redirectUri =
          process.env.GGG_REDIRECT_URI?.trim() || `${backendOrigin}/api/auth/ggg/callback`;
        const gggUrl = buildGggAuthorizeUrl({
          clientId,
          redirectUri,
          state,
          codeChallenge: challenge,
        });
        return redirect(res, gggUrl);
      }

      if (method === 'GET' && pathname === '/api/auth/ggg/callback') {
        const state = searchParams.get('state') || '';
        const code = searchParams.get('code') || '';
        const cookies = parseCookies(req.headers.cookie);
        const oauthCookie = cookies[getCookieName('poe2_ark_oauth', isHttps)];
        const cookieState = oauthCookie ? verifySessionToken(oauthCookie, sessionSecret) : null;
        const pending =
          store.consumeOAuthState(state) ||
          (cookieState?.provider === 'ggg' && timingSafeStringEqual(cookieState.state || '', state)
            ? cookieState
            : null);

        appendSetCookie(res, buildCookieString(getCookieName('poe2_ark_oauth', isHttps), '', isHttps, 0));

        if (!pending || pending.provider !== 'ggg' || !code) {
          return redirect(res, `${appOrigin}/?authError=invalid_ggg_state`);
        }

        const clientId = process.env.GGG_CLIENT_ID?.trim();
        const clientSecret = process.env.GGG_CLIENT_SECRET?.trim();
        const redirectUri =
          process.env.GGG_REDIRECT_URI?.trim() || `${backendOrigin}/api/auth/ggg/callback`;
        const userAgent =
          process.env.GGG_USER_AGENT?.trim() || 'OAuth poe2-ark/1.0.0 (contact: local-dev)';

        const tokenResult = await exchangeGggCode({
          code,
          codeVerifier: pending.codeVerifier,
          clientId,
          clientSecret,
          redirectUri,
          userAgent,
        });
        if (tokenResult.error) {
          return redirect(res, `${appOrigin}/?authError=ggg_token_failed`);
        }

        const charsResult = await fetchGggPoe2Characters({
          accessToken: tokenResult.accessToken,
          userAgent,
        });

        const user = store.linkOrUpsertGggUser(pending.linkUserId, {
          accountName: tokenResult.accountName,
          accessToken: tokenResult.accessToken,
          expiresAt: tokenResult.expiresAt,
          syncedCharacters: charsResult.characters || [],
        });

        const session = store.createSession(user.id);
        attachSessionCookies(res, session, user, isHttps);
        return redirect(res, `${appOrigin}/?connected=ggg`);
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          clearAllAuthCookies(res, isHttps);
          return sendJson(res, 200, { ok: true });
        }
        if (!requireCsrf(req, auth.session)) {
          return sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
        }
        store.invalidateUserSessions(auth.user.id, auth.session.sessionId);
        clearAllAuthCookies(res, isHttps);
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/characters' || pathname.startsWith('/api/characters/')) {
        const auth = authenticateRequest(req, isHttps);
        if (!auth) {
          return sendJson(res, 401, { error: 'Authentication required.' });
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

        if (method === 'POST' && pathname === '/api/characters') {
          const body = await readJsonBody(req);
          const validated = validateCharacterPayload(body, { partial: false });
          if (validated.error) {
            return sendJson(res, 400, { error: validated.error });
          }
          const created = store.createCharacter(auth.user.id, validated.data);
          attachSessionCookies(res, auth.session, auth.user, isHttps);
          return sendJson(res, 201, {
            character: created,
            activeCharacterId: auth.user.activeCharacterId,
            characters: auth.user.characters,
          });
        }

        if (method === 'POST' && pathname === '/api/characters/import-pob') {
          const body = await readJsonBody(req);
          const resolved = await resolvePobInput(body?.code);
          if (resolved.error) {
            return sendJson(res, 400, { error: resolved.error });
          }
          const parsed = parsePob2Code(resolved.rawCode, body?.name || '', resolved.sourceUrl);
          if (parsed.error) {
            return sendJson(res, 400, { error: parsed.error });
          }

          // Optional: update existing character in-place while preserving campaign quest progress!
          if (body?.characterId && isValidSafeId(body.characterId)) {
            const updated = store.updateCharacter(auth.user.id, body.characterId, {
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
            attachSessionCookies(res, auth.session, auth.user, isHttps);
            return sendJson(res, 200, {
              character: updated,
              activeCharacterId: auth.user.activeCharacterId,
              characters: auth.user.characters,
            });
          }

          const created = store.createCharacter(auth.user.id, parsed.character);
          attachSessionCookies(res, auth.session, auth.user, isHttps);
          return sendJson(res, 201, {
            character: created,
            activeCharacterId: auth.user.activeCharacterId,
            characters: auth.user.characters,
          });
        }

        if (method === 'POST' && pathname === '/api/characters/sync-ggg') {
          if (!auth.user.gggToken?.accessToken) {
            return sendJson(res, 400, {
              error: 'Connect your Grinding Gear Games PoE account first to sync live characters.',
            });
          }
          const userAgent =
            process.env.GGG_USER_AGENT?.trim() || 'OAuth poe2-ark/1.0.0 (contact: local-dev)';
          const result = await fetchGggPoe2Characters({
            accessToken: auth.user.gggToken.accessToken,
            userAgent,
          });
          if (result.error) {
            return sendJson(res, 502, { error: result.error });
          }
          store.mergeSyncedCharacters(auth.user, result.characters);
          attachSessionCookies(res, auth.session, auth.user, isHttps);
          return sendJson(res, 200, {
            syncedCount: result.characters.length,
            activeCharacterId: auth.user.activeCharacterId,
            characters: auth.user.characters,
          });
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
