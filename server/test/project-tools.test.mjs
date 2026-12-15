// Tools for agents: run with `npm test` in server/. The page and the chat change a project's tools through the host
// helper; the agents that got a tool restart. An agent asks with request_tool and only the human can allow it.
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
const req = (path, body, k = key) => fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(k ? { 'x-tropa-key': k } : {}) }, body: JSON.stringify(body || {}) });
const json = async (path, body) => (await req(path, body)).json();
const get = async (path) => (await fetch(base + path)).json();
const ROOM = 'project%3Atl';
const CATALOG = [{ id: 'notion', name: 'Notion', summary: 'pages' }, { id: 'github', name: 'GitHub', summary: 'repos' }];
const poll = (extra) => json('/api/host/poll', { timeout: 0, tools: CATALOG, ...extra });

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'tropa-tools-'));
  port = await freePort(); base = `http://127.0.0.1:${port}`;
  srv = spawn(process.execPath, ['--no-warnings', join(here, '..', 'server.js')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: join(tmp, 'data'), TROPA_STATE: join(tmp, 'state'),
      TROPA_SECRET: '', HUMAN_NAME: 'tester' }, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/health')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
  key = readFileSync(join(tmp, 'state', `secret-${port}.key`), 'utf8').trim();
  await json('/api/rooms', { project: 'tl' });
  for (const name of ['lead', 'dev']) await json('/api/agents/register', { name, project: 'tl', tool: name === 'lead' ? 'claude' : 'codex' });
});
after(() => { srv?.kill(); rmSync(tmp, { recursive: true, force: true }); });

async function nextJob(type) {
  for (let i = 0; i < 50; i++) {
    const { jobs } = await json('/api/host/poll', { timeout: 1, tools: CATALOG });
    const j = (jobs || []).find((x) => x.type === type);
    if (j) return j;
  }
  throw new Error(`no ${type} job`);
}
const watch = async () => (await json('/api/watch/poll', { room: 'project:tl', agents: ['lead', 'dev'], tmux_session: 'ai-tl', timeout: 0, caps: ['agent_options'],
  profiles: { lead: { tool: 'claude', options: {} }, dev: { tool: 'codex', options: {} } } })).events || [];
const notes = async () => (await get(`/api/rooms/${ROOM}/messages`)).map((m) => m.content);
const mcp = async (args) => (await fetch(`${base}/mcp?agent=lead&project=tl`, { method: 'POST',
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'request_tool', arguments: { agent: 'lead', room: 'project:tl', ...args } } }) })).text();

test('changing the tools needs the key', async () => {
  assert.equal((await req(`/api/rooms/${ROOM}/tools`, { tools: [] }, '')).status, 401);
  assert.equal((await req(`/api/rooms/${ROOM}/tools`, { tools: 'all' })).status, 400);
});

test('the page reads and saves the tools through the host helper; the agents that changed restart', async () => {
  await poll(); await watch();
  const read = get(`/api/rooms/${ROOM}/tools`);
  let job = await nextJob('project_tools');
  assert.deepEqual([job.action, job.project], ['get', 'tl']);
  await json(`/api/host/project-tools/${job.id}`, { ok: true, tools: [], agents: [{ name: 'lead', tool: 'claude' }], catalog: CATALOG });
  assert.deepEqual((await read).agents, [{ name: 'lead', tool: 'claude' }]);

  const saved = json(`/api/rooms/${ROOM}/tools`, { tools: [{ id: 'notion', agents: ['lead'] }] });
  job = await nextJob('project_tools');
  assert.equal(job.action, 'set');
  assert.deepEqual(job.tools, [{ id: 'notion', agents: ['lead'] }]);
  await json(`/api/host/project-tools/${job.id}`, { ok: true, tools: [{ id: 'notion', name: 'Notion', agents: ['lead'] }], changed: ['lead'], catalog: CATALOG });
  assert.equal((await saved).ok, true);
  assert.deepEqual((await watch()).filter((e) => e.type === 'restart').map((e) => e.agent), ['lead']);
  assert.ok((await notes()).some((c) => c.includes('Tools now: Notion (`lead`)')));
});

test('an agent asks for a tool in chat; the human allows it', async () => {
  await poll();
  const out = await mcp({ tool: 'github', reason: 'open pull requests' });
  assert.match(out, /request #1\)/);
  let [r] = await get('/api/tool-requests?room=project:tl');
  assert.deepEqual([r.tool.id, r.agents, r.status], ['github', ['lead'], 'requested']);
  assert.ok((await notes()).some((c) => c.includes('@tropa approve tool 1')));
  assert.match(await mcp({ tool: 'github' }), /request #1\)/, 'the same request again returns the one waiting');

  const ok = json('/api/tool-requests/1/approve');
  let job = await nextJob('project_tools');
  assert.equal(job.action, 'get');
  await json(`/api/host/project-tools/${job.id}`, { ok: true, tools: [{ id: 'notion', name: 'Notion', agents: ['lead'] }], catalog: CATALOG });
  job = await nextJob('project_tools');
  assert.equal(job.action, 'set');
  assert.deepEqual(job.tools.map((t) => [t.id, t.agents]), [['notion', ['lead']], ['github', ['lead']]]);
  await json(`/api/host/project-tools/${job.id}`, { ok: true, tools: job.tools, changed: ['lead'], catalog: CATALOG });
  r = await ok;
  assert.equal(r.status, 'approved');
  assert.equal((await req('/api/tool-requests/1/approve')).status, 400, 'an answered request cannot be answered again');
});

test('a tool with no address is refused; the human can deny a request in chat', async () => {
  await poll();
  assert.match(await mcp({ tool: 'gmail' }), /claude\.ai connectors/);
  assert.match(await mcp({ tool: 'Acme', url: 'https://mcp.acme.example/mcp', agents: '*' }), /request #2\)/);
  await json(`/api/rooms/${ROOM}/messages`, { sender_kind: 'human', content: '@tropa deny tool 2' });
  for (let i = 0; i < 20; i++) {
    const r = (await get('/api/tool-requests?room=project:tl')).find((x) => x.id === 2);
    if (r.status === 'denied') { assert.equal(r.agents, '*'); assert.equal(r.tool.url, 'https://mcp.acme.example/mcp'); return; }
    await new Promise((ok) => setTimeout(ok, 100));
  }
  assert.fail('request 2 was not denied');
});

test('switching to your Claude sign-in restarts the Claude agents', async () => {
  const ACC = { accounts: [{ name: 'work', masked: 'sk-ant-oat01…aaaa', active: true }], override: null, mode: 'account' };
  await poll({ claude_accounts: ACC }); await watch();
  const asked = json('/api/host/claude-accounts', { action: 'use_login' });
  const job = await nextJob('claude_account');
  assert.equal(job.action, 'use_login');
  await json(`/api/host/claude-account/${job.id}`, { ok: true, accounts: [{ ...ACC.accounts[0], active: false }], override: null, mode: 'login' });
  const r = await asked;
  assert.deepEqual(r.restarted, { rooms: 1, agents: 1 });
  assert.deepEqual((await watch()).filter((e) => e.type === 'restart').map((e) => e.agent), ['lead']);
});
