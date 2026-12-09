// Claude accounts: run with `npm test` in server/. The page saves a setup token and switches accounts through the host
// helper (the token goes to the host, never back); a switch restarts the Claude agents of running teams.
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
  tmp = mkdtempSync(join(tmpdir(), 'tropa-cacc-'));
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

const ACC = (active) => ({ accounts: [{ name: 'work', masked: 'sk-ant-oat01…aaaa', active: active === 'work' },
  { name: 'personal', masked: 'sk-ant-oat01…bbbb', active: active === 'personal' }], override: null });
const watch = async () => (await json('/api/watch/poll', { room: 'project:acc', agents: ['lead', 'dev'], tmux_session: 'ai-acc', timeout: 0, caps: ['agent_options'],
  profiles: { lead: { tool: 'claude', options: {} }, dev: { tool: 'codex', options: {} } } })).events || [];

test('the page checks the name and the token before the host helper sees them', async () => {
  await json('/api/host/poll', { timeout: 0 });
  for (const body of [{ action: 'add', name: 'bad name', token: 'sk-ant-oat01-' + 'a'.repeat(30) }, { action: 'add', name: 'ok', token: 'short' }, { action: 'fly', name: 'ok' }])
    assert.equal((await req('/api/host/claude-accounts', body)).status, 400, JSON.stringify(body));
});

test('add an account, then switch: the Claude agents restart, the others do not', async () => {
  for (const name of ['lead', 'dev']) await json('/api/agents/register', { name, project: 'acc', tool: name === 'lead' ? 'claude' : 'codex' });
  await json('/api/host/poll', { timeout: 0, claude_accounts: ACC('work') });
  await watch();
  const token = 'sk-ant-oat01-' + 'b'.repeat(40);
  let asked = json('/api/host/claude-accounts', { action: 'add', name: 'personal', token });
  let job = await nextJob('claude_account');
  assert.deepEqual([job.action, job.name, job.token, job.use], ['add', 'personal', token, false]);
  assert.deepEqual(await json(`/api/host/claude-account/${job.id}`, { ok: true, ...ACC('work'), token: 'never echoed' }), { ok: true });
  let r = await asked;
  assert.equal(r.ok, true); assert.equal(r.token, undefined); assert.equal(JSON.stringify(r).includes('bbbbbbbb'), false);
  assert.deepEqual(r.restarted, { rooms: 0, agents: 0 });   // "work" is still in use: nothing restarts
  assert.deepEqual(await watch(), []);

  asked = json('/api/host/claude-accounts', { action: 'use', name: 'personal' });
  job = await nextJob('claude_account');
  assert.deepEqual([job.action, job.name, job.token], ['use', 'personal', undefined]);
  await json(`/api/host/claude-account/${job.id}`, { ok: true, ...ACC('personal') });
  r = await asked;
  assert.deepEqual(r.restarted, { rooms: 1, agents: 1 });
  assert.deepEqual((await watch()).filter((e) => e.type === 'restart').map((e) => e.agent), ['lead']);
  const host = await (await fetch(base + '/api/host')).json();
  assert.equal(host.claude_accounts.accounts.find((a) => a.active).name, 'personal');
});

test('a failure from the host helper comes back as it is', async () => {
  await json('/api/host/poll', { timeout: 0 });
  const asked = json('/api/host/claude-accounts', { action: 'use', name: 'nobody' });
  const job = await nextJob('claude_account');
  await json(`/api/host/claude-account/${job.id}`, { ok: false, error: 'no Claude account named nobody' });
  const r = await asked;
  assert.equal(r.ok, false); assert.equal(r.error, 'no Claude account named nobody');
});
