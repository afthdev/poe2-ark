import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createAppServer } from '../server.js';
import { signSessionToken, verifySessionToken } from '../lib/security.js';
import { parsePob2Code, resolvePobInput } from '../lib/pobImport.js';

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

test('zero-login PoB2 import bootstraps signed HttpOnly session, enforces CSRF, supports CRUD & reset', async () => {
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

    // 3. Direct PoB2 import creates real character + HttpOnly session + CSRF token cleanly
    const sampleXml = `
      <PathOfBuilding>
        <Build level="54" className="Monk" ascendClassName="Invoker" characterName="StormFist">
          <PlayerStat stat="Life" value="1840"/>
          <PlayerStat stat="EnergyShield" value="720"/>
          <PlayerStat stat="Spirit" value="100"/>
          <PlayerStat stat="FireResist" value="75"/>
          <PlayerStat stat="ColdResist" value="71"/>
          <PlayerStat stat="LightningResist" value="68"/>
          <PlayerStat stat="ChaosResist" value="12"/>
          <PlayerStat stat="CombinedDPS" value="28450"/>
        </Build>
        <Skills>
          <Skill enabled="true">
            <Gem nameSpec="Ice Strike" enabled="true"/>
            <Gem nameSpec="Martial Tempo" enabled="true"/>
            <Gem nameSpec="Cold Infusion" enabled="true"/>
          </Skill>
        </Skills>
        <Items>
          <Item id="1">
Rarity: RARE
Tempest Pillar
Gothic Quarterstaff
          </Item>
          <Slot name="Weapon 1" itemId="1"/>
        </Items>
      </PathOfBuilding>
    `;
    const code = zlib.deflateSync(Buffer.from(sampleXml, 'utf-8')).toString('base64url');
    const importRes = await fetch(`${srv.baseUrl}/api/characters/import-pob`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    assert.equal(importRes.status, 201);
    const setCookie = importRes.headers.get('set-cookie');
    assert.ok(setCookie?.includes('HttpOnly'));
    assert.ok(setCookie?.includes('SameSite=Lax'));
    const cookiePair = setCookie.split(';')[0];
    const importJson = await importRes.json();
    assert.ok(importJson.csrfToken);
    assert.equal(importJson.character.name, 'StormFist');
    assert.equal(importJson.character.pobData.dps, 28450);
    assert.equal(importJson.character.pobData.skills[0].mainSkill, 'Ice Strike');
    assert.equal(importJson.character.pobData.gear[0].itemName, 'Tempest Pillar');

    // 4. Subsequent POST /api/characters without CSRF token is rejected (403)
    const noCsrfRes = await fetch(`${srv.baseUrl}/api/characters`, {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'ForgeKnight', className: 'Duelist', ascendancy: 'Knight', level: 12, currentAct: 1 }),
    });
    assert.equal(noCsrfRes.status, 403);

    // 5. PATCH quest progress with valid CSRF succeeds
    const patchRes = await fetch(`${srv.baseUrl}/api/characters/${importJson.character.id}`, {
      method: 'PATCH',
      headers: {
        Cookie: cookiePair,
        'Content-Type': 'application/json',
        'X-CSRF-Token': importJson.csrfToken,
      },
      body: JSON.stringify({
        completedQuests: ['act1_reach_clearfell', 'act1_crowbell_arena'],
      }),
    });
    assert.equal(patchRes.status, 200);
    const patchedJson = await patchRes.json();
    assert.deepEqual(patchedJson.character.completedQuests, ['act1_reach_clearfell', 'act1_crowbell_arena']);

    // 6. Reset invalidates session server-side
    const resetRes = await fetch(`${srv.baseUrl}/api/session/reset`, {
      method: 'POST',
      headers: {
        Cookie: cookiePair,
        'X-CSRF-Token': importJson.csrfToken,
      },
    });
    assert.equal(resetRes.status, 200);

    const afterResetRes = await fetch(`${srv.baseUrl}/api/characters`, {
      headers: { Cookie: cookiePair },
    });
    assert.equal(afterResetRes.status, 401);
  } finally {
    await srv.close();
  }
});

test('SSRF guard blocks non-pobb.in URLs and rejects invalid PoB2 strings', async () => {
  const ssrf = await resolvePobInput('http://169.254.169.254/latest/meta-data/');
  assert.ok(ssrf.error);

  const bad = parsePob2Code('not-a-valid-pob-code!!!');
  assert.ok(bad.error);
});
