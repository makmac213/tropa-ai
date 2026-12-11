// Files the team makes (artifacts) show up under "Files shared" (npm test in server/).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import http from 'node:http';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const WebSocket = createRequire(import.meta.url)('ws');
let srv, port, base, key, tmp;

const freePort = () => new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
const req = (path, { method = 'GET', body, headers = {} } = {}) => fetch(base + path, {
  method, redirect: 'manual', headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
const KEY = () => ({ 'x-tropa-key': key });

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'tropa-art-'));
  port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', TROPA_WATCH_GRACE_MS: '0', TROPA_CREDIT_SURE_MS: '300', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
});
after(() => { srv?.kill(); rmSync(tmp, { recursive: true, force: true }); });

const R = 'project%3Aart';
const poll = async () => (await (await req('/api/watch/poll', { method: 'POST', headers: KEY(), body: { room: 'project:art', agents: ['ada'], tmux_session: 'ai-a', timeout: 0 } })).json());
const send = (files) => req('/api/watch/artifacts', { method: 'POST', headers: KEY(), body: { room: 'project:art', files } });
const files = async () => (await req(`/api/rooms/${R}/files`)).json();
const upload = (id, text) => fetch(`${base}/api/watch/files/${id}`, { method: 'PUT', headers: { ...KEY(), 'content-type': 'application/octet-stream' }, body: text });

test('a file an agent makes is listed, asked for, and asked for again when it changes', async () => {
  await poll();
  assert.equal((await send([{ path: 'shots/home.png', mtime: 1000, size: 4, agent: 'ada' }])).status, 200);
  assert.equal((await req('/api/watch/artifacts', { method: 'POST', body: { room: 'project:art', files: [] } })).status, 401, 'needs the key');
  let [f] = await files();
  assert.equal(f.path, 'shots/home.png'); assert.equal(f.auto, true); assert.equal(f.uploader, 'ada'); assert.equal(f.stored, false);
  assert.deepEqual((await poll()).uploads.map((u) => u.id), [f.id], 'the watcher is asked for the bytes');
  assert.equal((await upload(f.id, 'png1')).status, 200);
  [f] = await files();
  assert.equal(f.stored, true); assert.match(f.url, /\?v=[0-9a-f]{12}$/);
  const url1 = f.url;
  assert.equal((await (await send([{ path: 'shots/home.png', mtime: 1500, size: 4 }])).json()).added, 0, 'not changed');
  assert.equal((await (await send([{ path: 'shots/home.png', mtime: 9000, size: 5, agent: 'bo' }])).json()).added, 1);
  const again = await files();
  assert.equal(again.length, 1, 'the same entry, not a new one');
  assert.equal(again[0].stored, false); assert.equal(again[0].uploader, 'bo');
  await upload(f.id, 'png22');
  [f] = await files();
  assert.notEqual(f.url, url1, 'a new address, so the page does not show the old copy');
  assert.equal(await (await fetch(base + f.url)).text(), 'png22');
});

test('bad paths, empty files and files already shared in the chat are skipped', async () => {
  const before = (await files()).length;
  const r = await (await send([{ path: '../etc/passwd', mtime: 1, size: 3 }, { path: '/abs.png', mtime: 1, size: 3 }, { path: 'empty.png', mtime: 1, size: 0 }, null])).json();
  assert.equal(r.added, 0);
  assert.equal((await files()).length, before);
});
