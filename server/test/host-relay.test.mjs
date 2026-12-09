// Host relays: run with `npm test` in server/. The page asks the host helper to do something (save a key,
// pick a folder, link Claude Desktop); the server queues a job, the host helper answers it, and the page gets the answer.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const here = dirname(fileURLToPath(import.meta.url));
let srv, port, base, key, tmp;
const freePort = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const req = (path, body) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-tropa-key': key }, body: JSON.stringify(body || {}) });
const json = async (path, body) => (await req(path, body)).json();

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'tropa-host-'));
  port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
});
after(() => { srv?.kill(); rmSync(tmp, { recursive: true, force: true }); });

// the stand-in host helper: wait for one job of this type
async function nextJob(type) {
  for (let i = 0; i < 50; i++) {
    const { jobs } = await json('/api/host/poll', { timeout: 1 });
    const j = (jobs || []).find((x) => x.type === type);
    if (j) return j;
  }
  throw new Error(`no ${type} job`);
}

test('without the host helper, the page is told to start it', async () => {
  const r = await req('/api/host/pick-folder', {});
  assert.equal(r.status, 400);
  assert.match((await r.json()).error, /tropa host start/);
});

test('a job goes to the host helper and its answer comes back to the page', async () => {
  await json('/api/host/poll', { timeout: 0 });   // the host helper is online
  const asked = json('/api/host/keys/openrouter', { key: 'sk-or-0123456789abcdef' });
  const job = await nextJob('api_key');
  assert.equal(job.provider, 'openrouter'); assert.equal(job.key, 'sk-or-0123456789abcdef'); assert.ok(job.id);
  // an answer on the wrong route is refused, and the request stays open
  assert.equal((await req(`/api/host/picked/${job.id}`, { ok: true, path: '/x' })).status, 400);
  assert.deepEqual(await json(`/api/host/secret/${job.id}`, { ok: true, masked: 'sk-or…cdef', models: 12, secret: 'dropped' }), { ok: true });
  const r = await asked;
  assert.equal(r.ok, true); assert.equal(r.masked, 'sk-or…cdef'); assert.equal(r.models, 12); assert.equal(r.secret, undefined);
  // a second answer is refused
  assert.equal((await req(`/api/host/secret/${job.id}`, { ok: true })).status, 400);
});

test('the folder picker answer comes back with its path', async () => {
  await json('/api/host/poll', { timeout: 0 });
  const asked = json('/api/host/pick-folder', { purpose: 'parent' });
  const job = await nextJob('pick_folder');
  assert.equal(job.purpose, 'parent');
  await json(`/api/host/picked/${job.id}`, { ok: true, path: '/home/me/code' });
  assert.deepEqual(await asked, { ok: true, cancelled: false, path: '/home/me/code', error: '' });
});
