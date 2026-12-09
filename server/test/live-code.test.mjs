// Live code: the "Stream code changes" setting and the file each agent changes (npm test in server/).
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
  tmp = mkdtempSync(join(tmpdir(), 'tropa-live-'));
  port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', TROPA_WATCH_GRACE_MS: '0', TROPA_CREDIT_SURE_MS: '300', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
});
after(() => { srv?.kill(); rmSync(tmp, { recursive: true, force: true }); });


const R = 'project%3Alive';
const poll = async () => (await (await req('/api/watch/poll', { method: 'POST', headers: KEY(), body: { room: 'project:live', agents: ['ada'], tmux_session: 'ai-l', timeout: 0, caps: ['live_code'] } })).json());
const panes = (p) => req('/api/watch/panes', { method: 'POST', headers: KEY(), body: { room: 'project:live', panes: p } });
const team = async () => (await req(`/api/rooms/${R}/team`)).json();

test('stream code is on by default; Settings turns it off for every project, and a project can choose for itself', async () => {
  assert.equal((await poll()).stream_code, true);
  assert.equal((await (await req('/api/state')).json()).stream_code, true);
  assert.equal((await req('/api/settings/stream-code', { method: 'POST', body: { on: false } })).status, 401, 'needs the key');
  await req('/api/settings/stream-code', { method: 'POST', headers: KEY(), body: { on: false } });
  assert.equal((await poll()).stream_code, false);
  await req(`/api/rooms/${R}/wake`, { method: 'PATCH', headers: KEY(), body: { stream_code: 'on' } });
  assert.equal((await poll()).stream_code, true, 'the project chose on');
  assert.equal((await req(`/api/rooms/${R}/wake`, { method: 'PATCH', headers: KEY(), body: { stream_code: 'maybe' } })).status, 400);
  await req(`/api/rooms/${R}/wake`, { method: 'PATCH', headers: KEY(), body: { stream_code: '' } });
  await req('/api/settings/stream-code', { method: 'POST', headers: KEY(), body: { on: true } });
  assert.equal((await poll()).stream_code, true);
});

test('the code an agent changes is kept with its screen, bounded, and cleared when the watcher sends none', async () => {
  await poll();
  const code = { file: 'src/app.js', at: 5, start: 3, total: 90, new: false, lines: Array.from({ length: 80 }, (_, i) => 'x'.repeat(400) + i),
    marks: [0, 1, 99], add: 2, del: 1, files: [{ path: 'src/app.js', add: 2, del: 1, at: 5 }], extra: 'dropped' };
  await panes({ ada: { state: 'working', text: 'Update(src/app.js)', code } });
  let c = (await team()).panes.ada.code;
  assert.equal(c.file, 'src/app.js');
  assert.equal(c.lines.length, 60);
  assert.equal(c.lines[0].length, 300);
  assert.deepEqual(c.marks, [0, 1]);
  assert.equal(c.extra, undefined);
  await panes({ ada: { state: 'working', text: 'still' } });
  assert.equal((await team()).panes.ada.code.file, 'src/app.js', 'an older watcher sends no code: the last one stays');
  await panes({ ada: { state: 'idle', text: 'done', code: null } });
  assert.equal((await team()).panes.ada.code, null);
  assert.ok((await team()).caps.includes('live_code'));
});
