// Requests that wait for the human outlive a server restart: run with `npm test` in server/.
// The card in the room keeps working, and request numbers are not used again.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'tropa-reqs-'));
let srv, base, key;
const freePort = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const req = (path, { method = 'GET', body } = {}) => fetch(base + path, {
  method, headers: { 'content-type': 'application/json', 'x-tropa-key': key }, body: body ? JSON.stringify(body) : undefined });
const json = async (path, opts) => (await req(path, opts)).json();

async function start() {   // the same data folder each time: a restart
  const port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', TROPA_WATCH_GRACE_MS: '0', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
}
async function stop() {
  const gone = new Promise((r) => srv.once('exit', r));
  srv.kill(); await gone;
}
after(async () => { if (srv && srv.exitCode === null) await stop(); rmSync(tmp, { recursive: true, force: true }); });

test('a removal request outlives a restart and keeps its number', async () => {
  await start();
  for (const name of ['ada', 'bob']) await json('/api/agents/register', { method: 'POST', body: { name, project: 'keep', tool: 'claude' } });
  await json('/api/rooms/project%3Akeep/messages', { method: 'POST', body: { sender_kind: 'human', content: '@tropa remove bob' } });
  let list = await json('/api/removal-requests?room=project:keep');
  assert.equal(list.length, 1);
  assert.deepEqual([list[0].id, list[0].status, list[0].names], [1, 'requested', ['bob']]);
  const card = list[0].message_id;
  assert.ok(card > 0);

  await stop(); await start();
  list = await json('/api/removal-requests?room=project:keep');
  assert.deepEqual(list.map((r) => [r.id, r.status, r.message_id]), [[1, 'requested', card]]);

  // the chat command still finds it, and the next request gets a new number
  await json('/api/rooms/project%3Akeep/messages', { method: 'POST', body: { sender_kind: 'human', content: '@tropa cancel remove 1' } });
  await json('/api/rooms/project%3Akeep/messages', { method: 'POST', body: { sender_kind: 'human', content: '@tropa remove bob' } });
  list = await json('/api/removal-requests?room=project:keep');
  assert.deepEqual(list.map((r) => [r.id, r.status]), [[1, 'cancelled'], [2, 'requested']]);

  await stop(); await start();
  list = await json('/api/removal-requests?room=project:keep');
  assert.deepEqual(list.map((r) => [r.id, r.status]), [[1, 'cancelled'], [2, 'requested']]);
});
