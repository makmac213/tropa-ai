// Per-agent settings: run with `npm test` in server/. The watcher reports each agent's CLI and settings;
// the page sends new ones, which reach the watcher cleaned for that agent's CLI.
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
const req = (path, { method = 'GET', body } = {}) => fetch(base + path, {
  method, headers: { 'content-type': 'application/json', 'x-tropa-key': key }, body: body ? JSON.stringify(body) : undefined });

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'tropa-opts-'));
  port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', TROPA_WATCH_GRACE_MS: '0', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
});
after(() => { srv?.kill(); rmSync(tmp, { recursive: true, force: true }); });

const R = 'project%3Aopts';
const poll = async (caps) => (await (await req('/api/watch/poll', { method: 'POST', body: { room: 'project:opts', agents: ['ada', 'cody'], tmux_session: 'ai-o', timeout: 0, caps,
  profiles: { ada: { tool: 'claude', options: { effort: 'high', junk: 1 } }, cody: { tool: 'codex', options: {}, pending: true } } } })).json()).events || [];

test('an older kit is told to update', async () => {
  await poll([]);
  const r = await req(`/api/rooms/${R}/agents/ada/options`, { method: 'POST', body: { options: { effort: 'low' } } });
  assert.equal(r.status, 400);
  assert.match((await r.json()).error, /tropa update/);
});

test('settings reach the watcher, cleaned for the agent\'s CLI', async () => {
  await poll(['agent_options']);
  const team = await (await req(`/api/rooms/${R}/team`)).json();
  assert.deepEqual(team.profiles.ada, { tool: 'claude', options: { effort: 'high' } });
  assert.equal(team.profiles.cody.pending, true);
  let r = await (await req(`/api/rooms/${R}/agents/ada/options`, { method: 'POST', body: { options: { effort: 'max', chrome: true, sandbox: 'read-only', fallback: 'sonnet' } } })).json();
  assert.deepEqual(r.options, { effort: 'max', chrome: true, fallback: 'sonnet' });
  r = await (await req(`/api/rooms/${R}/agents/cody/options`, { method: 'POST', body: { options: { effort: 'max', sandbox: 'read-only', auto_approve: false } } })).json();
  assert.deepEqual(r.options, { sandbox: 'read-only', auto_approve: false });
  const evs = (await poll(['agent_options'])).filter((e) => e.type === 'set_options');
  assert.deepEqual(evs.map((e) => [e.agent, e.when]), [['ada', 'idle'], ['cody', 'idle']]);
  assert.equal((await req(`/api/rooms/${R}/agents/nobody/options`, { method: 'POST', body: { options: {} } })).status, 400);
});

test('Restart all restarts every agent, quietly, with one note in the room', async () => {
  await poll(['agent_options']);
  const r = await (await req(`/api/rooms/${R}/restart`, { method: 'POST', body: {} })).json();
  assert.deepEqual(r.agents, ['ada', 'cody']);
  const evs = (await poll(['agent_options'])).filter((e) => e.type === 'restart');
  assert.deepEqual(evs.map((e) => [e.agent, e.quiet]), [['ada', true], ['cody', true]]);
  const msgs = await (await req(`/api/rooms/${R}/messages`)).json();
  assert.ok(msgs.some((m) => /Restarting all 2 agents/.test(m.content)));
});
