import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('sample ticket API returns a complete, QR-ready team response', async (t) => {
  const port = 43127;
  const server = spawn(process.execPath, ['server/index.mjs'], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });

  t.after(() => {
    server.kill('SIGTERM');
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  let health;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      health = await fetch(`${baseUrl}/api/health`);
      if (health.ok) break;
    } catch {
      await delay(100);
    }
  }

  assert.ok(health?.ok, 'sample API should start and respond to health checks');

  const healthBody = await health.json();
  assert.equal(healthBody.ok, true);

  const response = await fetch(`${baseUrl}/api/team-tickets`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');

  const data = await response.json();
  assert.equal(typeof data.team.name, 'string');
  assert.ok(data.team.name.length > 0);
  assert.ok(Array.isArray(data.team.members));
  assert.ok(Array.isArray(data.passes));
  assert.ok(data.passes.length > 0);
  assert.ok(data.passes.length <= data.team.members.length);
  assert.ok(data.passes.some((item) => item.pass.participantId === data.currentParticipantId));

  const participantIds = new Set();
  for (const item of data.passes) {
    assert.equal(item.member.id, item.pass.participantId);
    assert.ok(item.member.name);
    assert.ok(item.pass.ticketCode);
    assert.ok(item.pass.qrPayload);
    assert.ok(!participantIds.has(item.pass.participantId), 'participant passes must be unique');
    participantIds.add(item.pass.participantId);

    const qr = await QRCode.toDataURL(item.pass.qrPayload, { errorCorrectionLevel: 'H' });
    assert.match(qr, /^data:image\/png;base64,/);
  }
});
