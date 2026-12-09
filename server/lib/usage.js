'use strict';
// usage: tokens and API-equivalent cost per agent, reported by the host helper from the CLIs own logs
// Its part of server.js; the names it uses from there come from ./shared (filled in by server.js before it loads this).
const {
  CLI_TOOLS, TZ, api, broadcast, cleanName, db, host, hostOnline, q, slugify, wrap,
} = require('./shared');

// ---------- usage: tokens and API-equivalent cost per agent, reported by the host helper from the CLIs' own logs ----------
db.exec(`CREATE TABLE IF NOT EXISTS usage (
  project TEXT NOT NULL, agent TEXT NOT NULL, cli TEXT NOT NULL, model TEXT NOT NULL, day TEXT NOT NULL,
  input INTEGER DEFAULT 0, cache_read INTEGER DEFAULT 0, cache_write INTEGER DEFAULT 0, output INTEGER DEFAULT 0,
  turns INTEGER DEFAULT 0, cost REAL, updated_at INTEGER NOT NULL,
  PRIMARY KEY (project, agent, cli, model, day));
  CREATE INDEX IF NOT EXISTS idx_usage_day ON usage(day);`);
const uq = {
  upsert: db.prepare(`INSERT INTO usage (project, agent, cli, model, day, input, cache_read, cache_write, output, turns, cost, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(project, agent, cli, model, day) DO UPDATE SET
    input = excluded.input, cache_read = excluded.cache_read, cache_write = excluded.cache_write, output = excluded.output,
    turns = excluded.turns, cost = excluded.cost, updated_at = excluded.updated_at`),
  since: db.prepare(`SELECT * FROM usage WHERE day >= ? ORDER BY day`),
  sinceProject: db.prepare(`SELECT * FROM usage WHERE day >= ? AND project = ? ORDER BY day`),
  msgBuckets: db.prepare(`SELECT room_id, created_at / 900000 AS b, COUNT(*) AS n FROM messages WHERE created_at >= ? AND sender_kind != 'system' GROUP BY room_id, b`),
};
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const dayOf = (ms) => dayFmt.format(new Date(ms));
let usageInfo = { prices_as_of: '', updated_at: 0 };
// each agent's context size at its latest call ("agent|project" -> tokens), read from the CLIs' logs by the host helper
const contexts = new Map();
api.post('/host/contexts', wrap((req) => {
  contexts.clear();
  for (const [k, v] of Object.entries(req.body?.contexts || {})) if (Number(v) > 0) contexts.set(String(k).toLowerCase(), Math.round(Number(v)));
  return { ok: true };
}));
function teamContexts(roomId, agents) {   // agent -> tokens, for this room's team
  const slug = roomId.replace(/^project:/, '').toLowerCase(), out = {};
  for (const a of agents) { const n = contexts.get(`${a.toLowerCase()}|${slug}`); if (n) out[a] = n; }
  return out;
}
api.post('/host/usage', wrap((req) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 50000) : [];
  const now = Date.now(), touched = new Set();
  const n = (x) => Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.round(Number(x) || 0)));
  db.exec('BEGIN');
  try {
    const sum = new Map();
    for (const r of rows) {
      const project = slugify(r.project || ''), day = String(r.day || '');
      let agent = cleanName(r.agent || '');
      const al = agent && q.getAlias.get(agent);   // sessions from before a rename carry the old name
      if (al) agent = al.target;
      const cli = CLI_TOOLS.includes(r.cli) ? r.cli : 'other';
      const model = String(r.model || '?').slice(0, 100);
      if (!project || !agent || !/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      const cost = r.cost === null || r.cost === undefined || !Number.isFinite(Number(r.cost)) ? null : Math.max(0, Number(r.cost));
      const k = [project, agent, cli, model, day].join('\0');
      const c = sum.get(k) || { project, agent, cli, model, day, input: 0, cache_read: 0, cache_write: 0, output: 0, turns: 0, cost: null };
      for (const f of ['input', 'cache_read', 'cache_write', 'output', 'turns']) c[f] += n(r[f]);
      if (cost !== null) c.cost = (c.cost || 0) + cost;
      sum.set(k, c);
    }
    for (const c of sum.values()) {
      uq.upsert.run(c.project, c.agent, c.cli, c.model, c.day, c.input, c.cache_read, c.cache_write, c.output, c.turns, c.cost, now);
      touched.add(c.project);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  usageInfo = { prices_as_of: String(req.body?.prices_as_of || '').slice(0, 20), updated_at: now };
  if (touched.size) broadcast({ type: 'usage', projects: [...touched] });
  return { ok: true, rows: rows.length };
}));
// GET /api/usage?room=project:<slug>|all&days=30  → totals, per agent, per model, per project, and a year of daily cells
api.get('/usage', wrap((req) => {
  const room = String(req.query.room || 'all');
  const slug = room === 'all' ? '' : slugify(room.replace(/^project:/, ''));
  const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 400);
  const today = dayOf(Date.now());
  const yearAgo = dayOf(Date.now() - 371 * 86400e3), from = dayOf(Date.now() - (days - 1) * 86400e3);
  const rows = slug ? uq.sinceProject.all(yearAgo, slug) : uq.since.all(yearAgo);
  const cells = {}, agents = {}, models = {}, projects = {};
  const totals = { input: 0, cache_read: 0, cache_write: 0, output: 0, tokens: 0, turns: 0, cost: 0, unpriced_tokens: 0, messages: 0 };
  for (const r of rows) {
    const tokens = r.input + r.cache_read + r.cache_write + r.output;
    const c = cells[r.day] || (cells[r.day] = { tokens: 0, cost: 0, turns: 0, messages: 0, agents: {} });
    c.tokens += tokens; c.cost += r.cost || 0; c.turns += r.turns;
    const ca = c.agents[r.agent] || (c.agents[r.agent] = { tokens: 0, cost: 0, turns: 0 });
    ca.tokens += tokens; ca.cost += r.cost || 0; ca.turns += r.turns;
    const isToday = r.day === today;
    const ak = `${r.project}\0${r.agent}`;
    const a = agents[ak] || (agents[ak] = { project: r.project, agent: r.agent, clis: new Set(), models: new Set(), tokens: 0, output: 0, turns: 0, cost: 0, unpriced: false, today_tokens: 0, today_cost: 0, last_day: '' });
    if (isToday) { a.today_tokens += tokens; a.today_cost += r.cost || 0; }
    if (r.day > a.last_day) a.last_day = r.day;
    if (r.day < from) continue;            // the rest only counts inside the chosen range
    a.clis.add(r.cli); a.models.add(r.model); a.tokens += tokens; a.output += r.output; a.turns += r.turns; a.cost += r.cost || 0;
    if (r.cost === null) a.unpriced = true;
    const m = models[`${r.cli}\0${r.model}`] || (models[`${r.cli}\0${r.model}`] = { cli: r.cli, model: r.model, tokens: 0, output: 0, cost: 0, priced: true });
    m.tokens += tokens; m.output += r.output; m.cost += r.cost || 0; if (r.cost === null) m.priced = false;
    const p = projects[r.project] || (projects[r.project] = { project: r.project, tokens: 0, cost: 0, turns: 0 });
    p.tokens += tokens; p.cost += r.cost || 0; p.turns += r.turns;
    for (const k of ['input', 'cache_read', 'cache_write', 'output', 'turns']) totals[k] += r[k];
    totals.tokens += tokens; totals.cost += r.cost || 0; if (r.cost === null) totals.unpriced_tokens += tokens;
  }
  // activity: chat messages (not system notices) per day
  for (const b of uq.msgBuckets.all(Date.now() - 371 * 86400e3)) {
    if (slug ? b.room_id !== `project:${slug}` : false) continue;
    const d = dayOf(b.b * 900000);
    const c = cells[d] || (cells[d] = { tokens: 0, cost: 0, turns: 0, messages: 0, agents: {} });
    c.messages += b.n;
    if (d >= from) totals.messages += b.n;
  }
  const r6 = (x) => Math.round(x * 1e6) / 1e6;
  for (const c of Object.values(cells)) { c.cost = r6(c.cost); for (const a of Object.values(c.agents)) a.cost = r6(a.cost); }
  return {
    room, days, from, today, tz: TZ, collecting: hostOnline() && !!host.info.usage, prices_as_of: usageInfo.prices_as_of, updated_at: usageInfo.updated_at,
    totals: { ...totals, cost: r6(totals.cost) }, cells,
    agents: Object.values(agents).map((a) => ({ ...a, clis: [...a.clis], models: [...a.models], cost: r6(a.cost), today_cost: r6(a.today_cost) })).sort((x, y) => y.tokens - x.tokens),
    models: Object.values(models).map((m) => ({ ...m, cost: r6(m.cost) })).sort((x, y) => y.tokens - x.tokens),
    projects: Object.values(projects).map((p) => ({ ...p, cost: r6(p.cost) })).sort((x, y) => y.tokens - x.tokens),
  };
}));
// today's figures per agent, for agent cards and the sidebar
api.get('/usage/agents', wrap(() => {
  const today = dayOf(Date.now());
  const out = {};
  for (const r of uq.since.all(today)) {
    const k = r.agent.toLowerCase();
    const a = out[k] || (out[k] = { project: r.project, tokens: 0, cost: 0, turns: 0, unpriced: false });
    a.tokens += r.input + r.cache_read + r.cache_write + r.output; a.cost += r.cost || 0; a.turns += r.turns;
    if (r.cost === null) a.unpriced = true;
  }
  return { today, agents: out };
}));

module.exports = { teamContexts };
