// Codex accounts: run with `npm test` in server/. The page saves or signs in to ChatGPT accounts through the host
// helper (the sign-ins stay on the computer); a switch restarts the Codex agents of running teams.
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
  tmp = mkdtempSync(join(tmpdir(), 'tropa-cx-'));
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

const ACC = (active, login = {}) => ({ accounts: [{ name: 'work', who: 'ana@work.com', plan: 'plus', active: active === 'work' },
  { name: 'home', who: 'ana@home.com', plan: 'pro', active: active === 'home' }], file: true, login });
const watch = async () => (await json('/api/watch/poll', { room: 'project:cx', agents: ['lead', 'dev'], tmux_session: 'ai-cx', timeout: 0, caps: ['agent_options'],
  profiles: { lead: { tool: 'claude', options: {} }, dev: { tool: 'codex', options: {} } } })).events || [];

test('Codex accounts: the name is checked before the host helper sees it', async () => {
  await json('/api/host/poll', { timeout: 0 });
  for (const body of [{ action: 'login', name: 'bad name' }, { action: 'use', name: '.x' }, { action: 'fly', name: 'ok' }])
    assert.equal((await req('/api/host/codex-accounts', body)).status, 400, JSON.stringify(body));
});

test('Codex accounts: sign in, then switch; only the Codex agents restart', async () => {
  for (const name of ['lead', 'dev']) await json('/api/agents/register', { name, project: 'cx', tool: name === 'lead' ? 'claude' : 'codex' });
  await json('/api/host/poll', { timeout: 0, codex_accounts: ACC('work') });
  await watch();
  let asked = json('/api/host/codex-accounts', { action: 'login', name: 'home' });
  let job = await nextJob('codex_account');
  assert.deepEqual([job.action, job.name], ['login', 'home']);
  await json(`/api/host/codex-account/${job.id}`, { ok: true, ...ACC('work', { name: 'home', url: 'https://auth.openai.com/oauth/authorize?x=1', started: 5 }) });
  let r = await asked;
  assert.equal(r.login.url, 'https://auth.openai.com/oauth/authorize?x=1');
  assert.deepEqual(r.restarted, { rooms: 0, agents: 0 });
  assert.equal((await (await fetch(base + '/api/host')).json()).codex_accounts.login.name, 'home');

  asked = json('/api/host/codex-accounts', { action: 'use', name: 'home' });
  job = await nextJob('codex_account');
  await json(`/api/host/codex-account/${job.id}`, { ok: true, ...ACC('home'), tokens: 'never echoed' });
  r = await asked;
  assert.equal(r.tokens, undefined);
  assert.deepEqual(r.restarted, { rooms: 1, agents: 1 });
  assert.deepEqual((await watch()).filter((e) => e.type === 'restart').map((e) => e.agent), ['dev']);
});

test('Codex accounts: a link that is not https is dropped, and an error comes back as it is', async () => {
  await json('/api/host/poll', { timeout: 0 });
  const asked = json('/api/host/codex-accounts', { action: 'login', name: 'x' });
  const job = await nextJob('codex_account');
  await json(`/api/host/codex-account/${job.id}`, { ok: false, error: 'Codex is not installed on this computer', ...ACC('home', { name: 'x', url: 'javascript:alert(1)' }) });
  const r = await asked;
  assert.equal(r.ok, false); assert.equal(r.error, 'Codex is not installed on this computer');
  assert.equal(r.login.url, '');
});
