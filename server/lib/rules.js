'use strict';
// Rules that the kit's Python code has too. tests/parity.json holds the cases; both test suites run them
// (server/test/parity.test.mjs and tests/test_parity.py), so a change here without the same change there fails.

const WAKE_DEFAULTS = { lead: '', wake: 'auto', wake_rules: 'smart', max_wakes_per_agent_per_hour: 0,
  cooldown_seconds: 20, debounce_seconds: 2, history_limit: 20, auto_approve: false,
  // new teammates asked for by the lead (request_agent): 'ask' the human, add them 'auto'matically, or 'off'.
  // In 'auto', at most auto_agents_per_hour are added on their own; past that, the request waits for the human.
  team_growth: 'ask', auto_agents_per_hour: 2,
  // new rooms asked for by the lead (request_room): 'ask' the human, create them 'auto'matically, or 'off'
  room_growth: 'ask',
  // automatic compaction (every CLI): a session past compact_at_k thousand tokens is compacted after a finished card,
  // or after compact_idle_min idle minutes (its prompt cache has expired by then). The lead is only asked.
  auto_compact: true, compact_at_k: 150, compact_idle_min: 10,
  // the lead removing teammates (remove_agents): done at once ('auto'), only with the human's OK ('ask'), or not allowed ('off')
  team_shrink: 'auto',
  // auto-heal: keep the room moving on its own. Wakes for an agent at its usage limit wait until it's back, a teammate
  // stands in for a lead at its limit, a quiet card in Doing gets a nudge, then a restart, then the lead; a room gone
  // quiet with unfinished cards gets the lead going again. The watcher tries an agent again once its limit resets and
  // interrupts a step that hangs. (The host helper restarts agents whose CLI stopped, auto-heal or not.)
  auto_heal: true,
  // Live code: the file each agent changes, shown next to its screen. '' = as in Settings (on unless turned off there), 'on', 'off'
  stream_code: '',
  // passing the lead "for today": who gets it back, and when (0 = for good)
  lead_back: '', lead_until: 0,
  // agents taken off work for now (out of credits, or by hand): { name: { since, why } }. Nothing is typed into them
  // until they're resumed; messages for them wait and are handed over then.
  paused_agents: {},
  // "needs attention" limits in minutes (0 = don't flag): quiet in Doing, waiting in Review, on an approval prompt, Blocked, idle with ready work
  attention: { doing_quiet: 15, review_wait: 45, approval_wait: 5, blocked_wait: 60, idle_ready: 20 } };

// "Thanks", "noted, standing by", "nothing needed from you": an agent's acknowledgement asks nothing of anyone.
// Waking the agent it mentions only gets an acknowledgement back, and the two keep each other busy.
// Kept narrow: short, no question, an acknowledgement phrase, and no request in it.
const ACK_RE = /\b(ok(ay)?|ack(nowledged)?|noted|thanks|thank you|thx|got it|will do|sounds good|understood|roger|copy that|standing by|on standby|stand(ing)? down|idle|no action (needed|required)|nothing (needed|to do|more|else|pending)|all (good|set|clear)|no (further )?(changes|updates|action))\b|👍|✅|🙏/i;
const ASK_RE = /\?|\b(please|can you|could you|would you|need you|needs? (your|you)|assign|review|test|fix|implement|start|do this|next step|todo|task #?\d|blocked|error|fail)/i;
function isAck(text) {
  const t = String(text || '').replace(/@[\w.-]+/g, '').replace(/[*_`>#-]/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > 0 && t.length <= 160 && ACK_RE.test(t) && !ASK_RE.test(t);
}

const AGENT_TOOLS = ['claude', 'codex', 'opencode', 'gemini', 'qwen', 'agy'];
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
function cleanAgentOptions(o, tool) {
  o = o && typeof o === 'object' ? o : {};
  const out = {};
  if (typeof o.auto_approve === 'boolean') out.auto_approve = o.auto_approve;
  if (o.resume === false) out.resume = false;
  if (tool === 'claude') {
    if (EFFORTS.includes(o.effort)) out.effort = o.effort;
    if (typeof o.fallback === 'string' && /^[A-Za-z0-9._:/@-]{1,100}$/.test(o.fallback) && !/^(ollama|openrouter)\//.test(o.fallback)) out.fallback = o.fallback;
    if (o.chrome === true) out.chrome = true;
  }
  if (tool === 'agy' && EFFORTS.includes(o.effort)) out.effort = o.effort;
  if (tool === 'codex' && o.sandbox === 'read-only') out.sandbox = 'read-only';
  return out;
}

module.exports = { WAKE_DEFAULTS, ACK_RE, ASK_RE, isAck, AGENT_TOOLS, EFFORTS, cleanAgentOptions };
