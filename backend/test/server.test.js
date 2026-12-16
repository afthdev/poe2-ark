import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../server.js';
import { signSessionToken, verifySessionToken } from '../lib/security.js';

async function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'poe2-ark-test-'));
  const { server } = createAppServer({
    host: '127.0.0.1',
    dataDir: tmpDir,
    sessionSecret: 'test-secret-0123456789abcdef0123456789abcdef',
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

test('rejects none algorithm and expired tokens in verifySessionToken', () => {
  const secret = 'test-secret-0123456789abcdef0123456789abcdef';
  const noneHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ sid: 'x', uid: 'y', exp: Math.floor(Date.now() / 1000) + 300 })).toString('base64url');
  assert.equal(verifySessionToken(`${noneHeader}.${body}.`, secret), null);

  const expired = signSessionToken({ sid: 'a', uid: 'b' }, secret, -5);
  assert.equal(verifySessionToken(expired, secret), null);

  const valid = signSessionToken({ sid: 'a', uid: 'b' }, secret, 60);
  const claims = verifySessionToken(valid, secret);
  assert.equal(claims.sid, 'a');
  assert.equal(claims.uid, 'b');
});

test('refuses to bind to 0.0.0.0', () => {
  assert.throws(() => createAppServer({ host: '0.0.0.0' }), /0\.0\.0\.0/);
});

test('full auth lifecycle, CSRF enforcement, character CRUD, and security headers', async () => {
  const srv = await startTestServer();
  try {
    // 1. Health check includes strict security headers
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
    assert.ok(healthRes.headers.get('content-security-policy')?.includes("frame-ancestors 'none'"));

    // 2. Unauthenticated character read is denied (401)
    const unauthRes = await fetch(`${srv.baseUrl}/api/characters`);
    assert.equal(unauthRes.status, 401);

    // 3. Demo login sets HttpOnly cookie & returns CSRF token
    const loginRes = await fetch(`${srv.baseUrl}/api/auth/demo`, { method: 'POST' });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie?.includes('HttpOnly'));
    assert.ok(setCookie?.includes('SameSite=Lax'));
    const cookiePair = setCookie.split(';')[0];
    const loginJson = await loginRes.json();
    assert.equal(loginJson.authenticated, true);
    assert.ok(loginJson.csrfToken);
    assert.ok(loginJson.characters.length >= 2);

    // 4. POST /api/characters without CSRF token is rejected (403)
    const noCsrfRes = await fetch(`${srv.baseUrl}/api/characters`, {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'ForgeKnight', className: 'Duelist', ascendancy: 'Knight', level: 12, currentAct: 1 }),
    });
    assert.equal(noCsrfRes.status, 403);

    // 5. POST /api/characters with valid CSRF token succeeds
    const createRes = await fetch(`${srv.baseUrl}/api/characters`, {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'Content-Type': 'application/json',
        'X-CSRF-Token': loginJson.csrfToken,
      },
      body: JSON.stringify({
        name: 'ForgeKnight',
        className: 'Duelist',
        ascendancy: 'Knight',
        level: 12,
        currentAct: 1,
      }),
    });
    assert.equal(createRes.status, 201);
    const createdJson = await createRes.json();
    assert.equal(createdJson.character.name, 'ForgeKnight');

    // 6. PATCH quest progress updates character
    const patchRes = await fetch(`${srv.baseUrl}/api/characters/${createdJson.character.id}`, {
      method: 'PATCH',
      headers: {
        Cookie: cookiePair,
        'Content-Type': 'application/json',
        'X-CSRF-Token': loginJson.csrfToken,
      },
      body: JSON.stringify({
        level: 18,
        currentAct: 2,
        completedQuests: ['act1_reach_clearfell', 'act1_crowbell_arena'],
      }),
    });
    assert.equal(patchRes.status, 200);
    const patchedJson = await patchRes.json();
    assert.equal(patchedJson.character.level, 18);
    assert.deepEqual(patchedJson.character.completedQuests, ['act1_reach_clearfell', 'act1_crowbell_arena']);

    // 7. Logout invalidates session server-side
    const logoutRes = await fetch(`${srv.baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'X-CSRF-Token': loginJson.csrfToken,
      },
    });
    assert.equal(logoutRes.status, 200);

    // Reusing old cookie after logout fails (401)
    const afterLogoutRes = await fetch(`${srv.baseUrl}/api/characters`, {
      headers: { Cookie: cookiePair },
    });
    assert.equal(afterLogoutRes.status, 401);
  } finally {
    await srv.close();
  }
});
