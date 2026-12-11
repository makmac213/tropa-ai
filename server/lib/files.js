'use strict';
// files: upload (human), share (agent), download, watcher sync
// Its part of server.js; the names it uses from there come from ./shared (filled in by server.js before it loads this).
const express = require('express');
const path = require('node:path');
const {
  ATT_DIR, FILES_DIR, MAX_FILE, UserError, api, attView, broadcast, cleanFileName, cleanName, cleanProjectPath,
  ensureRoom, mimeFor, normalizeRoomId, postMessage, pushEvent, qa, requireRoom, resolveAgent, roomOf, storeBlob,
  watcherSay, wrap, humanName,
} = require('./shared');

// ---------- files: upload (human), share (agent), download, watcher sync ----------
function shareFile({ room, agent, path: p, content, reply_to }) {
  const roomId = normalizeRoomId(room);
  requireRoom(roomId);
  const rel = cleanProjectPath(p);
  const name = cleanFileName(rel);
  const info = qa.insert.run(roomId, null, name, mimeFor(name), 0, '', rel, agent, 'agent', 0, 1, Date.now());
  const id = Number(info.lastInsertRowid);
  const msg = postMessage({ room: roomId, sender: agent, kind: 'agent', content: content || `📎 ${name}`, reply_to, attachments: [id] });
  pushEvent(roomId, { type: 'files' });   // wake the watcher so it uploads now
  return msg;
}
const rawBody = express.raw({ type: () => true, limit: MAX_FILE });
api.post('/rooms/:id/files', rawBody, wrap((req) => {
  const roomId = normalizeRoomId(req.params.id);
  ensureRoom(roomId);
  const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (!buf.length) throw new UserError('empty file');
  const name = cleanFileName(req.query.name);
  if (/^image\//.test(mimeFor(name)) && buf.length < 8) throw new UserError(`${name} is not a valid image`);
  const sender = cleanName(req.query.sender) || humanName();
  const info = qa.insert.run(roomId, null, name, mimeFor(name), buf.length, '', 'pending', sender, 'human', 0, 0, Date.now());
  const id = Number(info.lastInsertRowid);
  qa.setPath.run(`${ATT_DIR}/${id}-${name}`, id);
  storeBlob(id, buf, name);
  return attView(qa.get.get(id));
}));
api.get('/rooms/:id/files', wrap((req) => {
  const roomId = roomOf(req);
  if (req.query.pending) return qa.pendingSync.all(roomId).map(attView);
  return qa.forRoom.all(roomId, Math.min(Number(req.query.limit) || 200, 1000)).map(attView);
}));
api.post('/rooms/:id/share', wrap((req) => {
  const a = resolveAgent(req.body.agent);
  return shareFile({ room: req.params.id, agent: a.name, path: req.body.path, content: req.body.content, reply_to: req.body.reply_to });
}));
const INLINE = /^(image\/(png|jpeg|gif|webp|avif|svg\+xml)|application\/pdf|text\/(plain|markdown|csv|html|css|yaml)|application\/json|video\/|audio\/)/;
api.get('/files/:id', (req, res) => {
  const a = qa.get.get(Number(req.params.id));
  if (!a) return res.status(404).json({ error: 'not found' });
  if (!a.stored) return res.status(409).json({ error: a.error || 'not uploaded yet' });
  const inline = !req.query.download && INLINE.test(a.mime);
  res.set({
    'Content-Type': /^text\//.test(a.mime) || a.mime === 'application/json' ? `${a.mime}; charset=utf-8` : a.mime,
    'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${a.name.replace(/"/g, '')}"`,
    'X-Content-Type-Options': 'nosniff',
    // shared files are untrusted: render without scripts, forms or same-origin access
    'Content-Security-Policy': "default-src 'none'; img-src 'self' data: blob:; style-src 'unsafe-inline'; font-src data:; media-src 'self'; sandbox",
    'Cache-Control': 'private, max-age=31536000, immutable',
  });
  res.sendFile(path.join(FILES_DIR, String(a.id)));
});
function updatedAttachment(id) {
  const a = attView(qa.get.get(id));
  if (a) broadcast({ type: 'attachment', attachment: a });
  return a;
}
api.put('/watch/files/:id', rawBody, wrap((req) => {
  const a = qa.get.get(Number(req.params.id));
  if (!a) throw new UserError('not found');
  const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  storeBlob(a.id, buf, a.name);
  qa.synced.run(a.id);
  return updatedAttachment(a.id);
}));
api.post('/watch/files/:id/synced', wrap((req) => { qa.synced.run(Number(req.params.id)); return updatedAttachment(Number(req.params.id)); }));
api.post('/watch/files/:id/failed', wrap((req) => {
  qa.failed.run(String(req.body.error || 'failed').slice(0, 300), Number(req.params.id));
  const a = updatedAttachment(Number(req.params.id));
  if (a && a.uploader_kind === 'agent' && !a.auto) watcherSay(a.room_id, `@${a.uploader} could not share \`${a.path}\`: ${a.error}`);
  return a;
}));

module.exports = { shareFile, updatedAttachment };
