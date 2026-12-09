'use strict';
// docs viewer: the watcher lists the project docs folder and reads files on request
// Its part of server.js; the names it uses from there come from ./shared (filled in by server.js before it loads this).
const crypto = require('node:crypto');
const express = require('express');
const {
  MAX_FILE, UserError, api, broadcast, cleanFileName, mimeFor, normalizeRoomId, pushEvent, roomOf, watcherFor,
  watcherRecord, watchers, wrap,
} = require('./shared');

// ---------- docs viewer: the watcher lists the project's docs folder and reads files on request ----------
// The server never sees the project folder (it may run in Docker). The watcher posts the folder's file
// list (/watch/docs) and answers doc_read events with the file's bytes; files are cached by mtime.
const DOC_WAIT = 20000, DOC_MAX_FILES = 3000, DOC_CACHE_MAX = 64 * 1024 * 1024;
const docReads = new Map();   // request id -> { resolve, reject, timer }
const docCache = new Map();   // roomId \0 path -> { mtime, size, buf }
let docCacheBytes = 0;
function docsView(roomId) {
  const w = watcherFor(roomId);
  const d = watchers.get(roomId)?.docs || {};
  return { room_id: roomId, watching: !!w, listed: !!(w && d.at), dir: d.dir || '', tree: w ? d.tree || [] : [], error: d.error || '', truncated: !!d.truncated, at: d.at || 0 };
}
function dropDocCache(key) {
  const c = docCache.get(key);
  if (c) { docCacheBytes -= c.buf.length; docCache.delete(key); }
}
function cacheDoc(key, entry, buf) {
  dropDocCache(key);
  if (buf.length > DOC_CACHE_MAX / 4) return { ...entry, buf };
  for (const k of docCache.keys()) { if (docCacheBytes + buf.length <= DOC_CACHE_MAX) break; dropDocCache(k); }   // oldest first
  const c = { mtime: entry.mtime, size: entry.size, buf };
  docCache.set(key, c); docCacheBytes += buf.length;
  return c;
}
function readDocViaWatcher(roomId, rel) {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { docReads.delete(id); reject(Object.assign(new Error("the team's watcher did not send the file in time"), { status: 504 })); }, DOC_WAIT);
    docReads.set(id, { resolve, reject, timer });
    pushEvent(roomId, { type: 'doc_read', id, path: rel });
  });
}
function cleanDocDir(d) {
  const s = String(d || '').trim().replace(/\\/g, '/').replace(/\/+$/, '').replace(/^\.\//, '');
  if (!s || s === '.' || s.length > 200 || s.startsWith('/') || /^[A-Za-z]:/.test(s) || s.split('/').some((x) => x === '..' || x === '' || x.startsWith('.')))
    throw new UserError('use a folder inside the project, e.g. docs or documentation/specs (no .., no hidden folders)');
  return s;
}
api.post('/watch/docs', wrap((req) => {
  const roomId = normalizeRoomId(req.body.room);
  const w = watcherRecord(roomId);
  w.seen = Date.now();
  const tree = (Array.isArray(req.body.tree) ? req.body.tree : []).slice(0, DOC_MAX_FILES)
    .map((f) => ({ path: String(f?.path || '').slice(0, 500), size: Math.max(0, Number(f?.size) || 0), mtime: Number(f?.mtime) || 0 }))
    .filter((f) => f.path && !f.path.split('/').some((x) => x === '..' || x === ''));
  w.docs = { dir: String(req.body.dir || '').slice(0, 200), tree, error: String(req.body.error || '').slice(0, 300),
    truncated: !!req.body.truncated || (Array.isArray(req.body.tree) && req.body.tree.length > DOC_MAX_FILES), at: Date.now() };
  const live = new Map(tree.map((f) => [`${roomId}\0${f.path}`, f]));
  for (const [k, c] of [...docCache]) if (k.startsWith(roomId + '\0') && (!live.has(k) || live.get(k).mtime !== c.mtime || live.get(k).size !== c.size)) dropDocCache(k);
  broadcast({ type: 'docs', docs: docsView(roomId) });
  return { ok: true };
}));
api.put('/watch/docs/:id', express.raw({ type: () => true, limit: MAX_FILE }), wrap((req) => {
  const r = docReads.get(req.params.id);
  if (!r) throw new UserError('no such request (it may have timed out)');
  docReads.delete(req.params.id); clearTimeout(r.timer);
  r.resolve(Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0));
  return { ok: true };
}));
api.post('/watch/docs/:id/failed', wrap((req) => {
  const r = docReads.get(req.params.id);
  if (r) { docReads.delete(req.params.id); clearTimeout(r.timer); r.reject(Object.assign(new Error(String(req.body.error || 'could not read the file').slice(0, 300)), { status: 422 })); }
  return { ok: true };
}));
api.get('/rooms/:id/docs', wrap((req) => docsView(roomOf(req))));
// tell open Docs views when a team stops (its watcher goes quiet), so they don't show a stale list
setInterval(() => {
  for (const [roomId, w] of watchers) if (w.docs && !w.docs.gone && !watcherFor(roomId)) { w.docs.gone = true; broadcast({ type: 'docs', docs: docsView(roomId) }); }
}, 15000).unref();
api.get('/rooms/:id/docs/file', async (req, res) => {
  try {
    const roomId = roomOf(req);
    const v = docsView(roomId);
    if (!v.watching) return res.status(409).json({ error: "the team is not running, so its docs folder cannot be read (start it with tropa panel → 3)" });
    const rel = String(req.query.path || '');
    const entry = v.tree.find((f) => f.path === rel);
    if (!entry) return res.status(404).json({ error: `${rel || 'that file'} is not in the docs folder` });
    const key = `${roomId}\0${rel}`;
    let c = docCache.get(key);
    if (!c || c.mtime !== entry.mtime || c.size !== entry.size) c = cacheDoc(key, entry, await readDocViaWatcher(roomId, rel));
    const mime = mimeFor(rel);
    res.set({
      'Content-Type': /^text\//.test(mime) || mime === 'application/json' ? `${mime}; charset=utf-8` : mime,
      'Content-Disposition': `${req.query.download ? 'attachment' : 'inline'}; filename="${cleanFileName(rel).replace(/"/g, '')}"`,
      'X-Content-Type-Options': 'nosniff',
      // project files are untrusted content: no scripts, forms or same-origin access when opened directly
      'Content-Security-Policy': "default-src 'none'; img-src 'self' data: blob:; style-src 'unsafe-inline'; font-src data:; media-src 'self'; sandbox",
      'Cache-Control': 'no-store',
    });
    res.end(c.buf);
  } catch (e) {
    res.status(e.status || (e instanceof UserError ? 400 : 502)).json({ error: e.message });
  }
});
api.post('/rooms/:id/docs/dir', wrap((req) => {
  const roomId = roomOf(req);
  if (!watcherFor(roomId)) throw new UserError("the team is not running; change docs_dir in .agent_sync/settings.json instead");
  const dir = cleanDocDir(req.body.dir);
  pushEvent(roomId, { type: 'set_docs_dir', dir });
  return { ok: true, dir };
}));

module.exports = { docCache, dropDocCache };
