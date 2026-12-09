'use strict';
// transcripts: a room as Markdown or JSON
// Its part of server.js; the names it uses from there come from ./shared (filled in by server.js before it loads this).
const {
  TZ, UserError, api, normalizeRoomId, q, requireRoom, rowToMessage,
} = require('./shared');

// ---------- transcripts ----------
function stampParts(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const hour = parts.hour === '24' ? '00' : parts.hour;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${hour}:${parts.minute}` };
}
function stamp(ms) { const p = stampParts(ms); return `${p.date} ${p.time}`; }
function buildTranscript({ rooms, msgs, title, format }) {
  const now = Date.now();
  const byId = new Map(msgs.map((m) => [m.id, m]));
  const who = (m) => (m.sender_kind === 'human' ? `${m.sender} (human)` : m.sender);
  const people = [...new Set(msgs.filter((m) => m.sender_kind !== 'system').map(who))];
  const multiRoom = rooms.length > 1;
  if (format === 'json') {
    return JSON.stringify({ title, exported_at: new Date(now).toISOString(), timezone: TZ, rooms, messages: msgs }, null, 2);
  }
  if (format === 'txt') {
    const head = [`${title}`, `Exported ${stamp(now)} (${TZ}) · ${msgs.length} messages`, `Participants: ${people.join(', ') || '—'}`, ''];
    const body = msgs.map((m) => {
      const reply = m.reply_to ? ` (reply to #${m.reply_to})` : '';
      const room = multiRoom ? ` ${m.room_id}` : '';
      return `[#${m.id}${room} ${stamp(m.created_at)}] ${who(m)}${reply}:\n${m.content}`;
    });
    return head.concat(body.join('\n\n')).join('\n') + '\n';
  }
  // markdown (default)
  const out = [`# ${title}`, '', `Exported ${stamp(now)} (${TZ}) · ${msgs.length} messages  `, `Participants: ${people.join(', ') || '—'}`];
  if (!multiRoom && rooms[0]?.topic) out.push(`Topic: ${rooms[0].topic}`);
  let lastDay = '', lastRoom = '';
  for (const m of msgs) {
    const p = stampParts(m.created_at);
    if (p.date !== lastDay) { out.push('', `## ${p.date}`); lastDay = p.date; lastRoom = ''; }
    if (multiRoom && m.room_id !== lastRoom) { out.push('', `#### ${m.room_id}`); lastRoom = m.room_id; }
    if (m.sender_kind === 'system') { out.push('', `_${p.time} · ${m.content}_`); continue; }
    out.push('', `**${who(m)}** · ${p.time} · #${m.id}`);
    if (m.reply_to) {
      const parent = byId.get(m.reply_to);
      const snip = parent ? `${parent.sender}: ${parent.content.replace(/\s+/g, ' ').slice(0, 100)}` : '';
      out.push(`> ↩ reply to #${m.reply_to}${snip ? ` — ${snip}` : ''}`);
    }
    out.push('', m.content);
  }
  return out.join('\n') + '\n';
}
function sendTranscript(res, { rooms, msgs, title, slug, format }) {
  const fmt = ['md', 'txt', 'json'].includes(format) ? format : 'md';
  const types = { md: 'text/markdown', txt: 'text/plain', json: 'application/json' };
  const p = stampParts(Date.now());
  const filename = `tropa_${slug}_${p.date}_${p.time.replace(':', '')}.${fmt}`;
  res.set('Content-Type', `${types[fmt]}; charset=utf-8`);
  res.set('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(buildTranscript({ rooms, msgs: msgs.map(rowToMessage), title, format: fmt }));
}
api.get('/rooms/:id/transcript', (req, res) => {
  try {
    const room = requireRoom(normalizeRoomId(req.params.id));
    const label = room.id === 'general' ? '#general' : `#${room.project}`;
    sendTranscript(res, { rooms: [room], msgs: q.allMsgsRoom.all(room.id), title: `TropaAI transcript — ${label}`,
      slug: room.id.replace(':', '-'), format: req.query.format });
  } catch (e) {
    if (e instanceof UserError) return res.status(400).json({ error: e.message });
    console.error(e); res.status(500).json({ error: 'internal error' });
  }
});
api.get('/transcript', (req, res) => {
  try {
    sendTranscript(res, { rooms: q.listRooms.all(), msgs: q.allMsgs.all(), title: 'TropaAI transcript — all rooms',
      slug: 'all-rooms', format: req.query.format });
  } catch (e) { console.error(e); res.status(500).json({ error: 'internal error' }); }
});

module.exports = {  };
