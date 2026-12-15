// TropaAI chat page (index.html loads this file at the end of <body>, so the page's elements exist).
(() => {
  const $ = (s) => document.querySelector(s);
  // one line-icon set for the whole page (no emoji standing in for icons)
  const HI = (d, extra = '') => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
  const HICON = {
    pin: HI('<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>'),
    chat: HI('<path d="M4 5h16v11H9l-5 4z"/>'),
    team: HI('<rect x="3" y="4" width="8" height="7" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="3" y="13" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/>'),
    tasks: HI('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    docs: HI('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'),
    usage: HI('<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>'),
    share: HI('<path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>'),
    skills: HI('<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/>'),
    download: HI('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    question: HI('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 1.7-2.5 2-2.5 3.5M12 17v.5"/>'),
    alert: HI('<path d="M12 3l9.5 17H2.5z"/><path d="M12 10v4M12 17v.5"/>'),
    bell: HI('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 21h4"/>'),
    bellOff: HI('<path d="M6 16V11a6 6 0 019.3-5M18 10.5V16l1.5 2H8"/><path d="M10 21h4M3 3l18 18"/>'),
    sun: HI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: HI('<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'),
    auto: HI('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 010 18z" fill="currentColor" stroke="none"/>'),
    gear: HI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
    clip: HI('<path d="M21 11.5l-8.6 8.6a5 5 0 01-7-7l8.6-8.6a3.3 3.3 0 014.7 4.7L10 17.9a1.7 1.7 0 01-2.4-2.4l8-8"/>'),
    up: HI('<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 012 2v4h5.5a2 2 0 012 2.3l-1.2 7A2 2 0 0117.3 20H7"/>'),
    down: HI('<path d="M17 13V4h3v9zM17 13l-4 8a2 2 0 01-2-2v-4H5.5a2 2 0 01-2-2.3l1.2-7A2 2 0 016.7 4H17"/>'),
    file: HI('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>'),
    image: HI('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
    folder: HI('<path d="M3 6a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>'),
    archive: HI('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>'),
    unarchive: HI('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M12 18v-6M9.5 14.5L12 12l2.5 2.5"/>'),
    chev: HI('<path d="M9 6l6 6-6 6"/>'),
    edit: HI('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    clock: HI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  };
  // TropaAI's own chat notes are written with emoji (and agents read them that way); the page shows them without
  const KEEP_GLYPH = new Set(['★']);
  const noEmoji = (t) => String(t).replace(/(?:\p{Extended_Pictographic}|\p{Regional_Indicator})\uFE0F?\u200D?/gu, (c) => (KEEP_GLYPH.has(c[0]) ? c : '')).replace(/(\S)[ \t]{2,}/g, '$1 ').replace(/^ /, '');
  const msgText = (m) => (m.sender_kind === 'system' ? noEmoji(m.content) : m.content);
  const ALL = '__all__';
  const USAGE = '__usage__';
  const state = {
    rooms: [], agents: [], human: '',
    current: localGet('airc.room') || 'general',
    messages: new Map(),      // roomId -> array (for ALL: merged)
    seen: JSON.parse(localGet('airc.seen') || '{}'), // roomId -> last seen id
    replyTo: null, searching: null,
    agentScope: localGet('airc.agentScope') || 'project',   // 'project' | 'all'
    showArchived: localGet('airc.showArchived') === '1',   // the projects list's Archived part is open
    view: ['team', 'usage', 'tasks', 'docs'].includes(localGet('airc.view')) ? localGet('airc.view') : 'chat',
    usage: { range: Number(localGet('airc.usageRange')) || 30, metric: localGet('airc.usageMetric') || 'tokens', data: null, key: '' },
    usageAgents: {},          // lowercase agent name -> today's { tokens, cost, turns }
    team: {},                 // roomId -> { watching, agents, panes, settings, tmux_session }
    teamLayout: localGet('airc.teamLayout') || 'auto',   // auto | 1 | 2 | 3 | graph
    graphSel: null,
    pending: [],              // composer attachments: { key, name, size, att, error }
    host: { connected: false },
    shares: [],               // public links (ngrok) — see /api/shares
    tasks: {},                // roomId -> [task] (task board)
    taskTab: localGet('airc.taskTab') === 'flow' ? 'flow' : 'board',
    questions: [],            // questions agents asked the human (open + answered in the last day)
    agentReqs: [],            // new teammates the lead asked for (request_agent)
    toolReqs: [],             // tools an agent asked for (request_tool): only the human allows them
    roomReqs: [],             // new rooms a lead asked for (create_room)
    rmReqs: [],               // removals waiting for the human's confirmation
    attention: {},            // roomId -> { items, notes, limits, watching } (needs attention)
    docs: {},                 // roomId -> { watching, dir, tree, error } (docs viewer)
    docOpen: {},              // roomId -> path of the doc being viewed
  };
  const projectOf = (id) => (id && id.startsWith('project:') ? id.slice(8) : null);
  function localGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function localSet(k, v) { try { localStorage.setItem(k, v); } catch {} }

  const api = async (path, opts = {}) => {
    const res = await fetch('/api' + path, { headers: { 'content-type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && data.auth) showConnNote();
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  };
  // a browser that doesn't hold the server's key yet (a new browser, a private window, or the first time after the
  // update that added it) can read but not act: say how to connect it, without any terminal step
  function showConnNote() {
    if ($('#connNote')) return;
    const el = document.createElement('div');
    el.id = 'connNote'; el.setAttribute('role', 'alert');
    el.innerHTML = `<b>Connect this browser to TropaAI.</b> Open TropaAI from its shortcut (on your desktop or in your apps), or run <code>tropa open</code>. Until then you can read, but not send or change anything. This keeps agents from acting as you.`;
    document.body.prepend(el); document.body.classList.add('conn-off');
  }
  fetch('/api/whoami').then((r) => r.json()).then((w) => { if (w && w.trusted === false) showConnNote(); }).catch(() => {});
  const myName = () => ($('#myName').value.trim() || state.human);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const roomLabel = (id) => id === ALL ? 'All activity' : id === USAGE ? 'Usage' : id === 'general' ? '#general' : '#' + id.replace(/^project:/, '');
  // Simple mode names a project in words: its topic when that's a short name ("Bakery website"), else "Bakery website" from bakery-website
  const projectTitle = (r) => { const tp = String(r?.topic || '').trim(); if (tp && tp.length <= 48 && !/\n/.test(tp)) return tp; const s = String(r?.project || r?.id || '').replace(/^project:/, '').replace(/[-_]+/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };

  function hslToRgb(h, s, l) {
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
  }
  function colorFor(name) {
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const hue = h % 360;
    for (let l = 42; l > 10; l -= 2) {                 // darken until white initials reach 4.6:1 (WCAG AA)
      const [r, g, b] = hslToRgb(hue, 0.58, l / 100);
      const L = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      if (1.05 / (0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2] + 0.05) >= 4.6) return `rgb(${r} ${g} ${b})`;
    }
    return `hsl(${hue} 58% 25%)`;
  }
  function fmtTime(ms) { return new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  function fmtDay(ms) {
    const d = new Date(ms), t = new Date();
    const y = new Date(); y.setDate(t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return 'Today';
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  }

  // tiny, safe markdown: code fences, inline code, bold, italics, links, lists, @mentions
  const COPY_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const CHECK_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function md(src) {
    const blocks = [];
    let s = src.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => { blocks.push(`<div class="cb"><pre><code>${esc(code.replace(/\n$/, ''))}</code></pre><button type="button" class="cb-copy" data-copy-code title="Copy" aria-label="Copy code">${COPY_SVG}</button></div>`); return `\u0000${blocks.length - 1}\u0000`; });
    s = esc(s);
    const inl = [];
    s = s.replace(/`([^`\n]+)`/g, (_, c) => { inl.push(`<code>${c}</code>`); return `\u0001${inl.length - 1}\u0001`; });
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
         .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, '$1<i>$2</i>')
         .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
         .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
         .replace(/(^|[\s(\[])#(\d{1,12})\b(?![\w-])/g, (m, pre, id, off, all) => (/\b(?:PRs?|pr|pull|[Ii]ssues?|[Tt]ickets?)\s*$/.test(all.slice(0, off + pre.length)) ? m
           : `${pre}<a href="#m${id}" class="mref" data-jump="${id}" title="Go to message #${id}">#${id}</a>`))
         .replace(/(^|[^\w&])@([A-Za-z0-9._-]{1,40})/g, (m, pre, n) => `${pre}<span class="at${n.toLowerCase() === myName().toLowerCase() ? ' at-me' : ''}">@${n}</span>`);
    // lists + paragraphs
    const lines = s.split('\n'); let out = ''; let list = null;
    for (const line of lines) {
      const ul = line.match(/^\s*[-*•]\s+(.*)/), ol = line.match(/^\s*(\d{1,9})[.)]\s+(.*)/);
      const kind = ul ? 'ul' : ol ? 'ol' : null;
      if (kind) {   // a numbered list keeps the number it was typed with ("2. …" shows as 2)
        if (list !== kind) { if (list) out += `</${list}>`; const n = ol ? parseInt(ol[1], 10) : 1; out += kind === 'ol' && n !== 1 ? `<ol start="${n}">` : `<${kind}>`; list = kind; }
        out += `<li>${ul ? ul[1] : ol[2]}</li>`; continue;
      }
      if (list) { out += `</${list}>`; list = null; }
      if (/^\u0000\d+\u0000$/.test(line.trim())) out += line.trim();
      else if (/^#{1,6}\s+/.test(line)) out += `<p class="md-h">${line.replace(/^#{1,6}\s+/, '')}</p>`;
      else if (line.trim()) out += `<p>${line}</p>`;
    }
    if (list) out += `</${list}>`;
    return out.replace(/\u0001(\d+)\u0001/g, (_, i) => inl[i]).replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
  }

  // archive: the project leaves the projects list (Archived, at its end, still has it); nothing else changes
  async function archiveProject(roomId, on) {
    const r = state.rooms.find((x) => x.id === roomId); if (!r) return;
    try {
      const res = await api(`/rooms/${encodeURIComponent(roomId)}/archive`, { method: 'POST', body: { archived: on } });
      Object.assign(r, res); renderSidebar(); renderRoomNote();
      const name = simple() ? projectTitle(r) : r.project;
      infoInline(on ? `Archived ${name}. It is under Archived at the end of the projects list${res.team_running ? '; its team is still running' : ''}.` : `${name} is back in the projects list.`);
    } catch (err) { alertInline(err.message); }
  }
  // ---------- sidebar ----------
  function renderSidebar() {
    renderRoomNote();   // the team may have just appeared (or gone)
    const btn = (id, label, extra = '') => {
      const r = state.rooms.find((x) => x.id === id);
      const u = r && id !== state.current ? (r.unread_live || 0) : 0;
      return `<button class="room ${id === state.current ? 'active' : ''} ${u ? 'unread' : ''}" data-room="${esc(id)}">
        <span class="hash">${id === ALL ? '≡' : id === USAGE ? '▦' : '#'}</span><span class="name">${esc(label)}</span>${u ? `<span class="badge">${u > 99 ? '99+' : u}</span>` : ''}${extra}</button>`;
    };
    $('#feeds').innerHTML = btn(ALL, 'All activity') + (simple() ? '' : btn(USAGE, 'Usage')) + btn('general', 'general');
    const projects = state.rooms.filter((r) => r.kind === 'project');
    const pbadges = (id) => { const nq = openQs(id).length, na = (state.attention[id]?.items || []).length;
      return `${nq ? `<span class="pb q" title="${nq} question${nq === 1 ? '' : 's'} waiting on you">${nq}?</span>` : ''}${na ? `<span class="pb a" title="${na} item${na === 1 ? '' : 's'} need attention">${na}!</span>` : ''}`; };
    const live = projects.filter((r) => !r.archived_at), archived = projects.filter((r) => r.archived_at);
    const pname = (r) => (simple() ? projectTitle(r) : r.project);
    const openArch = state.showArchived || archived.some((r) => r.id === state.current);
    $('#projects').innerHTML = (live.length ? live.map((r) => btn(r.id, pname(r), `${pbadges(r.id)}<span class="del ic" data-archive-project="${esc(r.id)}" title="Archive project (hide it from this list)" role="button" aria-label="Archive ${esc(pname(r))}">${HICON.archive}</span><span class="del" data-del-project="${esc(r.project)}" title="Delete project">×</span>`)).join('')
      : `<div class="agent"><span class="s" style="color:var(--muted)">${archived.length ? 'No projects outside the archive' : 'No project rooms yet'}</span></div>`)
      + (archived.length ? `<button type="button" class="arch-toggle" id="archToggle" aria-expanded="${openArch}">${HICON.chev}Archived <span class="mut">${archived.length}</span></button>`
        + (openArch ? `<div class="arch-list">${archived.map((r) => btn(r.id, pname(r), `<span class="del ic" data-unarchive-project="${esc(r.id)}" title="Unarchive (show it in the list again)" role="button" aria-label="Unarchive ${esc(pname(r))}">${HICON.unarchive}</span><span class="del" data-del-project="${esc(r.project)}" title="Delete project">×</span>`)).join('')}</div>` : '') : '');
    const proj = projectOf(state.current);
    const scoped = proj && state.agentScope === 'project';
    const list = scoped ? state.agents.filter((a) => (a.project || '').toLowerCase() === proj) : state.agents;
    const panes = (proj && state.team[state.current]?.panes) || {};
    const online = list.filter((a) => a.online).length;
    const working = list.filter((a) => panes[a.name]?.state === 'working').length;
    $('#secAgentsLabel').textContent = scoped ? 'Team' : 'Agents';
    $('#agentCount').textContent = !list.length ? '' : scoped ? `${list.length}${working ? ` · ${working} working` : ''}` : `${online}/${list.length} online`;
    $('#agentScope').hidden = !proj;
    $('#agentScope').textContent = scoped ? 'All agents' : 'This team';
    $('#agentScope').title = scoped ? 'Show agents from every project' : `Show only agents in ${proj}`;
    const dotCls = (a) => { const p = panes[a.name], st = p?.state; return p?.limit && st !== 'approval' ? 'lim' : st === 'working' ? 'busy' : st === 'approval' ? 'wait' : st === 'idle' ? (bgTasks(p) ? 'bg' : 'idle') : a.online ? 'on' : ''; };
    const isLead = (a) => !!proj && (a.project || '').toLowerCase() === proj && a.name.toLowerCase() === String(state.team[state.current]?.settings?.lead || '').toLowerCase();
    $('#agents').innerHTML = list.length ? list.map((a) => `
      <div class="agent" title="${esc([a.name, ...agentSummary(a, scoped ? panes[a.name] : null), a.description].filter(Boolean).join('\n'))}">
        <span class="dot ${dotCls(a)}"></span>${scoped ? `<span class="q-av">${sav(a.name, paneDot(panes[a.name]))}</span>` : ''}
        <div class="meta" data-edit-agent="${esc(a.name)}" role="button" tabindex="0" title="Wake, restart, clone or edit ${esc(a.name)}"><div class="n"><span class="nm">${esc(a.name)}</span>${isLead(a) ? '<span class="lead-tag">lead</span>' : ''}</div>
          ${scoped ? '' : a.project ? `<div class="s">${esc(a.project)}</div>` : ''}</div>
        <button class="x" data-edit-agent="${esc(a.name)}" title="Edit agent" aria-label="Edit agent">${HICON.edit}</button>
        <button class="x" style="margin-left:0" data-del-agent="${esc(a.name)}" title="Remove agent (click twice): stops it and moves its folder to agents/.removed/">×</button>
      </div>`).join('') : `<div class="agent"><span class="s" style="color:var(--muted)">${scoped ? `No agents in ${esc(proj)} yet` : 'No agents yet'}</span></div>`;
    renderRside();   // background tasks follow the same pane and status updates
    renderAdvTeam();
    if (typeof renderRail === 'function') renderRail();
  }

  // what an agent of this room is doing, in words: "Building the menu page · 4 min", "Asking you on its screen", "Idle 12 min"
  /** Taken off work in this room (out of credits, or by hand): { since, why } or null. */
  function pausedAg(room, n) {
    const p = state.team[room]?.settings?.paused_agents || {};
    const k = Object.keys(p).find((x) => x.toLowerCase() === String(n).toLowerCase());
    return k ? p[k] : null;
  }
  /** An agent's details in words, for its dialog and the team list's tooltip: [doing, CLI · model, usage today]. */
  function agentSummary(a, p) {
    const doing = p !== null ? (document.createRange().createContextualFragment(agentLine(a, p)).textContent || '').trim() : '';
    const u = state.usageAgents[String(a.name).toLowerCase()];
    return [doing, [a.provider, a.model].filter(Boolean).join(' · '), u?.tokens ? `${fmtTok(u.tokens)} tokens${u.cost ? ` · ${fmtUsd(u.cost)}` : ''} today` : ''].filter(Boolean);
  }
  function agentLine(a, p) {
    const pz = pausedAg(state.current, a.name);
    if (pz) return `<div class="s lim">Paused${pz.why ? ` · ${esc(pz.why)}` : ''}</div>`;
    if (!p) return `<div class="s">${esc(a.last_seen ? 'not running · seen ' + fmtTime(a.last_seen) : 'not running')}</div>`;
    const mins = Math.max(0, Math.round((Date.now() - (p.changed_at || Date.now())) / 60e3));
    if (p.state === 'approval') return '<div class="s warn">Needs your OK</div>';
    if (p.limit) return `<div class="s lim">${esc(limitLabel(p))}</div>`;
    if (paneMenu(p.text)) return '<div class="s warn">Asking you on its screen</div>';
    if (p.state === 'working') { const w = workingFor(state.current, a.name); return `<div class="s now">${esc([a.status || paneActivity(p.text) || 'Working', w ? `${w} min` : ''].filter(Boolean).join(' · '))}</div>`; }
    if (bgTasks(p)) return `<div class="s">Running ${esc(bgTasks(p))}</div>`;
    return `<div class="s">${mins >= 1 ? `Idle ${mins < 60 ? `${mins} min` : `${Math.round(mins / 60)} h`}` : 'Idle'}</div>`;
  }
  // ---------- messages ----------
  // a project room with no team at all: every project room keeps at least its lead orchestrator
  function renderRoomNote() {
    const el = $('#roomNote'), slug = projectOf(state.current);
    const t = state.team[state.current];
    const none = !!slug && !state.searching && state.view === 'chat' && !t?.watching && !(t?.agents || []).length
      && !state.agents.some((a) => (a.project || '').toLowerCase() === slug.toLowerCase()) && !state.addingLead?.[slug];
    const paused = !!slug && !none && t?.settings?.wake === 'paused' && !state.searching;
    const arch = !!slug && !state.searching && state.rooms.find((r) => r.id === state.current)?.archived_at;
    if (arch) {
      el.hidden = false;
      el.innerHTML = `<span class="t"><b>This project is archived.</b> It is hidden from the projects list; everything in it is kept${paused ? ', and the room is paused' : ''}.</span>
        <button type="button" class="tbtn pri" data-unarchive-project="${esc(state.current)}">Unarchive</button>`;
      return;
    }
    el.hidden = !none && !paused;
    if (paused) {
      el.innerHTML = `<span class="t"><b>This room is paused.</b> Nothing wakes the agents, and the watcher does not nudge them. Your messages are kept; the lead catches up when you resume.</span>
        <button type="button" class="tbtn pri" data-resume>Resume</button>`;
      return;
    }
    if (!none) return;
    const base = parentBase();
    el.innerHTML = `<span class="t"><b>This room has no team yet.</b> Every project room has a lead that runs it. Add one in a new folder <code>${esc(base)}/${esc(slug)}</code>, or in a folder you already have.</span>
      <button type="button" class="tbtn pri" data-addlead ${state.host?.connected ? '' : 'disabled title="Start TropaAI\'s helper first (tropa start)"'}>Add a lead</button>
      <button type="button" class="tbtn" data-addlead-folder>Use a folder I already have…</button>`;
  }
  document.addEventListener('click', async (e) => {
    const slug = projectOf(state.current); if (!slug) return;
    if (e.target.closest('[data-resume]')) { setPaused(false); return; }
    if (e.target.closest('[data-addlead]')) {
      const b = e.target.closest('[data-addlead]'); b.disabled = true; b.textContent = 'Adding the lead…';
      (state.addingLead ||= {})[slug] = true;
      try {
        const room = state.rooms.find((r) => r.id === state.current);
        await api('/projects', { method: 'POST', body: { name: room?.topic || slug, slug, folder: slug, topic: room?.topic || slug, brief: '', agents: [], parent: newParent() || undefined,
          kickoff: `@lead You are the lead of this room. Say hi to ${state.human || 'the human'} in one line and ask what this project is about.`,
          tools: [], design_system: '', git: true, auto_approve: false, start: true, trust: true, keys: {} } });
      } catch (err) { delete state.addingLead[slug]; renderRoomNote(); alertInline(err.message); }
      renderRoomNote(); return;
    }
    if (e.target.closest('[data-addlead-folder]')) {
      if (simple()) { openBuild(); bt.teamId = ''; btPick(''); bt.name = slug; bt.where = 'existing'; renderBuild(); }
      else { await openNewProject(); setPreset(''); $('#npName').value = slug; document.querySelector('input[name="npMode"][value="existing"]').checked = true; applyMode(); }
    }
  });
  // keep the sidebar's top as tall as the header (see .side-head)
  const syncHead = () => { const h = $('main > header')?.getBoundingClientRect().height; if (h) document.documentElement.style.setProperty('--hh', `${h}px`); };
  if (window.ResizeObserver) new ResizeObserver(syncHead).observe($('main > header'));
  // passing the lead: the Make lead buttons, /lead, and the window that asks who and for how long
  async function setLeadTo(agent, today) {
    try {
      const r = await api(`/rooms/${encodeURIComponent(state.current)}/lead`, { method: 'POST', body: { agent, today } });
      if (!r.changed) infoInline(`${agent} already leads this room.`);
      return true;
    } catch (e) { alertInline(e.message); return false; }
  }
  function openLeadDlg(name) {
    const t = state.team[state.current] || {}, cur = String(t.settings?.lead || '');
    const names = [...new Set([...(t.agents || []), ...state.agents.filter((a) => (a.project || '').toLowerCase() === projectOf(state.current)).map((a) => a.name)])].filter((n) => n.toLowerCase() !== cur.toLowerCase());
    if (!names.length) { infoInline('There is no other agent on this team to lead it.'); return; }
    $('#leadPick').innerHTML = names.map((n) => { const p = t.panes?.[n]; return `<option value="${esc(n)}" ${n.toLowerCase() === String(name).toLowerCase() ? 'selected' : ''}>${esc(n)}${p?.limit ? ' · at its limit' : p?.state === 'working' ? ' · working' : ''}</option>`; }).join('');
    const lim = cur && t.panes?.[cur]?.limit;
    $('#leadDlgNow').textContent = cur ? `${cur} leads it now${lim ? ` (${limitLabel(t.panes[cur])})` : ''}. The new lead gets the messages that name nobody, and is told to catch up and take over.` : 'Nobody leads it now.';
    $('#leadErr').textContent = '';
    $('#leadToday').hidden = !cur;
    $('#leadDlg').showModal();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-mklead]'); if (b) { e.preventDefault(); openLeadDlg(b.dataset.mklead); } });
  $('#leadCancel').addEventListener('click', () => $('#leadDlg').close());
  for (const [id, today] of [['#leadToday', true], ['#leadForGood', false]]) {
    $(id).addEventListener('click', async () => { const b = $(id); b.disabled = true; const ok = await setLeadTo($('#leadPick').value, today); b.disabled = false; if (ok) $('#leadDlg').close(); });
  }
  function renderAdvTeam() {   // the team's faces in the header, ringed by state; a click opens the Team view
    const b = $('#advTeam'); if (!b) return;
    const proj = projectOf(state.current), t = state.team[state.current] || {};
    const ags = t.agents || [];
    b.hidden = simple() || !proj || !!state.searching || !ags.length;
    if (b.hidden) return;
    const st = (n) => paneDot(t.panes?.[n]);
    const order = [...ags].sort((x, y) => ['wait', 'lim', 'busy', 'bg', ''].indexOf(st(x)) - ['wait', 'lim', 'busy', 'bg', ''].indexOf(st(y)));
    const busy = ags.filter((n) => st(n) === 'busy').length, need = ags.filter((n) => st(n) === 'wait').length;
    const words = { busy: 'working', wait: 'needs you', lim: 'at its limit', bg: 'running a long task', '': 'idle' };
    b.innerHTML = order.slice(0, 5).map((n) => `<span class="f ${st(n)}" style="background:${colorFor(n)}">${esc(avInitials(n))}</span>`).join('')
      + (ags.length > 5 ? `<span class="more">+${ags.length - 5}</span>` : '')
      + `<span class="lbl">${[busy ? `${busy} working` : '', need ? `${need} need${need === 1 ? 's' : ''} you` : ''].filter(Boolean).join(' · ') || 'all idle'}</span>`;
    b.title = order.map((n) => `${n}: ${words[st(n)]}`).join('\n');
    b.setAttribute('aria-label', `Team: ${order.map((n) => `${n} ${words[st(n)]}`).join(', ')}. Open the Team view.`);
  }
  function renderHeader() {
    renderRoomNote();
    const r = state.rooms.find((x) => x.id === state.current);
    $('#roomTitle').textContent = state.searching ? `Search: “${state.searching}”` : simple() && projectOf(state.current) ? projectTitle(r) : roomLabel(state.current);
    $('#roomTopic').textContent = state.searching ? '' : state.current === ALL ? 'Every room, newest at the bottom' : (r?.topic || '');
    const proj = projectOf(state.current), views = !!proj && !state.searching && !simple();
    // the views as tabs, each with its icon (and a count where one helps)
    $('#viewTabs').hidden = !views;
    document.body.classList.toggle('tabs-on', views);
    const open = (state.tasks[state.current] || []).filter((t) => t.status !== 'done').length;
    const nAgents = (state.team[state.current]?.agents || []).length;
    for (const [id, v, label, n] of [['#chatBtn', 'chat', 'Chat', 0], ['#teamBtn', 'team', 'Team', nAgents], ['#tasksBtn', 'tasks', 'Tasks', open], ['#docsBtn', 'docs', 'Docs', 0], ['#usageBtn', 'usage', 'Usage', 0]]) {
      const b = $(id), on = !!proj && state.view === v;
      b.hidden = !views; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); b.removeAttribute('aria-pressed');
      b.innerHTML = `${HICON[v]}${label}${n ? `<span class="n">${n}</span>` : ''}`;
    }
    renderTeamPower(views);
    $('#skillsBtn').hidden = !proj || !!state.searching;
    $('#skillsBtn').className = 'dl-btn ic'; $('#skillsBtn').innerHTML = HICON.skills; $('#skillsBtn').setAttribute('aria-label', 'Skills');
    const oq = openQs(state.current).length, dq = state.questions.filter((q) => q.room_id === state.current && q.status !== 'open').length;
    $('#askBtn').hidden = !proj || !!state.searching || (!oq && !dq && !state.qOpen);
    $('#askBtn').classList.add('lab'); $('#askBtn').innerHTML = `${HICON.question}<span class="t">Questions${oq ? ' · ' : ''}</span>${oq || ''}`; $('#askBtn').setAttribute('aria-label', oq ? `Questions: ${oq} waiting` : 'Questions');
    $('#askBtn').classList.toggle('hot', !!oq); $('#askBtn').classList.toggle('on', !!state.qOpen);
    const na = (state.attention[state.current]?.items || []).length;
    $('#attnBtn').hidden = !proj || !!state.searching || !na;
    $('#attnBtn').classList.add('lab'); $('#attnBtn').innerHTML = `${HICON.alert}<span class="t">Attention · </span>${na}`; $('#attnBtn').setAttribute('aria-label', `Needs attention: ${na}`);
    $('#dlBtn').parentElement.hidden = state.current === USAGE;
    $('#dlBtn').className = 'dl-btn ic'; $('#dlBtn').innerHTML = HICON.download; $('#dlBtn').setAttribute('aria-label', 'Download the transcript');
    if (state.current === USAGE && !state.searching) $('#roomTopic').textContent = 'Tokens and API-equivalent cost for every project';
    const liveShares = proj ? state.shares.filter((x) => x.room_id === state.current && ['online', 'starting', 'requested'].includes(x.status)) : [];
    $('#shareBtn').hidden = !proj || !!state.searching;
    $('#shareBtn').classList.toggle('live', liveShares.some((x) => x.status === 'online'));
    $('#shareBtn').className = `dl-btn ${liveShares.length ? 'lab' : 'ic'}${liveShares.some((x) => x.status === 'online') ? ' live' : ''}`;
    $('#shareBtn').innerHTML = liveShares.length ? `${HICON.share}Shared · ${liveShares.length}` : HICON.share; $('#shareBtn').setAttribute('aria-label', liveShares.length ? `Shared links: ${liveShares.length}` : 'Share a public link');
    const readOnly = state.current === ALL || !!state.searching;
    $('#input').placeholder = readOnly ? 'Read-only view — pick a room to post (slash commands still work)' : `Message ${roomLabel(state.current)}`;
    $('#secProjectsLabel').textContent = simple() ? 'Your projects' : 'Projects';
    renderAdvTeam();
    renderSimpleHeader();
  }


  function msgHtml(m, prev, showRoom) {
    // a slash command you ran, and the agent's answer (the watcher posts both): shown as you asking and the agent answering
    if (m.sender_kind === 'system' && /^⌨️ /.test(m.content)) {
      const ask = SLASH_ASK.exec(m.content), ans = !ask && SLASH_ANS.exec(m.content);
      if (ask) m = { ...m, sender: ask[1], sender_kind: 'human', content: `\`${ask[3]}\` → ${ask[2]}` };
      else if (ans) m = { ...m, sender: ans[1], sender_kind: 'agent', content: `*Answer to* \`${ans[2]}\`\n\n${ans[3].replace(/^\s*→\s*/, '').trim() || 'Nothing new on its screen yet.'}` };
    }
    const cont = prev && prev.sender === m.sender && prev.room_id === m.room_id && m.created_at - prev.created_at < 5 * 60e3 && !m.reply_to;
    const me = myName().toLowerCase();
    const mentioned = m.sender.toLowerCase() !== me && (m.mentions || []).some((n) => n === me || n === 'all' || n === 'here');
    const parent = m.reply_to ? findMsg(m.reply_to) : null;
    const kind = m.sender_kind;
    const initials = kind === 'system' ? 'T' : m.sender.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
    const bg = kind === 'human' ? 'var(--fill-warn)' : kind === 'system' ? 'var(--idle)' : colorFor(m.sender);
    const fg = kind === 'human' ? 'var(--on-warn)' : '#fff';
    const oq = state.questions.find((q) => q.message_id === m.id && q.status === 'open');
    const slashMsg = kind === 'system' && /^⌨️ /.test(m.content);   // a slash command you ran, and the agent's answer: part of the conversation
    return `<div class="msg ${cont ? 'cont' : ''} ${mentioned ? 'mention' : ''} ${oq ? 'q-open' : ''} ${slashMsg ? 'slash' : ''} k-${kind}" id="m${m.id}" data-id="${m.id}">
      <div class="avatar" style="background:${bg};color:${fg}">${kind === 'system' ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/></svg>' : esc(initials)}</div>
      <div>
        ${cont ? pinTag(m) : `<div class="head"><span class="who k-${kind}">${esc(kind === 'system' ? 'TropaAI' : m.sender)}</span>${kind === 'human' ? '' : agentTag(m.sender)}${mentioned ? '<span class="foryou">For you</span>' : ''}
          ${showRoom ? `<span class="roomtag" data-room="${esc(m.room_id)}">${esc(roomLabel(m.room_id))}</span>` : ''}
          <span class="time" title="${new Date(m.created_at).toLocaleString()}">${fmtTime(m.created_at)}</span><a href="#m${m.id}" class="rid" data-jump="${m.id}" title="Message #${m.id}">#${m.id}</a>${pinMark(m)}</div>`}
        ${m.reply_to ? `<div class="quote" data-jump="${m.reply_to}">↩ ${parent ? `<b>${esc(parent.sender)}</b>: <span class="qtext">${esc(parent.content.slice(0, 140))}</span>` : `#${m.reply_to}`}</div>` : ''}
        <div class="body">${md(msgText(m))}${kind === 'system' && !mentioned && !slashMsg ? `<span class="stime">${fmtTime(m.created_at)}</span>` : ''}</div>${rxHtml(m)}${attsHtml(m)}${shareActs(m)}${agentReqActs(m)}${toolReqActs(m)}${roomReqActs(m)}${rmReqActs(m)}${screenQ(m)}${oq ? `${oq.options?.length ? `<div class="mq">${oq.options.map((o, i) => `<button type="button" class="qopt ${i + 1 === oq.recommended ? 'rec' : ''}" data-qans="${oq.id}" data-ans="${esc(`${i + 1}. ${o}`)}">${esc(o)}${i + 1 === oq.recommended ? ' <span class="mut">· suggested</span>' : ''}</button>`).join('')}</div>` : ''}<button type="button" class="qbadge" data-openq="${oq.id}">Waiting on you · ${agoShort(oq.created_at)} · ${oq.options?.length ? 'other answer' : 'answer'}</button>` : ''}
      </div>
      ${actsHtml(m)}
    </div>`;
  }
  // the watcher's "waiting on a question in its terminal": the answers as buttons while it's still on screen
  function screenQ(m) {
    const w = m.sender_kind === 'system' && /`([\w.-]+)` is waiting on a question in its terminal/.exec(m.content); if (!w) return '';
    const t = state.team[m.room_id] || {}, n = (t.agents || []).find((x) => x.toLowerCase() === w[1].toLowerCase());
    const menu = n && paneMenu(t.panes?.[n]?.text);
    return menu ? menuButtons(n, menu) : '';
  }
  function actsHtml(m) {
    return `<div class="actions"><button data-react="up" data-rxmsg="${m.id}" class="${myRx(m) === 'up' ? 'on' : ''}" title="Approve${m.sender_kind === 'agent' ? `: tells ${esc(m.sender)} to continue` : ''}" aria-label="Thumbs up">${HICON.up}</button><button data-react="down" data-rxmsg="${m.id}" class="${myRx(m) === 'down' ? 'on' : ''}" title="Disapprove${m.sender_kind === 'agent' ? `: tells ${esc(m.sender)} to stop` : ''}" aria-label="Thumbs down">${HICON.down}</button><button data-read="${m.id}" class="${tts.current === m.id ? 'on' : ''}">${tts.current === m.id ? 'Stop' : 'Read'}</button><button data-reply="${m.id}">Reply</button><button data-pin="${m.id}"${m.pinned_at ? ' data-unpin class="on"' : ''} title="${m.pinned_at ? 'Unpin' : 'Pin it to re-read later (it stays in the side panel)'}">${m.pinned_at ? 'Unpin' : 'Pin'}</button><button data-copy="${m.id}">Copy</button><button data-del="${m.id}">Delete</button></div>`;
  }
  // 👍 / 👎: a quick approve or disapprove. An agent whose message you react to is told; on its question, it's the answer.
  const myRx = (m) => (m.reactions || []).find((r) => r.who.toLowerCase() === myName().toLowerCase())?.kind || '';
  function rxHtml(m) {
    const rs = m.reactions || []; if (!rs.length) return '';
    const mine = myRx(m);
    return `<div class="rx">${['up', 'down'].map((k) => { const who = rs.filter((r) => r.kind === k).map((r) => r.who); if (!who.length) return '';
      return `<button type="button" class="rx-chip ${mine === k ? 'mine' : ''}" data-react="${k}" data-rxmsg="${m.id}" title="${esc(who.join(', '))}${mine === k ? ' (click to take yours back)' : ''}">${k === 'up' ? HICON.up : HICON.down} ${esc(who.join(', '))}</button>`; }).join('')}</div>`;
  }
  async function react(id, kind) {
    const m = [...state.messages.values()].flat().find((x) => x.id === id);
    const next = m && myRx(m) === kind ? '' : kind;   // the same thumb again takes it back
    try { await api(`/messages/${id}/react`, { method: 'POST', body: { kind: next, by: myName() } });
      if (next && m?.sender_kind === 'agent') infoInline(next === 'up' ? `${m.sender} is told to continue.` : `${m.sender} is told to stop.`); }
    catch (err) { alertInline(err.message); }
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-react][data-rxmsg]'); if (b) react(Number(b.dataset.rxmsg), b.dataset.react); });
  function rmReqActs(m) {
    if (m.sender !== 'tropa' || !/@tropa confirm remove \d+/.test(m.content)) return '';
    const r = state.rmReqs.find((x) => x.message_id === m.id);
    if (!r) return '';
    if (r.status !== 'requested') return `<div class="sh-acts"><span class="sub">${r.status === 'confirmed' ? '✓ removed' : '↩ kept'}</span></div>`;
    return `<div class="sh-acts"><button class="danger" data-rmreq-confirm="${r.id}">Remove ${r.names.length > 1 ? r.names.length + ' agents' : '@' + esc(r.names[0])}</button><button data-rmreq-cancel="${r.id}">Keep</button></div>`;
  }
  function roomReqActs(m) {   // a lead asked to start a new room (create_room)
    if (m.sender !== 'tropa') return '';
    const hit = String(m.content).match(/@tropa approve room (\d+)/);
    const r = hit && state.roomReqs.find((x) => x.id === Number(hit[1]) && x.message_id === m.id);
    if (!r) return '';
    if (r.status !== 'requested') return `<div class="sh-acts"><span class="sub">${r.status === 'created' ? `✓ created <button type="button" class="lnk" data-room="project:${esc(r.slug)}">#${esc(r.slug)}</button>` : '✗ denied'}</span></div>`;
    return `<div class="sh-acts"><button class="ok" data-rreq-approve="${r.id}">Start #${esc(r.slug)}</button><button data-rreq-deny="${r.id}">Deny</button></div>`;
  }
  function toolReqActs(m) {
    if (m.sender !== 'tropa') return '';
    const hit = String(m.content).match(/@tropa approve tool (\d+)/);
    const r = hit && state.toolReqs.find((x) => x.id === Number(hit[1]) && x.message_id === m.id);
    if (!r) return '';
    if (r.status !== 'requested') return `<div class="sh-acts"><span class="sub">${r.status === 'approved' ? '✓ allowed' : '✗ denied'}</span></div>`;
    return `<div class="sh-acts"><button class="ok" data-treq-approve="${r.id}">Allow ${esc(r.tool.name)}</button><button data-treq-deny="${r.id}">Deny</button></div>`;
  }
  function agentReqActs(m) {
    if (m.sender !== 'tropa') return '';
    const hit = String(m.content).match(/@tropa approve agent (\d+)/);
    const r = hit && state.agentReqs.find((x) => x.id === Number(hit[1]) && x.message_id === m.id);   // ids restart with the server
    if (!r) return '';
    if (r.status !== 'requested') return `<div class="sh-acts"><span class="sub">${r.status === 'approved' ? '✓ approved' : '✗ denied'}</span></div>`;
    return `<div class="sh-acts"><button class="ok" data-areq-approve="${r.id}">Add @${esc(r.agent.name)}</button><button data-areq-edit="${r.id}">Change…</button><button data-areq-deny="${r.id}">Deny</button></div>`;
  }
  function shareActs(m) {
    if (m.sender !== 'tropa') return '';
    const hit = String(m.content).match(/@tropa approve share (\d+)/);
    const sh = hit && state.shares.find((x) => x.id === Number(hit[1]));
    if (!sh || sh.status !== 'requested') return '';
    return `<div class="sh-acts"><button class="ok" data-share-approve="${sh.id}">Approve link</button><button data-share-deny="${sh.id}">Deny</button></div>`;
  }
  const fmtSize = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
  const fileIcon = (mime) => (/^image\//.test(mime) ? HICON.image : HICON.file);
  function attsHtml(m) {
    const list = m.attachments || [];
    if (!list.length) return '';
    const inProject = String(m.room_id || '').startsWith('project:');
    return `<div class="atts">${list.map((a) => {
      if (!a.stored) return `<span class="att ${a.error ? 'failed' : 'pending'}" title="${esc(a.path)}">${a.error ? HICON.alert : HICON.clock} ${esc(a.name)} <small>${a.error ? esc(a.error) : `waiting for ${esc(a.uploader)}'s upload…`}</small></span>`;
      const where = !inProject ? 'stored on the chat server' : a.error ? `not saved in the project: ${a.error}` : a.synced ? `in the project: ${a.path}` : `copying into the project (${a.path})…`;
      if (a.is_image) return `<a class="att img" href="${a.url}" target="_blank" rel="noopener" title="${esc(where)}"><img src="${a.url}" alt="${esc(a.name)}" loading="lazy"><span>${a.synced || !inProject ? '' : 'copying · '}${esc(a.name)} · ${fmtSize(a.size)}</span></a>`;
      return `<a class="att file" href="${a.url}" target="_blank" rel="noopener" title="${esc(isSheet(a.name) ? 'Open as a spreadsheet · ' + where : where)}"${isSheet(a.name) ? ` data-sheet="${esc(a.name)}"` : ''}>${fileIcon(a.mime)} <b>${esc(a.name)}</b> <small>${fmtSize(a.size)}${a.synced || !inProject ? '' : ' · copying'}</small></a>`;
    }).join('')}</div>`;
  }
  function agentTag(name) {
    const a = state.agents.find((x) => x.name.toLowerCase() === String(name).toLowerCase());
    if (!a || !(a.provider || a.model)) return '';
    const label = [a.provider, a.model].filter(Boolean).join(' · ');
    return `<span class="ptag" title="${esc(label)}">${esc(label)}</span>`;
  }
  // Go to a message by its number: in this room, an older part of it, or another room
  async function jumpToMsg(id) {
    const flash = () => { const el = document.getElementById('m' + id); if (!el) return false;
      el.scrollIntoView({ block: 'center' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); return true; };
    if (!state.searching && flash()) return;
    let m;
    try { m = await api(`/messages/${id}`); } catch (err) { alertInline(err.message); return; }
    if (state.searching) { const el = $('#search'); el.value = ''; state.searching = null; }
    if (state.current !== m.room_id && state.current !== ALL) await selectRoom(m.room_id);
    if (state.view !== 'chat' && projectOf(state.current)) { state.view = 'chat'; applyView(); }
    const room = state.current === ALL ? m.room_id : state.current;
    for (let i = 0; i < 40 && !(state.messages.get(room) || []).some((x) => x.id === id); i++) {   // load older pages until it's there
      const before = (state.messages.get(room) || []).length;
      await loadRoom(room, { older: true });
      if ((state.messages.get(room) || []).length === before) break;
    }
    renderHeader(); renderMessages({ keepScroll: true });
    const fold = [...document.querySelectorAll('.sfold[data-fold]')].find((f) => id >= Number(f.dataset.fold) && id <= Number(f.dataset.last));
    if (fold && !document.getElementById('m' + id)) { state.unfold.add(fold.dataset.fold); renderMessages({ keepScroll: true }); }   // it's in folded team updates
    requestAnimationFrame(() => { if (!flash()) infoInline(`Message #${id} is in ${roomLabel(m.room_id)}.`); });
  }
  function findMsg(id) {
    for (const arr of state.messages.values()) { const f = arr.find((m) => m.id === id); if (f) return f; }
    return null;
  }
  // Auto-scroll: follow new messages, but only while you're at the bottom. Turned off, the chat never moves by
  // itself; either way a "↓ New messages" button says when something arrived below where you're reading.
  let autoScroll = localGet('airc.autoscroll') !== 'off', unseenBelow = 0;
  const atBottomOf = (box) => box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  function renderAutoScroll() {
    const b = $('#asBtn'); b.textContent = autoScroll ? '⇣ Auto-scroll on' : 'Auto-scroll off'; b.classList.toggle('off', !autoScroll);
    b.setAttribute('aria-pressed', String(autoScroll));
    b.title = autoScroll ? 'New messages scroll the chat down while you are at the bottom. Click to keep the chat still.' : 'The chat stays where you are; new messages show a button instead. Click to follow new messages again.';
  }
  function showNewMsgs() {
    const b = $('#newMsgs'), box = $('#msgs');
    if (!unseenBelow || box.hidden || atBottomOf(box)) { unseenBelow = 0; b.hidden = true; return; }
    b.textContent = `↓ ${unseenBelow} new message${unseenBelow === 1 ? '' : 's'}`;
    b.style.left = `${box.offsetLeft + box.clientWidth / 2}px`; b.hidden = false;
  }
  function toBottom() { const box = $('#msgs'); box.scrollTop = box.scrollHeight; unseenBelow = 0; showNewMsgs(); }
  $('#asBtn').addEventListener('click', () => { autoScroll = !autoScroll; localSet('airc.autoscroll', autoScroll ? 'on' : 'off'); renderAutoScroll(); if (autoScroll && unseenBelow) toBottom(); });
  $('#newMsgs').addEventListener('click', toBottom);
  $('#msgs').addEventListener('scroll', () => { if (unseenBelow && atBottomOf($('#msgs'))) { unseenBelow = 0; showNewMsgs(); } });
  renderAutoScroll();
  // stick: follow to the bottom if you were there (and auto-scroll is on); bottom: go to the bottom regardless
  function renderMessages({ keepScroll = false, stick = true, bottom = false } = {}) {
    renderRside();   // new messages can mention docs; search hides the panel
    if (state.searching) { $('#msgs').hidden = false; $('#team').hidden = true; $('#usage').hidden = true; $('#tasks').hidden = true; $('#composer').hidden = false; }
    const box = $('#msgs');
    const atBottom = atBottomOf(box), prevTop = box.scrollTop;
    const prevHeight = box.scrollHeight;
    const list = state.searching ? (state.messages.get('__search__') || []) : (state.messages.get(state.current) || []);
    const showRoom = state.current === ALL || !!state.searching;
    if (!list.length && convChat()) { box.innerHTML = `<div class="sempty"><b>Say hello to your team</b>Tell the lead what you'd like done. It plans the work with the team and asks you when something needs your say.</div>`; return; }
    if (!list.length) {
      box.innerHTML = state.searching ? `<div class="empty">No matches.</div>` : `<div class="empty">No messages in ${esc(roomLabel(state.current))} yet.<br><br>
        Agents join with the MCP tool <code>register</code> and post with <code>send_message</code>.<br>You can type below to start the conversation.</div>`;
      return;
    }
    let html = list.length >= 100 && !state.searching ? `<button class="older" id="older">Load older messages</button>` : '';
    if (convChat()) html += simpleConv(list);
    else {
      let prev = null, lastDay = '';
      for (const m of list) {
        const day = fmtDay(m.created_at);
        if (day !== lastDay) { html += `<div class="day">${day}</div>`; lastDay = day; prev = null; }
        html += msgHtml(m, prev, showRoom); prev = m;
      }
    }
    const typed = [...box.querySelectorAll('form[data-qform] input')].filter((i) => i.value).map((i) => [i.closest('form').dataset.qform, i.value, i === document.activeElement]);
    box.innerHTML = html;
    for (const [id, v, f] of typed) { const i = box.querySelector(`form[data-qform="${id}"] input`); if (i) { i.value = v; if (f) i.focus(); } }
    if (tts.current) document.getElementById('m' + tts.current)?.classList.add('speaking');
    if (keepScroll) box.scrollTop = box.scrollHeight - prevHeight;
    else if (bottom || (stick && autoScroll && atBottom)) toBottom();
    else box.scrollTop = prevTop;   // stay where you're reading
  }

  async function loadRoom(id, { older = false } = {}) {
    if (id === USAGE) return;
    if (id === ALL) {
      const results = await Promise.all(state.rooms.map((r) => api(`/rooms/${encodeURIComponent(r.id)}/messages?limit=60`)));
      const merged = results.flat().sort((a, b) => a.id - b.id).slice(-300);
      state.messages.set(ALL, merged);
      return;
    }
    const cur = state.messages.get(id) || [];
    const q = older && cur.length ? `?before=${cur[0].id}&limit=100` : '?limit=100';
    const msgs = await api(`/rooms/${encodeURIComponent(id)}/messages${q}`);
    state.messages.set(id, older ? [...msgs, ...cur] : msgs);
  }

  async function selectRoom(id) {
    if (state.current !== id) state.teamFilter = '';
    state.current = id; state.searching = null; state.replyTo = null; $('#search').value = '';
    if (state.pending.length) { state.pending = []; renderPending(); }
    localSet('airc.room', id);
    renderReply(); renderHeader(); renderSidebar();
    if (id === USAGE) { applyView(); $('#app').classList.remove('nav'); return; }
    $('#msgs').innerHTML = '';
    try { await loadRoom(id); } catch (e) { $('#msgs').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
    markSeen(id);
    unseenBelow = 0;
    renderMessages({ bottom: true });
    applyView();
    $('#app').classList.remove('nav');
    if (id !== ALL) $('#input').focus();
  }
  function markSeen(id) {
    const ids = id === ALL ? state.rooms.map((r) => r.id) : [id];
    for (const rid of ids) {
      const r = state.rooms.find((x) => x.id === rid);
      if (!r) continue;
      r.unread_live = 0;
      if (r.last_message_id) state.seen[rid] = Math.max(state.seen[rid] || 0, r.last_message_id);
    }
    localSet('airc.seen', JSON.stringify(state.seen));
    renderSidebar();
  }

  async function refreshState() {
    api('/shares').then((r) => { state.shares = r; renderHeader(); }).catch(() => {});
    api('/agent-requests').then((r) => { state.agentReqs = r; renderMessages({ stick: false }); }).catch(() => {});
    api('/tool-requests').then((r) => { state.toolReqs = r; renderMessages({ stick: false }); }).catch(() => {});
    api('/room-requests').then((r) => { state.roomReqs = r; renderMessages({ stick: false }); }).catch(() => {});
    api('/removal-requests').then((r) => { state.rmReqs = r; renderMessages({ stick: false }); }).catch(() => {});
    api('/questions').then((r) => { state.questions = r; renderSidebar(); renderHeader(); renderQPanel(); renderMessages({ stick: false }); }).catch(() => {});
    api('/attention').then((r) => { for (const a of r) state.attention[a.room_id] = a; renderSidebar(); renderHeader(); if (state.view === 'team') renderAttention(); }).catch(() => {});
    loadUsageAgents();
    api('/host').then((h) => { state.host = h; if (state.view === 'team' && !$('#team').hidden && !state.team[state.current]?.watching) renderTeam(); }).catch(() => {});
    const s = await api('/state');
    state.human = s.human; state.humanSet = !!s.human_set; state.streamCode = s.stream_code !== false;
    if (!state.mode) setMode(s.rooms.some((r) => String(r.id).startsWith('project:')) ? 'advanced' : 'simple', true, false);
    if (!$('#myName').value) $('#myName').value = localGet('airc.name') || s.human;
    const prevUnread = Object.fromEntries(state.rooms.map((r) => [r.id, r.unread_live]));
    state.rooms = s.rooms.map((r) => {
      const seen = state.seen[r.id];
      let u = prevUnread[r.id];
      if (u == null) u = seen == null ? 0 : Math.min(r.message_count, Math.max(0, (r.last_message_id || 0) - seen));
      if (seen == null && r.last_message_id) state.seen[r.id] = r.last_message_id;
      return { ...r, unread_live: u };
    });
    state.agents = s.agents;
    if (state.current !== ALL && state.current !== USAGE && !state.rooms.find((r) => r.id === state.current)) state.current = 'general';
    renderSidebar(); renderHeader();
  }

  // ---------- live ----------
  let ws, retry = 0;
  function connect() {
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    ws.onopen = async () => {
      retry = 0; $('#conn').classList.add('on'); $('#conn').title = 'live';
      await refreshState(); await loadRoom(state.current).catch(() => {}); renderMessages({ bottom: true }); applyView(); simpleHome();
    };
    ws.onclose = () => { $('#conn').classList.remove('on'); $('#conn').title = 'reconnecting…'; setTimeout(connect, Math.min(10000, 500 * 2 ** retry++)); };
    ws.onmessage = (ev) => {
      const e = JSON.parse(ev.data);
      if (e.type === 'message') onMessage(e.message);
      else if (e.type === 'room') { const i = state.rooms.findIndex((r) => r.id === e.room.id); if (i >= 0) state.rooms[i] = { ...state.rooms[i], ...e.room }; else state.rooms.push({ ...e.room, message_count: 0, unread_live: 0 }); state.rooms.sort((a, b) => (b.kind === 'general') - (a.kind === 'general') || a.id.localeCompare(b.id)); renderSidebar(); renderHeader(); }
      else if (e.type === 'room_deleted') { state.rooms = state.rooms.filter((r) => r.id !== e.room_id); if (state.current === e.room_id) selectRoom('general'); else renderSidebar(); }
      else if (e.type === 'agent') {
        const i = state.agents.findIndex((a) => a.name === e.agent.name);
        const prev = i >= 0 ? state.agents[i] : null;
        if (i >= 0) state.agents[i] = e.agent; else state.agents.unshift(e.agent);
        state.agents.sort((a, b) => (b.last_seen || 0) - (a.last_seen || 0)); renderSidebar();
        if (!prev || prev.provider !== e.agent.provider || prev.model !== e.agent.model) renderMessages({ stick: false });
      }
      else if (e.type === 'agents') { state.agents = e.agents; renderSidebar(); }
      else if (e.type === 'human') {
        const mine = myName();
        state.human = e.human; state.humanSet = true;
        if (!mine || mine.toLowerCase() === String(e.old || '').toLowerCase()) { $('#myName').value = e.human; localSet('airc.name', e.human); }
        renderMessages({ stick: false });
      }
      else if (e.type === 'agent_renamed') {
        state.agents = state.agents.filter((a) => a.name !== e.old_name && a.name !== e.agent.name); state.agents.unshift(e.agent);
        for (const arr of state.messages.values()) for (const m of arr) if (m.sender === e.old_name && m.sender_kind === 'agent') m.sender = e.agent.name;
        const lo = e.old_name.toLowerCase(), to = e.agent.name;
        for (const list of Object.values(state.tasks)) for (const t of list || []) if ((t.assignee || '').toLowerCase() === lo) t.assignee = to;
        for (const t of Object.values(state.team)) {   // the Team view and graph show the new name at once
          if (!t || !t.agents) continue;
          t.agents = t.agents.map((n) => (n.toLowerCase() === lo ? to : n));
          for (const k of Object.keys(t.panes || {})) if (k.toLowerCase() === lo) { t.panes[to] = t.panes[k]; delete t.panes[k]; }
          if ((t.settings?.lead || '').toLowerCase() === lo) t.settings.lead = to;
        }
        renderSidebar(); renderMessages({ stick: false });
        if (state.view === 'team') renderTeam();
        if (state.view === 'tasks' && typeof renderTasks === 'function') renderTasks();
      }
      else if (e.type === 'agent_deleted') { state.agents = state.agents.filter((a) => a.name !== e.name); renderSidebar(); }
      else if (e.type === 'docs') docsChanged(e.docs);
      else if (e.type === 'team') { state.team[e.team.room_id] = e.team; refreshAgentOpts(e.team.room_id); if (e.team.room_id === state.current) { renderSidebar(); renderTeamPower(); if (state.view === 'team') renderTeam(); } }
      else if (e.type === 'reads') {
        const t = state.team[e.room_id]; if (t) { t.reads ||= {}; t.reads[e.agent] = e.last_read; }
        if (e.room_id === state.current && simpleChat()) renderWorking();
      }
      else if (e.type === 'activity') {
        const t = state.team[e.room_id]; if (t) t.activity = e.activity;
        if (e.room_id === state.current) renderRside();
      }
      else if (e.type === 'panes') {
        const t = state.team[e.room_id] || (state.team[e.room_id] = { room_id: e.room_id, watching: true, agents: Object.keys(e.panes), panes: {}, settings: {}, stub: true });   // only screens so far: opening the room loads the rest (lead, settings)
        t.watching = true; t.panes = { ...t.panes, ...e.panes };
        for (const [n, p] of Object.entries(e.panes)) {
          const k = `${e.room_id}\0${n.toLowerCase()}`;
          if (p?.state === 'working') state.workStart[k] ||= Date.now(); else delete state.workStart[k];
        }
        if (e.room_id === state.current) {
          renderSidebar(); renderSimpleHeader(); if (state.view === 'team') updateCards();
          if (state.view === 'chat' && projectOf(state.current)) {   // a question on an agent's screen appeared or went: its buttons in the chat change
            const sig = (t.agents || []).filter((n) => paneMenu(t.panes?.[n]?.text)).join();
            if (sig !== state.menuSig) { state.menuSig = sig; renderMessages({ stick: false }); } else if (convChat()) renderWorking();
          }
        }
      }
      else if (e.type === 'attachment') {
        const a = e.attachment; let hit = false;
        for (const arr of state.messages.values()) for (const m of arr) if (m.id === a.message_id) { m.attachments = (m.attachments || []).map((x) => (x.id === a.id ? a : x)); hit = true; }
        if (hit) renderMessages({ stick: false });
        if (a.room_id) { noteRoomFiles(a.room_id, [a]); if (a.room_id === state.current) renderRside(); }
      }
      else if (e.type === 'question') {
        const i = state.questions.findIndex((x) => x.id === e.question.id);
        if (i >= 0) state.questions[i] = e.question; else state.questions.push(e.question);
        renderSidebar(); renderHeader(); renderQPanel();
        if (e.question.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'skills') {
        state.skills[e.skills.room_id] = e.skills;
        if (e.skills.room_id === state.current && $('#skillsDlg').open && sk.mode === 'list') renderSkills();
      }
      else if (e.type === 'pin') {
        let hit = false;
        for (const arr of state.messages.values()) for (const m of arr) if (m.id === e.message_id) { m.pinned_at = e.pinned_at; m.pinned_by = e.pinned_by; hit = true; }
        if (state.pins[e.room_id] !== undefined) loadPins(e.room_id);
        if (hit && (e.room_id === state.current || state.current === ALL)) renderMessages({ stick: false });
      }
      else if (e.type === 'reaction') {
        let hit = false;
        for (const arr of state.messages.values()) for (const m of arr) if (m.id === e.message_id) { m.reactions = e.reactions; hit = true; }
        if (hit && (e.room_id === state.current || state.current === ALL)) renderMessages({ stick: false });
      }
      else if (e.type === 'attention') {
        state.attention[e.attention.room_id] = e.attention;
        renderSidebar(); renderHeader();
        if (e.attention.room_id === state.current && state.view === 'team') renderAttention();
      }
      else if (e.type === 'tasks') {
        state.tasks[e.room_id] = e.tasks;
        if (e.room_id === state.current) { renderHeader(); if (!$('#tasks').hidden) renderTasks(); if (state.view === 'team' && typeof renderAttention === 'function') renderAttention(); if (simple()) renderRside(); }
        if ($('#taskDlg').open && e.tasks.some((t) => t.id === td.id)) tdRenderDeps();
      }
      else if (e.type === 'task' || e.type === 'task_deleted') {
        const rid = e.type === 'task' ? e.task.room_id : e.room_id;
        if (state.tasks[rid]) {
          const id = e.type === 'task' ? e.task.id : e.id;
          state.tasks[rid] = state.tasks[rid].filter((t) => t.id !== id);
          if (e.type === 'task') state.tasks[rid].push(e.task);
          state.tasks[rid].sort((a, b) => a.id - b.id);
        }
        if (rid === state.current) { renderHeader(); if (!$('#tasks').hidden) renderTasks(); }
      }
      else if (e.type === 'usage') {
        clearTimeout(loadUsage.t);
        loadUsage.t = setTimeout(() => { loadUsageAgents(); if (!$('#usage').hidden) loadUsage(true); }, 800);
      }
      else if (e.type === 'removal_request') {
        const i = state.rmReqs.findIndex((x) => x.id === e.request.id);
        if (i >= 0) state.rmReqs[i] = e.request; else state.rmReqs.push(e.request);
        if (e.request.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'room_request') {
        const i = state.roomReqs.findIndex((x) => x.id === e.request.id);
        if (i >= 0) state.roomReqs[i] = e.request; else state.roomReqs.push(e.request);
        if (e.request.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'tool_request') {
        const i = state.toolReqs.findIndex((x) => x.id === e.request.id);
        if (i >= 0) state.toolReqs[i] = e.request; else state.toolReqs.push(e.request);
        if (e.request.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'agent_request') {
        const i = state.agentReqs.findIndex((x) => x.id === e.request.id);
        if (i >= 0) state.agentReqs[i] = e.request; else state.agentReqs.push(e.request);
        if (e.request.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'share') {
        const i = state.shares.findIndex((x) => x.id === e.share.id);
        if (i >= 0) state.shares[i] = e.share; else state.shares.push(e.share);
        renderHeader(); if ($('#shareDlg').open) renderShare();
        if (e.share.room_id === state.current) renderMessages({ stick: false });
      }
      else if (e.type === 'host') {
        state.host = e.host;
        renderHelperNotes();
        if ($('#projDlg').open) { renderHostNote(); renderTeamPick(); renderTeamRows(); }
        if ($('#modelDlg').open) { fillModelLists(); mdRender(false); }
        if ($('#addAgentDlg').open) { fillModelLists(); aaRender(false); }
        if ($('#keyDlg').open || $('#settingsDlg').open) renderKeys();
        if ($('#pkDlg').open) renderProjectKeys();
        if ($('#projDlg').open) renderNpKeys();
        if (state.view === 'team' && !$('#team').hidden && !state.team[state.current]?.watching) renderTeam();
      }
      else if (e.type === 'stream_code') { state.streamCode = e.on !== false; const sc = $('#streamCode'); if (sc) sc.checked = state.streamCode; if (state.view === 'team') { renderTeamBar(); renderTeam(); } }
      else if (e.type === 'wake_settings') { const t = state.team[e.room_id]; if (t) { const was = t.settings?.lead; t.settings = e.settings; if (e.room_id === state.current) { renderRoomNote(); if (state.view === 'team') { if (was !== e.settings.lead) renderTeam(); else renderTeamBar(); } if (was !== e.settings.lead) { rsLast = ''; renderSidebar(); renderMessages({ stick: false }); } } } }
      else if (e.type === 'message_deleted') { for (const [k, arr] of state.messages) state.messages.set(k, arr.filter((m) => m.id !== e.id)); renderMessages({ stick: false }); }
    };
  }
  function onMessage(m) {
    setTimeout(() => { if (state.view === 'team' && state.teamLayout === 'graph' && m.room_id === state.current && $('#graph')) $('#graph').innerHTML = graphSvg(state.team[state.current] || {}); }, 0);
    for (const key of [m.room_id, ALL]) {
      const arr = state.messages.get(key);
      if (arr && !arr.some((x) => x.id === m.id)) arr.push(m);
    }
    if (m.attachments?.length) noteRoomFiles(m.room_id, m.attachments.map((a) => ({ ...a, message_id: m.id, created_at: a.created_at || m.created_at })));
    const r = state.rooms.find((x) => x.id === m.room_id);
    if (r) { r.last_message_id = m.id; r.message_count = (r.message_count || 0) + 1; }
    const visible = !state.searching && (state.current === m.room_id || state.current === ALL);
    if (visible && document.visibilityState === 'visible') { markSeen(m.room_id); }
    else if (r && m.sender.toLowerCase() !== myName().toLowerCase()) { r.unread_live = (r.unread_live || 0) + 1; renderSidebar(); }
    if (visible) {
      const box = $('#msgs'), mine = m.sender_kind === 'human' && m.sender.toLowerCase() === myName().toLowerCase();
      const follow = mine || (autoScroll && atBottomOf(box));
      renderMessages({ bottom: mine });
      if (!follow) { unseenBelow++; showNewMsgs(); }
      const el = document.getElementById('m' + m.id); if (el) el.classList.add('flash');
    }
    const me = myName().toLowerCase();
    if (document.visibilityState !== 'visible' && m.sender.toLowerCase() !== me) {
      const unreadTotal = state.rooms.reduce((a, r) => a + (r.unread_live || 0), 0);
      document.title = `(${unreadTotal}) TropaAI`;
    }
    notifyFor(m);
  }
  // ---------- browser notifications: anything that needs you (@you: approvals, stalls, crashes, questions, done) ----------
  const notifyPref = () => localGet('airc.notify') === 'on' && 'Notification' in window && Notification.permission === 'granted';
  function needsMe(m) {
    const names = new Set([myName().toLowerCase(), String(state.human || '').toLowerCase()].filter(Boolean));
    if (names.has(m.sender.toLowerCase()) && m.sender_kind === 'human') return false;
    return (m.mentions || []).some((n) => names.has(n) || ((n === 'all' || n === 'here') && m.sender_kind !== 'system'));
  }
  function chime() {
    if (localGet('airc.notifySound') === 'off') return;
    try {
      const ac = chime.ac || (chime.ac = new (window.AudioContext || window.webkitAudioContext)());
      [880, 1320].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, ac.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + i * 0.12 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + i * 0.12 + 0.25); o.connect(g).connect(ac.destination); o.start(ac.currentTime + i * 0.12); o.stop(ac.currentTime + i * 0.12 + 0.3); });
    } catch {}
  }
  function notifyFor(m) {
    if (!notifyPref() || !needsMe(m)) return;
    const looking = document.visibilityState === 'visible' && document.hasFocus() && (state.current === m.room_id || state.current === ALL);
    if (looking) return;
    const kind = /waiting for your approval|asks to share/.test(m.content) ? 'Needs your OK' : /❌|stopped without reporting|stalled|stopped after/.test(m.content) ? 'Needs a look' : 'Mentioned you';
    const text = m.content.replace(/```[\s\S]*?```/g, ' ').replace(/[*_`>#]/g, '').replace(/\s+/g, ' ').trim();
    try {
      const n = new Notification(`${kind} · ${m.sender} in ${roomLabel(m.room_id)}`, { body: state.blurred ? 'New message (hidden while blurred)' : text.slice(0, 220), tag: `tropa-${m.room_id}`, renotify: true, icon: 'favicon.png' });
      n.onclick = () => { window.focus(); if (state.current !== m.room_id) selectRoom(m.room_id); n.close(); };
    } catch {}
    chime();
  }
  function renderBell() {
    const b = $('#bellBtn'); if (!b) return;
    const on = notifyPref(), blocked = 'Notification' in window && Notification.permission === 'denied';
    b.innerHTML = on ? HICON.bell : HICON.bellOff; b.setAttribute('aria-label', on ? 'Notifications on' : 'Notifications off');
    b.title = !('Notification' in window) ? "This browser cannot show notifications" : blocked ? 'Notifications are blocked for this site: allow them in the browser\'s site settings'
      : on ? 'Notifications on: you are told when someone needs you (click to turn off)' : 'Turn on notifications: approvals, questions, stalls and finished work';
  }
  $('#bellBtn').addEventListener('click', async () => {
    if (!('Notification' in window)) { alertInline("This browser cannot show notifications."); return; }
    if (notifyPref()) { localSet('airc.notify', 'off'); renderBell(); infoInline('Notifications off.'); return; }
    const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (p !== 'granted') { localSet('airc.notify', 'off'); renderBell(); alertInline('Notifications are blocked for this site; allow them in the browser\'s site settings.'); return; }
    localSet('airc.notify', 'on'); renderBell();
    try { new Notification('TropaAI notifications are on', { body: "You will be told when an agent needs you: approvals, questions, stalls and finished work.", icon: 'favicon.png' }); } catch {}
  });
  renderBell();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { document.title = 'TropaAI'; if (!state.searching) markSeen(state.current); }
  });

  // ---------- composer ----------
  function renderReply() {
    const el = $('#replying');
    if (!state.replyTo) { el.hidden = true; return; }
    const m = findMsg(state.replyTo);
    el.hidden = false;
    el.innerHTML = `Replying to <b>${esc(m?.sender || '#' + state.replyTo)}</b>: ${esc((m?.content || '').slice(0, 80))} <button id="cancelReply">✕</button>`;
  }
  async function send() {
    const input = $('#input');
    let content = input.value.trim();
    const ready = state.pending.filter((p) => p.att);
    if (!content && !ready.length) return;
    if (state.pending.some((p) => !p.att && !p.error)) { alertInline('Wait for the files to finish uploading.'); return; }
    if (content.startsWith('//')) content = content.slice(1);          // "//text" posts a literal "/text"
    else if (isAgentSlash(content)) { if (ready.length) { alertInline('Send the files in a message of their own.'); return; } sendSlash(content); return; }
    else if (content.startsWith('/')) { runCommand(content); return; }
    if (state.current === ALL || state.searching) { alertInline('Pick a room in the sidebar to post a message.'); return; }
    $('#sendBtn').disabled = true;
    try {
      await api(`/rooms/${encodeURIComponent(state.current)}/messages`, { method: 'POST', body: { sender: myName(), sender_kind: 'human', content, reply_to: state.replyTo, attachments: ready.map((p) => p.att.id) } });
      input.value = ''; autosize(); state.replyTo = null; renderReply(); state.pending = []; renderPending();
    } catch (e) { alertInline(e.message); }
    finally { $('#sendBtn').disabled = false; input.focus(); }
  }
  // ---------- read aloud (Kokoro via /api/tts, falling back to the Mac's own voices) ----------
  // Text is spoken sentence by sentence: the first sentence starts playing as soon as it's ready,
  // and the next ones are generated while it plays.
  const tts = { engine: null, voices: [], current: null, token: 0, audio: null, warned: false,
    pref: localGet('airc.tts') === 'mac' ? 'mac' : 'kokoro', kokoroUp: false, kokoroError: '', checkedAt: 0,
    speed: Math.min(Math.max(parseFloat(localGet('airc.ttsSpeed')) || 1, 0.7), 1.6),
    kVoice: localGet('airc.kokoroVoice') || '', mVoice: localGet('airc.macVoice') || '' };
  async function ttsInit() {
    tts.checkedAt = Date.now();
    try {
      const s = await api('/tts/status');
      tts.kokoroUp = !!s.available; tts.kokoroError = s.error || '';
      tts.voices = (s.voices || []).filter((v) => /^(af|am|bf|bm)_/.test(v));
    } catch (e) { tts.kokoroUp = false; tts.kokoroError = e.message; }
    tts.engine = (tts.pref === 'kokoro' || tts.macStuck) && tts.kokoroUp ? 'kokoro' : 'browser';
    tts.warned = false;
    if (tts.engine === 'kokoro' && !tts.warmed) {
      tts.warmed = true;
      fetch('/api/tts', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'Ready.', voice: kokoroVoiceFor('warmup'), speed: 1 }) }).catch(() => {});
    }
    renderTtsSettings();
    return tts.engine;
  }
  function setTtsPref(pref) { tts.pref = pref === 'mac' ? 'mac' : 'kokoro'; localSet('airc.tts', tts.pref); }
  function showTtsPill(engine, voice) {
    const pill = $('#ttsPill');
    if (!engine) { pill.classList.remove('on'); return; }
    pill.textContent = engine === 'kokoro' ? `Kokoro · ${voice}` : `System voice · ${voice || 'default'}`;
    pill.classList.toggle('mac', engine !== 'kokoro');
    pill.classList.add('on');
  }
  function ttsStatusText() {
    if (tts.macStuck && tts.pref === 'mac') return 'Chrome\'s speech engine is stuck — quit and reopen Chrome (⌘Q)' + (tts.kokoroUp ? '; using Kokoro meanwhile' : '');
    if (tts.engine === 'kokoro') return `Using Kokoro (${tts.voices.length} English voices)`;
    if (tts.pref === 'mac') return 'Using system voices (your choice)';
    return `Using system voices — ${tts.kokoroError || 'Kokoro is not reachable'}`;
  }
  async function ttsCommand(arg) {
    arg = (arg || '').toLowerCase();
    if (arg === 'mac' || arg === 'kokoro') setTtsPref(arg);
    else if (arg) { alertInline('Use /tts, /tts kokoro or /tts mac — or open Settings.'); return; }
    await ttsInit();
    (tts.engine === 'kokoro' || tts.pref === 'mac' ? infoInline : alertInline)(`Read-aloud: ${ttsStatusText()}`);
  }
  function hashName(name) { let h = 0; for (const c of String(name).toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function kokoroVoiceFor(sender) {
    if (tts.kVoice && (!tts.voices.length || tts.voices.includes(tts.kVoice))) return tts.kVoice;
    const list = tts.voices.length ? tts.voices : ['af_heart', 'am_michael', 'bf_emma', 'am_adam', 'af_bella', 'bm_george'];
    return list[hashName(sender) % list.length];
  }
  const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Junior|Organ|Pipe Organ|Princess|Superstar|Trinoids|Whisper|Wobble|Zarvox|Ralph|Kathy|Fred)\b/i;
  function macVoices() { return (window.speechSynthesis?.getVoices() || []).filter((v) => /^en/i.test(v.lang)); }
  function waitForVoices(ms = 1500) {
    return new Promise((resolve) => {
      const ss = window.speechSynthesis; if (!ss) return resolve([]);
      if (ss.getVoices().length) return resolve(ss.getVoices());
      const t = setTimeout(() => resolve(ss.getVoices()), ms);
      ss.addEventListener?.('voiceschanged', () => { clearTimeout(t); resolve(ss.getVoices()); }, { once: true });
    });
  }
  function browserVoiceFor(sender) {
    const all = macVoices();
    if (tts.mVoice) { const v = all.find((x) => x.name === tts.mVoice); if (v) return v; }
    const usable = all.filter((v) => !NOVELTY.test(v.name));
    const local = usable.filter((v) => v.localService);
    const base = local.length ? local : usable.length ? usable : all;
    const good = base.filter((v) => /premium|enhanced|siri/i.test(v.name));
    const pool = good.length ? good : base;
    return pool.length ? pool[hashName(sender) % pool.length] : null;
  }
  function speakable(m) {
    let t = String(m.content)
      .replace(/```[\s\S]*?```/g, ' (code block) ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1')
      .replace(/https?:\/\/\S+/g, ' link ')
      .replace(/\b[0-9a-f]{7,40}\b/gi, (h) => (/\d/.test(h) && /[a-f]/i.test(h) ? 'commit' : h))
      .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '')
      .replace(/@([A-Za-z0-9._-]+)/g, '$1')
      .replace(/(^|\s)@(?=\s)/g, '$1at')
      .replace(/[*_#>|~]+/g, ' ')
      .replace(/([^.!?:;,\s])[ \t]*\n+/g, '$1. ')
      .replace(/\s+/g, ' ').trim();
    if (m.sender_kind === 'system') return t;
    return `${m.sender} says: ${t}`;
  }
  // Split into sentence-sized pieces. The first piece is kept short so speech starts quickly.
  function splitSentences(text) {
    // A sentence ends at . ! ? followed by whitespace or the end; dots inside file names, versions and URLs don't split.
    const parts = (text.match(/(?:[^.!?]|[.!?]+(?![\s"')\]]|$))+(?:[.!?]+["')\]]*)?\s*|[.!?]+["')\]]*\s*/g) || [text]).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return [text];
    // First piece: the first sentence if it's short, otherwise cut at a comma/space near 60 chars,
    // so the first sound arrives quickly. Later pieces are grouped up to ~280 chars.
    let first = parts.shift();
    if (first.length > 90) {
      let cut = -1;
      for (const re of [/[,;:]\s/g, /\s/g]) {
        let m; while ((m = re.exec(first)) && m.index <= 60) if (m.index >= 15) cut = m.index + 1;
        if (cut > 0) break;
      }
      if (cut > 0) { parts.unshift(first.slice(cut).trim()); first = first.slice(0, cut).trim(); }
    }
    const out = [first]; let cur = '';
    for (const p of parts) {
      if (cur && (cur + ' ' + p).length > 280) { out.push(cur); cur = p; }
      else cur = cur ? `${cur} ${p}` : p;
    }
    if (cur) out.push(cur);
    return out;
  }
  function markSpeaking(id) {
    document.querySelectorAll('.msg.speaking').forEach((el) => el.classList.remove('speaking'));
    document.querySelectorAll('[data-read].on').forEach((b) => { b.classList.remove('on'); b.textContent = 'Read'; });
    tts.current = id;
    if (!id) return;
    const el = document.getElementById('m' + id);
    if (el) {
      el.classList.add('speaking');
      const b = el.querySelector('[data-read]'); if (b) { b.classList.add('on'); b.textContent = 'Stop'; }
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
  function ttsStop() {
    tts.token++;
    if (tts.audio) { tts.audio.pause(); tts.audio.src = ''; tts.audio = null; }
    try { window.speechSynthesis?.cancel(); } catch {}
    markSpeaking(null);
    showTtsPill(null);
  }
  async function kokoroFetch(text, sender) {
    const res = await fetch('/api/tts', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, voice: kokoroVoiceFor(sender), speed: tts.speed }) });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
    return URL.createObjectURL(await res.blob());
  }
  function playUrl(url, token) {
    return new Promise((resolve) => {
      if (token !== tts.token) { URL.revokeObjectURL(url); return resolve(); }
      const a = new Audio(url); tts.audio = a;
      const done = () => { URL.revokeObjectURL(url); resolve(); };
      a.onended = done; a.onerror = done; a.onpause = () => { if (token !== tts.token) done(); };
      a.play().catch(done);
    });
  }
  // Resolves 'ok' | 'error' | 'stuck'. 'stuck' = Chrome accepted speak() but never started (a known
  // Chrome-on-Mac bug where its speech engine wedges until Chrome is restarted).
  function speakBrowser(text, voice, token) {
    return new Promise((resolve) => {
      const ss = window.speechSynthesis;
      if (token !== tts.token) return resolve('ok');
      if (!ss) { alertInline('This browser has no built-in speech.'); return resolve('error'); }
      let started = false, finished = false, u = null;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      function done(result = 'ok') { if (finished) return; finished = true; timers.forEach(clearTimeout); resolve(result); }
      function make() {
        const x = new SpeechSynthesisUtterance(text);
        x.lang = voice?.lang || 'en-US';
        if (voice) { try { x.voice = voice; } catch { /* voice unavailable: use the default for this language */ } }
        x.rate = tts.speed;
        x.onstart = () => {
          started = true;
          later(() => done('ok'), 8000 + (text.split(/\s+/).length * 700) / tts.speed);   // safety if onend never fires
        };
        x.onend = () => done('ok');
        x.onerror = (e) => {
          if (e.error === 'interrupted' || e.error === 'canceled') return done('ok');
          alertInline(`System voice error: ${e.error}${e.error === 'not-allowed' ? ' — click the page once, then try again' : ''}`);
          done('error');
        };
        tts.utterance = x;                               // keep a reference: Chrome drops GC'd utterances
        return x;
      }
      // Nothing after 1.2s: retry once with a fresh utterance. Still nothing after 3s: Chrome's engine is stuck.
      later(() => {
        if (started || finished || token !== tts.token) return;
        if (u) u.onstart = u.onend = u.onerror = null;
        ss.cancel();
        u = make();
        setTimeout(() => { if (token === tts.token && !finished) { try { ss.resume(); } catch {} ss.speak(u); } }, 150);
      }, 1200);
      later(() => {
        if (started || finished) return;
        if (u) u.onstart = u.onend = u.onerror = null;
        try { ss.cancel(); } catch {}
        done(token === tts.token ? 'stuck' : 'ok');
      }, 3000);
      u = make();
      // Chrome also drops speak() calls made right after cancel(), so give it a moment.
      setTimeout(() => { if (token !== tts.token) return done('ok'); try { ss.resume(); } catch {} ss.speak(u); }, ss.speaking || ss.pending ? 150 : 40);
    });
  }
  async function speakMessages(msgs) {
    msgs = msgs.filter(Boolean);
    if (!msgs.length) return;
    ttsStop();
    const token = tts.token;
    // Re-check Kokoro if we fell back to Mac voices a while ago (it may have finished starting since).
    if (tts.engine === null || (tts.engine === 'browser' && tts.pref === 'kokoro' && Date.now() - tts.checkedAt > 20000)) await ttsInit();
    if (token !== tts.token) return;
    const segs = msgs.flatMap((m) => splitSentences(speakable(m)).map((text) => ({ m, text })));
    const pending = [];
    const want = (i) => { if (tts.engine === 'kokoro' && i < segs.length && !pending[i]) pending[i] = kokoroFetch(segs[i].text, segs[i].m.sender).catch((e) => e); };
    for (let i = 0; i < segs.length; i++) {
      if (token !== tts.token) break;
      const seg = segs[i];
      if (tts.engine === 'browser' && tts.macStuck && tts.kokoroUp) tts.engine = 'kokoro';
      if (tts.current !== seg.m.id) markSpeaking(seg.m.id);
      if (tts.engine === 'kokoro') {
        want(i); want(i + 1); want(i + 2);            // generate the next two pieces while this one plays
        const got = await pending[i];
        if (token !== tts.token) break;
        if (typeof got === 'string') { showTtsPill('kokoro', kokoroVoiceFor(seg.m.sender)); await playUrl(got, token); continue; }
        tts.engine = 'browser';                      // Kokoro failed: use Mac voices until the next re-check
        tts.checkedAt = Date.now(); tts.kokoroError = got?.message || tts.kokoroError; renderTtsSettings();
        if (!tts.warned) { tts.warned = true; alertInline('Kokoro did not respond. TropaAI uses your system voices. Refer to Settings.'); }
      }
      if (!macVoices().length) await waitForVoices();
      const v = browserVoiceFor(seg.m.sender);
      showTtsPill('browser', v?.name);
      const result = await speakBrowser(seg.text, v, token);
      if (result === 'stuck') {
        tts.macStuck = true; renderTtsSettings();
        if (tts.kokoroUp) {
          alertInline('Chrome\'s speech engine is not responding — reading with Kokoro instead. Quit and reopen Chrome to fix system voices.');
          tts.engine = 'kokoro'; i--; continue;          // redo this piece with Kokoro
        }
        alertInline('Chrome\'s speech engine is not responding (a Chrome bug). Quit and reopen Chrome (⌘Q), then try again.');
        break;
      }
    }
    for (const p of pending) p?.then((u) => { if (typeof u === 'string') URL.revokeObjectURL(u); });
    if (token === tts.token) { markSpeaking(null); showTtsPill(null); }
  }

  // ---------- settings panel ----------
  function renderTtsSettings() {
    const dlg = $('#settingsDlg'); if (!dlg) return;
    dlg.querySelectorAll('input[name="ttsEngine"]').forEach((r) => { r.checked = r.value === tts.pref; });
    const st = $('#ttsStatus');
    $('#ttsStatusText').textContent = tts.engine === null ? 'Checking…' : ttsStatusText();
    st.className = 'set-status ' + (tts.macStuck && tts.pref === 'mac' ? 'warn' : tts.engine === 'kokoro' ? 'ok' : tts.pref === 'mac' ? '' : 'warn');
    $('#ttsSpeed').value = tts.speed; $('#ttsSpeedVal').textContent = `${tts.speed.toFixed(1)}×`;
    const kv = $('#kokoroVoice');
    kv.innerHTML = `<option value="">Auto — a different voice per agent</option>` +
      tts.voices.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    kv.value = tts.voices.includes(tts.kVoice) ? tts.kVoice : '';
    kv.disabled = !tts.voices.length;
    const mv = $('#macVoice');
    const voices = macVoices();
    mv.innerHTML = `<option value="">Auto — a different voice per agent</option>` +
      voices.filter((v) => !NOVELTY.test(v.name)).map((v) => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)}${v.localService ? '' : ', online'})</option>`).join('');
    mv.value = voices.some((v) => v.name === tts.mVoice) ? tts.mVoice : '';
  }
  function openSettings() { renderOr(); api('/host').then((h) => { state.host = h; renderOr(); }).catch(() => {}); renderTtsSettings(); $('#notifySound').checked = localGet('airc.notifySound') !== 'off'; $('#streamCode').checked = state.streamCode !== false; document.querySelectorAll('input[name="layout"]').forEach((r) => { r.checked = r.value === (localGet('airc.layout') === 'classic' ? 'classic' : 'quiet'); }); const pv = localGet('airc.palette') || 'moss'; document.querySelectorAll('input[name="palette"]').forEach((r) => { r.checked = r.value === pv; }); renderPalNote(); $('#settingsDlg').showModal(); ttsInit(); waitForVoices().then(() => renderTtsSettings()); }
  try { window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if ($('#settingsDlg')?.open) renderTtsSettings(); }); } catch {}

  function readCommand(arg) {
    const list = state.searching ? (state.messages.get('__search__') || []) : (state.messages.get(state.current) || []);
    if (!list.length) { alertInline('Nothing to read here yet.'); return; }
    if (arg && /^#?\d+$/.test(arg) && arg.startsWith('#')) {
      const m = findMsg(Number(arg.slice(1)));
      if (!m) { alertInline(`Message ${arg} is not loaded in this view.`); return; }
      speakMessages([m]); return;
    }
    const n = arg ? Math.min(Math.max(parseInt(arg, 10) || 1, 1), 50) : 1;
    if (arg && !/^\d+$/.test(arg)) { alertInline('Use /read, /read 5 or /read #37.'); return; }
    speakMessages(list.slice(-n));
    infoInline(`Reading ${n === 1 ? 'the last message' : `the last ${n} messages`}${tts.engine === 'kokoro' ? ' with Kokoro' : ' with a system voice'} · /stop to stop`);
  }

  // ---------- team view: every agent's screen, live ----------
  async function loadTeam(id) {
    try { state.team[id] = await api(`/rooms/${encodeURIComponent(id)}/team`); } catch { state.team[id] = { room_id: id, watching: false, agents: [], panes: {}, settings: {} }; }
  }
  async function applyView() {
    const proj = projectOf(state.current);
    const usage = !state.searching && (state.current === USAGE || (proj && state.view === 'usage'));
    const tasks = !usage && !state.searching && proj && state.view === 'tasks';
    const docs = !usage && !tasks && !state.searching && proj && state.view === 'docs';
    const team = !usage && !tasks && !docs && state.view === 'team' && proj && !state.searching;
    $('#msgs').hidden = !!(team || usage || tasks || docs); $('#team').hidden = !team; $('#usage').hidden = !usage; $('#tasks').hidden = !tasks; $('#docs').hidden = !docs; $('#composer').hidden = !!(usage || tasks || docs);
    if (docs) openDocsView();
    if (state.view !== 'chat' || !proj) state.qOpen = false;
    renderQPanel();
    if (proj && !state.tasks[state.current]) loadTasks(state.current);
    renderHeader();
    if (usage) loadUsage();
    if (tasks) renderTasks();
    if (proj && (!state.team[state.current] || state.team[state.current].stub)) { await loadTeam(state.current); renderSidebar(); }
    if (team) renderTeam();
  }
  // "inactive" = idle (or no screen) for INACTIVE_MIN minutes; the lead and anyone waiting for an approval always show
  const INACTIVE_MIN = 10;
  state.hideInactive = localGet('airc.hideInactive') === 'on';
  function isInactive(t, n) {
    if (n.toLowerCase() === String(t.settings?.lead || '').toLowerCase()) return false;
    const p = t.panes?.[n];
    if (!p) return true;
    if (p.state === 'approval' || p.state === 'working' || bgTasks(p) || p.limit) return false;
    return Date.now() - (p.changed_at || 0) > INACTIVE_MIN * 60e3;
  }
  const hiddenAgents = (t) => (state.hideInactive ? (t.agents || []).filter((n) => isInactive(t, n)) : []);
  // the Team view's name filter (per browser tab; cleared when you switch rooms)
  state.teamFilter = '';
  const filterMiss = (n) => !!state.teamFilter && !n.toLowerCase().includes(state.teamFilter.toLowerCase());
  const shownAgents = (t) => { const h = new Set(hiddenAgents(t)); return (t.agents || []).filter((n) => !h.has(n) && !filterMiss(n)); };
  function teamAgents(t) {
    const lead = (t.settings?.lead || '').toLowerCase();
    const waiting = (n) => (t.panes?.[n]?.state === 'approval' ? 1 : 0);   // approvals first, then the lead
    return shownAgents(t).sort((a, b) => waiting(b) - waiting(a) || (b.toLowerCase() === lead) - (a.toLowerCase() === lead) || a.localeCompare(b));
  }
  // background shells the CLI reports in its footer (Claude Code "· 1 shell" / "2 background tasks", Codex "1 background terminal running"):
  // the agent sits idle at its prompt but a dev server, build or test run is still going
  function bgTasks(p) {
    const tail = String(p?.text || '').split('\n').filter((l) => l.trim()).slice(-4).join('\n');
    const m = tail.match(/\b(\d+)\s+(background\s+(?:tasks?|terminals?|shells?|jobs?)|shells?|bash(?:es)?)\b/i);
    return m && +m[1] > 0 ? `${m[1]} ${m[2].toLowerCase().replace(/\s+/g, ' ')}` : '';
  }
  const agoText = (ms) => { if (!ms) return ''; const s = Math.round((Date.now() - ms) / 1000); return s < 8 ? 'active now' : s < 90 ? `quiet ${s}s` : s < 5400 ? `quiet ${Math.round(s / 60)}m` : `quiet ${Math.round(s / 3600)}h`; };
  function cardHtml(name, t) {
    const p = t.panes?.[name] || { text: '', state: 'idle' };
    const a = state.agents.find((x) => x.name.toLowerCase() === name.toLowerCase());
    const lead = (t.settings?.lead || '').toLowerCase() === name.toLowerCase();
    const pz = pausedAg(t.room_id || state.current, name);
    return `<div class="card s-${esc(p.state)}${pz ? ' paused' : ''}" data-card="${esc(name)}" data-lim="${esc(p.limit?.kind || '')}">
      <div class="ch">${document.body.classList.contains('quiet') ? sav(name) : ''}<b>${esc(name)}</b>${lead ? '<span title="lead">★</span>' : ''}
        <span class="model">${esc([a?.provider, a?.model].filter(Boolean).join(' · '))}</span><span class="sp"></span>${usageToday(name, 'uc')}
        <span class="ago" data-ago="${p.changed_at || 0}">${agoText(p.changed_at)}</span><span class="st">${esc(p.state)}</span></div>
      <div class="ca">
        <button class="tbtn" data-model="${esc(name)}" title="Switch ${esc(name)}'s model (keeps its conversation)">Model</button>
        ${pz ? '' : `<button class="tbtn" data-wake="${esc(name)}" title="Tell ${esc(name)} to read the room now">Wake</button>`}
        <button class="tbtn" data-pausea="${esc(name)}" data-on="${pz ? 0 : 1}" title="${pz ? `Put ${esc(name)} back to work: it gets the messages that came in meanwhile` : `Take ${esc(name)} off work for now (e.g. its account is out of credits): nothing is typed into it until you resume it`}">${pz ? 'Resume' : 'Pause'}</button>
        ${lead ? '' : `<button class="tbtn" data-mklead="${esc(name)}" title="Make ${esc(name)} the lead of this room (for today, or from now on)">Make lead</button>`}
        <button class="tbtn" data-restart="${esc(name)}" title="Restart ${esc(name)}'s CLI (it resumes its conversation). Use it when it is stuck, crashed or logged out">Restart</button>
        <button class="tbtn" data-clone="${esc(name)}" title="Add a copy of ${esc(name)}: same CLI, model, role and instructions under a new name (change the model if this one is rate-limited)">Clone</button>
        <button class="tbtn warn" data-remove="${esc(name)}" title="Remove ${esc(name)} from the team: stops its CLI and moves agents/${esc(name)}/ to agents/.removed/">Remove</button></div>
      ${pz ? `<div class="appr lim"><span><b>Paused</b>${pz.why ? ` · ${esc(pz.why)}` : ''} · since ${esc(fmtTime(pz.since))}. Nothing is typed into it; its messages wait.</span><button class="tbtn" data-pausea="${esc(name)}" data-on="0">Resume</button></div>` : ''}
      ${p.limit && p.state !== 'approval' ? `<div class="appr lim"><span><b>${p.limit.kind === 'credits' ? 'Out of credits' : p.limit.kind === 'limit' ? 'Usage limit reached' : 'Rate-limited'}</b>${p.limit.resets ? ` · resets ${esc(p.limit.resets)}` : ''}${p.limit.kind === 'credits' ? ' · top up the account, or' : ' ·'} switch to another model</span>
        <button class="tbtn" data-model="${esc(name)}">Switch model</button>
        <button class="tbtn" data-clone="${esc(name)}" title="Add a copy of ${esc(name)} on another model">Clone</button>${lead ? '<button class="tbtn" data-mklead="" title="Let another agent lead while this one is stuck">Pass the lead…</button>' : ''}</div>` : ''}
      ${p.state === 'approval' ? `<div class="appr"><span>Waiting for approval${p.prompt ? `: <b>${esc(p.prompt)}</b>` : ''}</span>
        <button class="tbtn" data-approve="${esc(name)}" data-act="yes">Approve</button>
        <button class="tbtn" data-approve="${esc(name)}" data-act="always" title="Yes, and do not ask again this session">Always</button>
        <button class="tbtn warn" data-approve="${esc(name)}" data-act="no">Deny</button></div>` : ''}
      <pre class="screen">${esc(p.text || '(no screen yet)')}</pre>${liveCodeHtml(t, name)}${termBar(name, t)}</div>`;
  }
  // Live code: the file this agent is changing, read on this computer by the room watcher (no tokens). Settings → Agents
  // turns it on or off for every project; a project can choose for itself in its team settings.
  function streamOn(t) { const v = t?.settings?.stream_code; return v === 'on' ? true : v === 'off' ? false : state.streamCode !== false; }
  function liveCodeHtml(t, name) {
    if (!streamOn(t) || !(t.caps || []).includes('live_code')) return '';
    const c = t.panes?.[name]?.code;
    return `<div class="livecode" data-sig="${esc(liveSig(t, name))}">${liveCodeInner(c)}</div>`;
  }
  const liveSig = (t, name) => `${streamOn(t) && (t.caps || []).includes('live_code')}|${t.panes?.[name]?.code?.at || 0}`;
  function liveCodeInner(c) {
    if (!c) return '<div class="lc-h"><b>Live code</b><span class="mut">The file this agent changes shows here.</span></div>';
    const marks = new Set(c.marks || []);
    const rows = (c.lines || []).map((l, i) => `<div class="ln${marks.has(i) ? ' add' : ''}"><span class="g">${c.start + i}</span><span class="m">${marks.has(i) ? '+' : ''}</span><span class="t">${esc(l) || ' '}</span></div>`).join('');
    const chips = (c.files || []).map((f) => `<span class="chip${f.path === c.file ? ' on' : ''}" title="${esc(f.path)}">${esc(f.path.split('/').pop())} <span class="a">+${f.add}</span>${f.del ? ` <span class="d">−${f.del}</span>` : ''}${f.new ? ' <span class="mut">new</span>' : ''}</span>`).join('');
    return `<div class="lc-h"><b>Live code</b><code class="lc-f" title="${esc(c.file)}">${esc(c.file)}</code><span class="sp"></span><span class="lc-n"><span class="a">+${c.add}</span>${c.del ? ` <span class="d">−${c.del}</span>` : ''}</span><span class="lc-ago" data-at="${c.at}">${lcAgo(c.at)}</span></div>`
      + `<div class="lc-code">${rows}</div>${chips ? `<div class="lc-files">${chips}</div>` : ''}`;
  }
  function lcAgo(at) { const sec = Math.max(0, Math.round((Date.now() - at) / 1000)); return sec < 10 ? 'changed just now' : sec < 60 ? `changed ${sec} s ago` : `changed ${agoShort(at)} ago`; }
  function scrollLive(root) {   // the changed lines in view
    (root?.matches?.('.livecode') ? [root] : root?.querySelectorAll?.('.livecode') || []).forEach((el) => {
      const box = el.querySelector('.lc-code'), add = box?.querySelector('.ln.add');
      if (box && add) box.scrollTop = Math.max(0, add.offsetTop - box.offsetTop - 24);
    });
  }
  function syncLiveCode(card, name, t) {
    const el = card.querySelector('.livecode');
    if ((el?.dataset.sig || '') === (streamOn(t) && (t.caps || []).includes('live_code') ? liveSig(t, name) : '')) return;
    const html = liveCodeHtml(t, name);
    if (el) el.outerHTML = html; else card.querySelector('pre.screen')?.insertAdjacentHTML('afterend', html);
    scrollLive(card);
  }
  // type into the agent's terminal: answer a menu or question its CLI is showing (the watcher sends it with tmux send-keys)
  const TERM_KEYS = [['Up', '↑', 'Up arrow'], ['Down', '↓', 'Down arrow'], ['Enter', '⏎', 'Enter'], ['Escape', 'Esc', 'Escape'], ['Tab', 'Tab', 'Tab'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['y', 'y'], ['n', 'n'], ['C-c', '^C', 'Ctrl+C: interrupts what the agent is doing']];
  state.termDraft = {};
  function termBar(name, t) {
    if (!t.watching) return '';
    if (!(t.caps || []).includes('keys')) return `<div class="term"><span class="old">To type into this terminal from here, run <code>tropa update</code> in the project folder.</span></div>`;
    return `<div class="term" data-term="${esc(name)}">${TERM_KEYS.map(([k, l, tip]) => `<button type="button" class="${k === 'C-c' ? 'cc' : ''}" data-tkey="${esc(k)}" title="Send ${esc(tip || k)} to ${esc(name)}">${esc(l)}</button>`).join('')}
      <input data-term-in="${esc(name)}" value="${esc(state.termDraft[name] || '')}" placeholder="Type to ${esc(name)}… Enter sends" autocomplete="off" spellcheck="false" title="Typed into ${esc(name)}'s terminal, then Enter. Empty + Enter just presses Enter."></div>`;
  }
  // re-rendering a card replaces its input: keep the cursor in it while you type
  function keepTermFocus(fn) {
    const el = document.activeElement?.dataset?.termIn !== undefined ? document.activeElement : null;
    const at = el ? [el.dataset.termIn, el.selectionStart, el.selectionEnd] : null;
    fn();
    if (at) { const i = document.querySelector(`[data-term-in="${CSS.escape(at[0])}"]`); if (i && i !== document.activeElement) { i.focus(); i.setSelectionRange(at[1], at[2]); } }
  }
  async function sendTerm(name, body, btn) {
    try {
      await api(`/rooms/${encodeURIComponent(state.current)}/agents/${encodeURIComponent(name)}/keys`, { method: 'POST', body });
      if (btn) { btn.classList.add('sent'); setTimeout(() => btn.classList.remove('sent'), 500); }
      return true;
    } catch (err) { alertInline(err.message); return false; }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.term [data-tkey]'); if (!b) return;
    const name = b.closest('[data-term]').dataset.term, k = b.dataset.tkey;
    if (k === 'C-c' && !confirm(`Send Ctrl+C to ${name}? It interrupts what ${name} is doing right now.`)) return;
    sendTerm(name, { keys: [k] }, b);
  });
  document.addEventListener('input', (e) => { const n = e.target.dataset?.termIn; if (n !== undefined) state.termDraft[n] = e.target.value; });
  document.addEventListener('keydown', async (e) => {
    const n = e.target.dataset?.termIn; if (n === undefined || e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const text = e.target.value;
    if (await sendTerm(n, text ? { text } : { keys: ['Enter'] })) { e.target.value = ''; state.termDraft[n] = ''; }
  });
  // ---- graph layout ----
  function graphSelected(t) {
    const names = t.agents || [];
    if (state.graphSel && names.includes(state.graphSel)) return state.graphSel;
    return teamAgents(t)[0];
  }
  let graphH = 600;   // grows with a big team (dragging clamps to it)
  function graphModel(t) {
    const human = state.human || 'you';
    const agents = shownAgents(t);
    const lead = agents.find((a) => a.toLowerCase() === String(t.settings?.lead || '').toLowerCase());
    const ring = agents.filter((a) => a !== lead).sort((a, b) => a.localeCompare(b));
    const n = ring.length, Rx = 290, Ry = 205 + Math.max(0, n - 8) * 14;
    const W = 800, cx = 400, cy = 120 + Ry, H = graphH = cy + Ry + 90;
    const pos = { [human]: { x: cx, y: 62 } };
    if (lead) pos[lead] = { x: cx, y: cy };
    ring.forEach((a, i) => {   // around the lead on an oval through the bottom, leaving the top for you
      const ang = (n === 1 ? 90 : -18 + (216 * i) / (n - 1)) * Math.PI / 180;
      pos[a] = { x: cx + Rx * Math.cos(ang), y: cy + Ry * Math.sin(ang) };
    });
    const saved = graphSaved();   // where you dragged them (this browser, per room)
    for (const [k, p] of Object.entries(pos)) {
      const sp = saved[k === human ? HUMAN_KEY : k.toLowerCase()];
      if (sp) pos[k] = clampNode(sp.x, sp.y, W, H);
    }
    const byLower = new Map(Object.keys(pos).map((k) => [k.toLowerCase(), k]));
    const msgs = (state.messages.get(state.current) || []).filter((m) => m.sender_kind !== 'system').slice(-60);
    const edges = new Map();
    for (const m of msgs) {
      const src = m.sender_kind === 'human' ? human : byLower.get(m.sender.toLowerCase());
      if (!src) continue;
      const ments = m.mentions || [];
      let dsts = ments.some((x) => ['all', 'here', 'team', 'everyone'].includes(x)) ? agents : ments.map((x) => byLower.get(x)).filter(Boolean);
      if (!dsts.length && m.sender_kind === 'human' && lead) dsts = [lead];   // unaddressed human messages go to the lead
      for (const d of new Set(dsts)) {
        if (d === src) continue;
        const k = src + '\u0000' + d;
        const e = edges.get(k) || { src, dst: d, count: 0, last: 0 };
        e.count++; e.last = Math.max(e.last, m.id); edges.set(k, e);
      }
    }
    const recentIds = new Set(msgs.slice(-3).map((m) => m.id));
    return { W, H, pos, human, lead, edges: [...edges.values()].map((e) => ({ ...e, recent: recentIds.has(e.last) })) };
  }
  function nodeState(t, name, human) {
    if (name === human) return 'human';
    const p = t.panes?.[name];
    return !p ? 'offline' : p.limit && p.state !== 'approval' ? 'limited' : p.state === 'idle' && bgTasks(p) ? 'background' : p.state;
  }
  const nodeSub = (t, name, st) => st === 'human' ? 'you' : st === 'approval' ? 'needs approval' : st === 'background' ? `running ${bgTasks(t.panes?.[name])}`
    : st === 'limited' ? limitLabel(t.panes?.[name]) : st;
  // out of credits / usage limit / rate-limited, as read off the agent's screen by the watcher
  function limitLabel(p) {
    const l = p?.limit; if (!l) return '';
    return l.kind === 'credits' ? 'out of credits' : l.kind === 'limit' ? `usage limit${l.resets ? ` · resets ${l.resets}` : ''}` : 'rate-limited';
  }
  // Drag a node to arrange the graph; positions are kept per room in this browser
  const HUMAN_KEY = '\u0000you';
  const graphKey = () => 'airc.gpos.' + state.current;
  function graphSaved() { try { return JSON.parse(localGet(graphKey()) || '{}') || {}; } catch { return {}; } }
  const clampNode = (x, y, W = 800, H = graphH) => ({ x: Math.min(W - 40, Math.max(40, x)), y: Math.min(H - 50, Math.max(36, y)) });
  let gdrag = null, graphMoved = false;
  function graphPoint(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  document.addEventListener('pointerdown', (e) => {
    const g = e.target.closest?.('#graph [data-gdrag]'); if (!g || e.button > 0) return;
    const svg = g.ownerSVGElement, m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(g.getAttribute('transform') || ''), p = graphPoint(svg, e);
    gdrag = { key: g.dataset.gdrag, dx: p.x - Number(m?.[1] || 0), dy: p.y - Number(m?.[2] || 0), x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
  });
  document.addEventListener('pointermove', (e) => {
    if (!gdrag || e.pointerId !== gdrag.id) return;
    if (!gdrag.moved && Math.hypot(e.clientX - gdrag.x0, e.clientY - gdrag.y0) < 5) return;   // a click, so far
    if (!gdrag.moved) $('#graph')?.setPointerCapture?.(e.pointerId);   // only once it's a drag: a plain click still reaches the node
    gdrag.moved = true; e.preventDefault();
    const svg = $('#graph svg'); if (!svg) return;
    const p = graphPoint(svg, e), saved = graphSaved();
    saved[gdrag.key] = clampNode(Math.round(p.x - gdrag.dx), Math.round(p.y - gdrag.dy));
    localSet(graphKey(), JSON.stringify(saved));
    if (!gdrag.raf) gdrag.raf = requestAnimationFrame(() => { if (gdrag) gdrag.raf = 0; const t = state.team[state.current]; if (t && $('#graph')) $('#graph').innerHTML = graphSvg(t); });
  });
  const endDrag = (e) => { if (!gdrag || (e && e.pointerId !== gdrag.id)) return; graphMoved = gdrag.moved; gdrag = null; setTimeout(() => { graphMoved = false; }, 0);   // only the click that ends this drag is ignored, not the next real one
    if (graphMoved) { const t = state.team[state.current]; if (t && $('#graph')) $('#graph').innerHTML = graphSvg(t); } };
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  document.addEventListener('click', (e) => {   // the click that ends a drag doesn't select the node
    if (graphMoved && e.target.closest?.('#graph')) { graphMoved = false; e.stopPropagation(); e.preventDefault(); return; }
    graphMoved = false;
    if (e.target.closest?.('[data-greset]')) { localSet(graphKey(), '{}'); const t = state.team[state.current]; if (t && $('#graph')) $('#graph').innerHTML = graphSvg(t); }
    const zb = e.target.closest?.('#graph [data-gzoom]');
    if (zb) {
      const step = Number(zb.dataset.gzoom), i = GZOOM.indexOf(graphZoom());
      localSet('airc.gzoom', String(step ? GZOOM[Math.max(0, Math.min(GZOOM.length - 1, i + step))] : 1));
      const t = state.team[state.current]; if (t && $('#graph')) $('#graph').innerHTML = graphSvg(t);
    }
  }, true);
  const GZOOM = [0.6, 0.75, 0.9, 1, 1.25, 1.5, 1.75, 2];
  const graphZoom = () => { const z = Number(localGet('airc.gzoom')); return GZOOM.includes(z) ? z : 1; };
  const hueOf = (name) => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 360; };   // the same hue as the agent's chat avatar
  function graphSvg(t) {
    const g = graphModel(t); const r = 30; const sel = graphSelected(t);
    const hues = new Set();
    const edgeSvg = [], pills = [], dots = [];
    for (const e of g.edges) {
      const a = g.pos[e.src], b = g.pos[e.dst]; if (!a || !b) continue;
      const you = e.src === g.human, hue = you ? 0 : hueOf(e.src); if (!you) hues.add(hue);
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const off = Math.min(46, 16 + len * 0.08);   // bend so A→B and B→A don't overlap
      const mx = (a.x + b.x) / 2 - uy * off, my = (a.y + b.y) / 2 + ux * off;
      const sx = a.x + ux * (r + 6), sy = a.y + uy * (r + 6), ex = b.x - ux * (r + 11), ey = b.y - uy * (r + 11);
      const d = `M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
      const cls = you ? ' you' : '', st = you ? '' : ` style="--h:${hue};--w:${(Math.min(e.count, 10) / 4).toFixed(2)}"`;
      edgeSvg.push(`<path class="edge${cls} ${e.recent ? 'recent' : ''}"${you ? ` style="--w:${(Math.min(e.count, 10) / 4).toFixed(2)}"` : st} d="${d}" marker-end="url(#gArr${you ? 'You' : hue})"><title>${esc(e.src)} → ${esc(e.dst)}: ${e.count} message${e.count > 1 ? 's' : ''}</title></path>`);
      if (e.recent) dots.push(`<circle class="edot${cls}"${you ? '' : ` style="--h:${hue}"`} r="3.4"><animateMotion dur="1.8s" repeatCount="indefinite" path="${d}"/></circle>`);
      if (e.count > 1) {   // the count sits on the curve's middle (a quadratic's midpoint is halfway to its control point)
        const px = (sx + 2 * mx + ex) / 4, py = (sy + 2 * my + ey) / 4, w = 12 + 7 * String(e.count).length;
        pills.push(`<g class="epill" transform="translate(${px.toFixed(1)},${py.toFixed(1)})"><rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="6"/><text dy="4">${e.count}</text></g>`);
      }
    }
    const nodeSvg = Object.entries(g.pos).map(([name, p]) => {
      const st = nodeState(t, name, g.human);
      const ini = name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
      const sub = nodeSub(t, name, st);
      return `<g class="node s-${st} ${name === sel ? 'sel' : ''}" style="--ac:${st === 'human' ? 'var(--accent)' : colorFor(name)}" ${st === 'human' ? '' : `data-node="${esc(name)}"`} data-gdrag="${esc(st === 'human' ? HUMAN_KEY : name.toLowerCase())}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})">
        <circle class="halo" r="${r + 16}" filter="url(#gBlur)"/><circle class="pulse" r="${r}"/>
        ${name === g.lead ? `<circle class="lead" r="${r + 7}"/>` : ''}<circle class="ring" r="${r + 3.5}"/>
        <circle class="core" r="${r}"/><circle class="shade" r="${r}"/><circle class="rim" r="${r - 1.5}"/><text class="ini" dy="5">${esc(ini)}</text>
        <text class="lbl" y="${r + (name === g.lead ? 25 : 21)}">${esc(name)}${name === g.lead ? ' ★' : ''}</text>
        <text class="sub" y="${r + (name === g.lead ? 40 : 36)}"><tspan class="sd">● </tspan><tspan class="subt">${esc(sub)}</tspan></text>
        <title>${esc(name)}${name === g.lead ? ' (lead)' : ''}: ${esc(sub)}</title></g>`;
    }).join('');
    const grid = [];
    for (let x = 40; x < g.W; x += 40) grid.push(`<line class="gbg-line" x1="${x}" y1="0" x2="${x}" y2="${g.H}"/>`);
    for (let y = 40; y < g.H; y += 40) grid.push(`<line class="gbg-line" x1="0" y1="${y}" x2="${g.W}" y2="${y}"/>`);
    const arrow = (id, cls, style) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="emark ${cls}"${style} d="M0,1 L10,5 L0,9 L2.5,5 z"/></marker>`;
    const z = graphZoom(), moved = Object.keys(graphSaved()).length;
    const lead = g.lead && g.pos[g.lead];
    return `<div class="ghead"><div><h4>Team map</h4><p>Who is talking to whom, from the last 60 messages</p></div>
        <div class="gtools">${moved ? '<button type="button" class="txt" data-greset title="Put everyone back in place">Reset layout</button>' : ''}
          <span class="seg"><button type="button" data-gzoom="-1" title="Zoom out" aria-label="Zoom out"${z <= GZOOM[0] ? ' disabled' : ''}>−</button><button type="button" class="txt" style="border:0;border-radius:0;border-left:1px solid var(--line)" data-gzoom="0" title="Actual size">${Math.round(z * 100)}%</button><button type="button" data-gzoom="1" title="Zoom in" aria-label="Zoom in"${z >= GZOOM[GZOOM.length - 1] ? ' disabled' : ''}>+</button></span></div></div>
      <div class="gcanvas" style="--gz:${z}"><svg viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="Team map: who is talking to whom" data-lead="${esc(g.lead || '')}">
      <defs>
        <radialGradient id="gGlow"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.16"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></radialGradient>
        <radialGradient id="gShade" cx="35%" cy="28%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".55" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
        <filter id="gBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
        ${arrow('gArrYou', 'you', '')}${[...hues].map((h) => arrow('gArr' + h, '', ` style="--h:${h}"`)).join('')}
      </defs>
      <g aria-hidden="true">${grid.join('')}${lead ? `<circle cx="${lead.x}" cy="${lead.y}" r="230" fill="url(#gGlow)"/>` : ''}</g>
      ${edgeSvg.join('')}${dots.join('')}${pills.join('')}${nodeSvg}</svg></div>
      <div class="legend"><span><i style="background:var(--ok)"></i>working</span><span><i style="background:var(--run)"></i>background shell</span><span><i style="background:var(--lim)"></i>limit / out of credits</span><span><i style="background:var(--idle)"></i>idle</span><span><i style="background:var(--human)"></i>needs approval</span><span><i style="background:var(--fill-accent);box-shadow:0 0 0 2px var(--accent)"></i>you</span></div>
      <div class="ghint">Arrows: who mentioned whom, in the sender's color; thicker means more messages, and moving dots are the latest ones. Click an agent to see its terminal, drag it to move it.</div>`;
  }
  function updateGraph() {
    const t = state.team[state.current]; const graph = $('#graph'); const side = $('#graphSide');
    if (!t || !graph || !side) { renderTeam(); return; }
    const nodes = [...graph.querySelectorAll('[data-node]')].map((n) => n.dataset.node).sort().join();
    if (nodes !== [...(t.agents || [])].sort().join()) { renderTeam(); return; }
    const lead = (t.agents || []).find((a) => a.toLowerCase() === String(t.settings?.lead || '').toLowerCase()) || '';
    if ((graph.querySelector('svg')?.dataset.lead || '') !== lead) graph.innerHTML = graphSvg(t);   // the room's settings came in, or the lead changed
    for (const g of graph.querySelectorAll('[data-node]')) {
      const st = nodeState(t, g.dataset.node, state.human);
      if (!g.classList.contains('s-' + st)) { g.classList.remove('s-idle', 's-working', 's-approval', 's-background', 's-limited', 's-offline'); g.classList.add('s-' + st); }
      const sub = nodeSub(t, g.dataset.node, st), el = g.querySelector('.subt');
      if (el.textContent !== sub) el.textContent = sub;
    }
    const name = graphSelected(t), p = t.panes?.[name], card = side.querySelector('[data-card]');
    if (!card || card.dataset.card !== name || !p || !card.classList.contains('s-' + p.state) || card.dataset.lim !== (p.limit?.kind || '')) { keepTermFocus(() => { side.innerHTML = cardHtml(name, t); }); const pre = side.querySelector('pre.screen'); if (pre) pre.scrollTop = pre.scrollHeight; scrollLive(side); return; }
    const pre = card.querySelector('pre.screen'); const stick = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 24;
    if (pre.textContent !== p.text) { pre.textContent = p.text || '(no screen yet)'; if (stick) pre.scrollTop = pre.scrollHeight; }
    const ago = card.querySelector('.ago'); ago.dataset.ago = p.changed_at || 0; ago.textContent = agoText(p.changed_at);
    syncLiveCode(card, name, t);
  }

  function renderTeamBar() {
    const bar = $('#teamBar'); const t = state.team[state.current];
    if (!bar || !t) return;
    keepFilterFocus(() => fillTeamBar(bar, t));
  }
  // re-rendering replaces the filter box: keep the cursor in it while you type
  let filterFocus = null;
  function keepFilterFocus(fn) {
    const el = document.activeElement?.id === 'teamFilter' ? document.activeElement : null;
    const outer = !filterFocus;
    if (el && outer) filterFocus = [el.selectionStart, el.selectionEnd];
    try { fn(); } finally {
      if (outer && filterFocus) { const i = $('#teamFilter'); if (i) { i.focus(); i.setSelectionRange(...filterFocus); } filterFocus = null; }
    }
  }
  function fillTeamBar(bar, t) {
    const s = t.settings || {};
    const names = [...new Set([...(t.agents || []), ...state.agents.filter((a) => (a.project || '') === projectOf(state.current)).map((a) => a.name)])];
    const paused = s.wake === 'paused';
    const L = state.teamLayout;
    const sel = (key, opts, cur) => `<select data-set="${key}">${opts.map(([v, l]) => `<option value="${v}" ${String(cur) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const row = (label, ctl, tip = '') => `<label class="ts-row"${tip ? ` title="${esc(tip)}"` : ''}><span>${label}</span>${ctl}</label>`;
    const sw = (attr, on, label, tip) => `<button type="button" class="ts-sw" role="switch" aria-checked="${on}" ${attr} title="${esc(tip)}"><span class="k" aria-hidden="true"></span>${label}</button>`;
    const h = hiddenAgents(t).length;
    bar.innerHTML = `
      <div class="tb-row" role="toolbar" aria-label="Team">
        <span class="seg" role="radiogroup" aria-label="Layout">${[['graph', 'Graph'], ['auto', 'Screens'], ['1', '1'], ['2', '2'], ['3', '3']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${L === v}" data-layout="${v}" class="${L === v ? 'on' : ''}" title="${v === 'graph' ? 'Who is talking to whom' : v === 'auto' ? 'Every agent\'s screen, as many as fit' : v + ' screens per row'}">${l}</button>`).join('')}</span>
        <label class="team-filter"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input id="teamFilter" type="search" placeholder="Filter agents" value="${esc(state.teamFilter)}" spellcheck="false" aria-label="Filter agents by name"></label>
        <label class="ts-check" title="Hide agents idle for over ${INACTIVE_MIN} min (the lead and anyone waiting for you always show)"><input type="checkbox" data-hideinactive ${state.hideInactive ? 'checked' : ''}> Only active${state.hideInactive && h ? ` <span class="mut">· ${h} hidden</span>` : ''}</label>
        <span class="sp"></span>
        ${sw(`data-setwake="${paused ? 'auto' : 'paused'}"`, !paused, 'Auto-wake', paused ? 'Paused: nothing wakes the agents. Click to resume.' : 'Agents wake when a message is for them. Click to pause the room.')}
        ${sw(`data-setapprove="${s.auto_approve ? 'off' : 'on'}"`, !!s.auto_approve, 'Auto-approve', s.auto_approve ? 'Agents run without asking; the watcher presses yes on any prompt. Click Restart all to apply.' : 'Agents ask before risky actions, and you approve here. Click Restart all to apply.')}
        <button class="tbtn" data-wake="*" ${t.watching ? '' : 'disabled'}>Wake all</button>
        <button class="tbtn" data-restartall ${t.watching && (t.agents || []).length ? '' : 'disabled'} title="Stop and start every agent's CLI, e.g. after changing Auto-approve. Each agent continues its conversation.">Restart all</button>
        <button class="tbtn pri" data-addagent>Add agent</button>
        <button type="button" class="tbtn ic ${state.teamSettings ? 'on' : ''}" data-teamsettings aria-expanded="${!!state.teamSettings}" aria-label="Team settings" title="Team settings"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg></button>
      </div>
      <aside class="ts-panel" aria-label="Team settings" ${state.teamSettings ? '' : 'hidden'}>
        <div class="ts-top"><b>Team settings</b><button type="button" class="x" data-teamsettings aria-label="Close team settings">×</button></div>
        <div class="ts-sec"><div class="ts-h">Who gets woken</div>
          ${row('Lead', `<select data-set="lead"><option value="">none</option>${names.map((n) => `<option ${n.toLowerCase() === (s.lead || '').toLowerCase() ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`, 'Gets the messages that name nobody')}
          ${row('Messages wake', sel('wake_rules', [['smart', "who is @mentioned"], ['all', 'everyone']], s.wake_rules === 'all' ? 'all' : 'smart'), 'smart: @mentions, the lead, and @all · everyone: every message wakes every agent')}
          ${row('Wait between wakes', `<span><input type="number" min="0" max="3600" data-set="cooldown_seconds" value="${esc(s.cooldown_seconds ?? 20)}"> s</span>`, 'Minimum seconds between wake-ups of the same agent')}
          ${row('Most wakes per hour', `<span><input type="number" min="0" max="1000" data-set="max_wakes_per_agent_per_hour" value="${esc(s.max_wakes_per_agent_per_hour ?? 0)}"> /h</span>`, '0 = no limit')}</div>
        <div class="ts-sec"><div class="ts-h">When the lead wants to…</div>
          ${row('Add an agent', sel('team_growth', [['ask', 'ask me'], ['auto', 'do it'], ['off', "do not allow"]], s.team_growth || 'ask'), 'request_agent: ask you in the room, add it at once, or not allowed. You can always add one yourself.')}
          ${s.team_growth === 'auto' ? row('…at most', `<span><input type="number" min="0" max="20" data-set="auto_agents_per_hour" value="${esc(s.auto_agents_per_hour ?? 2)}"> /h</span>`, 'Past this, its requests wait for your OK') : ''}
          ${row('Start a new room', sel('room_growth', [['ask', 'ask me'], ['auto', 'do it'], ['off', "do not allow"]], s.room_growth || 'ask'), 'create_room for part of the work')}
          ${row('Remove an agent', sel('team_shrink', [['auto', 'do it'], ['ask', 'ask me'], ['off', "do not allow"]], s.team_shrink || 'auto'), 'Removals you ask for in the chat are always confirmed first')}</div>
        <div class="ts-sec"><div class="ts-h">Keeping it healthy</div>
          ${row('Auto-heal', sel('auto_heal', [['true', 'on'], ['false', 'off']], String(s.auto_heal ?? true)), 'Holds wakes for agents at their limit. Nudges, then restarts, agents on quiet cards. Wakes the lead in a quiet room. Interrupts steps stuck for 30 min.')}
          ${row('Compact sessions', sel('auto_compact', [['true', 'on'], ['false', 'off']], String(s.auto_compact ?? true)), "Shrinks a long session (its CLI's /compact or /compress) after a card or when idle; the lead is only asked")}
          ${(s.auto_compact ?? true) ? `${row('…past', `<span><input type="number" min="20" max="2000" step="10" data-set="compact_at_k" value="${esc(s.compact_at_k ?? 150)}"> k tokens</span>`)}${row('…or idle', `<span><input type="number" min="2" max="240" data-set="compact_idle_min" value="${esc(s.compact_idle_min ?? 10)}"> min</span>`)}` : ''}</div>
        <div class="ts-sec"><div class="ts-h">What you see</div>
          ${row('Stream code changes', sel('stream_code', [['', `as in Settings (${state.streamCode !== false ? 'on' : 'off'})`], ['on', 'on'], ['off', 'off']], s.stream_code || ''), 'Shows the file each agent changes under its screen. Uses no tokens. Secret files (.env, keys) are never shown.')}</div>
        <div class="ts-sec"><div class="ts-h">This project</div>
          <div class="ts-links"><button type="button" class="linkbtn" data-projkeys>API keys</button><button type="button" class="linkbtn" data-projtools>Tools</button><button type="button" class="linkbtn" data-fixteam title="Restart whatever stopped: the room watcher and any agent that crashed (they resume their conversation). Starts the team if it is not running.">Fix the team</button></div>
          <div class="mut" style="font-size:12px">${t.watching ? `Running in tmux session <code>${esc(t.tmux_session || '')}</code>` : 'The room watcher is offline'}</div></div>
      </aside>`;
  }

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'teamFilter') return;
    state.teamFilter = e.target.value.trim();
    renderTeam();
  });
  function renderTeam() { keepTermFocus(() => keepFilterFocus(renderTeamNow)); }
  function renderTeamNow() {
    const el = $('#team'); const t = state.team[state.current];
    if (!t) { el.innerHTML = '<div class="empty">Loading…</div>'; return; }
    const names = teamAgents(t);
    const L = state.teamLayout;
    const allIdle = t.watching && !names.length && (t.agents || []).length;
    const noMatch = allIdle && state.teamFilter && (t.agents || []).some((n) => !filterMiss(n)) === false;
    el.innerHTML = `<div class="team-bar" id="teamBar"></div><div id="attnPanel"></div>` + (noMatch
      ? `<div class="empty">No agent's name contains “${esc(state.teamFilter)}”. <button type="button" class="tbtn" data-clearfilter>Clear the filter</button></div>`
      : allIdle
      ? `<div class="empty">All ${t.agents.length} agents have been idle for over ${INACTIVE_MIN} minutes. <button type="button" class="tbtn" data-hideinactive>Show all</button></div>`
      : t.watching && names.length
      ? (L === 'graph'
        ? `<div class="graphwrap"><div class="graph" id="graph">${graphSvg(t)}</div><div class="graph-side" id="graphSide">${cardHtml(graphSelected(t), t)}</div></div>`
        : `<div class="grid ${L === 'auto' ? '' : 'cols-' + L}">${names.map((n) => cardHtml(n, t)).join('')}</div>`)
      : `<div class="empty">${t.watching ? 'The watcher is running, but no agents are in tmux yet.'
        : `The team is not running.<br>${state.host?.connected
          ? `<button type="button" class="tbtn pri start-team" id="startTeam">Start the team</button><br><small class="mut">Starts every agent that is not running, and the room watcher.</small>`
          : helperOff('the team cannot be started from here yet')}`}</div>`);
    renderTeamBar(); renderAttention();
    el.querySelectorAll('pre.screen').forEach((pre) => { pre.scrollTop = pre.scrollHeight; });
    scrollLive(el);
  }
  // Fix the team (Simple's Your team, Advanced's team bar): the host helper restarts what died, or starts the team
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-fixteam]'); if (!b) return;
    const label = b.textContent; b.disabled = true; b.textContent = 'Checking…';
    try { await api(`/rooms/${encodeURIComponent(state.current)}/fix`, { method: 'POST', body: {} }); b.textContent = 'Done: see the chat'; }
    catch (err) { alertInline(err.message); b.textContent = label; }
    setTimeout(() => { b.disabled = false; b.textContent = label; rsLast = ''; renderRside(); }, 4000);
  });
  // Start / Stop the team, at the right end of the view tabs
  const teamPower = new Map();   // room -> { busy: 'start' | 'stop', until }: each room's button shows its own team
  function renderTeamPower(show = !$('#viewTabs').hidden) {
    const b = $('#teamPower'), room = state.current, t = state.team[room] || {};
    b.hidden = !show; if (!show) return;
    const tp = teamPower.get(room);
    if (tp && (Date.now() > tp.until || (tp.busy === 'start' && t.watching) || (tp.busy === 'stop' && !t.watching))) teamPower.delete(room);
    const on = !!t.watching, busy = teamPower.get(room)?.busy || '';
    b.disabled = !!busy;
    b.className = `tpower ${on ? 'stop' : 'start'}`;
    b.innerHTML = busy ? (busy === 'start' ? 'Starting…' : 'Stopping…')
      : on ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>Stop team'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>Start team';
    b.title = on ? 'Stop every agent and the room watcher. Chat, tasks and files stay; Start brings them back where they left off.'
      : 'Start every agent and the room watcher';
  }
  $('#teamPower').addEventListener('click', async () => {
    const t = state.team[state.current] || {}, id = state.current, on = !!t.watching;
    if (on && !confirm(`Stop the team for ${projectOf(id)}?\n\nEvery agent and the room watcher stop, and work in progress is interrupted. Chat, tasks and files stay as they are.\n\nYou can start it again at any time. Each agent continues its conversation.`)) return;
    teamPower.set(id, { busy: on ? 'stop' : 'start', until: Date.now() + 60e3 }); renderTeamPower();
    try { await api(`/rooms/${encodeURIComponent(id)}/${on ? 'stop' : 'start'}`, { method: 'POST', body: {} }); }
    catch (err) { alertInline(err.message); teamPower.delete(id); }
    renderTeamPower();
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('#startTeam'); if (!b) return;
    b.disabled = true; b.textContent = 'Starting…';
    try { await api(`/rooms/${encodeURIComponent(state.current)}/start`, { method: 'POST', body: {} }); b.textContent = 'Starting… the screens appear here in a few seconds'; }
    catch (err) { alertInline(err.message); b.disabled = false; b.textContent = 'Start the team'; }
  });
  function updateCards() {
    const t = state.team[state.current];
    if (state.teamLayout === 'graph') { updateGraph(); return; }
    const names = teamAgents(t);
    const cards = [...document.querySelectorAll('#team [data-card]')].map((c) => c.dataset.card);
    if (names.join() !== cards.join()) { renderTeam(); return; }
    for (const n of names) {
      const card = document.querySelector(`#team [data-card="${CSS.escape(n)}"]`);
      const p = t.panes[n]; if (!card || !p) continue;
      if (!card.classList.contains('s-' + p.state) || card.dataset.lim !== (p.limit?.kind || '')) {   // state or limit changed: rebuild this card (approval/limit buttons)
        const pre = card.querySelector('pre.screen'); const top = pre?.scrollTop;
        const stick = pre ? pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 24 : true;
        keepTermFocus(() => { card.outerHTML = cardHtml(n, t); });
        const np = document.querySelector(`#team [data-card="${CSS.escape(n)}"] pre.screen`);
        if (np) np.scrollTop = stick ? np.scrollHeight : top;
        scrollLive(np?.parentElement);
        continue;
      }
      const pre = card.querySelector('pre.screen');
      const stick = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 24;
      if (pre.textContent !== p.text) { pre.textContent = p.text || '(no screen yet)'; if (stick) pre.scrollTop = pre.scrollHeight; }
      const ago = card.querySelector('.ago'); ago.dataset.ago = p.changed_at || 0; ago.textContent = agoText(p.changed_at);
      syncLiveCode(card, n, t);
    }
  }
  setInterval(() => { document.querySelectorAll('#team .ago').forEach((e) => { e.textContent = agoText(Number(e.dataset.ago)); }); document.querySelectorAll('#team .lc-ago').forEach((e) => { e.textContent = lcAgo(Number(e.dataset.at)); }); }, 5000);
  setInterval(() => {   // agents drift into "inactive" with no screen change: refresh the filtered view
    const t = state.team[state.current];
    if (!state.hideInactive || !t || $('#team').hidden) return;
    const shown = [...document.querySelectorAll('#team [data-card], #team [data-node]')].map((c) => c.dataset.card || c.dataset.node);
    if (teamAgents(t).some((n) => !shown.includes(n)) || shown.some((n) => n !== (state.human || 'you') && hiddenAgents(t).includes(n))) renderTeam();
  }, 30000);
  async function patchWake(body) {
    try { const s = await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'PATCH', body }); if (state.team[state.current]) state.team[state.current].settings = s; renderTeamBar(); renderTeam(); }
    catch (e) { alertInline(e.message); }
  }
  $('#team').addEventListener('change', (e) => {
    const k = e.target.dataset?.set; if (!k) return;
    patchWake({ [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value });
  });
  async function deleteProjectDialog(slug) {
    const room = state.rooms.find((r) => r.id === `project:${slug}`);
    const agents = state.agents.filter((a) => (a.project || '').toLowerCase() === slug.toLowerCase());
    $('#delProjTitle').textContent = `Delete project ${slug}?`;
    $('#delProjText').textContent = `This stops the team (every agent and its watcher), deletes the room #${slug} and its ${room?.message_count || 0} messages for everyone, and it stays deleted until you create the project again. It cannot be undone. Files in the project folder are not touched.`;
    $('#delProjAgents').checked = agents.length > 0; $('#delProjAgents').disabled = !agents.length;
    $('#delProjAgentList').textContent = agents.length ? agents.map((a) => a.name).join(', ') : 'none registered';
    $('#delProjDlg').returnValue = '';
    $('#delProjDlg').showModal();
    $('#delProjDlg').onclose = async () => {
      if ($('#delProjDlg').returnValue !== 'ok') return;
      try {
        const r = await api(`/projects/${encodeURIComponent(slug)}?agents=${$('#delProjAgents').checked ? 1 : 0}`, { method: 'DELETE' });
        infoInline(`Deleted ${slug} and stopped its team.`);
        delete state.team[`project:${slug}`];
        if (state.current === `project:${slug}`) selectRoom('general');
      } catch (e) { alertInline(e.message); }
    };
  }

  // ---------- docs viewer (read-only; the team's watcher lists and reads the files) ----------
  const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js';
  const MERMAID_SRI = 'sha384-rbtjAdnIQE/aQJGEgXrVUlMibdfTSa4PQju4HDhN3sR2PmaKFzhEafuePsl9H/9I';
  const scripts = {};
  function loadScript(src, integrity) {
    return scripts[src] || (scripts[src] = new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src; el.async = true;
      if (integrity) { el.integrity = integrity; el.crossOrigin = 'anonymous'; }
      el.onload = resolve; el.onerror = () => { delete scripts[src]; el.remove(); reject(new Error(`could not load ${src}`)); };
      document.head.appendChild(el);
    }));
  }
  const docExt = (p) => (String(p).toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
  const DOC_MD = ['md', 'markdown', 'mdx'];
  const DOC_IMG = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg'];
  const DOC_TEXT = ['txt', 'csv', 'tsv', 'json', 'yml', 'yaml', 'xml', 'html', 'htm', 'css', 'js', 'ts', 'jsx', 'tsx', 'py', 'sh', 'sql', 'toml', 'ini', 'cfg', 'conf', 'log', 'env.example', 'mmd', 'puml', 'dot', 'rst', 'adoc', 'tex', 'go', 'rs', 'java', 'kt', 'rb', 'php', 'c', 'h', 'cpp', 'swift', 'graphql', 'proto'];
  const docUrl = (room, p, extra = '') => `/api/rooms/${encodeURIComponent(room)}/docs/file?path=${encodeURIComponent(p)}${extra}`;
  function docEntry(room, p) { return (state.docs[room]?.tree || []).find((f) => f.path === p); }
  function resolveDocPath(from, href) {
    let h; try { h = decodeURIComponent(href); } catch { h = href; }
    if (!h || /^[a-z][a-z0-9+.-]*:/i.test(h) || h.startsWith('//')) return null;
    const parts = h.startsWith('/') ? [] : from.split('/').slice(0, -1);
    for (const seg of h.replace(/^\/+/, '').split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { if (!parts.length) return null; parts.pop(); } else parts.push(seg);
    }
    return parts.join('/');
  }
  async function loadDocs(room) {
    try { state.docs[room] = await api(`/rooms/${encodeURIComponent(room)}/docs`); }
    catch (e) { state.docs[room] = { watching: false, dir: '', tree: [], error: e.message }; }
  }
  async function openDocsView() {
    const room = state.current;
    if (!state.docs[room]) { $('#docs').innerHTML = '<div class="dc-empty" style="grid-column:1/-1">Loading…</div>'; await loadDocs(room); }
    if (room !== state.current || state.view !== 'docs') return;
    if (!state.docOpen[room]) state.docOpen[room] = localGet('airc.doc.' + room) || '';
    renderDocs();
    showDoc();
  }
  function docsChanged(d) {
    const prev = state.docs[d.room_id];
    state.docs[d.room_id] = d;
    if (d.room_id === state.current) renderRside();
    if (d.room_id !== state.current || state.view !== 'docs' || $('#docs').hidden) return;
    const open = state.docOpen[d.room_id];
    const was = prev?.tree?.find((f) => f.path === open), now = d.tree.find((f) => f.path === open);
    const keep = $('.dc-side')?.scrollTop || 0;
    renderDocs();
    if ($('.dc-side')) $('.dc-side').scrollTop = keep;
    if (!was || !now || was.mtime !== now.mtime || was.size !== now.size || prev?.dir !== d.dir) showDoc(true);
  }
  function docTreeHtml(room, files, filter) {
    const root = { dirs: {}, files: [] };
    for (const f of files) {
      if (filter && !f.path.toLowerCase().includes(filter)) continue;
      const parts = f.path.split('/'); let node = root;
      for (const d of parts.slice(0, -1)) node = node.dirs[d] || (node.dirs[d] = { dirs: {}, files: [] });
      node.files.push(f);
    }
    const open = state.docOpen[room] || '';
    const draw = (node, prefix) => Object.keys(node.dirs).sort((a, b) => a.localeCompare(b)).map((d) => {
      const p = prefix + d + '/';
      const isOpen = filter || open.startsWith(p) || localGet('airc.docdir.' + room + '.' + p) !== 'closed';
      return `<details ${isOpen ? 'open' : ''} data-docdir="${esc(p)}"><summary>${esc(d)}</summary><div class="kids">${draw(node.dirs[d], p)}</div></details>`;
    }).join('') + node.files.sort((a, b) => a.path.localeCompare(b.path)).map((f) =>
      `<button class="dc-file ${f.path === open ? 'sel' : ''}" data-doc="${esc(f.path)}" title="${esc(f.path)} · ${fmtSize(f.size)} · ${esc(new Date(f.mtime).toLocaleString())}"><span class="n">${DOC_IMG.includes(docExt(f.path)) ? HICON.image : HICON.file} ${esc(f.path.split('/').pop())}</span><small>${fmtSize(f.size)}</small></button>`).join('');
    return draw(root, '') || `<div class="u-empty">${filter ? 'No matches' : 'No files yet'}</div>`;
  }
  function renderDocs() {
    const room = state.current, d = state.docs[room] || {};
    const filter = ($('#dcFilter')?.value || '').trim().toLowerCase();
    const editing = $('#dcDirIn') ? $('#dcDirIn').value : null;
    const side = `<div class="dc-head">${HICON.folder} <code>${esc(d.dir || 'docs')}/</code><span>${d.tree?.length ? `${d.tree.length} file${d.tree.length === 1 ? '' : 's'}` : ''}</span><span class="sp"></span>
        <button type="button" id="dcDirBtn" title="Use another folder for this project's docs (settings: docs_dir)">Change</button></div>
      ${editing !== null ? dirFormHtml(editing) : ''}
      ${d.tree?.length > 12 ? `<input class="dc-filter" id="dcFilter" placeholder="Filter files…" value="${esc(filter)}">` : ''}
      ${d.truncated ? '<div class="dc-note">Showing the first 3000 files.</div>' : ''}
      <div class="dc-tree">${d.watching && d.listed !== false ? docTreeHtml(room, d.tree || [], filter) : ''}</div>`;
    const hadMain = $('#dcMain');
    $('#docs').innerHTML = `<div class="dc-side">${side}</div><div class="dc-main" id="dcMain">${hadMain ? hadMain.innerHTML : ''}</div>`;
    if (filter && $('#dcFilter')) { const i = $('#dcFilter'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  const dirFormHtml = (v) => `<form class="dc-dir" id="dcDirForm"><input id="dcDirIn" value="${esc(v)}" aria-label="Docs folder, relative to the project" spellcheck="false"><button type="submit">Save</button></form><div class="dc-note" id="dcDirErr" style="margin:0 4px 8px">A folder inside the project. Agents started after the change use it.</div>`;
  let docSeq = 0;
  // ---------- CSV / TSV as a spreadsheet ----------
  function parseDelimited(text, sep) {   // RFC 4180-ish: quoted fields, "" inside quotes, line breaks inside quotes
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
      if (c === '"' && f === '') q = true;
      else if (c === sep) { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.length > 1 || r[0] !== '');
  }
  const colName = (i) => { let n = ''; i++; while (i) { const m = (i - 1) % 26; n = String.fromCharCode(65 + m) + n; i = Math.floor((i - 1) / 26); } return n; };
  const NUMISH = /^[-+(]?[₱$€£¥]?\s?[-+]?\d[\d,]*(\.\d+)?%?\)?$/;
  function sheetHtml(text, name) {
    const sep = /\.tsv$/i.test(name) ? '\t' : (text.split('\n', 1)[0].split(';').length > text.split('\n', 1)[0].split(',').length ? ';' : ',');
    const all = parseDelimited(text.replace(/^\uFEFF/, ''), sep), MAX = 2000, rows = all.slice(0, MAX);
    const cols = rows.reduce((m, r) => Math.max(m, r.length), 0);
    if (!rows.length) return { html: '<div class="sh-more">The file is empty.</div>', info: '0 rows' };
    const head = `<thead><tr><th class="rn"></th>${Array.from({ length: cols }, (_, i) => `<th>${colName(i)}</th>`).join('')}</tr></thead>`;
    const body = rows.map((r, ri) => {
      const tot = ri > 0 && /^(total|totals|grand total)\b/i.test(String(r[0] || '').trim());
      return `<tr class="${ri === 0 ? 'hdr' : ''}${tot ? ' tot' : ''}"><td class="rn">${ri + 1}</td>${Array.from({ length: cols }, (_, ci) => {
        const v = r[ci] ?? '', num = ri > 0 && NUMISH.test(v.trim());
        return `<td class="${num ? 'num' : ''}" title="${esc(v)}">${esc(v)}</td>`; }).join('')}</tr>`;
    }).join('');
    return { html: `<table class="sheet">${head}<tbody>${body}</tbody></table>${all.length > MAX ? `<div class="sh-more">Showing the first ${MAX} of ${all.length} rows. Download the file for the rest.</div>` : ''}`,
      info: `${all.length - 1} row${all.length === 2 ? '' : 's'} · ${cols} column${cols === 1 ? '' : 's'}` };
  }
  const isSheet = (name) => /\.(csv|tsv)$/i.test(String(name || ''));
  async function openSheet(url, name) {
    $('#sheetTitle').textContent = name; $('#sheetInfo').textContent = 'Loading…'; $('#sheetBody').innerHTML = '';
    $('#sheetRaw').href = url; $('#sheetDl').href = url + (url.includes('?') ? '&' : '?') + 'download=1'; $('#sheetDl').setAttribute('download', name);
    $('#sheetDlg').showModal();
    try {
      const res = await fetch(url); if (!res.ok) throw new Error(res.statusText);
      const { html, info } = sheetHtml(await res.text(), name);
      $('#sheetBody').innerHTML = html; $('#sheetInfo').textContent = info;
    } catch (e) { $('#sheetBody').innerHTML = `<div class="sh-more">Could not open ${esc(name)}: ${esc(e.message)}</div>`; $('#sheetInfo').textContent = ''; }
  }
  $('#sheetClose').addEventListener('click', () => $('#sheetDlg').close());
  $('#sheetDlg').addEventListener('click', (e) => { if (e.target === $('#sheetDlg')) $('#sheetDlg').close(); });
  document.addEventListener('click', (e) => {   // a CSV in the chat opens as a spreadsheet here (Ctrl/Cmd-click still opens the raw file)
    const a = e.target.closest('a.att.file[data-sheet]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation(); openSheet(a.getAttribute('href'), a.dataset.sheet);
  }, true);
  async function showDoc(keepScroll = false) {
    const room = state.current, d = state.docs[room] || {};
    const main = $('#dcMain'); if (!main) return;
    const seq = ++docSeq, scroll = keepScroll ? main.scrollTop : 0;
    if (!d.watching) {
      main.innerHTML = `<div class="dc-empty">The team is not running, so its docs folder cannot be read.<br>${state.host?.connected ? '<button type="button" class="tbtn pri" data-fixteam>Start the team</button>' : helperOff('the team cannot be started')}</div>`; return;
    }
    if (d.listed === false) {
      main.innerHTML = `<div class="dc-empty">This project's watcher does not list docs yet: it is running scripts from before the Docs view.<br>Run <code>tropa update</code> in the project folder: it refreshes the project's scripts and restarts the watcher.<br>The list appears here a few seconds later.</div>`; return;
    }
    if (d.error && !d.tree?.length) { main.innerHTML = `<div class="dc-empty">${esc(d.error)}</div>`; return; }
    let p = state.docOpen[room];
    if (!p || !docEntry(room, p)) {
      const tree = d.tree || [];
      p = ['README.md', 'SPEC.md', 'BRIEF.md', 'PLAN.md', 'index.md'].find((n) => tree.some((f) => f.path === n)) || tree.find((f) => DOC_MD.includes(docExt(f.path)))?.path || '';
      if (!p) { main.innerHTML = `<div class="dc-empty">${tree.length ? 'Pick a file on the left.' : `<code>${esc(d.dir || 'docs')}/</code> is empty. Specs, plans and attachments the team writes there show up here.`}</div>`; return; }
      state.docOpen[room] = p;
      document.querySelectorAll('.dc-file').forEach((b) => b.classList.toggle('sel', b.dataset.doc === p));
    }
    const f = docEntry(room, p), ext = docExt(p), url = docUrl(room, p, `&v=${f.mtime}`);
    const bar = `<div class="dc-bar"><b>${esc(p)}</b><span>${fmtSize(f.size)} · ${esc(new Date(f.mtime).toLocaleString())}</span><span class="sp"></span>
      <a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open raw</a><a class="btn" href="${esc(url)}&download=1">Download</a></div>`;
    if (DOC_IMG.includes(ext)) { main.innerHTML = bar + `<img class="dc-img" src="${esc(url)}" alt="${esc(p)}">`; return; }
    if (ext === 'pdf') { main.innerHTML = bar + `<div class="dc-empty">PDF · ${fmtSize(f.size)}<br><a href="${esc(url)}" target="_blank" rel="noopener">Open it in a new tab</a></div>`; return; }
    const text = DOC_MD.includes(ext) || DOC_TEXT.includes(ext) || !ext || f.size < 256 * 1024;
    if (!text) { main.innerHTML = bar + `<div class="dc-empty">No preview for .${esc(ext)} files. Use Download.</div>`; return; }
    if (!keepScroll) main.innerHTML = bar + '<div class="dc-empty">Loading…</div>';
    let body;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
      body = await res.text();
    } catch (e) { if (seq === docSeq) main.innerHTML = bar + `<div class="dc-note err">Could not open ${esc(p)}: ${esc(e.message)}</div>`; return; }
    if (seq !== docSeq) return;
    if (!DOC_MD.includes(ext)) {
      if (!DOC_TEXT.includes(ext) && /[\u0000-\u0008\u000e-\u001f]/.test(body.slice(0, 2000))) { main.innerHTML = bar + '<div class="dc-empty">Binary file: no preview. Use Download.</div>'; return; }
      if (isSheet(p)) { const sh = sheetHtml(body, p); main.innerHTML = bar.replace('</span><span class="sp">', ` · ${esc(sh.info)}</span><span class="sp">`) + `<div class="sh-wrap">${sh.html}</div>`; main.scrollTop = scroll; return; }
      main.innerHTML = bar + `<pre class="dc-pre">${esc(body)}</pre>`; main.scrollTop = scroll; return;
    }
    let html;
    try {
      await Promise.all([loadScript('/vendor/marked.js'), loadScript('/vendor/purify.js')]);
      html = DOMPurify.sanitize(marked.parse(body, { gfm: true }), { FORBID_TAGS: ['style', 'form'], FORBID_ATTR: ['style'] });
    } catch (e) { html = `<div class="dc-note">Markdown renderer unavailable (${esc(e.message)}); showing the text.</div><pre class="dc-pre">${esc(body)}</pre>`; }
    if (seq !== docSeq) return;
    const box = document.createElement('div'); box.className = 'doc-md'; box.innerHTML = html;
    box.querySelectorAll('img[src]').forEach((img) => { const t = resolveDocPath(p, img.getAttribute('src')); if (t !== null) { const e2 = docEntry(room, t); img.src = e2 ? docUrl(room, t, `&v=${e2.mtime}`) : ''; if (!e2) img.alt = `missing: ${t}`; } });
    box.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (h.startsWith('#')) { a.dataset.docAnchor = h.slice(1); return; }
      const t = resolveDocPath(p, h.split('#')[0]);
      if (t === null) { a.target = '_blank'; a.rel = 'noopener noreferrer'; return; }
      if (docEntry(room, t)) { a.dataset.doc = t; a.href = '#'; } else { a.title = `${t} is not in the docs folder`; a.removeAttribute('href'); }
    });
    box.querySelectorAll('h1, h2, h3, h4').forEach((h) => { h.id = 'doc-' + h.textContent.trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-'); });
    main.innerHTML = bar; main.appendChild(box); main.scrollTop = scroll;
    renderMermaid(box, seq);
  }
  async function renderMermaid(box, seq) {
    const codes = [...box.querySelectorAll('pre > code.language-mermaid')];
    if (!codes.length) return;
    try { await loadScript(MERMAID_URL, MERMAID_SRI); }
    catch { codes.forEach((c) => c.parentElement.insertAdjacentHTML('beforebegin', '<div class="dc-note">Diagram shown as source: Mermaid could not be loaded from the internet.</div>')); return; }
    if (seq !== docSeq) return;
    const dark = getComputedStyle(document.documentElement).colorScheme.includes('dark');
    window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'default', fontFamily: 'inherit' });
    for (const c of codes) {
      try {
        const { svg } = await window.mermaid.render(`dcmm${Date.now()}${Math.random().toString(36).slice(2, 7)}`, c.textContent);
        if (seq !== docSeq) return;
        const fig = document.createElement('div'); fig.className = 'dc-mermaid'; fig.innerHTML = svg;
        c.parentElement.replaceWith(fig);
      } catch (e) {
        c.parentElement.insertAdjacentHTML('beforebegin', `<div class="dc-note err">Diagram error: ${esc(String(e.message || e).split('\n')[0].slice(0, 200))}</div>`);
      }
    }
  }
  // ---- chat side panel: background tasks, files shared, docs mentioned ----
  state.files = {}; state.docsAsked = {}; state.pins = {};
  async function loadPins(room) {
    try { state.pins[room] = await api(`/rooms/${encodeURIComponent(room)}/pins`); } catch { state.pins[room] = []; }
    if (room === state.current) { rsLast = ''; renderRside(); }
  }
  const pinTag = (m) => (m.pinned_at ? `<div class="pin-tag">${HICON.pin}Pinned</div>` : '');   // for a message shown without its name line
  const pinMark = (m) => (m.pinned_at ? `<span class="pinmark" title="Pinned ${esc(new Date(m.pinned_at).toLocaleString())}" aria-label="Pinned">${HICON.pin}</span>` : '');
  function pinsHtml(room) {   // the side panel's Pinned list: click one to go to it
    const pins = state.pins[room];
    if (pins === undefined || pins === null) return '<div class="rs-empty">Loading…</div>';
    if (!pins.length) return '<div class="rs-empty">Pin a message to keep it here: hover it and click <b>Pin</b>.</div>';
    return pins.map((m) => `<div class="pin-row"><button type="button" class="pin-go" data-jump="${m.id}" title="Go to the message"><span class="pin-who">${esc(m.sender_kind === 'system' ? 'TropaAI' : m.sender)} <span class="mut">· ${esc(fmtTime(m.created_at))}</span></span><span class="pin-txt">${esc(shortText(msgText(m).replace(/\s+/g, ' '), 140))}</span></button><button type="button" class="pin-x" data-pin="${m.id}" data-unpin aria-label="Unpin" title="Unpin">×</button></div>`).join('');
  }
  document.addEventListener('click', async (e) => {   // Pause / Resume one agent (team card, side panel)
    const b = e.target.closest('[data-pausea]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const name = b.dataset.pausea, on = b.dataset.on === '1';
    if (on && !confirm(`Pause ${name}?\n\nTropaAI stops typing into it: no messages, no nudges, no retries. TropaAI keeps its messages and gives them to it when you resume it. Its open cards go to a different agent.`)) return;
    b.disabled = true;
    try { await api(`/rooms/${encodeURIComponent(state.current)}/agents/${encodeURIComponent(name)}/pause`, { method: 'POST', body: { paused: on } }); }
    catch (err) { alertInline(err.message); }
    finally { b.disabled = false; }
  }, true);
  document.addEventListener('click', async (e) => {   // Pin / Unpin (a message's actions, or × in the Pinned list)
    const b = e.target.closest('[data-pin]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = Number(b.dataset.pin), on = !b.hasAttribute('data-unpin');
    try { await api(`/messages/${id}/pin`, { method: 'POST', body: { pinned: on } }); if (on) infoInline('Pinned. Find it in the side panel under Pinned.'); }
    catch (err) { alertInline(err.message); }
  }, true);
  async function loadFiles(room) {
    try { state.files[room] = await api(`/rooms/${encodeURIComponent(room)}/files?limit=300`); } catch { state.files[room] = []; }
    if (room === state.current) renderRside();
  }
  // the side panel's "Files shared": what people shared in the chat and what the team made (auto), newest first, one
  // entry for each project file (a file shared with share_file and then changed shows once)
  function sharedFiles(room) {
    const list = state.files[room]; if (!list) return list;
    const seen = new Set();
    return [...list].filter((a) => !(a.auto && a.error)).sort((a, b) => (b.created_at || 0) - (a.created_at || 0) || b.id - a.id)
      .filter((a) => { const k = a.path && !a.path.startsWith('attachments/') ? a.path : `#${a.id}`; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function noteRoomFiles(room, atts) {   // keep the side panel's file list current (not the composer's attachFiles)
    const list = state.files[room]; if (!list || !atts?.length) return;
    for (const a of atts) { const i = list.findIndex((x) => x.id === a.id); if (i >= 0) list[i] = { ...list[i], ...a }; else list.unshift(a); }
  }
  // paths like docs/plans/x.md that people and agents mention; the ones in the docs folder open in the Docs view
  function docsMentioned(room) {
    const d = state.docs[room]; if (!d) return [];
    const dir = String(d.dir || 'docs').replace(/\/+$/, '');
    const have = new Set((d.tree || []).map((f) => f.path));
    const seen = new Map();
    const re = /(?:^|[\s`'"(\[<*])((?:\.\/)?(?:[\w@.+-]+\/)*[\w@+-][\w@.+-]*\.[A-Za-z][A-Za-z0-9]{0,7})(?=$|[\s`'")\]>*,;:!?]|\.(?:\s|$))/g;
    for (const m of state.messages.get(room) || []) {
      if (m.sender_kind === 'system') continue;
      for (const hit of String(m.content || '').matchAll(re)) {
        let p = hit[1].replace(/^\.\//, '');
        const underDir = p.startsWith(dir + '/');
        if (underDir) p = p.slice(dir.length + 1);
        if (p.startsWith('attachments/') || (!underDir && !have.has(p))) continue;   // shared files are listed above
        const e = seen.get(p) || { path: p, who: new Set(), count: 0, last: 0, at: 0 };
        e.who.add(m.sender); e.count++; e.last = m.id; e.at = m.created_at; seen.set(p, e);
      }
    }
    return [...seen.values()].map((e) => ({ ...e, exists: have.has(e.path) })).sort((a, b) => b.last - a.last).slice(0, 20);
  }
  const rsOpen = (k) => localGet('airc.rs.' + k) !== 'closed';
  let rsLast = '';
  function renderRside() {
    const el = $('#rside'); if (!el) return;
    const room = state.current, proj = projectOf(room);
    if (room === ALL || room === USAGE || state.searching) { el.hidden = true; rsLast = ''; return; }
    el.hidden = false;
    const off = localGet('airc.rside') === 'off';
    el.classList.toggle('off', off);
    if (state.files[room] === undefined) { state.files[room] = null; loadFiles(room); }
    if (state.pins[room] === undefined) { state.pins[room] = null; loadPins(room); }
    if (proj && state.docs[room] === undefined && !state.docsAsked[room]) { state.docsAsked[room] = true; loadDocs(room).then(() => { if (room === state.current) renderRside(); }); }
    const sec = (key, title, n, body) => `<details data-rs="${key}" ${rsOpen(key) ? 'open' : ''}><summary>${title}${n ? `<span class="n">${n}</span>` : ''}</summary>${body}</details>`;
    let html = simple() && proj
      ? `<div class="rs-top"><button type="button" class="hbtn rs-back" data-rs-back aria-label="Back to the chat">${SICON.back}</button><span>What your team is doing</span>${off ? `<button type="button" data-rs-toggle title="Show this panel" aria-label="Show this panel">⟨</button>` : ''}</div>`
      : `<div class="rs-top"><span>${document.body.classList.contains('quiet') ? 'Details' : 'Room'}</span><button type="button" data-rs-toggle title="${off ? 'Show' : 'Hide'} this panel">${off ? '⟨' : '⟩'}</button></div>`;
    if (proj && simple()) html += simplePanel(room);
    else {
      html += sec('pins', 'Pinned', state.pins[room]?.length || '', pinsHtml(room));
      if (proj && !simple()) {
        const t = state.team[room];
        const rows = (t?.agents || []).map((n) => ({ n, p: t.panes?.[n], bg: bgTasks(t.panes?.[n]) })).filter((x) => x.bg);
        const body = !t?.watching ? `<div class="rs-empty">The team is not running.</div>`
          : !rows.length ? `<div class="rs-empty">No agent is running a background task.</div>`
          : rows.map(({ n, p, bg }) => {
            const a = state.agents.find((x) => x.name.toLowerCase() === n.toLowerCase());
            const how = p.state === 'working' ? 'working' : p.state === 'approval' ? 'needs approval' : (agoText(p.changed_at) || 'idle').replace('quiet', 'idle');
            return `<div class="rs-item" data-rs-agent="${esc(n)}" title="Open ${esc(n)}'s terminal in the Team view"><span class="dot ${p.state === 'working' ? 'busy' : p.state === 'approval' ? 'wait' : 'bg'}"></span>
              <div class="bd"><div class="t"><b>${esc(n)}</b><span class="lab">${esc(bg)}</span></div><div class="s">${esc(how)}${a?.status ? ` · “${esc(a.status)}”` : ''}</div></div><span class="go">▦</span></div>`;
          }).join('');
        html += sec('bg', 'Background tasks', rows.length ? `${rows.length} running` : '', body);
        const apps = (t?.activity?.procs || []).filter((x) => x.ports.length), boxes = t?.activity?.containers || [];
        if (t?.watching && (apps.length || boxes.length)) html += sec('apps', 'Apps running', apps.length + boxes.length, appRows(room) + apps.map((x) => `<div class="sp-row"><span class="dotx" aria-hidden="true"></span><div class="bd"><div class="t" style="font-weight:500;font-size:13.5px;overflow-wrap:anywhere">${esc(x.cmd)}</div>
          <div class="s">${esc(x.agent || '')}${x.ports.map((p) => ` · <a href="${esc(previewUrl(p))}" target="_blank" rel="noopener">Open :${p}</a> <button type="button" class="linkbtn" data-share-port="${p}" style="margin:0">Share</button>`).join('')}</div></div></div>`).join(''));
      }
      const files = sharedFiles(room);
      html += sec('files', 'Files shared', files?.length || '', files === null ? '<div class="rs-empty">Loading…</div>' : !files?.length ? '<div class="rs-empty">No files yet. Drop or paste one into the chat. Files that the team makes, such as screenshots, PDFs and slides, show up here too.</div>'
        : files.slice(0, 60).map((a) => `<a class="rs-item" href="${a.stored ? a.url : '#'}" target="_blank" rel="noopener" title="${esc(a.stored ? `Open ${a.name}` : 'Still uploading')}${a.path && proj ? ` · ${esc(a.path)}` : ''}">
            <span class="ic">${a.is_image && a.stored ? `<img src="${a.url}" alt="" loading="lazy">` : a.stored ? fileIcon(a.mime) : HICON.clock}</span>
            <div class="bd"><span class="nm">${esc(a.name)}</span><div class="s">${esc([a.auto ? `made by ${a.uploader || 'the team'}` : a.uploader, a.created_at ? fmtTime(a.created_at) : '', a.size ? fmtSize(a.size) : ''].filter(Boolean).join(' · '))}</div></div>
            ${a.message_id ? `<button type="button" class="go" data-jump="${a.message_id}" title="Jump to the message">↪</button>` : ''}</a>`).join(''));
      if (proj) {
        const d = state.docs[room], docs = docsMentioned(room);
        html += sec('docs', 'Docs mentioned', docs.length || '', !d ? '<div class="rs-empty">Loading…</div>'
          : d.watching === false && !d.tree?.length ? `<div class="rs-empty">The team is not running, so the docs folder cannot be read.</div>`
          : !docs.length ? `<div class="rs-empty">Files in <code>${esc(d.dir || 'docs')}/</code> mentioned in the chat show up here.</div>`
          : docs.map((e) => `<div class="rs-item ${e.exists ? '' : 'missing'}" ${e.exists ? `data-rs-doc="${esc(e.path)}" title="Open in Docs"` : `title="Not in ${esc(d.dir || 'docs')}/ yet"`}>
              <span class="ic">${e.exists ? (DOC_IMG.includes(docExt(e.path)) ? HICON.image : HICON.file) : HICON.clock}</span>
              <div class="bd"><span class="nm">${esc(e.path)}</span><div class="s">${esc([[...e.who].join(', '), e.count > 1 ? `${e.count} mentions` : '', e.exists ? (e.at ? fmtTime(e.at) : '') : 'not written yet'].filter(Boolean).join(' · '))}</div></div>
              ${e.exists ? `<span class="go">${HICON.file}</span>` : ''}</div>`).join(''));
      }
    }
    if (html === rsLast) return;
    rsLast = html;
    const top = el.scrollTop; el.innerHTML = html; el.scrollTop = top;
  }
  $('#rside').addEventListener('toggle', (e) => { const k = e.target.dataset?.rs; if (k) localSet('airc.rs.' + k, e.target.open ? 'open' : 'closed'); }, true);
  $('#rside').addEventListener('click', async (e) => {
    if (e.target.closest('[data-rs-toggle]')) { localSet('airc.rside', localGet('airc.rside') === 'off' ? 'on' : 'off'); rsLast = ''; renderRside(); renderSimpleHeader(); return; }
    if (e.target.closest('[data-rs-back]')) { document.body.classList.remove('sheet-open'); $('#sTeamBtn').focus(); return; }
    if (e.target.closest('[data-sdocs]')) { document.body.classList.remove('sheet-open'); $('#docsBtn').click(); return; }
    const svg_ = e.target.closest('[data-sview-go]'); if (svg_) { document.body.classList.remove('sheet-open'); $(`#sTabs [data-sview="${svg_.dataset.sviewGo}"]`).click(); return; }
    const sg = e.target.closest('[data-sgo]');
    if (sg) { document.body.classList.remove('sheet-open'); const el = document.getElementById('m' + sg.dataset.sgo); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('flash'); } else openQPanel(); return; }
    const sp = e.target.closest('[data-stopproc]');
    if (sp) { sp.disabled = true; sp.textContent = 'Stopping…'; try { await api(`/rooms/${encodeURIComponent(state.current)}/procs/${sp.dataset.stopproc}/stop`, { method: 'POST', body: {} }); } catch (err) { alertInline(err.message); sp.disabled = false; sp.textContent = 'Stop'; } return; }
    if (e.target.closest('[data-jump]')) { e.preventDefault(); return; }   // the global handler scrolls to the message
    const a = e.target.closest('a.rs-item'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; }
    const ag = e.target.closest('[data-rs-agent]');
    if (ag) {
      const n = ag.dataset.rsAgent; state.graphSel = n; state.view = 'team'; localSet('airc.view', 'team'); await applyView();
      const c = document.querySelector(`#team [data-card="${CSS.escape(n)}"]`);
      if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600); }
      return;
    }
    const doc = e.target.closest('[data-rs-doc]');
    if (doc) { document.body.classList.remove('sheet-open'); const room = state.current; state.docOpen[room] = doc.dataset.rsDoc; localSet('airc.doc.' + room, doc.dataset.rsDoc); state.view = 'docs'; localSet('airc.view', 'docs'); await applyView(); }
  });
  function openDoc(p) {
    const room = state.current;
    state.docOpen[room] = p; localSet('airc.doc.' + room, p);
    document.querySelectorAll('.dc-file').forEach((b) => b.classList.toggle('sel', b.dataset.doc === p));
    showDoc();
    if (matchMedia('(max-width: 760px)').matches) $('#dcMain')?.scrollIntoView({ block: 'start' });
  }
  async function saveDocsDir(dir) {
    const room = state.current;
    try {
      await api(`/rooms/${encodeURIComponent(room)}/docs/dir`, { method: 'POST', body: { dir } });
      $('#dcDirForm')?.remove(); $('#dcDirErr')?.remove();
      infoInline(`Docs folder → ${dir}/. The watcher uses it in a few seconds.`);
    } catch (e) { const err = $('#dcDirErr'); if (err) err.textContent = e.message; else alertInline(e.message); }
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#docs')) return;
    const f = e.target.closest('[data-doc]');
    if (f) { e.preventDefault(); openDoc(f.dataset.doc); return; }
    const an = e.target.closest('[data-doc-anchor]');
    if (an) { e.preventDefault(); const t = document.getElementById('doc-' + an.dataset.docAnchor) || document.getElementById(an.dataset.docAnchor); t?.scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('#dcDirBtn')) {
      if ($('#dcDirForm')) { $('#dcDirForm').remove(); $('#dcDirErr')?.remove(); return; }
      const d = state.docs[state.current] || {};
      $('.dc-head').insertAdjacentHTML('afterend', dirFormHtml(d.dir || 'docs'));
      $('#dcDirIn').focus(); $('#dcDirIn').select(); return;
    }
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'dcDirForm') return;
    e.preventDefault(); saveDocsDir($('#dcDirIn').value.trim());
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'dcFilter') return;
    const room = state.current; $('.dc-tree').innerHTML = docTreeHtml(room, state.docs[room]?.tree || [], e.target.value.trim().toLowerCase());
  });
  document.addEventListener('toggle', (e) => {
    const dd = e.target.closest?.('[data-docdir]');
    if (dd && !($('#dcFilter')?.value)) localSet('airc.docdir.' + state.current + '.' + dd.dataset.docdir, dd.open ? 'open' : 'closed');
  }, true);

  const GOOGLE_CLIS = ['gemini', 'agy'];   // CLIs that run the models of a Google account (a Gemini API key, or Google sign-in)
  // ---------- API keys (OpenRouter, Gemini), global or per project: the host helper checks and saves them ----------
  const KEYS = {
    openrouter: { name: 'OpenRouter', env: 'OPENROUTER_API_KEY', get: 'https://openrouter.ai/settings/keys', ph: 'sk-or-v1-…',
      lead: 'One API key gives your agents hundreds of hosted models (Qwen, DeepSeek, GLM, Kimi, GPT and more). Then pick “Runs on → OpenRouter” for an agent.',
      none: 'OpenRouter models will not work' },
    gemini: { name: 'Gemini', env: 'GEMINI_API_KEY', get: 'https://aistudio.google.com/apikey', ph: 'AIza…',
      lead: 'For agents on Gemini CLI or Antigravity CLI. Without a key they use your Google sign-in (free, with lower limits); with a key, their usage is billed to that key\'s Google project.',
      none: 'agents use your Google sign-in' },
  };
  const keysInfo = () => { const h = state.host || {}; return h.keys || { openrouter: h.openrouter_info || { ready: !!h.openrouter }, gemini: {}, projects: {} }; };
  const keyOf = (prov) => keysInfo()[prov] || {};
  const projKey = (slug, prov) => (keysInfo().projects || {})[slug]?.[prov] || '';
  const SRC = { env: (p) => `from ${KEYS[p].env} on this computer`, file: () => 'saved on this computer', project: () => 'this project\'s own key' };
  // what a project's agents use for a provider, in words
  function keyUse(prov, slug) {
    const own = slug && projKey(slug, prov), g = keyOf(prov);
    if (own) return { own: true, html: `<span class="ok">✓ Own key</span> <code>${esc(own)}</code>` };
    if (g.ready) return { own: false, html: `Uses your global key <code>${esc(g.masked || 'set')}</code>${g.source === 'env' ? ` (${KEYS[prov].env})` : ''}` };
    return { own: false, html: `No key: ${KEYS[prov].none}` };
  }
  const kd = { prov: 'openrouter', project: '' };
  // ---------- Claude accounts: setup tokens saved on this computer; switch to another when one reaches its usage limit ----------
  function renderClaudeAccounts() {
    const h = state.host || {}, ca = h.claude_accounts || { accounts: [] }, box = $('#claudeAcc');
    if (!box) return;
    const rows = (ca.accounts || []).map((a) => `<div class="set-status"><b>${esc(a.name)}</b><span class="st"><code>${esc(a.masked)}</code>${a.active ? ' · <span class="ok">in use</span>' : ''}</span>` +
      `${a.active ? '' : `<button type="button" class="linkbtn" data-ca-use="${esc(a.name)}">Use</button>`}<button type="button" class="linkbtn" data-ca-remove="${esc(a.name)}">Remove</button></div>`);
    if (!rows.length) rows.push(`<div class="set-status"><span class="st">${h.connected ? 'No accounts saved. Claude agents use your normal Claude Code sign-in.' : helperOff('the accounts cannot be shown')}</span></div>`);
    // your Claude sign-in (claude /login): the only way agents get the connectors of your claude.ai account (Gmail, Drive…)
    if (h.connected && h.claude?.installed) {
      const login = ca.mode === 'login', si = ca.signin, run = ca.signing_in;
      const st = run?.running ? `Waiting for the sign-in in your browser…${run.url ? ` <a href="${esc(run.url)}" target="_blank" rel="noopener">Open the sign-in page</a>` : ''}`
        : run?.error ? `<span class="err">${esc(run.error)}</span>`
        : !si ? 'Checking…' : si.signed_in ? '<span class="ok">signed in</span>' : 'not signed in yet';
      rows.unshift(`<div class="set-status"><b>Your Claude sign-in</b><span class="st">With the connectors of your claude.ai account (Gmail, Google Drive, Notion…). ${st}${login ? ' · <span class="ok">in use</span>' : ''}</span>` +
        `${run?.running ? '<button type="button" class="linkbtn" data-ca-cancel>Stop</button>' : si && !si.signed_in ? '<button type="button" class="linkbtn" data-ca-signin>Sign in</button>' : ''}` +
        `${login ? '' : `<button type="button" class="linkbtn" data-ca-login ${si?.signed_in ? '' : 'disabled title="Sign in first"'}>Use</button>`}</div>`);
    }
    const o = ca.override;
    const inUse = (ca.accounts || []).some((a) => a.active);
    if (o && ca.mode === 'login') rows.push(`<div class="set-status"><span class="st"><span class="err">${o.where === 'settings' ? `<code>${esc(o.file)}</code> sets` : 'Where TropaAI\'s helper runs,'} CLAUDE_CODE_OAUTH_TOKEN (<code>${esc(o.masked)}</code>), which hides your connectors.</span> ${o.where === 'settings' ? 'Click <b>Move it here</b> to save it as an account instead.' : 'Remove it from your shell settings, then start TropaAI again.'}</span>${o.where === 'settings' ? '<button type="button" class="linkbtn" data-ca-import>Move it here</button>' : ''}</div>`);
    else
    if (o) rows.push(`<div class="set-status"><span class="st">${o.where === 'settings'
      ? `<code>${esc(o.file)}</code> sets CLAUDE_CODE_OAUTH_TOKEN (<code>${esc(o.masked)}</code>). ${inUse ? 'Claude agents use the account in use here. Claude Code in your own terminals uses that token.' : 'Claude agents use that token until you save an account here.'} Click <b>Move it here</b> to save it as an account.`
      : `CLAUDE_CODE_OAUTH_TOKEN is set where TropaAI's helper runs (<code>${esc(o.masked)}</code>). ${inUse ? 'Claude agents use the account in use here instead.' : 'Claude agents use it until you save an account here.'}`}</span>` +
      `${o.where === 'settings' ? '<button type="button" class="linkbtn" data-ca-import>Move it here</button>' : ''}</div>`);
    box.innerHTML = rows.join('');
    $('#caAddBtn').disabled = !h.connected;
  }
  async function claudeAccount(body) {
    $('#caErr').textContent = '';
    try {
      const r = await api('/host/claude-accounts', { method: 'POST', body });
      if (!r.ok) { $('#caErr').textContent = r.error || 'That did not work.'; return null; }
      state.host = { ...state.host, claude_accounts: { accounts: r.accounts, override: r.override, mode: r.mode, signin: r.signin, signing_in: r.signing_in } };
      renderClaudeAccounts();
      if (['signin', 'cancel_signin'].includes(body.action)) return r;
      const now = r.accounts.find((a) => a.active)?.name || (r.mode === 'login' ? 'your Claude sign-in, with your connectors' : ''), n = r.restarted?.agents || 0;
      const what = now && r.mode !== 'login' ? `"${now}"` : now || 'your normal sign-in';
      infoInline(n ? `Claude agents now use ${what}: restarting ${n} agent${n === 1 ? '' : 's'}.` : now ? `Claude agents use ${what} from their next start.` : 'Saved.');
      return r;
    } catch (err) { $('#caErr').textContent = err.message; return null; }
  }
  async function addClaudeAccount() {
    const name = $('#caName').value.trim(), token = $('#caToken').value.trim();
    if (!name || !token) { $('#caErr').textContent = 'Give the account a name and paste its token.'; return; }
    $('#caAddBtn').disabled = true;
    if (await claudeAccount({ action: 'add', name, token })) { $('#caName').value = ''; $('#caToken').value = ''; }
    $('#caAddBtn').disabled = !state.host?.connected;
  }
  $('#caAddBtn').addEventListener('click', addClaudeAccount);
  $('#caToken').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addClaudeAccount(); } });
  $('#claudeAcc').addEventListener('click', async (e) => {
    const u = e.target.closest('[data-ca-use]'), rm = e.target.closest('[data-ca-remove]'), im = e.target.closest('[data-ca-import]');
    if (e.target.closest('[data-ca-signin]')) await claudeAccount({ action: 'signin' });
    if (e.target.closest('[data-ca-cancel]')) await claudeAccount({ action: 'cancel_signin' });
    if (e.target.closest('[data-ca-login]') && confirm('Switch Claude agents to your Claude sign-in?\n\nThey get the connectors of your claude.ai account, such as Gmail. The Claude agents of running teams restart now, and each agent continues its conversation.\n\nWhile this is in use, the saved accounts are not used. Click Use on one to switch back.')) await claudeAccount({ action: 'use_login' });
    if (u && confirm(`Switch Claude agents to the account "${u.dataset.caUse}"?\n\nThe Claude agents of running teams restart now. Each agent continues its conversation.`)) await claudeAccount({ action: 'use', name: u.dataset.caUse });
    if (rm) {
      const a = (state.host?.claude_accounts?.accounts || []).find((x) => x.name === rm.dataset.caRemove);
      if (confirm(`Remove the Claude account "${rm.dataset.caRemove}" from this computer?${a?.active ? '\n\nIt is in use: the Claude agents restart and use your normal Claude Code sign-in.' : ''}`)) await claudeAccount({ action: 'remove', name: rm.dataset.caRemove });
    }
    if (im) {
      const taken = new Set((state.host?.claude_accounts?.accounts || []).map((x) => x.name));
      let def = 'main'; for (let i = 2; taken.has(def); i++) def = `main${i}`;
      const name = prompt('A name for this account (TropaAI keeps a copy of the old settings file next to it):', def);
      if (name) await claudeAccount({ action: 'import', name: name.trim() });
    }
  });
  // ---------- Codex accounts: ChatGPT sign-ins saved on this computer; the one in use is ~/.codex/auth.json ----------
  function renderCodexAccounts() {
    const h = state.host || {}, cx = h.codex_accounts || { accounts: [] }, box = $('#codexAcc');
    if (!box) return;
    const l = cx.login || {};
    if (l.done && state.cxSeen !== `done:${l.name}`) { state.cxSeen = `done:${l.name}`; state.cxNote = `Saved the Codex account "${l.name}".`; }
    if (l.error && state.cxSeen !== `err:${l.name}:${l.error}`) { state.cxSeen = `err:${l.name}:${l.error}`; state.cxNote = ''; $('#cxErr').textContent = `Sign-in for "${l.name}": ${l.error}`; }
    const rows = (cx.accounts || []).map((a) => `<div class="set-status"><b>${esc(a.name)}</b><span class="st">${esc(a.who)}${a.plan && a.plan !== 'api' ? ` · ${esc(a.plan)}` : ''}${a.active ? ' · <span class="ok">in use</span>' : ''}</span>` +
      `${a.active ? '' : `<button type="button" class="linkbtn" data-cx-use="${esc(a.name)}">Use</button>`}<button type="button" class="linkbtn" data-cx-remove="${esc(a.name)}">Remove</button></div>`);
    if (!rows.length) rows.push(`<div class="set-status"><span class="st">${!h.connected ? helperOff('the accounts cannot be shown')
      : !(h.clis || []).includes('codex') ? 'Codex is not installed on this computer.'
      : cx.file ? 'No accounts saved. Click <b>Save current</b> to keep the account that Codex uses now.'
      : 'Codex is not signed in on this computer, or it keeps its sign-in in the system keyring. Click <b>Sign in</b> to add an account.'}</span></div>`);
    if (l.url !== undefined && !l.done && !l.error) rows.push(`<div class="set-status warn"><span class="st">Signing in to "${esc(l.name)}": finish in the browser.${l.url ? '' : ' Waiting for Codex to open the sign-in page…'}</span>` +
      `${l.url ? `<a class="linkbtn" href="${esc(l.url)}" target="_blank" rel="noopener">Open the sign-in page</a>` : ''}<button type="button" class="linkbtn" data-cx-cancel>Stop</button></div>`);
    if (state.cxNote) rows.push(`<div class="set-status ok"><span class="st">${esc(state.cxNote)}</span></div>`);
    box.innerHTML = rows.join('');
    $('#cxLoginBtn').disabled = $('#cxSaveBtn').disabled = !h.connected;
  }
  async function codexAccount(body) {
    $('#cxErr').textContent = ''; state.cxNote = '';
    try {
      const r = await api('/host/codex-accounts', { method: 'POST', body });
      if (r.accounts) state.host = { ...state.host, codex_accounts: { accounts: r.accounts, file: r.file, login: r.login } };
      if (!r.ok) { $('#cxErr').textContent = r.error || 'That did not work.'; renderCodexAccounts(); return null; }
      const now = r.accounts.find((a) => a.active)?.name, n = r.restarted?.agents || 0;
      if (body.action === 'use') state.cxNote = n ? `Codex agents now use "${now}": restarting ${n} agent${n === 1 ? '' : 's'}.` : `Codex agents use "${now}" from their next start.`;
      else if (body.action === 'save') state.cxNote = `Saved the current Codex sign-in as "${body.name}".`;
      renderCodexAccounts();
      return r;
    } catch (err) { $('#cxErr').textContent = err.message; return null; }
  }
  for (const [id, action] of [['#cxLoginBtn', 'login'], ['#cxSaveBtn', 'save']]) {
    $(id).addEventListener('click', async () => {
      const name = $('#cxName').value.trim();
      if (!name) { $('#cxErr').textContent = 'Give the account a name first, e.g. work.'; return; }
      $(id).disabled = true;
      if (await codexAccount({ action, name })) $('#cxName').value = '';
      $(id).disabled = !state.host?.connected;
    });
  }
  $('#codexAcc').addEventListener('click', async (e) => {
    const u = e.target.closest('[data-cx-use]'), rm = e.target.closest('[data-cx-remove]'), st = e.target.closest('[data-cx-cancel]');
    if (u && confirm(`Switch Codex agents to the account "${u.dataset.cxUse}"?\n\nThe Codex agents of running teams restart now. Each agent continues its conversation. Codex in your own terminals uses this account too.`)) await codexAccount({ action: 'use', name: u.dataset.cxUse });
    if (rm) {
      const a = (state.host?.codex_accounts?.accounts || []).find((x) => x.name === rm.dataset.cxRemove);
      if (confirm(`Remove the saved Codex account "${rm.dataset.cxRemove}" from this computer?${a?.active ? '\n\nIt is in use: Codex stays signed in to it, but you cannot switch back to it here.' : ''}`)) await codexAccount({ action: 'remove', name: rm.dataset.cxRemove });
    }
    if (st) await codexAccount({ action: 'cancel' });
  });
  function renderKeys() {
    renderClaudeAccounts();
    renderCodexAccounts();
    const h = state.host || {};
    $('#keysSet').innerHTML = Object.entries(KEYS).map(([p, k]) => {
      const o = keyOf(p), n = p === 'openrouter' ? orModels('claude').length : 0, own = Object.keys(keysInfo().projects || {}).filter((sl) => projKey(sl, p)).length;
      const st = !h.connected && !o.ready ? 'Host helper not running' : o.ready ? `✓ ${esc(o.masked || 'key set')}${o.source === 'env' ? ` · ${k.env}` : ''}${n ? ` · ${n} models` : ''}` : (p === 'gemini' ? 'No key · Google sign-in' : 'Not set up');
      return `<div class="set-status"><b>${k.name}</b><span class="st">${st}${own ? ` · ${own} project${own > 1 ? 's' : ''} with their own` : ''}</span><button type="button" class="linkbtn" data-key-open="${p}">${o.ready ? 'Change' : 'Set up'}</button></div>`;
    }).join('');
    if (!$('#keyDlg').open) return;
    const k = KEYS[kd.prov], o = keyOf(kd.prov), proj = kd.project;
    $('#kdTitle').textContent = `${k.name} key${proj ? ` · ${proj}` : ''}`;
    $('#kdLead').textContent = proj ? `A key only for project ${proj}'s agents. It is used instead of your global key; remove it to go back to the global one.` : k.lead;
    $('#kdGet').href = k.get; $('#kdKey').placeholder = k.ph; $('#kdLabel').textContent = proj ? 'This project\'s API key' : 'API key';
    const own = proj && projKey(proj, kd.prov);
    $('#kdStatus').innerHTML = !h.connected
      ? helperOff('the key cannot be saved from here')
      : proj ? keyUse(kd.prov, proj).html + (own ? '' : '. Paste a key below to give this project its own.')
      : o.ready ? `<span class="ok">✓ Connected</span> · key <code>${esc(o.masked || 'set')}</code>, ${SRC[o.source] ? SRC[o.source](kd.prov) : 'set'}${kd.prov === 'openrouter' && orModels('claude').length ? ` · <b>${orModels('claude').length}</b> models with tools` : ''}${o.error ? `<br><span class="bad">${esc(o.error)}</span>` : ''}${o.source === 'env' ? `<br><span class="mut">${k.env} takes priority over a key saved here (a project's own key still wins).</span>` : ''}`
      : `Not set up yet${kd.prov === 'gemini' ? ': Gemini CLI and Antigravity CLI agents use your Google sign-in' : ''}. Paste a key below.`;
    $('#kdNote').innerHTML = `TropaAI checks the key with ${k.name}, then saves it on this computer in <code>~/.config/tropa/${proj ? `keys/${esc(proj)}/` : ''}${kd.prov}.key</code>, readable only by you and outside every project folder. The chat server passes it to the host helper and does not keep it. Running agents pick it up when they restart.`;
    $('#kdRemove').hidden = !(h.connected && (proj ? own : o.ready && o.source === 'file'));
    $('#kdSave').textContent = (proj ? own : o.ready && o.source !== 'env') ? 'Replace key' : 'Save key';
    $('#kdSave').disabled = !h.connected; $('#kdKey').disabled = !h.connected;
  }
  const renderOr = renderKeys;   // older call sites
  async function openKey(prov, project) {
    kd.prov = prov; kd.project = project || '';
    $('#kdErr').textContent = ''; $('#kdKey').value = '';
    try { state.host = await api('/host'); } catch {}
    $('#keyDlg').showModal(); renderKeys(); if (!$('#kdKey').disabled) $('#kdKey').focus();
  }
  const openOr = () => openKey('openrouter');
  async function keySend(body, label) {
    $('#kdErr').textContent = ''; $('#kdSave').disabled = true; $('#kdRemove').disabled = true;
    const was = $('#kdSave').textContent; if (label) $('#kdSave').textContent = label;
    try {
      const r = await api(`/host/keys/${kd.prov}`, { method: 'POST', body: { ...body, ...(kd.project ? { project: kd.project } : {}) } });
      if (!r.ok) { $('#kdErr').textContent = r.error || 'That did not work.'; return false; }
      $('#kdKey').value = '';
      try { state.host = await api('/host'); } catch {}
      fillModelLists(); renderKeys(); renderProjectKeys(); if ($('#projDlg').open) renderNpKeys();
      return r;
    } catch (err) { $('#kdErr').textContent = err.message; return false; }
    finally { $('#kdSave').disabled = !state.host?.connected; $('#kdRemove').disabled = false; if ($('#kdSave').textContent === label) $('#kdSave').textContent = was; renderKeys(); }
  }
  $('#keyForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = $('#kdKey').value.trim(), k = KEYS[kd.prov];
    if (!key) { $('#kdErr').textContent = `Paste your ${k.name} key first.`; return; }
    const r = await keySend({ key }, `Checking with ${k.name}…`);
    if (r) {
      $('#keyDlg').close();
      infoInline(`${k.name} key saved${kd.project ? ` for ${kd.project}` : ''}${r.models ? `: ${r.models} models` : ''}.${kd.prov === 'openrouter' && !kd.project ? ' Pick “Runs on → OpenRouter” for an agent.' : ' Agents pick it up when they restart.'}`);
    }
  });
  $('#kdRemove').addEventListener('click', async () => {
    const k = KEYS[kd.prov];
    if (!confirm(kd.project ? `Remove ${kd.project}'s own ${k.name} key? Its agents go back to your global key (or ${kd.prov === 'gemini' ? 'Google sign-in' : 'none'}) at their next restart.`
      : `Remove the saved ${k.name} key? Agents that use it ${kd.prov === 'gemini' ? 'fall back to your Google sign-in' : 'stop working'} at their next restart (projects with their own key are not affected).`)) return;
    if (await keySend({ clear: true }, '')) { $('#keyDlg').close(); infoInline(`${k.name} key removed${kd.project ? ` from ${kd.project}` : ''}.`); }
  });
  $('#kdClose').addEventListener('click', () => $('#keyDlg').close());
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-key-open]'); if (b) openKey(b.dataset.keyOpen, b.dataset.keyProject || ''); });

  // ---- a project's own keys (🔑 Keys in the Team bar) ----
  // which of this room's agents use a provider: Gemini CLI and Antigravity CLI agents, or agents on an openrouter/ model
  function agentsUsing(prov, room) {
    const names = (state.team[room]?.agents || []).map((n) => n.toLowerCase());
    return state.agents.filter((a) => names.includes(a.name.toLowerCase()) && (prov === 'gemini'
      ? GOOGLE_CLIS.includes(TOOL_OF[String(a.provider || '').toLowerCase()]) : /^openrouter\//.test(a.model || ''))).map((a) => a.name);
  }
  function renderProjectKeys() {
    if (!$('#pkDlg').open) return;
    const room = state.current, slug = projectOf(room);
    $('#pkTitle').textContent = `Keys · ${slug}`;
    $('#pkRows').innerHTML = Object.entries(KEYS).map(([p, k]) => {
      const u = keyUse(p, slug), who = agentsUsing(p, room);
      return `<div class="pk-row"><b>${k.name}</b><span class="st">${u.html}${who.length ? `<br>Used by ${who.map((n) => '@' + esc(n)).join(', ')}` : ''}</span>
        <button type="button" class="linkbtn" data-key-open="${p}" data-key-project="${esc(slug)}">${u.own ? 'Replace' : 'Set project key'}</button>
        ${who.length ? `<button type="button" class="linkbtn" data-pk-restart="${p}" title="Restart them so they use the current key (they resume their conversations)">Restart ${who.length}</button>` : ''}</div>`;
    }).join('');
  }
  async function openProjectKeys() {
    $('#pkErr').textContent = '';
    try { state.host = await api('/host'); } catch {}
    $('#pkDlg').showModal(); renderProjectKeys();
  }
  $('#pkRows').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pk-restart]'); if (!b) return;
    const room = state.current, who = agentsUsing(b.dataset.pkRestart, room);
    if (!who.length || !confirm(`Restart ${who.map((n) => '@' + n).join(', ')}? They continue their conversations. This stops their current work.`)) return;
    b.disabled = true; $('#pkErr').textContent = '';
    for (const n of who) {
      try { await api(`/rooms/${encodeURIComponent(room)}/agents/${encodeURIComponent(n)}/restart`, { method: 'POST', body: {} }); }
      catch (err) { $('#pkErr').textContent = `@${n}: ${err.message}`; }
    }
    b.textContent = '↻ Restarting'; setTimeout(() => { b.disabled = false; renderProjectKeys(); }, 4000);
  });

  // ---------- questions waiting on you ----------
  const openQs = (room) => state.questions.filter((q) => q.status === 'open' && (!room || q.room_id === room));
  function agoShort(ms) { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? 'just now' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; }
  function untilShort(ms) { const m = Math.max(0, Math.round((ms - Date.now()) / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
  function renderQPanel() {
    const box = $('#qPanel'); if (!box) return;
    box.hidden = !state.qOpen || !projectOf(state.current);
    if (box.hidden) return;
    box.style.top = ($('main > header')?.offsetHeight || 57) + 'px';
    const list = openQs(state.current).sort((a, b) => a.created_at - b.created_at);
    const done = state.questions.filter((q) => q.room_id === state.current && q.status !== 'open').sort((a, b) => b.closed_at - a.closed_at);
    const keep = Object.fromEntries([...box.querySelectorAll('input[data-qother]')].map((i) => [i.dataset.qother, i.value]));
    const card = (q) => `<article class="qcard">
      <div class="qh"><span class="av" style="background:${colorFor(q.agent)}">${esc(q.agent.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase())}</span><b>${esc(q.agent)}</b>${q.task_id ? `<button type="button" class="chip" data-opentask="${q.task_id}">#${q.task_id}</button>` : ''}<span class="sp"></span><span class="${Date.now() - q.created_at > 10 * 60e3 ? 'late' : 'mut'}">${agoShort(q.created_at)}</span></div>
      <div class="qq">${md(fullQuestion(q))}</div>
      ${q.options.length ? `<div class="qopts">${q.options.map((o, i) => `<button type="button" class="qopt ${i + 1 === q.recommended ? 'rec' : ''}" data-qans="${q.id}" data-ans="${esc(`${i + 1}. ${o}`)}"><b>${i + 1}</b> ${esc(o)}${i + 1 === q.recommended ? ' <span class="mut">· recommended</span>' : ''}</button>`).join('')}</div>` : ''}
      <form class="qother" data-qform="${q.id}"><input data-qother="${q.id}" aria-label="Answer ${esc(q.agent)}" placeholder="${q.options.length ? 'Another answer…' : 'Your answer…'}" value="${esc(keep[q.id] || '')}"><button type="submit" class="tbtn">Send</button></form>
      <div class="qf"><span class="mut">${q.fallback ? (q.deadline_at ? `Goes with “${esc(q.fallback)}” in ${untilShort(q.deadline_at)}` : `If no answer: ${esc(q.fallback)}`) : 'Waits for your answer'}</span><span class="sp"></span>
        ${q.message_id ? `<button type="button" class="lnk" data-gomsgq="${q.message_id}">Jump to message</button>` : ''}<button type="button" class="lnk mutl" data-qdismiss="${q.id}">Dismiss</button></div></article>`;
    box.innerHTML = `<div class="qtop"><h2>Waiting on you</h2>${list.length ? `<span class="pb q">${list.length}</span>` : ''}<span class="sp"></span>${list.length > 1 ? '<button type="button" class="lnk mutl" id="qDismissAll" style="font-size:12.5px;margin-right:10px" title="Close every open question in this project without answering">Dismiss all</button>' : ''}<button type="button" class="x" id="qClose" aria-label="Close">×</button></div>
      ${list.map(card).join('') || '<div class="u-empty">Nothing waiting on you in this project.</div>'}
      ${done.length ? `<details class="qdone"><summary>Answered in the last day · ${done.length}</summary>${done.map((q) => `<div><span class="mut">${esc(q.agent)}:</span> ${esc(q.question.slice(0, 120))} <span class="ans">→ ${esc((q.answer || (q.status === 'dismissed' ? 'dismissed' : '')).replace(new RegExp('^@' + q.agent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i'), '').slice(0, 120))}</span> <span class="mut">· ${q.status === 'assumed' ? 'went ahead without an answer' : q.status === 'dismissed' ? 'dismissed' : esc(q.answered_by)}, ${fmtTime(q.closed_at)}</span></div>`).join('')}</details>` : ''}
      <div class="mut" style="font-size:12px">Your answer is posted in the chat as a reply and wakes the agent.</div>`;
  }
  async function answerQ(id, answer, btn) {
    if (!answer) return;
    if (btn) btn.disabled = true;
    try { await api(`/questions/${id}/answer`, { method: 'POST', body: { answer } }); }
    catch (err) { alertInline(err.message); if (btn) btn.disabled = false; }
  }
  function openQPanel(id) {
    state.qOpen = true; renderHeader();
    if (state.view !== 'chat') { state.view = 'chat'; localSet('airc.view', 'chat'); applyView(); renderMessages({ bottom: true }); }
    renderQPanel();
    if (id) $(`#qPanel [data-qform="${id}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('click', async (e) => {
    if (e.target.closest('#askBtn')) { state.qOpen ? (state.qOpen = false, renderQPanel(), renderHeader()) : openQPanel(); return; }
    const ob = e.target.closest('[data-openq]'); if (ob) { openQPanel(Number(ob.dataset.openq)); return; }
    if (!e.target.closest('#qPanel, .sq, .mq')) return;
    if (e.target.closest('#qClose')) { state.qOpen = false; renderQPanel(); renderHeader(); return; }
    const da = e.target.closest('#qDismissAll');
    if (da) {
      const n = openQs(state.current).length;
      if (!confirm(`Dismiss all ${n} open questions in this project? They close without an answer, and the agents are not told.`)) return;
      da.disabled = true;
      api(`/rooms/${encodeURIComponent(state.current)}/questions/dismiss`, { method: 'POST', body: {} })
        .then((r) => infoInline(`Dismissed ${r.dismissed} question${r.dismissed === 1 ? '' : 's'}.`)).catch((err) => { alertInline(err.message); da.disabled = false; });
      return;
    }
    const a = e.target.closest('[data-qans]'); if (a) { answerQ(Number(a.dataset.qans), a.dataset.ans, a); return; }
    const d = e.target.closest('[data-qdismiss]'); if (d) { api(`/questions/${d.dataset.qdismiss}/dismiss`, { method: 'POST', body: {} }).catch((err) => alertInline(err.message)); return; }
    const t = e.target.closest('[data-opentask]'); if (t) { openTask(Number(t.dataset.opentask)); return; }
    const g = e.target.closest('[data-gomsgq]');
    if (g) { const el = document.getElementById('m' + g.dataset.gomsgq); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } else infoInline(`Message #${g.dataset.gomsgq} is further back.`); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest?.('[data-qform]'); if (!f) return;
    e.preventDefault(); answerQ(Number(f.dataset.qform), f.querySelector('input').value.trim(), f.querySelector('button'));
  });

  // ---------- needs attention ----------
  const ATTN_LABEL = { approval: 'Approval', stalled: 'Stalled', review: 'Review', blocked: 'Blocked', idle: 'Idle' };
  const ATTN_KEYS = [['doing_quiet', 'quiet in Doing'], ['review_wait', 'in Review'], ['approval_wait', 'on approval'], ['blocked_wait', 'Blocked'], ['idle_ready', 'idle with ready work']];
  function renderAttention() {
    const box = $('#attnPanel'); if (!box) return;
    const a = state.attention[state.current];
    const editing = state.attnEditing ? Object.fromEntries([...box.querySelectorAll('#attnForm input')].map((i) => [i.name, i.value])) : null;
    if (!a || !a.watching || (!a.items.length && !a.notes.length && !editing)) {
      box.innerHTML = a?.watching ? `<div class="attn-ok mut">Nothing needs attention. <button type="button" class="lnk" id="attnEdit">Limits</button></div>` : ''; return;
    }
    const lim = a.limits || {};
    const t = (id) => (state.tasks[state.current] || []).find((x) => x.id === id);
    const row = (it) => {
      const task = it.task_id ? `<b>#${it.task_id} ${esc(it.title || t(it.task_id)?.title || '')}</b>` : '';
      let text = '', acts = '';
      const wake = (agent, reason, label) => `<button type="button" class="tbtn pri" data-attnwake="${esc(agent)}" data-reason="${esc(reason)}">${esc(label)}</button>`;
      const snooze = `<button type="button" class="lnk mutl" data-snooze="${esc(it.key)}">Snooze 1 h</button>`;
      if (it.kind === 'approval') {
        text = `<b>@${esc(it.agent)}</b>${it.task_id ? ` <span class="mut">· #${it.task_id}</span>` : ''}<div class="d">Waiting ${agoShort(it.since)} on an approval${it.detail ? `: <code>${esc(it.detail.slice(0, 160))}</code>` : ''}</div>`;
        acts = `<button class="tbtn" data-approve="${esc(it.agent)}" data-act="yes">Approve</button><button class="tbtn" data-approve="${esc(it.agent)}" data-act="always">Always</button><button class="tbtn warn" data-approve="${esc(it.agent)}" data-act="no">Deny</button>`;
      } else if (it.kind === 'stalled') {
        text = `${task} <span class="mut">· @${esc(it.agent)}</span><div class="d">In Doing for ${agoShort(it.started)}; ${esc(it.agent)}'s screen has not changed for ${agoShort(it.since)}.${it.unblocks?.length ? ` It blocks ${it.unblocks.map((n) => '#' + n).join(', ')}.` : ''}</div>`;
        acts = wake(it.agent, `#${it.task_id} "${it.title}" has been quiet in Doing for ${agoShort(it.since)}: post a one-line status, or say what blocks you.`, `Wake ${it.agent}`) + `<button type="button" class="tbtn" data-seecard="${esc(it.agent)}">See screen</button>` + snooze;
      } else if (it.kind === 'review') {
        text = `${task} <span class="mut">· waiting for ${it.agent ? '@' + esc(it.agent) : 'a reviewer'}</span><div class="d">Handed off for review ${agoShort(it.since)} ago${it.owner ? ` by @${esc(it.owner)}` : ''}.</div>`;
        acts = (it.agent ? wake(it.agent, `#${it.task_id} "${it.title}" has waited in Review for ${agoShort(it.since)}: please review it (code-review skill).`, `Remind ${it.agent}`) : '') + `<button type="button" class="tbtn" data-opentk="${it.task_id}">Open card</button>` + snooze;
      } else if (it.kind === 'blocked') {
        text = `${task}${it.agent ? ` <span class="mut">· @${esc(it.agent)}</span>` : ''}<div class="d">Blocked for ${agoShort(it.since)}${it.detail ? `: ${esc(it.detail)}` : '.'}</div>`;
        acts = (it.question_id ? `<button type="button" class="tbtn hot" data-openq="${it.question_id}">Answer</button>` : '') + `<button type="button" class="tbtn" data-opentk="${it.task_id}">Open card</button>` + snooze;
      } else if (it.kind === 'idle') {
        text = `<b>@${esc(it.agent)}</b> <span class="mut">· #${it.task_id} is ready</span><div class="d">Idle for ${agoShort(it.since)} with ready work: #${it.task_id} ${esc(it.title)}.</div>`;
        acts = wake(it.agent, `Task #${it.task_id} "${it.title}" is ready for you: start it (check task_list).`, `Wake ${it.agent}`) + snooze;
      }
      return `<div class="attn-row"><span class="atag k-${it.kind}">${ATTN_LABEL[it.kind]}</span><div class="at">${text}</div><div class="aa">${acts}</div></div>`;
    };
    const snoozable = a.items.filter((it) => it.kind !== 'approval').map((it) => it.key);
    const summary = ATTN_KEYS.filter(([k]) => lim[k]).map(([k, l]) => `${l} ${lim[k]} min`).join(' · ') || 'all checks off';
    box.innerHTML = `<section class="attn" aria-label="Needs attention">
      <div class="attn-h"><h2>Needs attention</h2>${a.items.length ? `<span class="pb a">${a.items.length}</span>` : ''}<span class="sp"></span><span class="mut">${esc(summary)}</span>${snoozable.length > 1 ? `<button type="button" class="tbtn" data-snooze-all="${esc(snoozable.join(','))}" title="Hide these ${snoozable.length} for an hour (approvals stay)">Snooze all 1 h</button>` : ''}<button type="button" class="tbtn" id="attnEdit">Change</button></div>
      ${editing ? `<form id="attnForm" class="attn-form">${ATTN_KEYS.map(([k, l]) => `<label>${l} <input type="number" min="0" max="1440" name="${k}" value="${esc(editing[k] ?? lim[k] ?? 0)}"> min</label>`).join('')}<button type="submit" class="tbtn pri">Save</button><span class="mut">0 turns a check off. Also in .agent_sync/settings.json → attention.</span></form>` : ''}
      ${a.items.map(row).join('')}
      ${a.notes.map((n) => `<div class="attn-note mut">Not flagged: @${esc(n.agent)} has been idle ${agoShort(n.since)}, but its work waits for ${n.waits_for.map((x) => '#' + x).join(', ')}.</div>`).join('')}
    </section>`;
  }
  document.addEventListener('click', async (e) => {
    if (e.target.closest('#attnBtn')) { state.view = 'team'; localSet('airc.view', 'team'); state.qOpen = false; renderQPanel(); await applyView(); $('#team').scrollTop = 0; return; }
    if (!e.target.closest('#attnPanel')) return;
    if (e.target.closest('#attnEdit')) { state.attnEditing = !state.attnEditing; renderAttention(); return; }
    const w = e.target.closest('[data-attnwake]');
    if (w) { w.disabled = true; try { await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'POST', body: { agents: [w.dataset.attnwake], reason: w.dataset.reason } }); w.textContent = 'Woken'; } catch (err) { alertInline(err.message); w.disabled = false; } return; }
    const sz = e.target.closest('[data-snooze],[data-snooze-all]');
    if (sz) { sz.disabled = true; try { const r = await api(`/rooms/${encodeURIComponent(state.current)}/attention/snooze`, { method: 'POST', body: sz.dataset.snoozeAll ? { keys: sz.dataset.snoozeAll.split(','), minutes: 60 } : { key: sz.dataset.snooze, minutes: 60 } }); state.attention[state.current] = r; renderAttention(); renderHeader(); renderSidebar(); } catch (err) { alertInline(err.message); } return; }
    const ot = e.target.closest('[data-opentk]'); if (ot) { openTask(Number(ot.dataset.opentk)); return; }
    const sc = e.target.closest('[data-seecard]');
    if (sc) { const c = document.querySelector(`#team [data-card="${CSS.escape(sc.dataset.seecard)}"]`); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600); } }
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'attnForm') return;
    e.preventDefault();
    const attention = Object.fromEntries([...e.target.querySelectorAll('input')].map((i) => [i.name, Number(i.value) || 0]));
    try { await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'PATCH', body: { attention } }); state.attnEditing = false; const r = await api(`/rooms/${encodeURIComponent(state.current)}/attention`); state.attention[state.current] = r; renderAttention(); renderHeader(); }
    catch (err) { alertInline(err.message); }
  });
  setInterval(() => {   // keep the "for 18 min" texts fresh
    if (state.view === 'team' && !$('#team').hidden && !state.attnEditing) renderAttention();
    if (state.qOpen && !document.activeElement?.closest?.('#qPanel')) renderQPanel();
  }, 30000);

  // ---------- light / dark theme ----------
  const THEMES = ['auto', 'light', 'dark'];
  const THEME_ICON = { auto: HICON.auto, light: HICON.sun, dark: HICON.moon };
  function currentTheme() { const t = localGet('airc.theme'); return THEMES.includes(t) ? t : 'auto'; }
  function applyTheme(t) {
    if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    const b = $('#themeBtn'); b.innerHTML = THEME_ICON[t]; b.setAttribute('aria-label', `Theme: ${t}`);
    b.title = `Theme: ${t === 'auto' ? 'Auto (follows your system)' : t[0].toUpperCase() + t.slice(1)} — click to change`;
    b.setAttribute('aria-label', b.title);
  }
  // dark mode palettes: only the dark theme changes; the choice is kept in this browser
  const PALETTES = ['graphite', 'ink', 'ember', 'plum', 'moss', 'oled'];
  function applyPalette(p) { if (p && p !== 'graphite') document.documentElement.dataset.palette = p; else delete document.documentElement.dataset.palette; }
  function setPalette(p) {
    if (!PALETTES.includes(p)) p = 'moss';
    localSet('airc.palette', p); applyPalette(p); renderPalNote();
  }
  function renderPalNote() {
    const el = $('#palNote'); if (!el) return;
    const dark = document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    el.textContent = dark ? '' : 'You are in light mode. These colors show in dark mode. The moon button at the bottom of the sidebar changes the mode.';
  }
  applyPalette(localGet('airc.palette') || 'moss');
  document.addEventListener('change', (e) => { if (e.target.name === 'palette') setPalette(e.target.value); });
  function setTheme(t) {
    if (t === 'next') t = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
    if (!THEMES.includes(t)) { alertInline('Use /theme light, /theme dark or /theme auto.'); return; }
    localSet('airc.theme', t); applyTheme(t);
    if (state.view === 'docs' && !$('#docs').hidden) showDoc(true);
    infoInline(`Theme: ${t === 'auto' ? 'Auto (follows your system)' : t}.`);
  }
  applyTheme(currentTheme());
  $('#themeBtn').addEventListener('click', () => setTheme('next'));

  // ---------- slash commands (local to this browser, never posted) ----------
  const COMMANDS = [
    { name: 'blur', desc: 'Blur message text (names and @mentions stay visible)', run: () => setBlur(true) },
    { name: 'unblur', desc: 'Show message text again', run: () => setBlur(false) },
    { name: 'download', desc: 'Download this room\'s transcript (/download md · txt · json)', run: (args) => downloadTranscript(args[0] || 'md') },
    { name: 'read', desc: 'Read aloud: /read (last message) · /read 5 (last 5) · /read #37', run: (args) => readCommand(args[0]) },
    { name: 'stop', desc: 'Stop reading aloud', run: () => { ttsStop(); infoInline('Stopped reading.'); } },
    { name: 'tts', desc: 'Show which voice engine reads aloud · /tts kokoro · /tts mac', run: (args) => ttsCommand(args[0]) },
    { name: 'palette', desc: 'Dark mode colors: /palette graphite · ink · ember · plum · moss · oled', run: (args) => { const p = String(args[0] || '').toLowerCase().replace('black', 'oled'); if (!PALETTES.includes(p)) { infoInline('Use /palette graphite, ink, ember, plum, moss or oled (or Settings → Dark mode colors).'); return; } setPalette(p); infoInline(`Dark mode colors: ${p}.`); } },
    { name: 'theme', desc: 'Colour theme: /theme light · dark · auto', run: (args) => setTheme(args[0] || 'next') },
    { name: 'lead', desc: 'Pass the lead: /lead @agent (add "today" to give it back at midnight)', run: (args) => {
      const who = (args.find((a) => /^@?[\w.-]+$/.test(a) && !/^today$/i.test(a)) || '').replace(/^@/, '');
      if (!who) { openLeadDlg(''); return; }
      setLeadTo(who, args.some((a) => /^today$/i.test(a)));
    } },
    { name: 'restart', desc: 'Restart an agent\'s CLI on the same conversation (reconnects its MCP tools): /restart @agent', run: async (args) => {
      const who = args.filter((a) => /^@?[\w.-]+$/.test(a)).map((a) => '@' + a.replace(/^@/, ''));
      if (!who.length || !projectOf(state.current)) { infoInline('Use /restart @agent in a project room (or /restart @all).'); return; }
      try { await api(`/rooms/${encodeURIComponent(state.current)}/messages`, { method: 'POST', body: { sender_kind: 'human', sender: myName(), content: `restart ${who.join(' ')}` } }); }
      catch (err) { alertInline(err.message); }
    } },
    { name: 'pause', desc: 'Pause this room: nothing wakes the agents (no nudges either) until /resume', run: () => setPaused(true) },
    { name: 'resume', desc: 'Resume this room: agents are woken again, and the lead catches up', run: () => setPaused(false) },
    { name: 'help', desc: 'List available commands', run: () => {
      const ag = [...agentCmds().values()].map((c) => '/' + c.name);
      infoInline('Commands: ' + COMMANDS.map((c) => '/' + c.name).join('  ·  ') + (ag.length ? '   ·   the team\'s: ' + ag.slice(0, 12).join(' ') + (ag.length > 12 ? ' …' : '') : '') + '   (start with // to post a message beginning with /)');
    } },
  ];
  // ---------- the team's skills: how-tos in .agents/skills that agents load when a task matches ----------
  // The project folder is on the human's machine, so the watcher lists them and makes the changes.
  state.skills = {};
  const sk = { mode: 'list', edit: null };   // edit: { name, description, roles, body, create }
  const SKILL_TEMPLATE = '# What this skill is for\n\nOne or two sentences.\n\n## Steps\n1. …\n2. …\n\n## Done means\n- …\n\n## Never\n- …';
  const skillBody = (text) => String(text || '').replace(/^---[ \t]*\n[\s\S]*?\n---[ \t]*\n?/, '').trim();
  function skillFront(text) {   // { name, description, roles } from a SKILL.md's front matter (simple keys only)
    const m = String(text || '').match(/^---[ \t]*\n([\s\S]*?)\n---/); const fm = m ? m[1] : '';
    const get = (k) => { const x = fm.match(new RegExp(`^\\s*${k}:\\s*(.*)$`, 'm')); if (!x) return '';
      let v = x[1].trim(); if (/^[>|][+-]?$/.test(v)) { const after = fm.slice(fm.indexOf(x[0]) + x[0].length).split('\n').slice(1); const lines = []; for (const l of after) { if (l.trim() && !/^\s/.test(l)) break; lines.push(l.trim()); } return lines.filter(Boolean).join(' '); }
      try { return v.startsWith('"') ? JSON.parse(v) : v.replace(/^'|'$/g, ''); } catch { return v.replace(/^"|"$/g, ''); } };
    return { name: get('name'), description: get('description'), roles: get('tropa-roles').split(',').map((r) => r.trim()).filter(Boolean) };
  }
  const skillSlug = (v) => String(v || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
  function skillWho(roles, agents) {
    if (!roles?.length || roles.includes('all')) return 'everyone';
    const named = { lead: 'the lead', dev: 'developers', qa: 'QA' };
    return roles.map((r) => agents.find((a) => a.toLowerCase() === r.toLowerCase()) ? '@' + r : named[r] || r).join(', ');
  }
  async function openSkills() {
    sk.mode = 'list'; sk.edit = null;
    try { state.skills[state.current] = await api(`/rooms/${encodeURIComponent(state.current)}/skills`); } catch {}
    renderSkills(); if (!$('#skillsDlg').open) $('#skillsDlg').showModal();
  }
  function renderSkills() {
    const v = state.skills[state.current] || { skills: [], agents: [], watching: false }, el = $('#skillsBody');
    if (sk.mode === 'edit') return renderSkillEdit(v);
    const list = [...v.skills].sort((a, b) => a.managed - b.managed || a.name.localeCompare(b.name));
    el.innerHTML = `<div class="sk-top"><h3>Skills · ${esc(roomLabel(state.current))}</h3>
        ${v.editable ? '<button type="button" class="tbtn" data-sk="import" title="Use a SKILL.md file you already have">Import SKILL.md</button><button type="button" class="tbtn pri" data-sk="new">＋ New skill</button>' : ''}
        <button type="button" class="tbtn" data-sk="close" aria-label="Close">✕</button></div>
      <p class="sk-lead">A skill is a short guide, for example a checklist or the steps for a regular job. An agent loads a skill when a task matches its description. Keep each skill short and specific. Skills are in the project's <code>.agents/skills/</code> folder.</p>
      ${!v.watching ? '<div class="sk-note">The team is not running. Start it to see and change its skills.</div>' : !v.editable ? '<div class="sk-note">This project\'s watcher is older than the Skills panel. Run <code>tropa update</code> in the project folder (or restart the team) to edit skills here.</div>' : ''}
      ${list.length ? list.map((x) => `<div class="sk-row"><div class="sk-main"><b>${esc(x.name)}</b><span class="sk-for">for ${esc(skillWho(x.roles, v.agents))}</span>${x.managed ? '<span class="sk-tag" title="Comes with tropa">built-in</span>' : ''}
          <div class="sk-d">${esc(x.description || '')}</div></div>
          <div class="sk-acts">${v.editable ? `<button type="button" class="tbtn" data-sk-edit="${esc(x.dir)}">Edit</button><button type="button" class="tbtn" data-sk-rm="${esc(x.dir)}">Remove</button>` : ''}</div></div>`).join('')
        : v.watching ? '<p class="mut">No skills yet. Add one for anything you find yourself explaining twice.</p>' : ''}`;
  }
  function renderSkillEdit(v) {
    const e = sk.edit, agents = v.agents || [];
    const extra = (e.roles || []).filter((r) => r !== 'all' && !agents.some((a) => a.toLowerCase() === r.toLowerCase()));
    const everyone = (e.roles || []).includes('all');   // unticking Everyone leaves none picked yet, not everyone
    const on = (r) => (e.roles || []).some((x) => x.toLowerCase() === r.toLowerCase());
    const named = { lead: 'the lead', dev: 'all developers', qa: 'all QA' };
    $('#skillsBody').innerHTML = `<div class="sk-top"><h3>${e.create ? 'New skill' : `Edit <code>${esc(e.name)}</code>`}</h3><button type="button" class="tbtn" data-sk="back">← All skills</button></div>
      ${e.create ? `<label class="f" for="skName">Name <small>lowercase words joined by hyphens; it is also its /command</small></label><input type="text" id="skName" value="${esc(e.name)}" placeholder="weekly-report" spellcheck="false" autocomplete="off">` : ''}
      <label class="f" for="skDesc">When should they use it? <small>agents read this to decide; say what it does and when</small></label>
      <textarea id="skDesc" rows="2" placeholder="Writes the Friday status report for the client. Use when asked for a weekly report or a status update.">${esc(e.description)}</textarea>
      <label class="f">Who gets it</label>
      <div class="sk-who"><label><input type="checkbox" data-sk-who="all" ${everyone ? 'checked' : ''}> Everyone</label>
        ${agents.map((a) => `<label><input type="checkbox" data-sk-who="${esc(a)}" ${!everyone && on(a) ? 'checked' : ''} ${everyone ? 'disabled' : ''}> @${esc(a)}</label>`).join('')}
        ${extra.map((r) => `<label><input type="checkbox" data-sk-who="${esc(r)}" ${!everyone ? 'checked' : ''} ${everyone ? 'disabled' : ''}> ${esc(named[r] || r)}</label>`).join('')}</div>
      <label class="f" for="skBody">Instructions <small>Markdown: the steps, the rules, what “done” looks like</small></label>
      <textarea id="skBody" class="sk-body" spellcheck="false" placeholder="${esc(SKILL_TEMPLATE)}">${esc(e.body)}</textarea>
      <div class="sk-foot"><span class="err" id="skErr" role="alert"></span><button type="button" class="tbtn" data-sk="back">Cancel</button><button type="button" class="tbtn pri" data-sk="save">${e.create ? 'Add skill' : 'Save'}</button></div>`;
    (e.create ? $('#skName') : $('#skDesc')).focus();
  }
  function skillEdit(x) {
    sk.mode = 'edit';
    sk.edit = x ? { name: x.dir, description: x.description, roles: x.roles, body: skillBody(x.text), create: false }
      : { name: '', description: '', roles: ['all'], body: '', create: true };
    renderSkills();
  }
  $('#skillsBtn').addEventListener('click', openSkills);
  $('#skillsDlg').addEventListener('input', (e) => {
    if (!sk.edit) return;
    if (e.target.id === 'skName') sk.edit.name = e.target.value; else if (e.target.id === 'skDesc') sk.edit.description = e.target.value; else if (e.target.id === 'skBody') sk.edit.body = e.target.value;
  });
  $('#skillsDlg').addEventListener('change', (e) => {
    const w = e.target.dataset?.skWho; if (w == null || !sk.edit) return;
    if (w === 'all') sk.edit.roles = e.target.checked ? ['all'] : [];
    else { const r = (sk.edit.roles || []).filter((x) => x !== 'all' && x.toLowerCase() !== w.toLowerCase()); if (e.target.checked) r.push(w); sk.edit.roles = r; }
    renderSkills();
  });
  $('#skillFile').addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    if (f.size > 60000) { alertInline('That file is too big for a skill.'); return; }
    const text = await f.text(), fm = skillFront(text);
    sk.mode = 'edit';
    sk.edit = { name: skillSlug(fm.name || f.name.replace(/\.md$/i, '').replace(/^SKILL$/i, '')), description: fm.description, roles: fm.roles.length ? fm.roles : ['all'], body: skillBody(text), create: true };
    renderSkills();
  });
  $('#skillsDlg').addEventListener('click', async (e) => {
    const room = state.current, v = state.skills[room] || { skills: [] };
    const ed = e.target.closest('[data-sk-edit]'); if (ed) { skillEdit(v.skills.find((x) => x.dir === ed.dataset.skEdit)); return; }
    const rm = e.target.closest('[data-sk-rm]');
    if (rm) {
      const x = v.skills.find((y) => y.dir === rm.dataset.skRm);
      if (!confirm(`Remove the skill "${x?.name || rm.dataset.skRm}"? Its folder is deleted from the project.${x?.managed ? ' (It comes with tropa; it stays removed when you update.)' : ''}`)) return;
      try { await api(`/rooms/${encodeURIComponent(room)}/skills/${encodeURIComponent(rm.dataset.skRm)}?by=${encodeURIComponent(myName())}`, { method: 'DELETE' }); infoInline('Removing the skill…'); }
      catch (err) { alertInline(err.message); }
      return;
    }
    const b = e.target.closest('[data-sk]'); if (!b) return;
    switch (b.dataset.sk) {
      case 'close': $('#skillsDlg').close(); return;
      case 'new': skillEdit(null); return;
      case 'import': $('#skillFile').click(); return;
      case 'back': sk.mode = 'list'; sk.edit = null; renderSkills(); return;
      case 'save': {
        const ed2 = sk.edit, err = (t) => { $('#skErr').textContent = t; };
        const name = ed2.create ? skillSlug(ed2.name) : ed2.name;
        if (!name) return err('Give the skill a name, e.g. weekly-report.');
        if (ed2.create && v.skills.some((x) => x.dir === name)) return err(`There is already a skill named ${name}.`);
        if (!ed2.description.trim()) return err('Say when the agents should use it.');
        if (!ed2.body.trim()) return err('Write the instructions.');
        if (!ed2.roles?.length) return err('Pick who gets it, or Everyone.');
        b.disabled = true;
        try {
          await api(`/rooms/${encodeURIComponent(room)}/skills`, { method: 'POST', body: { name, description: ed2.description, roles: ed2.roles, body: ed2.body, create: ed2.create, by: myName() } });
          sk.mode = 'list'; sk.edit = null; renderSkills(); infoInline(`Saving ${name}… the team's note in the chat confirms it.`);
        } catch (x) { err(x.message); b.disabled = false; }
        return;
      }
    }
  });
  // ---------- the agents' own slash commands (/btw, /compact, skills...), run in their terminals ----------
  function agentCmds() {   // name(lower) -> { name, desc, kind, agents }
    const t = state.team[state.current];
    const out = new Map();
    if (!t?.watching) return out;
    for (const [agent, list] of Object.entries(t.commands || {})) {
      if (!(t.agents || []).includes(agent)) continue;
      for (const c of list) {
        const k = c.name.toLowerCase();
        if (!out.has(k)) out.set(k, { ...c, agents: [] });
        out.get(k).agents.push(agent);
      }
    }
    return out;
  }
  function slashLead() {
    const t = state.team[state.current] || {};
    const lead = (t.agents || []).find((a) => a.toLowerCase() === String(t.settings?.lead || '').toLowerCase());
    return lead || ((t.agents || []).length === 1 ? t.agents[0] : '');
  }
  const SLASH_RE = /^((?:@[\w.-]+[\s,]*)*)\/([A-Za-z0-9_.-][A-Za-z0-9_.:-]*)/;
  function isAgentSlash(text) {
    const m = text.match(SLASH_RE);
    if (!m || !state.team[state.current]?.watching) return false;
    const name = m[2].toLowerCase(), cmd = agentCmds().get(name);
    if (m[1].trim()) return !!cmd;                               // "@dev /path/to/x is broken" stays a message
    if (COMMANDS.some((c) => c.name === name)) return false;      // this browser's own commands come first
    return true;   // an agent command, or one its CLI lacks: then it gets the text as a message
  }
  async function sendSlash(text) {
    const input = $('#input');
    $('#sendBtn').disabled = true;
    try {
      const r = await api(`/rooms/${encodeURIComponent(state.current)}/slash`, { method: 'POST', body: { text, sender: myName(), reply_to: state.replyTo } });
      input.value = ''; autosize(); hideCmds(); state.replyTo = null; renderReply();
      const cmd = '/' + text.match(SLASH_RE)[2];
      const bits = [];
      if (r.sent.length) bits.push(`${cmd} sent to ${r.sent.join(', ')}; the answer shows up here.`);
      if (r.as_message.length) bits.push(`${r.as_message.join(', ')} ${r.as_message.length > 1 ? "do not" : "does not"} have ${cmd}, so ${r.as_message.length > 1 ? 'they' : 'it'} got it as a message.`);
      if (r.skipped.length) bits.push(`${r.skipped.join(', ')} ${r.skipped.length > 1 ? 'are' : 'is'} waiting for your approval, so not sent there.`);
      infoInline(bits.join(' '));
    } catch (e) { alertInline(e.message); }
    finally { $('#sendBtn').disabled = false; input.focus(); }
  }
  async function setPaused(on) {
    if (!projectOf(state.current)) { alertInline('Pause works in a project room.'); return; }
    try {
      const s = await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'PATCH', body: { wake: on ? 'paused' : 'auto' } });
      if (state.team[state.current]) state.team[state.current].settings = s;
      renderRoomNote(); if (state.view === 'team') renderTeamBar();
      infoInline(on ? 'Room paused. /resume to wake the agents again.' : 'Room resumed.');
    } catch (e) { alertInline(e.message); }
  }
  function runCommand(text) {
    const name = text.slice(1).split(/\s+/)[0].toLowerCase();
    const cmd = COMMANDS.find((c) => c.name === name);
    const input = $('#input');
    if (!cmd) { alertInline(`Unknown command /${name}. Type /help for the list${state.team[state.current]?.watching ? '' : ' (agents\' commands need the team running)'}.`); return; }
    cmd.run(text.slice(1).trim().split(/\s+/).slice(1));
    input.value = ''; autosize(); hideCmds(); input.focus();
  }
  function downloadTranscript(format) {
    format = String(format || 'md').toLowerCase().replace(/^\./, '');
    if (format === 'markdown') format = 'md';
    if (format === 'text') format = 'txt';
    if (!['md', 'txt', 'json'].includes(format)) { alertInline('Format must be md, txt or json.'); return; }
    const url = state.current === ALL ? `/api/transcript?format=${format}` : `/api/rooms/${encodeURIComponent(state.current)}/transcript?format=${format}`;
    const a = document.createElement('a'); a.href = url; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
    $('#dlMenu').hidden = true;
    infoInline(`Downloading ${state.current === ALL ? 'all rooms' : roomLabel(state.current)} as .${format}`);
  }
  function setBlur(on) {
    state.blurred = on;
    localSet('airc.blur', on ? '1' : '0');
    $('#msgs').classList.toggle('blurred', on);
    document.body.classList.toggle('blur-on', on);
    $('#blurPill').classList.toggle('on', on);
    infoInline(on ? 'Messages blurred · /unblur to show.' : 'Messages visible.');
  }
  let cmdSel = 0;
  // @ suggestions: the room's agents, the people in it and @all, for the word being typed at the caret
  const mentionAt = () => {
    const t = $('#input'), before = t.value.slice(0, t.selectionStart ?? t.value.length);
    const m = before.match(/(^|[\s(,;])@([\w.-]*)$/);
    return m && t.selectionStart === t.selectionEnd ? { q: m[2], from: before.length - m[2].length - 1 } : null;
  };
  function mentionList(q) {
    const room = state.current, slug = projectOf(room), t = state.team[room] || {};
    const lead = String(t.settings?.lead || '').toLowerCase(), me = myName().toLowerCase();
    const out = new Map();
    const add = (name, kind, desc) => { if (name && !out.has(name.toLowerCase())) out.set(name.toLowerCase(), { name, kind, desc }); };
    const agentDesc = (n) => {
      const a = state.agents.find((x) => x.name.toLowerCase() === n.toLowerCase()), p = t.panes?.[n];
      return [p?.state === 'working' ? 'working' : p?.state === 'approval' ? 'needs your OK' : '', a?.status || a?.description || ''].filter(Boolean).join(' · ');
    };
    const inRoom = slug ? [...(t.agents || []), ...state.agents.filter((a) => (a.project || '').toLowerCase() === slug).map((a) => a.name)] : state.agents.map((a) => a.name);
    for (const n of inRoom.sort((a, b) => (b.toLowerCase() === lead) - (a.toLowerCase() === lead))) add(n, n.toLowerCase() === lead ? 'lead' : 'agent', agentDesc(n));
    for (const m of state.messages.get(room) || []) if (m.sender_kind === 'human' && m.sender.toLowerCase() !== me) add(m.sender, 'person', '');
    if (state.human && state.human.toLowerCase() !== me) add(state.human, 'person', '');
    add('all', 'everyone', slug ? 'wakes every agent in this room' : 'everyone here');
    const lq = q.toLowerCase(), all = [...out.values()];
    return [...all.filter((x) => x.name.toLowerCase().startsWith(lq)), ...all.filter((x) => !x.name.toLowerCase().startsWith(lq) && x.name.toLowerCase().includes(lq))].slice(0, 8);
  }
  function insertMention(name) {
    const at = mentionAt(), t = $('#input'); if (!at) return;
    const after = t.value.slice(t.selectionStart).replace(/^[\w.-]*/, '');   // the rest of a name typed in the middle
    const ins = `@${name}${/^\s/.test(after) ? '' : ' '}`;
    t.value = t.value.slice(0, at.from) + ins + after;
    const pos = at.from + ins.length; t.setSelectionRange(pos, pos);
    hideCmds(); autosize(); t.focus();
  }
  function renderCmds() {
    const v = $('#input').value;
    const at = mentionAt();
    if (at) {
      const list = mentionList(at.q);
      if (!list.length) return hideCmds();
      cmdSel = Math.min(cmdSel, list.length - 1);
      const box = $('#cmds'); box.hidden = false;
      box.innerHTML = list.map((c, i) => `<div class="cmd ${i === cmdSel ? 'sel' : ''}" data-mention="${esc(c.name)}" role="option" aria-selected="${i === cmdSel}"><b>@${esc(c.name)}</b><span>${esc(c.desc)}</span><i class="cmd-who">${esc(c.kind)}</i></div>`).join('');
      box.children[cmdSel]?.scrollIntoView({ block: 'nearest' });
      return list;
    }
    const m = v.match(/^((?:@[\w.-]+[\s,]*)*)\/([\w:.-]*)$/);
    if (!m) return hideCmds();
    const pre = m[1], q = m[2].toLowerCase();
    const named = [...pre.matchAll(/@([\w.-]+)/g)].map((x) => x[1].toLowerCase());
    const local = pre ? [] : COMMANDS.filter((c) => c.name.startsWith(q)).map((c) => ({ ...c, ins: '/' + c.name, local: true }));
    const lead = slashLead();
    const agent = [...agentCmds().values()]
      .filter((c) => c.name.toLowerCase().startsWith(q) && !(!pre && COMMANDS.some((l) => l.name === c.name.toLowerCase())))
      .filter((c) => !named.length || named.some((n) => ['all', 'here', 'team', 'everyone'].includes(n) || c.agents.some((a) => a.toLowerCase() === n)))
      .map((c) => {
        // bare /cmd goes to the lead: if the lead lacks this one, aim it at an agent that has it
        const to = pre || !lead || c.agents.includes(lead) ? pre : '@' + c.agents[0] + ' ';
        return { ...c, ins: `${to}/${c.name} `, who: named.length ? '' : c.agents.join(', ') };
      });
    const list = [...agent, ...local].slice(0, 40);
    if (!list.length) return hideCmds();
    cmdSel = Math.min(cmdSel, list.length - 1);
    const box = $('#cmds');
    box.hidden = false;
    const tag = { builtin: '', skill: 'skill', command: 'command' };
    box.innerHTML = list.map((c, i) => `<div class="cmd ${i === cmdSel ? 'sel' : ''}" data-cmd="${esc(c.ins)}"${c.local ? ' data-local="1"' : ''}><b>/${esc(c.name)}</b><span>${esc(c.desc || '')}</span>` +
      (c.local ? '<i class="cmd-who">this browser</i>' : `<i class="cmd-who">${tag[c.kind] ? `<em>${tag[c.kind]}</em> ` : ''}${c.who ? '→ ' + esc(c.who) : ''}</i>`) + '</div>').join('');
    box.children[cmdSel]?.scrollIntoView({ block: 'nearest' });
    return list;
  }
  function hideCmds() { $('#cmds').hidden = true; cmdSel = 0; }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok;
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy-code]'); if (!b) return;
    const code = b.parentElement.querySelector('code')?.textContent ?? '';
    if (!(await copyText(code))) { alertInline("Could not copy: select the text and copy it instead."); return; }
    b.innerHTML = CHECK_SVG; b.classList.add('done'); b.title = 'Copied';
    clearTimeout(b._t); b._t = setTimeout(() => { b.innerHTML = COPY_SVG; b.classList.remove('done'); b.title = 'Copy'; }, 1400);
  });
  function infoInline(text) {
    const h = $('.hint'); h.style.color = 'var(--accent)'; h.textContent = text;
    clearTimeout(infoInline.t); infoInline.t = setTimeout(() => { h.textContent = HINT; h.style.color = ''; }, 4000);
  }
  function alertInline(text) {
    const h = $('.hint'); h.style.color = 'var(--danger)'; h.textContent = text;
    clearTimeout(infoInline.t); infoInline.t = setTimeout(() => { h.textContent = HINT; h.style.color = ''; }, 4000);
  }
  function autosize() { const t = $('#input'); t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight) + 'px'; }
  $('#input').addEventListener('input', () => { autosize(); renderCmds(); });
  $('#input').addEventListener('keyup', (e) => { if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) renderCmds(); });
  $('#input').addEventListener('click', () => renderCmds());
  $('#input').addEventListener('keydown', (e) => {
    const menuOpen = !$('#cmds').hidden;
    if (menuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault(); const n = $('#cmds').children.length;
      cmdSel = (cmdSel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; renderCmds(); return;
    }
    if (menuOpen && (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey))) {
      const sel = $('#cmds').children[cmdSel];
      if (sel?.dataset.mention) { e.preventDefault(); insertMention(sel.dataset.mention); return; }
      if (sel) {
        e.preventDefault(); $('#input').value = sel.dataset.cmd;
        if (e.key === 'Enter' && sel.dataset.local) send(); else hideCmds();   // an agent command may take words after it
        return;
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    if (e.key === 'Escape') { if (menuOpen) hideCmds(); else { state.replyTo = null; renderReply(); } }
  });
  $('#sendBtn').addEventListener('click', send);
  async function setHuman(name) {   // what the team calls you: saved on the server, adopted by every project's team
    const r = await api('/me', { method: 'POST', body: { name } });
    state.human = r.human; state.humanSet = true;
    $('#myName').value = r.human; localSet('airc.name', r.human);
    renderMessages({ stick: false });
    return r;
  }
  $('#myName').addEventListener('change', async () => {
    const v = $('#myName').value.trim();
    if (!v || v === state.human) { localSet('airc.name', myName()); return; }
    try { const r = await setHuman(v); if (r.old && r.old !== r.human) infoInline(`Your team will call you @${r.human} from now on.`); }
    catch (err) { alertInline(err.message); $('#myName').value = state.human; }
  });
  // ---------- welcome: what should the team call you? (once, before the first project) ----------
  const ODD_NAMES = /^(user|admin|administrator|owner|human|guest|root|pc|desktop|laptop|default|me|ubuntu|windows)\d*$|^(desktop|laptop|pc|win)-/i;
  const cleanHuman = (v) => String(v || '').trim().replace(/\s+/g, '-').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 30);
  function helloPreview() {
    const n = cleanHuman($('#helloName').value);
    $('#helloPrev').innerHTML = n ? `Your agents will write: “Done, <b>@${esc(n)}</b>: here is the plan.”` : '';
    $('#helloErr').textContent = '';
  }
  function openHello(then) {
    const guess = state.human && !ODD_NAMES.test(state.human) && /^[A-Za-z]/.test(state.human) ? state.human : '';
    $('#helloName').value = guess; helloPreview();
    $('#helloDlg').showModal(); $('#helloName').focus(); $('#helloName').select();
    openHello.then = then;
  }
  $('#helloName').addEventListener('input', helloPreview);
  $('#helloForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const n = cleanHuman($('#helloName').value);
    if (!n) { $('#helloErr').textContent = 'Type the name you want your team to use.'; return; }
    $('#helloGo').disabled = true;
    try { await setHuman(n); localSet('airc.named', '1'); $('#helloDlg').close(); openHello.then?.(); }
    catch (err) { $('#helloErr').textContent = err.message.charAt(0).toUpperCase() + err.message.slice(1) + '.'; }
    finally { $('#helloGo').disabled = false; }
  });
  $('#helloDlg').addEventListener('cancel', (e) => { if (!state.humanSet) e.preventDefault(); });   // Esc: a name is needed first

  // ---------- clicks ----------
  // Clicks anywhere on the page. Each table is [selector, handler(element, event)] for one area; the first selector
  // that matches the click (in this order) runs. A table comes before MESSAGE_CLICKS when its buttons sit inside messages or rooms.
  const PAGE_CLICKS = [   // the header, the view buttons, the transcript menu, the composer
    ['#blurPill', (el, e) => { setBlur(false); }],
    ['#ttsPill', (el, e) => { ttsStop(); return; }],
    ['#dlBtn', (el, e) => {
        const m = $('#dlMenu'); m.hidden = !m.hidden;
        $('#dlHead').textContent = state.current === ALL ? 'Download all rooms' : `Download ${roomLabel(state.current)}`;
        return;
      }],
    ['[data-dl]', (dl, e) => { downloadTranscript(dl.dataset.dl); }],
    ['[data-mention]', (mn, e) => { e.preventDefault(); insertMention(mn.dataset.mention); return; }],
    ['[data-cmd]', (c, e) => { $('#input').value = c.dataset.cmd; if (c.dataset.local) send(); else { hideCmds(); $('#input').focus(); } }],
    ['#shareBtn', (el, e) => { openShare(); return; }],
    ['#advTeam', (el, e) => { state.view = 'team'; localSet('airc.view', 'team'); applyView(); }],
    ['#chatBtn', (el, e) => { if (state.view !== 'chat') { state.view = 'chat'; localSet('airc.view', 'chat'); applyView(); renderMessages({ bottom: true }); } return; }],
    ['#docsBtn', (el, e) => { state.view = state.view === 'docs' ? 'chat' : 'docs'; localSet('airc.view', state.view); applyView(); if (state.view === 'chat') renderMessages({ bottom: true }); }],
    ['#tasksBtn', (el, e) => { state.view = state.view === 'tasks' ? 'chat' : 'tasks'; localSet('airc.view', state.view); applyView(); if (state.view === 'chat') renderMessages({ bottom: true }); return; }],
    ['#usageBtn', (el, e) => { state.view = state.view === 'usage' ? 'chat' : 'usage'; localSet('airc.view', state.view); applyView(); if (state.view === 'chat') renderMessages({ bottom: true }); }],
    ['#teamBtn', (el, e) => { state.view = state.view === 'team' ? 'chat' : 'team'; localSet('airc.view', state.view); applyView(); if (state.view === 'chat') renderMessages({ bottom: true }); return; }],
    ['#agentScope', (el, e) => { state.agentScope = state.agentScope === 'project' ? 'all' : 'project'; localSet('airc.agentScope', state.agentScope); renderSidebar(); }],
    ['#archToggle', (el, e) => { state.showArchived = !state.showArchived; localSet('airc.showArchived', state.showArchived ? '1' : ''); renderSidebar(); $('#archToggle')?.focus(); return; }],
  ];
  const REQUEST_CLICKS = [   // the cards that wait for the human: removals, new rooms, new teammates, public links
    ['[data-rmreq-confirm],[data-rmreq-cancel]', async (rq, e) => {
        rq.disabled = true;
        try { await api(`/removal-requests/${rq.dataset.rmreqConfirm || rq.dataset.rmreqCancel}/${rq.dataset.rmreqConfirm ? 'confirm' : 'cancel'}`, { method: 'POST', body: {} }); }
        catch (err) { alertInline(err.message); rq.disabled = false; }
        return;
      }],
    ['[data-rreq-approve],[data-rreq-deny]', async (rr, e) => {
        rr.disabled = true;
        try { await api(`/room-requests/${rr.dataset.rreqApprove || rr.dataset.rreqDeny}/${rr.dataset.rreqApprove ? 'approve' : 'deny'}`, { method: 'POST', body: {} }); }
        catch (err) { alertInline(err.message); rr.disabled = false; }
        return;
      }],
    ['[data-treq-approve],[data-treq-deny]', async (tr, e) => {
        const id = tr.dataset.treqApprove || tr.dataset.treqDeny;
        tr.disabled = true;
        try { await api(`/tool-requests/${id}/${tr.dataset.treqApprove ? 'approve' : 'deny'}`, { method: 'POST', body: {} }); }
        catch (err) { alertInline(err.message); tr.disabled = false; }
        return;
      }],
    ['[data-areq-approve],[data-areq-deny],[data-areq-edit]', async (ar, e) => {
        const id = ar.dataset.areqApprove || ar.dataset.areqDeny || ar.dataset.areqEdit;
        if (ar.dataset.areqEdit) { openAddAgent(state.agentReqs.find((x) => x.id === Number(id))); return; }
        ar.disabled = true;
        try { await api(`/agent-requests/${id}/${ar.dataset.areqApprove ? 'approve' : 'deny'}`, { method: 'POST', body: {} }); }
        catch (err) { alertInline(err.message); ar.disabled = false; }
        return;
      }],
    ['[data-share-approve],[data-share-deny],[data-share-stop]', async (sa, e) => {
        sa.disabled = true;
        const id = sa.dataset.shareApprove || sa.dataset.shareDeny || sa.dataset.shareStop;
        const how = sa.dataset.shareApprove ? ['approve', 'POST'] : sa.dataset.shareDeny ? ['deny', 'POST'] : ['', 'DELETE'];
        try { await api(`/shares/${id}${how[0] ? '/' + how[0] : ''}`, { method: how[1], body: how[1] === 'POST' ? {} : undefined }); }
        catch (err) { alertInline(err.message); if ($('#shareDlg').open) $('#shareErr').textContent = err.message; sa.disabled = false; }
        return;
      }],
    ['[data-copy-url]', (cp, e) => { navigator.clipboard?.writeText(cp.dataset.copyUrl).then(() => { cp.textContent = 'Copied'; setTimeout(() => { cp.textContent = 'Copy'; }, 1400); }).catch(() => {}); }],
  ];
  const TEAM_CLICKS = [   // the team view and the team bar: agents, wake, restart, approvals, settings
    ['[data-addagent]', (el, e) => { openAddAgent(null); }],
    ['[data-projkeys]', (el, e) => { openProjectKeys(); return; }],
    ['[data-projtools]', (el, e) => { openTools(); return; }],
    ['[data-clearfilter]', (el, e) => { state.teamFilter = ''; renderTeam(); }],
    ['[data-hideinactive]', (el, e) => { state.hideInactive = !state.hideInactive; localSet('airc.hideInactive', state.hideInactive ? 'on' : 'off'); renderTeam(); return; }],
    ['[data-model]', (mdb, e) => { openModelSwitch(mdb.dataset.model); }],
    ['[data-teamsettings]', (el, e) => { state.teamSettings = !state.teamSettings; renderTeamBar(); return; }],
    ['[data-wake]', async (wk, e) => {
        const body = wk.dataset.wake === '*' ? {} : { agents: [wk.dataset.wake] };
        try { const r = await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'POST', body }); wk.textContent = r.woke?.length ? '✓ Woken' : 'Not woken'; }
        catch (err) { wk.textContent = 'Failed'; alertInline(err.message); }
        setTimeout(() => { wk.textContent = wk.dataset.wake === '*' ? 'Wake all' : 'Wake'; }, 1800); return;
      }],
    ['[data-clone]', (cl, e) => { openAddAgent({ clone: cl.dataset.clone }); }],
    ['[data-remove]', async (rm, e) => {
        const nm = rm.dataset.remove;
        if (!confirm(`Remove ${nm} from the team? Its CLI is stopped, it leaves the chat, and its folder moves to agents/.removed/ (nothing is deleted). You can add an agent with the same name again later.`)) return;
        rm.disabled = true;
        try { await api(`/agents/${encodeURIComponent(nm)}`, { method: 'DELETE' }); rm.textContent = 'Removing…'; }
        catch (err) { rm.textContent = 'Failed'; rm.disabled = false; alertInline(err.message); }
        return;
      }],
    ['[data-restartall]', async (ra, e) => {
        const n = (state.team[state.current]?.agents || []).length;
        if (!confirm(`Restart all ${n} agents? Each agent restarts with the team's current settings and continues its conversation. This stops the work that they do now.`)) return;
        ra.disabled = true;
        try { await api(`/rooms/${encodeURIComponent(state.current)}/restart`, { method: 'POST', body: {} }); ra.textContent = '↻ Restarting'; }
        catch (err) { ra.textContent = 'Failed'; alertInline(err.message); }
        setTimeout(() => { ra.textContent = 'Restart all'; ra.disabled = false; }, 5000); return;
      }],
    ['[data-restart]', async (rs, e) => {
        if (!confirm(`Restart ${rs.dataset.restart}? It restarts and continues its conversation. This stops its current work.`)) return;
        rs.disabled = true;
        try { await api(`/rooms/${encodeURIComponent(state.current)}/agents/${encodeURIComponent(rs.dataset.restart)}/restart`, { method: 'POST', body: {} }); rs.textContent = '↻ Restarting'; }
        catch (err) { rs.textContent = 'Failed'; alertInline(err.message); }
        setTimeout(() => { rs.textContent = 'Restart'; rs.disabled = false; }, 4000); return;
      }],
    ['[data-approve]', async (ap, e) => { ap.disabled = true; try { await api(`/rooms/${encodeURIComponent(state.current)}/approve`, { method: 'POST', body: { agent: ap.dataset.approve, action: ap.dataset.act } }); } catch (err) { alertInline(err.message); ap.disabled = false; } }],
    ['[data-unpend]', (up, e) => { state.pending = state.pending.filter((p) => p.key !== up.dataset.unpend); renderPending(); return; }],
    ['[data-layout]', (lay, e) => { state.teamLayout = lay.dataset.layout; localSet('airc.teamLayout', state.teamLayout); renderTeam(); }],
    ['[data-node]', (node, e) => { state.graphSel = node.dataset.node; const t = state.team[state.current]; $('#graph').innerHTML = graphSvg(t); $('#graphSide').innerHTML = cardHtml(state.graphSel, t); const pre = $('#graphSide pre.screen'); if (pre) pre.scrollTop = pre.scrollHeight; scrollLive($('#graphSide')); return; }],
    ['[data-setwake]', (sw, e) => { patchWake({ wake: sw.dataset.setwake }); }],
    ['[data-setapprove]', (sa2, e) => {
        const on = sa2.dataset.setapprove === 'on';
        if (on && !confirm('Turn on auto-approve for this team?\n\nAgents will run commands, edit files and use tools without asking. The secret scan on commits and the guardrail rules stay on, but nothing waits for your OK.\n\nClick Restart all afterwards so their CLIs start in no-prompt mode; until then the watcher presses "yes" on prompts for you.')) return;
        patchWake({ auto_approve: on }); return;
      }],
  ];
  const BOARD_CLICKS = [   // the task board, usage, and projects in the sidebar
    ['[data-tkdel]', (td, e) => { if (confirm('Delete this task from the board?')) api(`/tasks/${td.dataset.tkdel}`, { method: 'DELETE' }).catch((err) => alertInline(err.message)); }],
    ['[data-urange]', (ur, e) => { state.usage.range = Number(ur.dataset.urange); localSet('airc.usageRange', state.usage.range); loadUsage(true); return; }],
    ['[data-umetric]', (um, e) => { state.usage.metric = um.dataset.umetric; localSet('airc.usageMetric', state.usage.metric); renderUsage(); }],
    ['[data-uproject]', (up2, e) => { state.view = 'usage'; localSet('airc.view', 'usage'); selectRoom('project:' + up2.dataset.uproject); return; }],
    ['[data-del-project]', (dp, e) => { e.stopPropagation(); deleteProjectDialog(dp.dataset.delProject); }],
    ['[data-archive-project],[data-unarchive-project]', (arch, e) => { e.stopPropagation(); archiveProject(arch.dataset.archiveProject || arch.dataset.unarchiveProject, !!arch.dataset.archiveProject); return; }],
  ];
  const MESSAGE_CLICKS = [   // messages and the room list
    ['[data-room],[data-read],[data-reply],[data-copy],[data-del],[data-jump],[data-del-agent],[data-edit-agent],#older,#cancelReply', async (t, e) => {
      if (t.id === 'older') { await loadRoom(state.current, { older: true }); renderMessages({ keepScroll: true }); return; }
      if (t.id === 'cancelReply') { state.replyTo = null; renderReply(); return; }
      if (t.dataset.room) return selectRoom(t.dataset.room);
      if (t.dataset.reply) { state.replyTo = Number(t.dataset.reply); renderReply(); $('#input').focus(); return; }
      if (t.dataset.read) { const id = Number(t.dataset.read); if (tts.current === id) ttsStop(); else { const m = findMsg(id); if (m) speakMessages([m]); } return; }
      if (t.dataset.copy) { const m = findMsg(Number(t.dataset.copy)); if (m) navigator.clipboard?.writeText(m.content); t.textContent = 'Copied'; setTimeout(() => (t.textContent = 'Copy'), 1200); return; }
      if (t.dataset.del) { if (t.dataset.confirm) { await api(`/messages/${t.dataset.del}`, { method: 'DELETE' }).catch((err) => alertInline(err.message)); } else { t.dataset.confirm = '1'; t.textContent = 'Confirm?'; setTimeout(() => { delete t.dataset.confirm; t.textContent = 'Delete'; }, 2500); } return; }
      if (t.dataset.jump) { e.preventDefault(); jumpToMsg(Number(t.dataset.jump)); return; }
      if (t.dataset.editAgent) { openAgentEditor(t.dataset.editAgent); return; }
      if (t.dataset.delAgent) { if (t.dataset.confirm) await api(`/agents/${encodeURIComponent(t.dataset.delAgent)}`, { method: 'DELETE' }).catch((err) => alertInline(err.message)); else { t.dataset.confirm = '1'; t.textContent = '?'; setTimeout(() => { delete t.dataset.confirm; t.textContent = '×'; }, 2500); } }
    }],
  ];
  const CLICKS = [...PAGE_CLICKS, ...REQUEST_CLICKS, ...TEAM_CLICKS, ...BOARD_CLICKS, ...MESSAGE_CLICKS];
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#dlMenu, #dlBtn')) $('#dlMenu').hidden = true;
    for (const [sel, run] of CLICKS) { const el = e.target.closest(sel); if (el) return run(el, e); }
  });
  $('#menuBtn').addEventListener('click', () => $('#app').classList.toggle('nav'));
  $('#agents').addEventListener('keydown', (e) => { const m = e.target.closest?.('.meta[data-edit-agent]'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); m.click(); } });

  // topic editing
  $('#roomTopic').addEventListener('click', async () => {
    if (state.current === ALL || state.searching) return;
    const el = $('#roomTopic');
    const input = document.createElement('input');
    input.value = el.textContent; input.className = 'search'; input.style.width = '100%';
    el.replaceChildren(input); input.focus();
    const done = async (save) => {
      if (save) { try { await api(`/rooms/${encodeURIComponent(state.current)}`, { method: 'PATCH', body: { topic: input.value } }); } catch (e) { alertInline(e.message); } }
      renderHeader();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); });
    input.addEventListener('blur', () => done(true), { once: true });
  });

  // agent editor
  let editing = null;
  function srcText(src, field) {
    if (src === 'manual') return 'Set by you · agents will not overwrite it (clear to let them)';
    if (src === 'agent') return 'Reported by the agent';
    if (src === 'client') return 'Detected from the agent\'s app';
    return field === 'model' ? 'Not reported yet — fills in when the agent registers with it' : 'Not detected yet';
  }
  function openAgentEditor(name) {
    const a = state.agents.find((x) => x.name === name);
    if (!a) return;
    editing = a.name;
    $('#agentDlgTitle').textContent = `Edit ${a.name}`;
    {   // its details, which the team list no longer shows: what it's doing, its CLI and model, today's usage
      const room = a.project ? `project:${a.project.toLowerCase()}` : '', p = state.team[room]?.panes?.[a.name];
      const [doing, ...rest] = agentSummary(a, room && state.team[room] ? (p || undefined) : null);
      $('#agentMeta').innerHTML = `<div class="am-doing">${esc(doing || (a.online ? 'Online' : 'Not running'))}${a.status && !String(doing).includes(a.status) ? ` <span class="mut">· “${esc(a.status)}”</span>` : ''}</div>`
        + (rest.length ? `<div class="am-more">${rest.map(esc).join('<br>')}</div>` : '')
        + (a.last_seen ? `<div class="am-more">Last seen ${esc(new Date(a.last_seen).toLocaleString())}</div>` : '');
    }
    $('#agName').value = a.name;
    $('#agProvider').value = a.provider || '';
    $('#agModel').value = a.model || '';
    $('#agProject').value = a.project || '';
    $('#agDesc').value = a.description || '';
    const ps = $('#agProviderSrc'), ms = $('#agModelSrc');
    ps.textContent = srcText(a.provider_src, 'provider'); ps.className = 'src src-' + (a.provider_src || 'none');
    ms.textContent = srcText(a.model_src, 'model'); ms.className = 'src src-' + (a.model_src || 'none');
    // model suggestions: what other agents report, plus the Claude families
    const known = [...new Set(state.agents.map((x) => x.model).filter(Boolean))];
    const base = /claude|cowork/i.test(a.provider || '') ? ['claude-opus', 'claude-sonnet', 'claude-haiku'] : [];
    $('#modelList').innerHTML = [...new Set([...known, ...base])].map((m) => `<option value="${esc(m)}">`).join('');
    $('#agErr').textContent = '';
    const del = $('#agDelete'); delete del.dataset.confirm; del.textContent = 'Remove agent';
    const room = a.project ? `project:${a.project.toLowerCase()}` : '', here = room && room === state.current;
    const lead = String(state.team[room]?.settings?.lead || '').toLowerCase() === a.name.toLowerCase();
    $('#agActs').hidden = !room;
    const pz = room && pausedAg(room, a.name);
    $('#agActs').innerHTML = !room ? '' : `${pz ? `<button type="button" class="tbtn pri" data-agact="resume" title="Put it back to work: it gets the messages that came in meanwhile">Resume</button>` : `<button type="button" class="tbtn" data-agact="wake" title="Tell ${esc(a.name)} to read the room now">Wake</button>
      <button type="button" class="tbtn" data-agact="pause" title="Take it off work for now (e.g. out of credits): nothing is typed into it until you resume it">Pause</button>`}
      <button type="button" class="tbtn" data-agact="restart" title="Restart its CLI. It continues its conversation.">Restart</button>
      ${here ? `<button type="button" class="tbtn" data-agact="clone" title="Add a copy: same CLI, model, role and instructions under a new name">Clone</button>` : ''}
      ${here && !lead ? `<button type="button" class="tbtn" data-agact="lead">Make lead</button>` : ''}
      ${here ? '' : `<span class="mut">Open ${esc(a.project)} to clone it.</span>`}`;
    $('#agActs').dataset.room = room;
    renderAgentOpts(room, a.name);
    if (room && (!state.team[room] || state.team[room].stub || !state.team[room].profiles)) loadTeam(room).then(() => { if (editing === a.name) renderAgentOpts(room, a.name); });
    if (room && !state.host?.models) api('/host').then((h) => { state.host = h; if (editing === a.name) renderAgentOpts(room, a.name, true); }).catch(() => {});
    $('#agentDlg').showModal();
    setTimeout(() => $('#agName').select(), 0);
  }
  // ---- the agent's own settings: what its CLI offers, as switches and buttons (agent.json "options", applied on a restart) ----
  const CLI_NAME = { claude: 'Claude Code', codex: 'Codex', opencode: 'OpenCode', gemini: 'Gemini CLI', qwen: 'Qwen Code', agy: 'Antigravity CLI' };
  const EFFORT_OPTS = [['', 'Default'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['xhigh', 'Extra high'], ['max', 'Max']];
  const agOpts = { room: '', name: '', tool: '', saved: {}, draft: {} };
  function renderAgentOpts(room, name, keep) {
    const box = $('#agOpts'), t = state.team[room], prof = t?.profiles?.[name];
    if (!room || !prof || !(t.caps || []).includes('agent_options')) { box.hidden = true; box.innerHTML = ''; return; }
    if (!keep || agOpts.name !== name) Object.assign(agOpts, { room, name, tool: prof.tool, saved: { ...prof.options }, draft: { ...prof.options } });
    const d = agOpts.draft, tool = agOpts.tool, teamAuto = !!t.settings?.auto_approve;
    const seg = (key, opts, cur) => `<span class="seg" role="group">${opts.map(([v, l]) => `<button type="button" class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}" data-aopt="${key}" data-v="${esc(String(v))}">${esc(l)}</button>`).join('')}</span>`;
    const sw = (key, on, label) => `<button type="button" class="opt-sw" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-aopt="${key}" data-v="${on ? '' : 'true'}"></button>`;
    const row = (label, hint, ctl, cls = /class="seg"|<select/.test(ctl) ? 'wide' : '') => `<div class="orow ${cls}"><div class="ol">${label}${hint ? `<small>${hint}</small>` : ''}</div>${ctl}</div>`;
    const auto = 'auto_approve' in d ? String(d.auto_approve) : '';
    let html = `<h4 id="agOptsH">Settings <span class="mut">${esc(CLI_NAME[tool] || tool || 'its CLI')}</span></h4>`
      + row('Permission prompts', auto === 'true' ? 'Runs commands and edits without asking.' : auto === 'false' ? 'Asks before commands and edits; the question comes to the chat.' : `Same as the team: ${teamAuto ? "does not ask" : 'asks'}.`,
        seg('auto_approve', [['', 'Team'], ['false', 'Ask'], ['true', "Do not ask"]], auto))
      + row('Keep its conversation on restart', d.resume === false ? 'Starts fresh every time it restarts.' : 'Continues its conversation.', sw('resume', d.resume !== false, 'Keep its conversation on restart'));
    if (tool === 'claude' || tool === 'agy') html += row('Effort', 'How hard it thinks. Higher is slower and uses more of your plan.', seg('effort', EFFORT_OPTS, d.effort || ''), 'wide stack');
    if (tool === 'claude') {
      const models = modelEntries('claude').filter((m) => !/^(ollama|openrouter)\//.test(m.id));
      const fb = d.fallback || '';
      html += row('Backup model', 'Used when its model is busy or unavailable.', `<select data-aopt="fallback" aria-label="Backup model"><option value="">None</option>${[...new Set([fb, ...models.map((m) => m.id)].filter(Boolean))].map((m) => `<option value="${esc(m)}"${m === fb ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>`)
        + row('Claude in Chrome', 'Lets it use your Chrome browser. Needs the Claude in Chrome extension.', sw('chrome', d.chrome, 'Claude in Chrome'));
    }
    if (tool === 'codex') html += row('Read only', d.sandbox === 'read-only' ? "Can read the project but cannot change files." : 'Can edit files in the project.', sw('sandbox', d.sandbox === 'read-only', 'Read only'));
    const dirty = JSON.stringify(cleanOpts(d)) !== JSON.stringify(cleanOpts(agOpts.saved));
    const pend = t.profiles?.[name]?.pending && !dirty;
    html += `<div class="ofoot"><span id="agOptsNote">${dirty ? 'Apply restarts it when it is idle. It continues its conversation.' : pend ? 'Saved. These apply once it is idle.' : 'These apply only to this agent.'}</span><button type="button" class="tbtn pri" id="agOptsSave" ${dirty ? '' : 'disabled'}>Apply</button></div>`;
    box.innerHTML = html; box.hidden = false;
  }
  function refreshAgentOpts(room) {   // the watcher reported new settings: show them, unless you're in the middle of changing them
    if (!editing || agOpts.room !== room) return;
    const dirty = JSON.stringify(cleanOpts(agOpts.draft)) !== JSON.stringify(cleanOpts(agOpts.saved));
    renderAgentOpts(room, editing, dirty);
  }
  const cleanOpts = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null).sort());
  $('#agOpts').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-aopt]');
    if (b && b.tagName === 'BUTTON') {
      const k = b.dataset.aopt, v = b.dataset.v, d = agOpts.draft;
      if (k === 'auto_approve') { if (v === '') delete d.auto_approve; else d.auto_approve = v === 'true'; }
      else if (k === 'resume') { if (v === 'true') delete d.resume; else d.resume = false; }
      else if (k === 'chrome') { if (v === 'true') d.chrome = true; else delete d.chrome; }
      else if (k === 'sandbox') { if (v === 'true') d.sandbox = 'read-only'; else delete d.sandbox; }
      else if (k === 'effort') { if (v) d.effort = v; else delete d.effort; }
      renderAgentOpts(agOpts.room, agOpts.name, true); return;
    }
    if (e.target.closest('#agOptsSave')) {
      const btn = $('#agOptsSave'); btn.disabled = true; $('#agErr').textContent = '';
      try {
        const r = await api(`/rooms/${encodeURIComponent(agOpts.room)}/agents/${encodeURIComponent(agOpts.name)}/options`, { method: 'POST', body: { options: cleanOpts(agOpts.draft) } });
        agOpts.saved = { ...r.options }; agOpts.draft = { ...r.options };
        renderAgentOpts(agOpts.room, agOpts.name, true);
        $('#agOptsNote').innerHTML = '<span class="ok">Saved.</span> It restarts with these once it is idle; the chat says when.';
      } catch (err) { $('#agErr').textContent = err.message; btn.disabled = false; }
    }
  });
  $('#agOpts').addEventListener('change', (e) => {
    const s = e.target.closest('select[data-aopt="fallback"]'); if (!s) return;
    if (s.value) agOpts.draft.fallback = s.value; else delete agOpts.draft.fallback;
    renderAgentOpts(agOpts.room, agOpts.name, true);
  });
  $('#agActs').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-agact]'); if (!b || !editing) return;
    const name = editing, room = encodeURIComponent($('#agActs').dataset.room), act = b.dataset.agact, label = b.textContent;
    $('#agErr').textContent = '';
    if (act === 'clone') { $('#agentDlg').close(); openAddAgent({ clone: name }); return; }
    if (act === 'lead') { $('#agentDlg').close(); openLeadDlg(name); return; }
    if (act === 'restart' && !confirm(`Restart ${name}? It restarts and continues its conversation. This stops its current work.`)) return;
    b.disabled = true;
    try {
      if (act === 'wake') { const r = await api(`/rooms/${room}/wake`, { method: 'POST', body: { agents: [name] } }); b.textContent = r.woke?.length ? '✓ Woken' : 'Not woken'; }
      else if (act === 'pause' || act === 'resume') { await api(`/rooms/${room}/agents/${encodeURIComponent(name)}/pause`, { method: 'POST', body: { paused: act === 'pause' } }); $('#agentDlg').close(); return; }
      else { await api(`/rooms/${room}/agents/${encodeURIComponent(name)}/restart`, { method: 'POST', body: {} }); b.textContent = '↻ Restarting'; }
    } catch (err) { b.textContent = 'Failed'; $('#agErr').textContent = err.message; }
    setTimeout(() => { b.textContent = label; b.disabled = false; }, 2500);
  });
  $('#agentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editing) return;
    const body = { name: $('#agName').value.trim(), provider: $('#agProvider').value.trim(), model: $('#agModel').value.trim(),
      project: $('#agProject').value.trim(), description: $('#agDesc').value.trim() };
    if (!body.name) { $('#agErr').textContent = 'Name is required.'; $('#agName').focus(); return; }
    if (!/^[A-Za-z0-9._-]+$/.test(body.name.replace(/\s+/g, '-'))) { $('#agErr').textContent = 'Use letters, digits, dot, dash or underscore.'; return; }
    // only send what changed
    const a = state.agents.find((x) => x.name === editing) || {};
    const changed = {};
    if (body.name !== a.name) changed.name = body.name;
    for (const k of ['provider', 'model', 'project', 'description']) if (body[k] !== (a[k] || '')) changed[k] = body[k];
    if (!Object.keys(changed).length) { $('#agentDlg').close(); return; }
    $('#agSave').disabled = true;
    try {
      const room = a.project ? `project:${a.project}` : '';
      const running = room && (state.team[room]?.agents || []).some((n) => n.toLowerCase() === editing.toLowerCase());
      if ('model' in changed && running) {
        await api(`/rooms/${encodeURIComponent(room)}/agents/${encodeURIComponent(editing)}/model`, { method: 'POST', body: { model: changed.model } });
        delete changed.model;
      }
      if (Object.keys(changed).length) await api(`/agents/${encodeURIComponent(editing)}`, { method: 'PATCH', body: changed });
      $('#agentDlg').close();
      infoInline(`Saved ${body.name}.`);
    } catch (err) { $('#agErr').textContent = err.message; }
    finally { $('#agSave').disabled = false; }
  });
  $('#agCancel').addEventListener('click', () => $('#agentDlg').close());
  $('#agDelete').addEventListener('click', async () => {
    const b = $('#agDelete');
    if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.textContent = 'Click again to remove'; setTimeout(() => { delete b.dataset.confirm; b.textContent = 'Remove agent'; }, 3000); return; }
    try { await api(`/agents/${encodeURIComponent(editing)}`, { method: 'DELETE' }); $('#agentDlg').close(); }
    catch (err) { $('#agErr').textContent = err.message; }
  });
  $('#agentDlg').addEventListener('close', () => { editing = null; });

  // settings
  $('#settingsBtn').innerHTML = HICON.gear;
  $('#attachBtn').innerHTML = HICON.clip;
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#streamCode').addEventListener('change', async (e) => {
    try { const r = await api('/settings/stream-code', { method: 'POST', body: { on: e.target.checked } }); state.streamCode = r.on; }
    catch (err) { e.target.checked = state.streamCode !== false; alertInline(err.message); }
  });
  $('#notifySound').addEventListener('change', (e) => { localSet('airc.notifySound', e.target.checked ? 'on' : 'off'); if (e.target.checked) chime(); });
  $('#settingsDlg').addEventListener('change', async (e) => {
    const t = e.target;
    if (t.name === 'ttsEngine') { setTtsPref(t.value); await ttsInit(); }
    else if (t.id === 'kokoroVoice') { tts.kVoice = t.value; localSet('airc.kokoroVoice', t.value); }
    else if (t.id === 'macVoice') { tts.mVoice = t.value; localSet('airc.macVoice', t.value); }
  });
  $('#ttsSpeed').addEventListener('input', (e) => {
    tts.speed = parseFloat(e.target.value) || 1; localSet('airc.ttsSpeed', String(tts.speed));
    $('#ttsSpeedVal').textContent = `${tts.speed.toFixed(1)}×`;
  });
  $('#ttsRecheck').addEventListener('click', () => { $('#ttsStatusText').textContent = 'Checking…'; ttsInit(); });
  $('#ttsTest').addEventListener('click', () => speakMessages([{ id: -1, sender: 'Test', sender_kind: 'system',
    content: 'This is how chat messages will sound. Each agent gets its own voice unless you pick one here.' }]));
  $('#settingsDlg').addEventListener('close', () => { if (tts.current === -1) ttsStop(); });

  // new room
  // ---------- file uploads ----------
  const MAX_FILE = 25 * 1024 * 1024;
  async function uploadFile(file, roomId) {
    if (file.size > MAX_FILE) throw new Error(`${file.name} is larger than 25 MB`);
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/files?name=${encodeURIComponent(file.name || 'pasted.png')}&sender=${encodeURIComponent(myName())}`,
      { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: file });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  }
  function renderPending() {
    const el = $('#pendingFiles');
    el.hidden = !state.pending.length;
    el.innerHTML = state.pending.map((p) => `<span class="pchip ${p.error ? 'bad' : p.att ? '' : 'up'}" title="${esc(p.error || '')}">${p.att ? (p.att.is_image ? HICON.image : fileIcon(p.att.mime)) : p.error ? HICON.alert : HICON.clock} ${esc(p.name)} <small>${fmtSize(p.size)}</small><button type="button" data-unpend="${p.key}" title="Remove">×</button></span>`).join('');
  }
  function attachFiles(files) {   // files the human pasted, dropped or picked for the message being written
    if (state.current === ALL || state.searching) { alertInline('Pick a room in the sidebar to attach files.'); return; }
    const room = state.current;
    for (const f of files) {
      if (!(f instanceof Blob)) continue;   // only real files: never upload anything else by mistake
      const p = { key: Math.random().toString(36).slice(2), name: f.name || 'pasted.png', size: f.size, att: null, error: '' };
      state.pending.push(p);
      uploadFile(f, room).then((a) => { p.att = a; }).catch((e) => { p.error = e.message; }).finally(renderPending);
    }
    renderPending();
  }
  $('#attachBtn').addEventListener('click', () => $('#fileInput').click());
  $('#fileInput').addEventListener('change', (e) => { attachFiles([...e.target.files]); e.target.value = ''; });
  $('#input').addEventListener('paste', (e) => { const files = [...(e.clipboardData?.files || [])]; if (files.length) { e.preventDefault(); attachFiles(files); } });
  for (const sel of ['#composer', '#msgs']) {
    const el = $(sel);
    el.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); el.classList.add('drop'); } });
    el.addEventListener('dragleave', () => el.classList.remove('drop'));
    el.addEventListener('drop', (e) => { el.classList.remove('drop'); if (e.dataTransfer?.files?.length) { e.preventDefault(); attachFiles([...e.dataTransfer.files]); } });
  }

  // ---------- new project (from the chat) ----------
  const slugOf = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const np = { files: [], team: [], lead: '', folderTouched: false, kickoffTouched: false };
  // Ready-made teams come from the teams/ folder (one folder of prompts each), sent by the host helper.
  // These three are only a fallback for when it hasn't sent them (not running, or an older tropa).
  const FALLBACK_TEAMS = [
    { id: 'website-studio', name: 'Website studio', lead: 'lead', members: [['lead', 'sonnet', 'Tech lead: plans the work, assigns tasks, reviews, reports to {human}'], ['backend', 'sonnet', 'Backend developer'], ['frontend', 'sonnet', 'Frontend developer'], ['QA', 'haiku', 'QA engineer: writes and runs tests, reports bugs'], ['ops', 'haiku', 'DevOps: build/run scripts, Docker, README']] },
    { id: 'small-dev-team', name: 'Small dev team', lead: 'lead', members: [['lead', 'sonnet', 'Tech lead: plans the work, assigns tasks, reviews, reports to {human}'], ['dev', 'sonnet', 'Full-stack developer'], ['QA', 'haiku', 'QA engineer: writes and runs tests, reports bugs']] },
    { id: 'solo-developer', name: 'Solo developer', lead: 'dev', members: [['dev', 'sonnet', 'Full-stack developer: plans and builds the whole project']] },
  ].map((t) => ({ ...t, summary: '', how: '', members: t.members.map(([name, model, role]) => ({ name, model, role, tool: 'claude', prompt: '' })) }));
  const teamTemplates = () => (state.host?.teams?.length ? state.host.teams : FALLBACK_TEAMS);
  const forHuman = (text) => String(text || '').replace(/\{human\}/g, state.human || 'the human');
  function renderTeamPick() {
    const ts = teamTemplates();
    $('#npTeamPick').innerHTML = ts.map((t) => `<option value="${esc(t.id)}">${esc(t.name)} · ${t.members.length}</option>`).join('')
      + `<option value="" ${np.teamId ? '' : 'selected'}>Just a lead (hire the rest yourself)</option>`;
    if (np.teamId) $('#npTeamPick').value = np.teamId;
    const t = ts.find((x) => x.id === np.teamId);
    $('#npTeamSum').textContent = t?.summary ? forHuman(t.summary) : '';
  }
  function setPreset(id) {
    const t = teamTemplates().find((x) => x.id === id);
    np.teamId = t ? t.id : ''; np.how = t?.how || '';
    np.team = t ? t.members.map((m) => ({ name: m.name, tool: m.tool || 'claude', model: m.model || '', role: forHuman(m.role), prompt: forHuman(m.prompt) })) : [leadMember()];
    np.lead = t ? t.lead : 'lead'; renderTeamPick(); renderTeamRows(); defaultKickoff();
    if (t && !$('#npGit').disabled) $('#npGit').checked = t.git !== false;   // git: no in team.md: a team that doesn't write code
  }
  // each member's job (their prompt file) plus how the team works (team.md), saved in their AGENT.md
  // TropaAI's helper (the host helper) runs on the computer and starts and heals teams. When it's down, say so in plain
  // words with a button: the chat server starts it when it can (not in Docker), else the keeper brings it back.
  function helperOff(what) {
    const can = state.host?.can_start;
    return `<span class="helper-off" data-helper-off>TropaAI's helper on this computer is not running, so ${what}. ` +
      (can ? `<button type="button" class="tbtn pri" data-starthost>Start the helper</button>`
        : `It starts again automatically in less than a minute when TropaAI is set to keep running. If it does not, open TropaAI with its shortcut (or run <code>tropa start</code> once).`) + '</span>';
  }
  function renderHelperNotes() {   // re-render what showed the helper as off (or on)
    if (state.view === 'team' && !$('#team').hidden) renderTeam();
    if (!$('#build').hidden) renderBuild();
    renderRside();
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-starthost]'); if (!b) return;
    b.disabled = true; b.textContent = 'Starting the helper…';
    try {
      await api('/host/start', { method: 'POST', body: {} });
      for (let i = 0; i < 20 && !state.host?.connected; i++) { await new Promise((r) => setTimeout(r, 1500)); try { state.host = await api('/host'); } catch {} }
      if (state.host?.connected) { infoInline('The helper is running.'); renderHelperNotes(); } else { b.disabled = false; b.textContent = 'Start the helper'; alertInline("The helper did not come up. Run tropa start once on this computer."); }
    } catch (err) { b.disabled = false; b.textContent = 'Start the helper'; alertInline(err.message); }
  });
  // every project room keeps at least one agent, its lead orchestrator (teams/lead.md, sent by the host helper)
  function leadMember() {
    const t = state.host?.lead_template || {};
    return { name: 'lead', tool: 'claude', model: t.model || 'sonnet', role: forHuman(t.role || 'Lead: runs this room for {human}: plans the work, assigns it, keeps it moving, reports back'), prompt: forHuman(t.prompt || '') };
  }
  const jobFor = (a) => [a.prompt, np.how ? `## How this team works\n${forHuman(np.how)}` : ''].filter(Boolean).join('\n\n');
  function renderHostNote() {
    const h = state.host || {}; const el = $('#npHost');
    if (h.connected) {
      $('#npBase').textContent = parentBase() + '/';
      const where = h.home ? 'this machine' : 'the host';
      el.className = 'np-host ok'; el.innerHTML = npExisting() ? `✓ Host helper connected — the team is added to the folder you choose on ${esc(where)}.`
        : `✓ Host helper connected — the project is created in <code>${esc($('#npBase').textContent)}</code> on ${esc(where)}.`;
    } else {
      el.className = 'np-host off';
      el.innerHTML = helperOff('the project cannot be created yet');
    }
    $('#npCreate').disabled = !h.connected;
  }
  // models offered per CLI: from the host helper (models.conf + `opencode models`), else built-in defaults
  const FALLBACK_MODELS = { claude: [{ id: 'sonnet', label: 'Sonnet · latest (alias)' }, { id: 'opus', label: 'Opus · latest (alias)' }, { id: 'haiku', label: 'Haiku · latest (alias)' }, { id: 'fable', label: 'Fable · latest (alias)' }],
    opencode: [], qwen: [{ id: 'qwen3-coder-plus', label: '' }, { id: 'qwen3-coder-flash', label: '' }], codex: [],
    gemini: [{ id: 'auto', label: 'Auto · Gemini picks per task (alias)' }, { id: 'pro', label: 'Pro · latest (alias)' }, { id: 'flash', label: 'Flash · latest (alias)' }, { id: 'flash-lite', label: 'Flash-Lite · latest (alias)' }], agy: [] };
  const DEFAULT_MODEL = { claude: 'sonnet', opencode: '', qwen: '', codex: '', gemini: '', agy: '' };
  // the CLIs an agent can run in (order = dropdown order); Gemini CLI and Antigravity CLI only talk to Google's API (no Ollama / OpenRouter)
  const CLI_LIST = ['claude', 'codex', 'opencode', 'qwen', 'gemini', 'agy'];
  const CLI_LABEL = { claude: 'Claude', codex: 'Codex', opencode: 'OpenCode', qwen: 'Qwen', gemini: 'Gemini', agy: 'Antigravity' };
  const cloudOnly = (tool) => GOOGLE_CLIS.includes(tool);
  const cliOptions = (sel, clis) => CLI_LIST.map((t) => `<option value="${t}" ${sel === t ? 'selected' : ''}>${CLI_LABEL[t]}${clis.length && !clis.includes(t) ? ' (not installed)' : ''}</option>`).join('');
  const modelEntries = (tool) => { const m = state.host?.models?.[tool]; return (m && m.length ? m : FALLBACK_MODELS[tool] || []).map((x) => (typeof x === 'string' ? { id: x, label: '' } : x)); };
  const modelsFor = (tool) => modelEntries(tool).map((m) => m.id);
  // where an agent's model runs: the CLI's own cloud models, or a local model through Ollama ("ollama/<name>")
  const isLocal = (m) => /^ollama\//.test(m || '');
  const localModels = (tool) => modelEntries(tool).filter((m) => isLocal(m.id));
  const LOCAL_PREF = [/gpt-oss/, /devstral/, /qwen3\.?5?.*coder|qwen3-coder/, /qwen/];
  function defaultLocal(tool) {
    const ms = localModels(tool).map((m) => m.id);
    for (const re of LOCAL_PREF) { const hit = ms.find((m) => re.test(m)); if (hit) return hit; }
    return ms[0] || '';
  }
  // ... or through OpenRouter ("openrouter/<author>/<slug>", needs a key: tropa openrouter key)
  const isOR = (m) => /^openrouter\//.test(m || '');
  const orModels = (tool) => modelEntries(tool).filter((m) => isOR(m.id));
  const OR_PREF = [/qwen3[.-]?\d*-?coder/, /glm-[\d.]+/, /kimi-k\d/, /deepseek/, /gpt-oss/];
  function defaultOR(tool) {
    const ms = orModels(tool).map((m) => m.id);
    for (const re of OR_PREF) { const hit = ms.find((m) => re.test(m) && !/:free$/.test(m)) || ms.find((m) => re.test(m)); if (hit) return hit; }
    return ms[0] || 'openrouter/';
  }
  const runsOf = (m) => (isLocal(m) ? 'ollama' : isOR(m) ? 'openrouter' : 'cloud');
  const listFor = (tool, runs) => `npModels-${tool}${runs === 'ollama' ? '-local' : runs === 'openrouter' ? '-openrouter' : ''}`;
  const defaultFor = (tool, runs) => (runs === 'ollama' ? defaultLocal(tool) : runs === 'openrouter' ? defaultOR(tool) : (DEFAULT_MODEL[tool] || ''));
  function hintFor(tool, runs) {
    if (runs === 'ollama') return `local model · ${localModels(tool).length} found`;
    if (runs === 'openrouter') { const n = orModels(tool).length; return n ? `openrouter/author/model · ${n} with tools` : 'openrouter/author/model'; }
    return modelHint(tool);
  }
  const OR_OFF = 'OpenRouter: not set up yet. Pick it to add your key (or Settings → OpenRouter)';
  // OpenCode needs provider/model; a bare id makes it silently fall back to its last-used model
  function fullModel(tool, m) {
    m = String(m || '').trim();
    if (tool !== 'opencode' || !m || m.includes('/')) return m;
    const hits = modelsFor(tool).filter((x) => x.split('/').pop() === m);
    return hits.find((x) => x.startsWith('opencode/')) || hits[0] || 'opencode/' + m;
  }
  function modelHint(tool) {
    const n = modelsFor(tool).filter((m) => !isLocal(m) && !isOR(m)).length;   // cloud only: Ollama/OpenRouter have their own lists
    if (tool === 'opencode') return n ? `provider/model · ${n} available` : 'provider/model (CLI default)';
    if (tool === 'codex') return n ? `model · ${n} listed (CLI default)` : 'model id (CLI default)';
    if (tool === 'gemini') return 'auto · pro · flash … (CLI default)';
    if (tool === 'agy') return n ? `model · ${n} from your account (CLI default)` : 'model id, see agy models (CLI default)';
    return 'model (CLI default)';
  }
  function fillModelLists() {
    const opt = (m) => `<option value="${esc(m.id)}"${m.label ? ` label="${esc(m.label)}"` : ''}>`;
    for (const t of CLI_LIST) {
      $(`#npModels-${t}`).innerHTML = modelEntries(t).filter((m) => !isLocal(m.id) && !isOR(m.id)).map(opt).join('');
      $(`#npModels-${t}-local`).innerHTML = localModels(t).map(opt).join('');
      $(`#npModels-${t}-openrouter`).innerHTML = orModels(t).map(opt).join('');
    }
  }
  // the team: one line per teammate (face, name, role, what it runs on); click a line to change it
  const CLI_FULL = { claude: 'Claude Code', codex: 'Codex', opencode: 'OpenCode', qwen: 'Qwen Code', gemini: 'Gemini CLI', agy: 'Antigravity CLI' };
  const MODEL_BLURB = { opus: 'Strongest; uses your plan faster', sonnet: 'Fast and capable', haiku: 'Quickest and lightest', fable: 'Newest model family',
    pro: 'Strongest Gemini', flash: 'Fast', 'flash-lite': 'Lightest', auto: 'Gemini picks per task' };
  function modelShort(a) {
    const m = a.model || '';
    if (!m) return 'its default model';
    if (isLocal(m)) return 'local ' + m.slice(7);
    if (isOR(m)) return m.slice(11).split('/').pop();
    const e = modelEntries(a.tool).find((x) => x.id === m);
    return e?.label ? e.label.split(' · ')[0] : m;
  }
  function setTool(a, tool) {
    let was = runsOf(a.model); a.tool = tool;
    if (cloudOnly(a.tool) && was !== 'cloud') { was = 'cloud'; a.model = ''; }
    if (!modelsFor(a.tool).includes(a.model)) a.model = was === 'cloud' ? (DEFAULT_MODEL[a.tool] || '') : (defaultFor(a.tool, was) || DEFAULT_MODEL[a.tool] || '');
  }
  function npMost() {   // the program and model most of the team uses: new teammates start on it
    const n = {}; for (const a of np.team) { const k = `${a.tool}\0${a.model}`; n[k] = (n[k] || 0) + 1; }
    const top = Object.entries(n).sort((x, y) => y[1] - x[1])[0]?.[0];
    return top ? { tool: top.split('\0')[0], model: top.split('\0')[1] } : { tool: 'claude', model: 'sonnet' };
  }
  function npEditor(a, i, clis) {
    const runs = runsOf(a.model), cloud = modelEntries(a.tool).filter((m) => !isLocal(m.id) && !isOR(m.id)).slice(0, 4);
    return `<div class="np-edit">
      <div class="np-e2"><label>Name <input class="n" value="${esc(a.name)}" placeholder="their @mention" spellcheck="false"></label>
        <label>Role, in a few words <input class="r" value="${esc(a.role || '')}" placeholder="e.g. Pages, styles, phones"></label></div>
      <div class="np-l">Works in</div>
      <div class="np-seg" role="radiogroup" aria-label="Works in">${CLI_LIST.map((t) => { const miss = clis.length && !clis.includes(t);
        return `<button type="button" role="radio" aria-checked="${a.tool === t}" class="${a.tool === t ? 'on' : ''} ${miss ? 'miss' : ''}" data-nptool="${t}" ${miss ? 'title="Not installed on this computer"' : ''}>${CLI_FULL[t]}${miss ? ' · not installed' : ''}</button>`; }).join('')}</div>
      <div class="np-l">Model <span class="np-from">from <select class="o" aria-label="Where the model comes from">
        <option value="cloud" ${runs === 'cloud' ? 'selected' : ''}>${esc(CLI_FULL[a.tool])}'s own models</option>
        <option value="ollama" ${runs === 'ollama' ? 'selected' : ''} ${!cloudOnly(a.tool) && (localModels(a.tool).length || isLocal(a.model)) ? '' : 'disabled'}>this computer (Ollama)${localModels(a.tool).length ? '' : ' · none found'}</option>
        <option value="openrouter" ${runs === 'openrouter' ? 'selected' : ''} ${cloudOnly(a.tool) ? 'disabled' : ''}>OpenRouter${orModels(a.tool).length || isOR(a.model) ? '' : ' · set up…'}</option></select></span></div>
      ${runs === 'cloud' && cloud.length ? `<div class="np-models" role="radiogroup" aria-label="Model">${cloud.map((m) => `<button type="button" role="radio" aria-checked="${a.model === m.id}" class="${a.model === m.id ? 'on' : ''}" data-npmodel="${esc(m.id)}"><b>${esc(m.label ? m.label.split(' · ')[0] : m.id)}</b>${m.id === DEFAULT_MODEL[a.tool] ? ' <i>suggested</i>' : ''}<span>${esc(MODEL_BLURB[m.id] || (m.label.split(' · ')[1] || ''))}</span></button>`).join('')}</div>` : ''}
      <input class="m" value="${esc(a.model || '')}" list="${listFor(a.tool, runs)}" placeholder="${esc(hintFor(a.tool, runs))}" aria-label="Model name" spellcheck="false">
      <details class="np-job"><summary>Their job (instructions)</summary><textarea class="jb" rows="6" placeholder="What they do, how, who they hand off to, what they never do">${esc(a.prompt || '')}</textarea></details>
      <div class="np-eact"><label class="lead ${np.lead === a.name ? 'on' : ''}"><input type="radio" name="npLead" ${np.lead === a.name ? 'checked' : ''}> ${np.lead === a.name ? '★ The lead' : 'Make lead'}</label><span class="sp"></span><button type="button" class="rm">Remove</button></div>
    </div>`;
  }
  function renderTeamRows() {
    fillModelLists();
    const clis = state.host?.clis || [];
    if (np.open == null || np.open >= np.team.length) np.open = -1;
    $('#npTeam').innerHTML = np.team.length ? `<div class="np-list">${np.team.map((a, i) => {
      const open = np.open === i, lead = !!np.lead && np.lead === a.name;
      return `<div class="np-row ${open ? 'open' : ''}" data-i="${i}"><button type="button" class="np-line" data-npopen="${i}" aria-expanded="${open}">
        <span class="np-av" style="background:${colorFor(a.name || '?')}" aria-hidden="true">${esc(avInitials(a.name || '?'))}</span>
        <span class="np-nm">${esc(a.name || 'unnamed')}${lead ? ' <em>LEAD</em>' : ''}</span>
        <span class="np-rl">${esc(a.role || '')}</span>
        <span class="np-chip">${esc(CLI_FULL[a.tool] || a.tool)} · ${esc(modelShort(a))}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${open ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6'}"/></svg></button>
        ${open ? npEditor(a, i, clis) : ''}</div>`;
    }).join('')}</div>` : '<div style="color:var(--muted);font-size:13px;margin-bottom:6px">No teammates: the folder and room are created; add agents later.</div>';
    $('#npTeamCount').textContent = np.team.length ? `· ${np.team.length}` : '';
    const by = {}; for (const a of np.team) by[CLI_FULL[a.tool] || a.tool] = (by[CLI_FULL[a.tool] || a.tool] || 0) + 1;
    $('#npFoot').innerHTML = np.team.length ? `${np.team.length} teammate${np.team.length === 1 ? '' : 's'} · lead: <b>${esc(np.lead || '—')}</b> · ${Object.entries(by).map(([k, n]) => (Object.keys(by).length > 1 ? `${esc(k)} (${n})` : `all on ${esc(k)}`)).join(', ')}` : '';
    $('#npAllTool').innerHTML = cliOptions($('#npAllTool').value || npMost().tool, clis); npAllModels();
    $('#npTrustRow').hidden = !np.team.some((a) => ['claude', 'codex', 'gemini', 'agy'].includes(a.tool));
    renderTools(); renderNpKeys(); npTakenNote();
    if (!$('#npKeysBox').hidden) $('#npMore').open = true;   // an OpenRouter or Gemini agent needs its key: show where
  }
  function npAllModels() {
    const t = $('#npAllTool').value || 'claude', cur = $('#npAllModel').value;
    const ms = modelEntries(t).filter((m) => !isLocal(m.id) && !isOR(m.id));
    $('#npAllModel').innerHTML = (ms.length ? ms : [{ id: '', label: 'its default model' }]).map((m) => `<option value="${esc(m.id)}" ${m.id === (cur || DEFAULT_MODEL[t]) ? 'selected' : ''}>${esc(m.label ? m.label.split(' · ')[0] : m.id || 'its default model')}</option>`).join('');
  }
  // ＋ Add a teammate: every role in the ready-made teams (search), or a new one
  function npRoleLib(q) {
    const have = new Set(np.team.map((a) => a.name.toLowerCase())), seen = new Set(), out = [];
    for (const t of teamTemplates()) for (const m of t.members) {
      const k = m.name.toLowerCase(); if (have.has(k) || seen.has(k)) continue;
      seen.add(k); out.push({ ...m, team: t.name });
    }
    const lq = String(q || '').toLowerCase().trim();
    return out.filter((m) => !lq || m.name.toLowerCase().includes(lq) || forHuman(m.role || '').toLowerCase().includes(lq)).slice(0, 8);
  }
  function renderNpAdd() {
    const box = $('#npAddBox'), q = $('#npAddQ')?.value || '';
    const list = npRoleLib(q);
    const html = `<label class="np-q"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input id="npAddQ" placeholder="Find a role: designer, writer, tester…" value="${esc(q)}" aria-label="Find a role" autocomplete="off"></label>
      <div class="np-libl">${list.map((m, i) => `<button type="button" class="np-lib" data-nplib="${i}"><span class="np-av" style="background:${colorFor(m.name)}" aria-hidden="true">${esc(avInitials(m.name))}</span><span class="b"><b>${esc(m.name)}</b><span>${esc(forHuman(m.role || ''))}</span></span><small>from ${esc(m.team)}</small></button>`).join('') || '<div class="mut" style="padding:6px 4px;font-size:13px">No role like that in the ready-made teams.</div>'}</div>
      <div class="np-addfoot"><span class="mut">Not here? Describe your own.</span><button type="button" class="tbtn" data-npnew>New role…</button></div>
      <div class="mut" style="font-size:12px">They join on ${esc(CLI_FULL[npMost().tool] || npMost().tool)} · ${esc(modelShort(npMost()))}, like most of the team; open their line to change it.</div>`;
    const focus = document.activeElement?.id === 'npAddQ' ? $('#npAddQ').selectionStart : null;
    box.innerHTML = html;
    if (focus != null) { $('#npAddQ').focus(); $('#npAddQ').setSelectionRange(focus, focus); }
  }
  function npAddMember(m) {
    const base = npMost();
    let name = String(m.name || '').replace(/[^A-Za-z0-9._-]/g, '') || `agent${np.team.length + 1}`;
    const taken = new Set(np.team.map((a) => a.name.toLowerCase())); let n = 2, nm = name;
    while (taken.has(nm.toLowerCase())) nm = `${name}${n++}`;
    np.team.push({ name: nm, tool: m.tool && !m.team ? m.tool : base.tool, model: m.tool && !m.team ? m.model || '' : base.model, role: forHuman(m.role || ''), prompt: forHuman(m.prompt || '') });
    if (!np.lead) np.lead = nm;
    np.open = np.team.length - 1;
    $('#npAddBox').hidden = true; $('#npAdd').setAttribute('aria-expanded', 'false');
    renderTeamRows(); defaultKickoff();
    $('#npTeam .np-row.open .n')?.focus();
  }
  // agent names are unique across TropaAI: say which ones another project already has (the server adds this project's name)
  function npTakenNote() {
    const el = $('#npTaken'); if (!el) return;
    const taken = new Set(state.agents.map((a) => a.name.toLowerCase()));
    for (const t of Object.values(state.team)) for (const n of t?.agents || []) taken.add(n.toLowerCase());
    const hit = np.team.filter((a) => a.name && taken.has(a.name.toLowerCase())).map((a) => a.name);
    const slug = slugOf($('#npName')?.value.trim() || $('#npFolder')?.value.trim() || '') || 'project';
    el.hidden = !hit.length;
    el.innerHTML = hit.length ? `${hit.map((n) => `<b>@${esc(n)}</b>`).join(', ')} ${hit.length > 1 ? 'are' : 'is'} already used in another project, so this team gets ${hit.map((n) => `<b>@${esc(n)}-${esc(slug)}</b>`).join(', ')} instead (or rename ${hit.length > 1 ? 'them' : 'it'} here).` : '';
  }
  // ---- API keys for the new project (only when an agent needs one: Gemini CLI or Antigravity CLI, or an OpenRouter model) ----
  np.keys = {};   // prov -> { own: bool, key }
  function npKeyProvs() {
    return Object.keys(KEYS).filter((p) => np.team.some((a) => (p === 'gemini' ? GOOGLE_CLIS.includes(a.tool) : isOR(a.model))));
  }
  function renderNpKeys() {
    const provs = npKeyProvs();
    $('#npKeysBox').hidden = !provs.length;
    for (const p of Object.keys(np.keys)) if (!provs.includes(p)) delete np.keys[p];
    $('#npKeys').innerHTML = provs.map((p) => {
      const k = KEYS[p], g = keyOf(p), st = np.keys[p] || (np.keys[p] = { own: false, key: '' });
      const globalTxt = g.ready ? `my global key <code>${esc(g.masked || 'set')}</code>` : p === 'gemini' ? 'my Google sign-in (no global key set)' : 'my global key (not set up yet)';
      return `<div class="np-key"><b>${k.name}</b>
        <div class="row"><label><input type="radio" name="npk-${p}" data-npkey="${p}" value="global" ${st.own ? '' : 'checked'}> Use ${globalTxt}</label>
          <label><input type="radio" name="npk-${p}" data-npkey="${p}" value="own" ${st.own ? 'checked' : ''}> A key just for this project</label>
          ${!g.ready ? `<button type="button" class="linkbtn" data-key-open="${p}">Set up a global key</button>` : ''}</div>
        ${st.own ? `<input type="password" data-npkeyval="${p}" value="${esc(st.key)}" placeholder="${esc(k.ph)}" autocomplete="off" spellcheck="false">
          <small>Checked with ${k.name}, then saved in <code>~/.config/tropa/keys/&lt;project&gt;/</code>, outside the project folder. <a href="${k.get}" target="_blank" rel="noopener">Get a key ↗</a></small>` : ''}</div>`;
    }).join('');
  }
  $('#npKeys').addEventListener('change', (e) => {
    const r = e.target.closest('[data-npkey]'); if (!r) return;
    np.keys[r.dataset.npkey] = { ...(np.keys[r.dataset.npkey] || {}), own: r.value === 'own' }; renderNpKeys();
    if (r.value === 'own') $(`[data-npkeyval="${r.dataset.npkey}"]`)?.focus();
  });
  $('#npKeys').addEventListener('input', (e) => { const i = e.target.closest('[data-npkeyval]'); if (i) np.keys[i.dataset.npkeyval].key = i.value.trim(); });
  function npKeysBody() {
    const out = {};
    for (const p of npKeyProvs()) {
      const st = np.keys[p];
      if (!st?.own) continue;
      if (!st.key) throw new Error(`Paste this project's ${KEYS[p].name} key, or choose “Use my global key”.`);
      out[p] = st.key;
    }
    return out;
  }

  // ---- design systems (one Markdown file each in tropa's design-systems/ folder) ----
  np.design = '';
  const DS_VARS = ['bg', 'surface', 'text', 'muted', 'border', 'primary', 'on-primary', 'accent-bg', 'accent-text', 'radius', 'button-radius', 'font'];
  function dsPreview(d, full) {
    const p = d.preview || {};
    const style = DS_VARS.filter((k) => p[k]).map((k) => `--p-${k}:${esc(p[k])}`).join(';');
    const dens = ['compact', 'spacious'].includes(p.density) ? `d-${p.density}` : '';
    return `<div class="dsp ${dens} ${full ? 'full' : ''}" style="${style}" aria-hidden="true">
      <div class="dsp-bar"><span class="dsp-dot"></span><span>Agent console</span></div>
      <div class="dsp-body">
        <div class="dsp-card"><span class="dsp-muted">Tasks done · 7 days</span><span class="dsp-kpi">1,284</span><span class="dsp-chip">+12%</span></div>
        <div class="dsp-input">Search agents…</div>
        <div class="dsp-actions"><span class="dsp-btn primary">Deploy</span><span class="dsp-btn secondary">Cancel</span></div>
        ${full ? `<div class="dsp-table">
          <div class="dsp-tr"><span>Agent</span><span>Status</span><span>Branch</span></div>
          <div class="dsp-tr"><span>backend</span><span class="dsp-chip">working</span><span class="dsp-mono">api-auth</span></div>
          <div class="dsp-tr"><span>QA</span><span class="dsp-muted">idle</span><span class="dsp-mono">—</span></div></div>
          <p class="dsp-muted" style="margin:0">Body text and secondary text in this system's default theme.</p>` : ''}
      </div></div>`;
  }
  function renderDesigns() {
    const cat = state.host?.design_systems || [];
    $('#npDesignBox').hidden = !cat.length;
    if (!cat.length) return;
    if (np.design && !cat.some((d) => d.id === np.design)) np.design = '';
    $('#npDesigns').innerHTML = `<button type="button" class="ds-card ${np.design ? '' : 'on'}" data-ds="" role="radio" aria-checked="${!np.design}">
        <span class="none">No design system: the team decides</span><span class="nm">None</span></button>` +
      cat.map((d) => `<button type="button" class="ds-card ${np.design === d.id ? 'on' : ''}" data-ds="${esc(d.id)}" role="radio" aria-checked="${np.design === d.id}" title="${esc(d.summary)}">
        ${dsPreview(d, false)}<span class="nm">${esc(d.name)}</span></button>`).join('');
    const d = cat.find((x) => x.id === np.design);
    const box = $('#npDesignDetail');
    box.hidden = !d;
    if (d) box.innerHTML = `<h4>${esc(d.name)}</h4>
      <div class="meta">${esc(d.summary)}${d.best_for ? `<br><b>Best for:</b> ${esc(d.best_for)}` : ''}${d.docs ? ` · <a class="linkbtn" href="${esc(d.docs)}" target="_blank" rel="noopener">docs</a>` : ''}</div>
      <div class="cols">${dsPreview(d, true)}<div class="guide body">${md(d.guidance || '')}</div></div>
      <div class="meta" style="margin:8px 0 0">Saved in the project as <code>docs/DESIGN_SYSTEM.md</code> and the <code>design-system</code> skill. The preview approximates the system's default theme.</div>`;
  }
  $('#npDesigns').addEventListener('click', (e) => { const c = e.target.closest('[data-ds]'); if (c) { np.design = c.dataset.ds; renderDesigns(); } });

  // ---- optional tools (Vercel / Supabase / Render …) ----
  np.tools = {};
  function defaultToolAgent() { return np.team.some((a) => a.name.toLowerCase() === 'ops') ? np.team.find((a) => a.name.toLowerCase() === 'ops').name : '*'; }
  function renderTools() {
    const cat = state.host?.tools || [];
    $('#npToolsBox').hidden = !cat.length;
    $('#npTools').innerHTML = cat.map((c) => {
      const t = np.tools[c.id] || { on: false, agents: defaultToolAgent(), params: Object.fromEntries((c.params || []).map((p) => [p.key, p.default])) };
      np.tools[c.id] = t;
      if (t.agents !== '*' && !np.team.some((a) => a.name === t.agents)) t.agents = defaultToolAgent();
      const who = `<label>For<select data-tool-who="${esc(c.id)}"><option value="*" ${t.agents === '*' ? 'selected' : ''}>everyone</option>${np.team.map((a) => `<option ${t.agents === a.name ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>`;
      const params = (c.params || []).map((p) => p.type === 'bool'
        ? `<label class="chk" title="${esc(p.hint || '')}"><input type="checkbox" data-tool-param="${esc(c.id)}" data-key="${esc(p.key)}" ${t.params[p.key] ? 'checked' : ''}> ${esc(p.label)}</label>`
        : `<label title="${esc(p.hint || '')}">${esc(p.label)}<input type="text" data-tool-param="${esc(c.id)}" data-key="${esc(p.key)}" value="${esc(t.params[p.key] ?? '')}" placeholder="${esc(p.hint || '')}" spellcheck="false"></label>`).join('');
      const auth = c.token_set ? `✓ uses <code>$${esc(c.token_env)}</code> from the host's environment` :
        `Agents sign in once through the browser, in their tmux window (they will ask you).${c.token_env ? ` Or export <code>${esc(c.token_env)}</code> before <code>tropa server up</code> to skip that.` : ''}`;
      return `<div class="np-tool ${t.on ? 'on' : ''}"><label><input type="checkbox" data-tool="${esc(c.id)}" ${t.on ? 'checked' : ''}><b>${esc(c.name)}</b>
          <span class="sum">${esc(c.summary)}</span>${c.docs ? ` <a class="linkbtn" style="margin-left:auto" href="${esc(c.docs)}" target="_blank" rel="noopener">docs</a>` : ''}</label>
        ${t.on ? `<div class="opts">${who}${params}<div class="auth">${auth}</div></div>` : ''}</div>`;
    }).join('');
  }
  $('#npTools').addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.tool) { np.tools[el.dataset.tool].on = el.checked; renderTools(); }
    else if (el.dataset.toolWho) np.tools[el.dataset.toolWho].agents = el.value;
    else if (el.dataset.toolParam) np.tools[el.dataset.toolParam].params[el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value.trim();
  });
  $('#npTools').addEventListener('input', (e) => { const el = e.target; if (el.dataset.toolParam && el.type === 'text') np.tools[el.dataset.toolParam].params[el.dataset.key] = el.value.trim(); });
  const selectedTools = () => Object.entries(np.tools).filter(([, t]) => t.on).map(([id, t]) => ({ id, agents: t.agents, params: t.params }));

  function defaultKickoff() {
    if (np.kickoffTouched) return;
    const lead = np.lead ? `@${np.lead} ` : '';
    $('#npKickoff').value = np.team.length ? `${lead}Please read docs/SPEC.md${np.files.length ? ' and the files in docs/attachments/' : ''}, then ${np.lead ? 'plan the work and assign it to the team' : 'plan the work and get started'}. Post questions here.` : '';
  }
  function renderNpFiles() {
    $('#npFileList').innerHTML = np.files.map((f, i) => `<span class="pchip">${/^image\//.test(f.type) ? HICON.image : HICON.file} ${esc(f.name)} <small>${fmtSize(f.size)}</small><button type="button" data-npfile="${i}">×</button></span>`).join('');
    defaultKickoff();
  }
  $('#npTeam').addEventListener('input', (e) => {
    const row = e.target.closest('.np-row'); if (!row) return;
    const a = np.team[Number(row.dataset.i)]; const was = a.name;
    if (e.target.classList.contains('n')) { a.name = e.target.value.replace(/[^A-Za-z0-9._-]/g, ''); if (np.lead === was) { np.lead = a.name; defaultKickoff(); } npTakenNote();
      const nm = row.querySelector('.np-nm'); if (nm) nm.innerHTML = `${esc(a.name || 'unnamed')}${np.lead === a.name && a.name ? ' <em>LEAD</em>' : ''}`; }
    if (e.target.classList.contains('m')) a.model = fullModel(a.tool, e.target.value);
    if (e.target.classList.contains('r')) { a.role = e.target.value; const rl = row.querySelector('.np-rl'); if (rl) rl.textContent = a.role; }
    if (e.target.classList.contains('jb')) a.prompt = e.target.value;
  });
  $('#npTeam').addEventListener('change', (e) => {
    const row = e.target.closest('.np-row'); if (!row) return;
    const a = np.team[Number(row.dataset.i)];
    if (e.target.classList.contains('m')) renderTeamRows();   // the line's "Claude Code · Sonnet" follows a typed model
    if (e.target.classList.contains('o')) {
      if (e.target.value === 'openrouter' && !orModels(a.tool).length) { renderTeamRows(); openOr(); return; }
      a.model = defaultFor(a.tool, e.target.value); renderTeamRows();
    }
    if (e.target.name === 'npLead') { np.lead = a.name; renderTeamRows(); defaultKickoff(); }
  });
  $('#npTeam').addEventListener('click', (e) => {
    const op = e.target.closest('[data-npopen]');
    if (op) { const i = Number(op.dataset.npopen); np.open = np.open === i ? -1 : i; renderTeamRows(); $(`#npTeam [data-npopen="${i}"]`)?.focus(); return; }
    const row = e.target.closest('.np-row'), a = row && np.team[Number(row.dataset.i)];
    const tl = e.target.closest('[data-nptool]');
    if (tl && a) { setTool(a, tl.dataset.nptool); renderTeamRows(); return; }
    const md = e.target.closest('[data-npmodel]');
    if (md && a) { a.model = md.dataset.npmodel; renderTeamRows(); return; }
    const rm = e.target.closest('.rm'); if (!rm) return;
    if (np.team.length === 1) { $('#npErr').textContent = 'Every project room keeps at least one agent, its lead.'; return; }
    const i = Number(rm.closest('.np-row').dataset.i); const [gone] = np.team.splice(i, 1);
    if (gone.name === np.lead) np.lead = np.team[0]?.name || '';
    renderTeamRows(); defaultKickoff();
  });
  $('#npAdd').addEventListener('click', () => {
    const box = $('#npAddBox'), show = box.hidden;
    box.hidden = !show; $('#npAdd').setAttribute('aria-expanded', String(show));
    if (show) { renderNpAdd(); $('#npAddQ').focus(); }
  });
  $('#npAddBox').addEventListener('input', (e) => { if (e.target.id === 'npAddQ') renderNpAdd(); });
  $('#npAddBox').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); $('#npAddBox').hidden = true; $('#npAdd').focus(); } });
  $('#npAddBox').addEventListener('click', (e) => {
    const lib = e.target.closest('[data-nplib]');
    if (lib) { const m = npRoleLib($('#npAddQ').value)[Number(lib.dataset.nplib)]; if (m) npAddMember(m); return; }
    if (e.target.closest('[data-npnew]')) npAddMember({ name: ($('#npAddQ').value || '').trim().replace(/\s+/g, '-'), role: '' });
  });
  $('#npAllTool').addEventListener('change', npAllModels);
  $('#npAllApply').addEventListener('click', () => {
    const t = $('#npAllTool').value, m = $('#npAllModel').value;
    for (const a of np.team) { a.tool = t; a.model = m; }
    $('#npAll').open = false; renderTeamRows();
  });
  $('#npTeamPick').addEventListener('change', () => setPreset($('#npTeamPick').value));
  $('#npName').addEventListener('input', () => { if (!np.folderTouched) $('#npFolder').value = slugOf($('#npName').value); npTakenNote(); });
  $('#npFolder').addEventListener('input', () => { np.folderTouched = true; });
  $('#npKickoff').addEventListener('input', () => { np.kickoffTouched = true; });
  $('#npPick').addEventListener('click', () => $('#npFiles').click());
  $('#npFiles').addEventListener('change', (e) => { np.files.push(...e.target.files); e.target.value = ''; renderNpFiles(); });
  $('#npFileList').addEventListener('click', (e) => { const b = e.target.closest('[data-npfile]'); if (b) { np.files.splice(Number(b.dataset.npfile), 1); renderNpFiles(); } });
  const drop = $('#npDrop');
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); np.files.push(...(e.dataTransfer?.files || [])); renderNpFiles(); });
  $('#projDlg').addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); np.files.push(...f); renderNpFiles(); } });
  const npExisting = () => document.querySelector('input[name="npMode"]:checked')?.value === 'existing';
  function renderFolderPick() {
    const fs = state.host?.folders || [], el = state.host?.elsewhere || [];
    const tag = (f) => `${f.kit ? '  · already has a team' : ''}${f.git ? '  · git' : ''}`;
    const keep = $('#npFolderPick').value;
    $('#npFolderPick').innerHTML =
      (fs.length ? `<optgroup label="In ${esc((state.host?.projects_dir || '~/projects').replace(state.host?.home || '\u0000', '~'))}">` + fs.map((f) => `<option value="f:${esc(f.name)}" data-slug="${esc(f.slug)}" data-name="${esc(f.name)}">${esc(f.name)}${tag(f)}</option>`).join('') + '</optgroup>' : '') +
      (el.length ? '<optgroup label="Elsewhere in your home folder">' + el.map((f) => `<option value="p:${esc(f.path)}" data-slug="${esc(f.slug)}" data-name="${esc(f.name)}">${esc(f.display)}${tag(f)}</option>`).join('') + '</optgroup>' : '') +
      '<optgroup label="Not listed?"><option value="other" data-name="">Other folder… (type its path)</option></optgroup>';
    if ([...$('#npFolderPick').options].some((o) => o.value === keep)) $('#npFolderPick').value = keep;
    $('#npPathBox').hidden = $('#npFolderPick').value !== 'other';
    $('#npBrowse').hidden = !state.host?.picker;
    const bl = state.host?.blocked || [];   // macOS privacy protection kept the search out of these
    $('#npBlocked').hidden = !bl.length;
    $('#npBlocked').innerHTML = bl.length ? `macOS did not let TropaAI look in ${esc(bl.join(', '))}, so projects there are not listed. Use <b>Browse…</b>, or allow access in <b>System Settings → Privacy &amp; Security → Files &amp; Folders</b> for the app you started TropaAI from (usually Terminal), then restart it.` : '';
  }
  $('#npWhere').addEventListener('click', async () => {
    const b = $('#npWhere'), label = b.textContent;
    $('#npErr').textContent = '';
    if (!state.host?.picker) {   // no folder window on this machine: type it
      const p = prompt('Where should the new folder be created? (full path, e.g. ~/Documents)', parentBase());
      if (p == null) return;
      if (p.trim() && !/^(~|\/)/.test(p.trim())) { $('#npErr').textContent = 'Type the full path, e.g. ~/Documents'; return; }
      setNewParent(p); renderHostNote(); return;
    }
    b.disabled = true; b.textContent = 'choose in the window that opened…';
    try { const p = await pickParent(); if (p) { setNewParent(p); renderHostNote(); } }
    catch (e) { $('#npErr').textContent = e.message; }
    finally { b.disabled = false; b.textContent = label; }
  });
  $('#npBrowse').addEventListener('click', async () => {
    const b = $('#npBrowse'), label = b.textContent;
    b.disabled = true; b.textContent = 'Choose in the window that opened…'; $('#npErr').textContent = '';
    try {
      const r = await api('/host/pick-folder', { method: 'POST', body: {} });
      if (r.ok && r.path) {
        $('#npFolderPick').value = 'other'; $('#npPathBox').hidden = false;
        const home = state.host?.home;
        $('#npPath').value = home && r.path.startsWith(home + '/') ? '~' + r.path.slice(home.length) : r.path;
        if (!$('#npName').dataset.touched) $('#npName').value = baseName(r.path);
      } else if (!r.cancelled) $('#npErr').textContent = r.error || "Could not open the folder window.";
    } catch (e) { $('#npErr').textContent = e.message; }
    finally { b.disabled = false; b.textContent = label; }
  });
  const baseName = (p) => String(p || '').replace(/[\\/]+$/, '').split(/[\\/]/).pop() || '';
  // Where new project folders are created: the projects folder (~/projects), unless you chose another place.
  // The choice is remembered in this browser for the next project.
  const tildePath = (p) => { const home = state.host?.home; return home && (p === home || p.startsWith(home + '/')) ? '~' + p.slice(home.length) : p; };
  const defaultParent = () => tildePath(state.host?.projects_dir || '~/projects');
  const newParent = () => localGet('airc.newParent') || '';
  const parentBase = () => (newParent() || defaultParent()).replace(/\/+$/, '');
  function setNewParent(p) { p = String(p || '').trim().replace(/\/+$/, ''); localSet('airc.newParent', p && p !== defaultParent() ? p : ''); }
  async function pickParent() {   // the computer's own folder window; the chosen place, or null if cancelled
    const r = await api('/host/pick-folder', { method: 'POST', body: { purpose: 'parent' } });
    if (r.ok && r.path) return tildePath(r.path);
    if (!r.cancelled) throw new Error(r.error || "Could not open the folder window.");
    return null;
  }
  function applyMode() {
    const ex = npExisting();
    $('#npExisting').hidden = !ex; $('#npFolderBox').hidden = ex;
    $('#npGitRow').hidden = ex;
    const noGit = state.host?.connected && !state.host?.git;
    $('#npGit').disabled = !!noGit; if (noGit) $('#npGit').checked = false;
    $('#npGitRow').querySelector('small').innerHTML = noGit
      ? `git is not installed on the host machine, so the team cannot use branches/worktrees. Install it: <code>${esc(state.host.git_hint || 'https://git-scm.com/downloads')}</code>, then restart the host helper (<code>tropa host stop && tropa host start</code>).`
      : 'developers then work on their own branches/worktrees; the lead reviews, QA tests, the lead merges';
    $('#npBriefHint').textContent = ex ? 'saved as docs/SPEC.md (or docs/BRIEF.md if a spec already exists) · optional' : 'saved as docs/SPEC.md · markdown';
    $('#npCreate').textContent = ex ? 'Add team' : 'Create project';
    renderHostNote();
    if (ex) { renderFolderPick(); const o = $('#npFolderPick').selectedOptions[0]; if (o?.dataset.name && !$('#npName').dataset.touched) $('#npName').value = o.dataset.name; }
  }
  document.querySelectorAll('input[name="npMode"]').forEach((r) => r.addEventListener('change', applyMode));
  $('#npFolderPick').addEventListener('change', () => {
    const o = $('#npFolderPick').selectedOptions[0];
    $('#npPathBox').hidden = o?.value !== 'other';
    if (o?.value === 'other') { $('#npPath').focus(); return; }
    if (o && !$('#npName').dataset.touched) $('#npName').value = o.dataset.name || '';
  });
  $('#npPath').addEventListener('input', () => { if (!$('#npName').dataset.touched) $('#npName').value = baseName($('#npPath').value); });
  $('#npName').addEventListener('keydown', () => { $('#npName').dataset.touched = '1'; });
  // ---------- usage: tokens, API-equivalent cost, heatmap ----------
  const fmtTok = (n) => (n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'k' : String(Math.round(n || 0)));
  const fmtUsd = (n) => (!n ? '$0' : n < 0.01 ? '<$0.01' : n >= 1000 ? '$' + (n / 1000).toFixed(1) + 'k' : '$' + n.toFixed(n >= 100 ? 0 : 2));
  function usageToday(name, cls) {
    const u = state.usageAgents[String(name).toLowerCase()];
    if (!u || !u.tokens) return '';
    const txt = `${fmtTok(u.tokens)} tok${u.cost ? ' · ' + fmtUsd(u.cost) : ''} today`;
    return `<span class="${cls}" data-uc="${esc(String(name).toLowerCase())}" title="Today: ${u.tokens.toLocaleString()} tokens, ${u.turns} turns${u.cost ? `, ${fmtUsd(u.cost)} API-equivalent` : ''}">${esc(txt)}</span>`;
  }
  async function loadUsageAgents() {
    try { state.usageAgents = (await api('/usage/agents')).agents || {}; } catch { return; }
    renderSidebar();
    for (const card of document.querySelectorAll('.card[data-card]')) {
      card.querySelector('.uc')?.remove();
      const html = usageToday(card.dataset.card, 'uc');
      if (html) card.querySelector('.ch .sp')?.insertAdjacentHTML('afterend', html);
    }
  }
  async function loadUsage(force) {
    const room = state.current === USAGE ? 'all' : state.current;
    const key = `${room}|${state.usage.range}`;
    if (!force && state.usage.key === key && state.usage.data) { renderUsage(); return; }
    if (state.usage.key !== key) { state.usage.data = null; $('#usage').innerHTML = '<div class="u-empty">Loading usage…</div>'; }
    state.usage.key = key;
    try { const d = await api(`/usage?room=${encodeURIComponent(room)}&days=${state.usage.range}`); if (state.usage.key === key) { state.usage.data = d; renderUsage(); } }
    catch (e) { $('#usage').innerHTML = `<div class="u-empty">${esc(e.message)}</div>`; }
  }
  const dUTC = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function cellValue(c, metric) { return !c ? 0 : metric === 'cost' ? c.cost : metric === 'activity' ? c.messages + c.turns : c.tokens; }
  function heatmapHtml(d) {
    const metric = state.usage.metric, end = dUTC(d.today), day = 86400e3;
    const start = end - 52 * 7 * day - new Date(end).getUTCDay() * day;   // a Sunday, 53 columns
    const vals = Object.entries(d.cells).filter(([k]) => dUTC(k) >= start).map(([, c]) => cellValue(c, metric)).filter((v) => v > 0).sort((a, b) => a - b);
    const q = (p) => vals.length ? vals[Math.min(vals.length - 1, Math.floor(p * vals.length))] : 0;
    const t1 = q(0.25), t2 = q(0.5), t3 = q(0.75);
    const lvl = (v) => (v <= 0 ? 0 : v <= t1 ? 1 : v <= t2 ? 2 : v <= t3 ? 3 : 4);
    let cells = '', months = '', lastMonth = -1, total = 0, active = 0;
    for (let t = start, i = 0; t <= end; t += day, i++) {
      const k = isoDay(t), v = cellValue(d.cells[k], metric);
      if (v > 0) { total += v; active++; }
      cells += `<i class="l${lvl(v)}" data-hday="${k}" aria-label="${k}"></i>`;
      const dt = new Date(t);
      if (dt.getUTCDay() === 0 && dt.getUTCMonth() !== lastMonth) { lastMonth = dt.getUTCMonth(); if (i < 52 * 7) months += `<span style="left:${(i / 7) * 14}px">${MONTHS[lastMonth]}</span>`; }
    }
    const sum = metric === 'cost' ? `${fmtUsd(total)} API-equivalent` : metric === 'activity' ? `${total.toLocaleString()} messages and agent turns` : `${fmtTok(total)} tokens`;
    return `<div class="hm-wrap"><div class="hm"><span></span><div class="hm-months">${months}</div>
      <div class="hm-days"><span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span></div>
      <div class="hm-grid" role="img" aria-label="Daily ${metric} for the last year">${cells}</div></div></div>
      <div class="hm-foot"><span class="sum">${sum} in the last year · ${active} active day${active === 1 ? '' : 's'}</span>Less <i style="background:var(--hm0)"></i><i style="background:var(--hm1)"></i><i style="background:var(--hm2)"></i><i style="background:var(--hm3)"></i><i style="background:var(--hm4)"></i> More</div>`;
  }
  function renderUsage() {
    const d = state.usage.data; if (!d) return;
    const all = d.room === 'all', T = d.totals, metric = state.usage.metric;
    const seg = (attr, cur, opts) => `<span class="seg">${opts.map(([v, l]) => `<button type="button" ${attr}="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</span>`;
    const rangeTxt = state.usage.range === 365 ? 'last year' : `last ${state.usage.range} days`;
    const kpi = (l, v, sub = '') => `<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="d">${sub}</div></div>`;
    const maxA = Math.max(1, ...d.agents.map((a) => a.tokens));
    const agentRows = d.agents.filter((a) => a.tokens || a.today_tokens).map((a) => `<tr>
      <td><b>${esc(a.agent)}</b>${state.agents.some((x) => x.name.toLowerCase() === a.agent.toLowerCase()) ? '' : ' <span class="sub" title="Removed from its team; its usage is kept">· removed</span>'}${all ? ` <span class="sub">· <a data-uproject="${esc(a.project)}">${esc(a.project)}</a></span>` : ''}<div class="sub">${esc(a.clis.join(', '))} · ${esc(a.models.join(', ') || '—')}</div><div class="bar" style="width:${Math.round((a.tokens / maxA) * 100)}%"></div></td>
      <td class="n">${fmtTok(a.tokens)}<div class="sub">${fmtTok(a.output)} out</div></td><td class="n">${a.turns.toLocaleString()}</td>
      <td class="n" title="${a.unpriced ? 'Some models have no price: add them to ~/.tropa/prices.json' : ''}">${a.unpriced && !a.cost ? '<span class="sub">no price</span>' : fmtUsd(a.cost) + (a.unpriced ? '*' : '')}</td>
      <td class="n">${a.today_tokens ? fmtTok(a.today_tokens) : '—'}${a.today_cost ? `<div class="sub">${fmtUsd(a.today_cost)}</div>` : ''}</td></tr>`).join('');
    const modelRows = d.models.map((m) => `<tr><td>${esc(m.model)}<div class="sub">${esc(m.cli)}</div></td><td class="n">${fmtTok(m.tokens)}<div class="sub">${fmtTok(m.output)} out</div></td>
      <td class="n">${m.priced ? fmtUsd(m.cost) : `<span class="sub" title="Add this model to ~/.tropa/prices.json">no price</span>`}</td></tr>`).join('');
    const projRows = d.projects.map((p) => `<tr><td><a data-uproject="${esc(p.project)}">${esc(p.project)}</a></td><td class="n">${fmtTok(p.tokens)}</td><td class="n">${p.turns.toLocaleString()}</td><td class="n">${fmtUsd(p.cost)}</td></tr>`).join('');
    const none = !d.agents.length && !T.messages;
    $('#usage').innerHTML = `
      ${d.collecting ? '' : `<div class="u-warn">The host helper gets the usage from the CLI logs on your computer. ${state.host?.connected ? 'This host helper is too old to report it: update tropa and restart it (<code>tropa host stop && tropa host start</code>).' : 'Start it with <code>tropa host start</code>.'}</div>`}
      <div class="u-top">${seg('data-urange', state.usage.range, [[7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '1 year']])}
        <span class="u-note">${d.updated_at ? `updated ${fmtTime(d.updated_at)}` : ''}</span></div>
      <div class="kpis">${kpi('Tokens', fmtTok(T.tokens), `${fmtTok(T.input + T.cache_write)} in · ${fmtTok(T.cache_read)} cached · ${fmtTok(T.output)} out`)}
        ${kpi('API-equivalent cost', fmtUsd(T.cost), T.unpriced_tokens ? `${fmtTok(T.unpriced_tokens)} tokens have no price` : rangeTxt)}
        ${kpi('Agent turns', T.turns.toLocaleString(), rangeTxt)}${kpi('Messages', T.messages.toLocaleString(), all ? 'all rooms' : 'in this room')}</div>
      <div class="u-card"><h4>Daily ${metric === 'cost' ? 'cost' : metric === 'activity' ? 'activity' : 'tokens'}${seg('data-umetric', metric, [['tokens', 'Tokens'], ['cost', 'Cost'], ['activity', 'Activity']])}</h4>${heatmapHtml(d)}</div>
      ${none ? `<div class="u-card u-empty">No usage yet${all ? '' : ' for this project'}. Agents started by tropa are counted from their CLI's own logs about a minute after they work.</div>` : `
      <div class="u-grid">
        <div class="u-card"><h4>By agent <span class="sub" style="color:var(--muted);font-weight:400">· ${rangeTxt}</span></h4><table class="ut"><thead><tr><th>Agent</th><th class="n">Tokens</th><th class="n">Turns</th><th class="n">Cost</th><th class="n">Today</th></tr></thead><tbody>${agentRows || '<tr><td colspan="5" class="sub">No agent usage in this range</td></tr>'}</tbody></table></div>
        <div class="u-card"><h4>By model</h4><table class="ut"><thead><tr><th>Model</th><th class="n">Tokens</th><th class="n">Cost</th></tr></thead><tbody>${modelRows || '<tr><td colspan="3" class="sub">—</td></tr>'}</tbody></table>
          ${all && projRows ? `<h4 style="margin-top:16px">By project</h4><table class="ut"><thead><tr><th>Project</th><th class="n">Tokens</th><th class="n">Turns</th><th class="n">Cost</th></tr></thead><tbody>${projRows}</tbody></table>` : ''}</div>
      </div>`}
      <div class="u-foot">Cost is <b>API-equivalent</b>: tokens × list prices${d.prices_as_of ? ` (as of ${esc(d.prices_as_of)})` : ''}. Subscription plans and Gemini's free Google sign-in do not bill per token. This cost is what the same work costs on the API. Prices live in tropa's <code>host/prices.json</code>; add or override models in <code>~/.tropa/prices.json</code>.
        Counted from each CLI's own logs on your machine (only sessions tropa started); prompts and code never leave it. Days are in ${esc(d.tz || 'local time')}.</div>`;
    const hw = $('#usage .hm-wrap'); if (hw) hw.scrollLeft = hw.scrollWidth;   // newest weeks in view on small screens
  }
  // heatmap tooltip
  document.addEventListener('mouseover', (e) => {
    const c = e.target.closest?.('[data-hday]'); const tip = $('#hmTip');
    if (!c || !state.usage.data) { tip.hidden = true; return; }
    const k = c.dataset.hday, cell = state.usage.data.cells[k];
    const date = new Date(dUTC(k)).toLocaleDateString(undefined, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const top = cell ? Object.entries(cell.agents).sort((a, b) => b[1].tokens - a[1].tokens).slice(0, 4) : [];
    tip.innerHTML = `<b>${esc(date)}</b><br>${cell ? `${fmtTok(cell.tokens)} tokens · ${fmtUsd(cell.cost)} · ${cell.messages} messages · ${cell.turns} turns` : 'No activity'}` +
      top.map(([n, a]) => `<div class="r">@${esc(n)}: ${fmtTok(a.tokens)} tok${a.cost ? ' · ' + fmtUsd(a.cost) : ''}</div>`).join('');
    tip.hidden = false;
    const r = c.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + 'px';
  });

  // ---------- task board ----------
  const TK_COLS = [['todo', 'To do'], ['doing', 'Doing'], ['review', 'Review'], ['qa', 'QA'], ['blocked', 'Blocked'], ['done', 'Done']];
  async function loadTasks(roomId) {
    try { state.tasks[roomId] = await api(`/rooms/${encodeURIComponent(roomId)}/tasks`); } catch { state.tasks[roomId] = []; }
    if (roomId === state.current) { renderHeader(); if (!$('#tasks').hidden) renderTasks(); }
  }
  function teamNames() {
    const t = state.team[state.current] || {};
    return [...new Set([...(t.agents || []), ...state.agents.filter((a) => (a.project || '') === projectOf(state.current)).map((a) => a.name)])].sort();
  }
  function renderTasks() {
    const list = state.tasks[state.current];
    const box = $('#tasks');
    if (!list) { box.innerHTML = '<div class="u-empty">Loading…</div>'; return; }
    const keep = { t: $('#tkTitle')?.value || '', a: $('#tkWho')?.value || '', b: $('#tkBranch')?.value || '' };
    const ago = (ms) => { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
    const byId = new Map(list.map((t) => [t.id, t]));
    const depChips = (t) => {
      if (!t.deps?.length || t.status === 'done') return '';
      const open = t.deps.filter((d) => (t.waits_for || []).includes(d.id));
      if (!open.length) return '';
      return `<div class="deps"><span>${open.every((d) => d.kind === 'contract') ? 'Needs contract of' : 'Waits for'}</span>${open.map((d) =>
        `<span class="dep k-${d.kind} s-${esc(d.status)}" title="#${d.id} ${esc(d.title)} · ${esc(d.status)}${d.kind === 'contract' ? ' · only its contract is needed' : ''}">#${d.id} ${esc(TK_LABEL[d.status] || d.status)}</span>`).join('')}</div>`;
    };
    const unblocks = (t) => (t.unblocks?.length && t.status !== 'done' ? `<div class="unb">Unblocks ${t.unblocks.map((n) => `<b>#${n}</b>`).join(', ')}</div>` : '');
    const card = (t) => `<div class="tk ${t.ready ? 'ready' : ''}" draggable="true" data-tk="${t.id}">
      <div class="ti"><small>#${t.id}</small>${esc(t.title)}</div>
      <div class="meta">${t.assignee ? `<span class="who" style="background:${colorFor(t.assignee)}">@${esc(t.assignee)}</span>` : '<span class="br">unassigned</span>'}${t.ready && t.deps?.length ? '<span class="rdy">Ready</span>' : ''}${t.branch ? `<span class="br" title="${esc(t.branch)}">⑂ ${esc(t.branch)}</span>` : ''}</div>
      ${depChips(t)}${unblocks(t)}
      ${t.note ? `<div class="note">${esc(t.note)}</div>` : ''}
      ${t.description ? `<div class="desc">${esc(t.description.replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').slice(0, 220))}</div>` : ''}
      <div class="foot"><span title="${esc(new Date(t.updated_at).toLocaleString())}${t.updated_by ? ' · by ' + esc(t.updated_by) : ''}">${ago(t.updated_at)}${t.updated_by ? ' · ' + esc(String(t.updated_by).split(' ')[0]) : ''}</span>
        </div></div>`;
    const flow = state.taskTab === 'flow';
    const ready = list.filter((t) => t.ready);
    // next to unlock: waiting cards whose only open dependency is already being worked on
    const next = list.filter((t) => t.status === 'todo' && t.waits_for?.length === 1 && ['doing', 'review', 'qa'].includes(byId.get(t.waits_for[0])?.status));
    const banner = list.some((t) => t.deps?.length) || ready.length ? `<div class="tk-ready">${ready.length
      ? `<b>Ready to start</b>${ready.slice(0, 4).map((t) => `<button type="button" class="lnk" data-opentk="${t.id}">#${t.id} ${esc(t.title)}</button>${t.assignee ? `<span class="who" style="background:${colorFor(t.assignee)}">@${esc(t.assignee)}</span>` : '<span class="br">unassigned</span>'}`).join('')}${ready.length > 4 ? `<span class="mut">+${ready.length - 4} more</span>` : ''}`
      : '<b class="mut">Nothing ready to start</b>'}${next.length ? `<span class="mut">Next to unlock: ${next.slice(0, 3).map((t) => `#${t.id} when #${t.waits_for[0]} is ${t.deps.find((d) => d.id === t.waits_for[0])?.kind === 'contract' ? 'started' : 'done'}`).join(' · ')}</span>` : ''}</div>` : '';
    box.innerHTML = `<div class="tk-top"><div class="seg" role="tablist" aria-label="Task view"><button type="button" role="tab" aria-selected="${!flow}" class="${flow ? '' : 'on'}" data-tktab="board">Board</button><button type="button" role="tab" aria-selected="${flow}" class="${flow ? 'on' : ''}" data-tktab="flow">Flow</button></div>${banner}</div>
      ${flow ? flowHtml(list) : `<form class="tk-add" id="tkAdd"><input class="t" id="tkTitle" placeholder="Add a task, e.g. Login form with validation" value="${esc(keep.t)}">
        <select id="tkWho"><option value="">assign to…</option>${teamNames().map((n) => `<option ${keep.a === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <input class="b" id="tkBranch" placeholder="branch (optional)" value="${esc(keep.b)}" spellcheck="false"><button class="tbtn" type="submit">Add</button></form>
      <div style="font-size:12px;color:var(--muted);margin-top:-4px">Drag a card to another column to move it · click it for its description, dependencies and history.</div>
      <div class="tk-cols">${TK_COLS.map(([v, l]) => { const cs = list.filter((t) => t.status === v);
        return `<div class="tk-col c-${v} ${cs.length ? '' : 'is-empty'}" data-tkcol="${v}"><h5>${l}<span>${cs.length}</span></h5><div class="tk-list">${cs.map(card).join('') || `<div class="tk-empty">${v === 'todo' && !list.length ? 'The lead adds tasks here when it plans (or add one above).' : `Nothing ${v === 'todo' ? 'to do' : v === 'doing' ? 'in progress' : v === 'done' ? 'done yet' : v === 'blocked' ? 'blocked' : `in ${esc(l)}`}`}</div>`}</div></div>`; }).join('')}</div>`}`;
  }
  const TK_LABEL = { todo: 'to do', doing: 'doing', review: 'review', qa: 'QA', blocked: 'blocked', done: 'done' };
  // ---- Flow: one chart per request: who asked, what they asked of whom, the result they expect, who checks it ----
  const DONE_WHEN = /^\s*(?:[-*]\s+)?(?:\*\*|__)?\s*(?:done when|expected(?: result)?|acceptance(?: criteria)?|definition of done|result)\s*(?:\*\*|__)?\s*:\s*(?:\*\*|__)?\s*(.+)$/i;
  function flowParts(t) {   // the instruction (the description minus its "Done when:" line) and the expected result
    let expect = ''; const rest = [];
    for (const l of String(t.description || '').split('\n')) { const m = !expect && l.match(DONE_WHEN); if (m) expect = m[1].replace(/\*\*|__|`/g, '').trim(); else rest.push(l); }
    const ask = rest.join('\n').replace(/^\s*[-*]\s+/gm, '').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim();
    return { ask, expect };
  }
  function flowCheck(t, lead) {   // who checks the result, and where it stands
    const by = t.created_by || lead || '';
    const you = (w) => sameName(w, myName());
    if (state.questions.some((x) => x.task_id === t.id && x.status === 'open')) return { who: myName(), label: 'You decide', st: 'Needs you', c: 'warn' };
    switch (t.status) {
      case 'done': { const w = t.done_by || t.updated_by || by; return { who: w, label: sameName(w, myName()) ? 'You approved it' : sameName(w, t.assignee) ? `${w} finished it` : `${w} approved it`, st: `Done · ${fmtTime(t.done_at || t.updated_at)}`, c: 'ok' }; }
      case 'review': return { who: lead || by, label: you(lead || by) ? 'You review it' : `${lead || by} reviews`, st: `In review · ${agoShort(t.updated_at)}`, c: 'accent' };
      case 'qa': { const qa = teamNames().find((n) => /(^|[-_])(qa|test)/i.test(n)); return { who: qa || lead || by, label: `${qa || 'QA'} tests it`, st: 'In QA', c: 'accent' }; }
      case 'blocked': return { who: by, label: you(by) ? 'You unblock it' : `${by} unblocks it`, st: 'Blocked', c: 'danger' };
      case 'doing': return { who: by, label: you(by) ? 'You check it' : `${by} checks it`, st: `Doing · ${agoShort(t.updated_at)}`, c: 'accent' };
      default: return { who: by, label: you(by) ? 'You check it' : `${by} checks it`, st: t.ready ? 'Ready to start' : `Waits for ${(t.waits_for || []).map((n) => '#' + n).join(', ')}`, c: t.ready ? 'ok' : 'muted' };
    }
  }
  function flowGroups(list, showDone) {
    const groups = new Map();
    for (const t of list) {
      const k = t.request?.id ? 'r' + t.request.id : 'c' + (t.created_by || '').toLowerCase();
      if (!groups.has(k)) groups.set(k, { key: k, req: t.request || null, tasks: [] });
      groups.get(k).tasks.push(t);
    }
    let gs = [...groups.values()];
    for (const g of gs) g.total = g.tasks.length;
    if (!showDone) {   // open requests only, and in them only the unfinished tasks (a request with 200 done cards shows its 3 open ones)
      for (const g of gs) { const open = g.tasks.filter((t) => t.status !== 'done'); g.hidden = g.tasks.length - open.length; g.tasks = open; }
      gs = gs.filter((g) => g.tasks.length);
    }
    gs.sort((a, b) => Math.max(...b.tasks.map((t) => t.updated_at)) - Math.max(...a.tasks.map((t) => t.updated_at)));   // most recent first
    for (const g of gs) {
      const n = new Map(); for (const t of g.tasks) n.set(t.created_by || '', (n.get(t.created_by || '') || 0) + 1);
      g.planner = [...n].sort((a, b) => b[1] - a[1])[0][0];
      // in task order, but a card always below what it waits for
      const ids = new Map(g.tasks.map((t) => [t.id, t])), placed = new Set(), out = [];
      const place = (t, seen = new Set()) => {
        if (placed.has(t.id) || seen.has(t.id)) return; seen.add(t.id);
        for (const x of (t.deps || []).filter((x) => ids.has(x.id)).sort((a, b) => a.id - b.id)) place(ids.get(x.id), seen);
        placed.add(t.id); out.push(t);
      };
      [...g.tasks].sort((a, b) => a.id - b.id).forEach((t) => place(t));
      g.tasks = out;
    }
    return gs;
  }
  function flowGroupHtml(g, lead) {
    const RH = 124, GAP = 40, n = g.tasks.length, H = Math.max(n * RH + (n - 1) * GAP, 170);
    const reqBy = g.req?.sender || '', humanPlanned = !g.planner || sameName(g.planner, reqBy) || (!g.req && sameName(g.planner, myName()));
    const hasPlan = !!g.req && !humanPlanned;
    const insX = g.req && hasPlan ? 370 : 220, IW = 270, expX = insX + IW + 30, EW = 172, dia = expX + EW + 34, stX = dia + 38, W = stX + 140;
    const rowY = (i) => (H - (n * RH + (n - 1) * GAP)) / 2 + i * (RH + GAP);
    const pos = new Map(g.tasks.map((t, i) => [t.id, rowY(i)]));
    const av = (name, size = 18) => `<span class="fw-av" style="width:${size}px;height:${size}px;background:${colorFor(name)}">${esc(avInitials(name))}</span>`;
    const parts = [], paths = [];
    const arrow = (d, cls = '', label = '', lx = 0, ly = 0) => {
      paths.push(`<path class="fw-e ${cls}" d="${d}" marker-end="url(#fwA${cls.includes('dep') ? 'd' : ''})"/>`);
      if (label) { const w = label.length * 6.1 + 14; paths.push(`<rect class="fw-lb" x="${lx - w / 2}" y="${ly - 10}" width="${w}" height="19" rx="9.5"/><text class="fw-lt" x="${lx}" y="${ly + 3.5}" text-anchor="middle">${esc(label)}</text>`); }
    };
    // where it starts: the request, then who planned it
    const midY = H / 2;
    let srcX, srcName;
    if (g.req) {
      const rh = Math.min(H, 190);
      parts.push(`<div class="fw-box fw-req" style="left:0;top:${midY - rh / 2}px;width:190px;height:${rh}px" title="${esc(g.req.content)}">
        <div class="fw-who">${av(reqBy, 22)}<b>${esc(sameName(reqBy, myName()) ? `${reqBy} (you)` : reqBy)}</b><span class="mut">asked · ${esc(fmtTime(g.req.created_at))}</span></div>
        <div class="fw-q">${esc(String(g.req.content).replace(/@[\w.-]+[,:]?\s*/g, '').replace(/[#*_`>]/g, '').trim())}</div></div>`);
      srcX = 190; srcName = reqBy;
      if (hasPlan) {
        const ph = g.hidden ? 124 : 104;   // room for the "done, hidden" line
        parts.push(`<div class="fw-box fw-plan" style="left:226px;top:${midY - ph / 2}px;width:124px;height:${ph}px"><div class="fw-who">${av(g.planner, 22)}<b>${esc(g.planner)}</b></div>
          <div class="fw-s">Planned it: ${g.total} task${g.total === 1 ? '' : 's'}</div>${g.hidden ? `<div class="mut fw-xs">${g.hidden} done, hidden</div>` : ''}</div>`);
        arrow(`M190 ${midY} L224 ${midY}`, '', 'asked', 207, midY - 18);
        srcX = 350; srcName = g.planner;
      }
    } else {
      const ph = g.hidden ? 124 : 104;
      parts.push(`<div class="fw-box fw-plan" style="left:0;top:${midY - ph / 2}px;width:180px;height:${ph}px"><div class="fw-who">${av(g.planner || '?', 22)}<b>${esc(g.planner || 'Someone')}</b></div>
        <div class="fw-s">Added ${g.total} task${g.total === 1 ? '' : 's'}${sameName(g.planner, myName()) ? ' on the board' : ''}</div><div class="mut fw-xs">No request linked</div>${g.hidden ? `<div class="mut fw-xs">${g.hidden} done, hidden</div>` : ''}</div>`);
      srcX = 180; srcName = g.planner;
    }
    g.tasks.forEach((t) => {
      const y = pos.get(t.id), cy = y + RH / 2, { ask, expect } = flowParts(t), ck = flowCheck(t, lead);
      const giver = t.created_by || '?', doer = t.assignee || 'anyone';
      parts.push(`<button type="button" class="fw-box fw-ins s-${t.status}" data-opentk="${t.id}" style="left:${insX}px;top:${y}px;width:${IW}px;height:${RH}px">
        <div class="fw-who sm">${av(giver)}<b>${esc(giver)}</b> asked ${t.assignee ? av(doer) : ''}<b>${esc(doer)}</b>${sameName(giver, doer) ? '<span class="mut">(itself)</span>' : ''}</div>
        <div class="fw-t"><span class="mut">#${t.id}</span> ${esc(t.title)}</div>${ask ? `<div class="fw-a">${esc(ask)}</div>` : ''}${(t.deps || []).length ? `<div class="fw-w">${t.deps.map((x) => x.kind === 'contract' ? `uses #${x.id}'s contract` : `waits for #${x.id}`).join(' · ')}</div>` : ''}</button>`);
      parts.push(`<button type="button" class="fw-box fw-exp ${expect ? '' : 'none'}" data-opentk="${t.id}" style="left:${expX}px;top:${y + 12}px;width:${EW}px;height:${RH - 24}px">
        <div class="fw-h">Expected result</div><div class="fw-x">${expect ? esc(expect) : 'Not written yet: the task has no “Done when:” line'}</div></button>`);
      paths.push(`<path class="fw-dia" d="M${dia} ${cy - 28} L${dia + 28} ${cy} L${dia} ${cy + 28} L${dia - 28} ${cy} Z"/>`);
      parts.push(`<div class="fw-dav" style="left:${dia - 10}px;top:${cy - 10}px">${av(ck.who || '?', 20)}</div>`);
      parts.push(`<div class="fw-st" style="left:${stX}px;top:${cy - 22}px"><div>${esc(ck.label)}</div><span class="fw-chip c-${ck.c}"><i></i>${esc(ck.st)}</span>${t.status === 'blocked' && t.note ? `<div class="mut fw-xs">${esc(t.note.slice(0, 80))}</div>` : ''}</div>`);
      arrow(`M${insX + IW} ${cy} L${expX - 2} ${cy}`);
      arrow(`M${expX + EW} ${cy} L${dia - 30} ${cy}`);
      // the instruction: from whoever gave it
      const from = sameName(giver, srcName) ? null : g.tasks.find((x) => x.id !== t.id && sameName(x.assignee, giver) && pos.get(x.id) < y);
      if (from) {
        const fy = pos.get(from.id) + RH;
        arrow(`M${insX + 24} ${fy} C${insX - 30} ${fy + 20} ${insX - 40} ${cy} ${insX - 2} ${cy}`);
      } else {
        arrow(`M${srcX} ${midY} C${srcX + 20} ${midY} ${insX - 20} ${cy} ${insX - 2} ${cy}`);
      }
      // what it waits for, in this request
      for (const dep of t.deps || []) {   // a line only to the row right above: further up, the card says it
        const di = g.tasks.findIndex((x) => x.id === dep.id), ti = g.tasks.indexOf(t);
        if (di < 0 || ti - di !== 1) continue;
        const dy = pos.get(dep.id) + RH - 12, sx = expX + EW / 2, ex = insX + IW * 0.62;
        arrow(`M${sx} ${dy} C${sx} ${dy + 22} ${ex} ${y - 22} ${ex} ${y - 2}`, 'dep');
      }
    });
    return `<div class="fw" style="width:${W}px;height:${H}px"><svg class="fw-svg" width="${W}" height="${H}" aria-hidden="true"><defs>
      <marker id="fwA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fw-ah"/></marker>
      <marker id="fwAd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="fw-ah dep"/></marker></defs>${paths.join('')}</svg>${parts.join('')}</div>`;
  }
  function flowHtml(list) {
    if (!list.length) return '<div class="u-empty">No tasks yet. When the lead plans your request, each task shows here. You see who asked whom, for what, and the expected result.</div>';
    const showDone = localGet('airc.flowDone') === '1';
    const lead = String(state.team[state.current]?.settings?.lead || '');
    const gs = flowGroups(list, showDone);
    return `<div class="fl-bar"><span class="mut">Read from left to right: who asked, the request, the agent, the expected result and who checks it. Click a box to open the task.</span><span class="sp"></span>
        <label class="mut">Show <select id="flShow"><option value="open" ${showDone ? '' : 'selected'}>Open requests</option><option value="all" ${showDone ? 'selected' : ''}>All, with finished</option></select></label>
        <a class="tbtn" href="/api/rooms/${encodeURIComponent(state.current)}/plan.md" target="_blank" rel="noopener" title="The plan as a Mermaid chart; the watcher keeps docs/PLAN.md in step">PLAN.md</a></div>
      <div class="fl-wrap fw-wrap">${gs.length ? gs.map((g) => flowGroupHtml(g, lead)).join('<hr class="fw-sep">') : '<div class="u-empty">Every request is finished. Show “All, with finished” to see them.</div>'}</div>
      <div class="fl-legend mut"><span><i class="sw"></i>instruction</span><span><i class="sw dash"></i>expected result</span><span><i class="sw dia"></i>who checks it</span><span><i class="sw line"></i>waits for</span></div>`;
  }
  $('#tasks').addEventListener('submit', async (e) => {
    if (e.target.id !== 'tkAdd') return;
    e.preventDefault();
    const title = $('#tkTitle').value.trim(); if (!title) return;
    try { await api(`/rooms/${encodeURIComponent(state.current)}/tasks`, { method: 'POST', body: { title, assignee: $('#tkWho').value, branch: $('#tkBranch').value.trim() } }); $('#tkTitle').value = ''; $('#tkBranch').value = ''; }
    catch (err) { alertInline(err.message); }
  });
  $('#tasks').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tktab]');
    if (tab) { state.taskTab = tab.dataset.tktab; localSet('airc.taskTab', state.taskTab); renderTasks(); return; }
    const o = e.target.closest('[data-opentk]');
    if (o) { openTask(Number(o.dataset.opentk)); return; }
  });
  $('#tasks').addEventListener('keydown', (e) => {
    const o = e.target.closest?.('g[data-opentk]');
    if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openTask(Number(o.dataset.opentk)); }
  });
  $('#tasks').addEventListener('click', (e) => {
    if (e.target.closest('select, button, input, a')) return;
    const c = e.target.closest('[data-tk]'); if (c) openTask(Number(c.dataset.tk));
  });
  const td = { id: 0, task: null };
  async function openTask(id) {
    let t; try { t = await api(`/tasks/${id}`); } catch (err) { alertInline(err.message); return; }
    td.id = id; td.task = t;
    $('#tdTitle').value = t.title;
    $('#tdStatus').innerHTML = TK_COLS.map(([v, l]) => `<option value="${v}" ${t.status === v ? 'selected' : ''}>${l}</option>`).join('');
    const names = [...new Set([...teamNames(), t.assignee].filter(Boolean))];
    $('#tdWho').innerHTML = `<option value="">unassigned</option>` + names.map((n) => `<option ${n === t.assignee ? 'selected' : ''}>${esc(n)}</option>`).join('');
    $('#tdBranch').value = t.branch || ''; $('#tdNote').value = t.note || ''; $('#tdDesc').value = t.description || '';
    td.deps = (t.deps || []).map((d) => ({ id: d.id, kind: d.kind })); td.deps0 = JSON.stringify(td.deps);
    tdShowDesc(false); $('#tdErr').textContent = ''; tdRenderDeps();
    const when = (ms) => new Date(ms).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const evText = (e) => e.field === 'created' ? `created it (${esc(e.new)})` : e.field === 'description' ? 'edited the description'
      : `${e.field}: ${e.old ? `<s>${esc(e.old)}</s> → ` : ''}<b>${esc(e.new || '—')}</b>`;
    $('#tdEvents').innerHTML = t.events.slice().reverse().map((e) => `<div class="td-ev"><b>${esc(String(e.by || '?').split(' ')[0])}</b> ${evText(e)}<br><small>${when(e.at)}${/from message #(\d+)/.test(e.by) ? ` · from message #${e.by.match(/#(\d+)/)[1]}` : ''}</small></div>`).join('') || '<div class="td-ev"><small>No changes yet.</small></div>';
    $('#tdMsgs').innerHTML = t.messages.map((m) => `<div class="td-msg" data-gomsg="${m.id}"><b>${esc(m.sender)}</b> <small>#${m.id} · ${when(m.created_at)}</small><div class="c">${esc(m.content.replace(/\s+/g, ' '))}</div></div>`).join('')
      || `<div class="td-ev"><small>No messages mention #${t.id}${t.branch ? ' or ' + esc(t.branch) : ''} yet.</small></div>`;
    $('#taskDlg').showModal();
  }
  function tdRenderDeps() {
    const list = state.tasks[state.current] || [];
    const byId = new Map(list.map((x) => [x.id, x]));
    const me = byId.get(td.id) || td.task || {};
    $('#tdDeps').innerHTML = td.deps.map((d) => { const x = byId.get(d.id);
      return `<span class="dchip k-${d.kind}"><span>#${d.id} ${esc(x ? x.title : '(deleted)')} <small>${esc(x ? TK_LABEL[x.status] || x.status : '')}</small></span>
        <button type="button" class="lnk" data-depkind="${d.id}" title="Switch between waiting until it is done and needing only its contract">${d.kind === 'contract' ? 'contract only' : 'until done'}</button>
        <button type="button" class="x" data-depdel="${d.id}" aria-label="Remove #${d.id}">×</button></span>`; }).join('') || '<span class="mut" style="font-size:12.5px">Nothing: it can start any time.</span>';
    const taken = new Set([td.id, ...td.deps.map((d) => d.id)]);
    $('#tdDepPick').innerHTML = '<option value="">Add a task it waits for…</option>' + list.filter((x) => !taken.has(x.id)).map((x) => `<option value="${x.id}">#${x.id} ${esc(x.title)} (${esc(TK_LABEL[x.status] || x.status)})</option>`).join('');
    const ub = me.unblocks || [];
    $('#tdUnb').innerHTML = ub.length ? `Unblocks ${ub.map((n) => `<b>#${n}</b> ${esc(byId.get(n)?.title || '')}`).join(', ')}` : '';
  }
  $('#tdDepAdd').addEventListener('click', () => {
    const id = Number($('#tdDepPick').value); if (!id) return;
    td.deps.push({ id, kind: $('#tdDepKind').value }); td.deps.sort((a, b) => a.id - b.id); tdRenderDeps();
  });
  $('#tdDeps').addEventListener('click', (e) => {
    const k = e.target.closest('[data-depkind]'), x = e.target.closest('[data-depdel]');
    if (k) { const d = td.deps.find((y) => y.id === Number(k.dataset.depkind)); if (d) d.kind = d.kind === 'contract' ? 'merge' : 'contract'; tdRenderDeps(); }
    if (x) { td.deps = td.deps.filter((y) => y.id !== Number(x.dataset.depdel)); tdRenderDeps(); }
  });
  function tdShowDesc(edit) {
    $('#tdDesc').hidden = !edit; $('#tdDescView').hidden = edit;
    $('#tdEdit').textContent = edit ? 'Preview' : 'Edit';
    const d = $('#tdDesc').value.trim();
    $('#tdDescView').className = 'td-desc body' + (d ? '' : ' empty');
    $('#tdDescView').innerHTML = d ? md(d) : 'No description yet. Agents add one when they create a task; you can write one too.';
    if (edit) $('#tdDesc').focus();
  }
  $('#tdEdit').addEventListener('click', () => tdShowDesc($('#tdDesc').hidden));
  $('#tdDescView').addEventListener('dblclick', () => tdShowDesc(true));
  $('#tdClose').addEventListener('click', () => $('#taskDlg').close());
  $('#tdDelete').addEventListener('click', async () => {
    if (!confirm(`Delete task #${td.id}?`)) return;
    try { await api(`/tasks/${td.id}`, { method: 'DELETE' }); $('#taskDlg').close(); } catch (err) { $('#tdErr').textContent = err.message; }
  });
  $('#tdMsgs').addEventListener('click', async (e) => {
    const m = e.target.closest('[data-gomsg]'); if (!m) return;
    $('#taskDlg').close(); state.view = 'chat'; localSet('airc.view', 'chat'); await applyView(); renderMessages({ bottom: true });
    const el = document.getElementById('m' + m.dataset.gomsg);
    if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } else infoInline(`Message #${m.dataset.gomsg} is further back: scroll up or search for it.`);
  });
  $('#taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const t = td.task; if (!t) return;
    const next = { title: $('#tdTitle').value.trim(), status: $('#tdStatus').value, assignee: $('#tdWho').value, branch: $('#tdBranch').value.trim(),
      note: $('#tdNote').value.trim(), description: $('#tdDesc').value };
    const patch = Object.fromEntries(Object.entries(next).filter(([k, v]) => (t[k] || '') !== v));
    if (JSON.stringify(td.deps) !== td.deps0) { patch.depends_on = td.deps.filter((d) => d.kind === 'merge').map((d) => d.id); patch.contract_from = td.deps.filter((d) => d.kind === 'contract').map((d) => d.id); }
    if (!next.title) { $('#tdErr').textContent = 'The task needs a title.'; return; }
    if (!Object.keys(patch).length) { $('#taskDlg').close(); return; }
    $('#tdSave').disabled = true;
    try { await api(`/tasks/${t.id}`, { method: 'PATCH', body: patch }); $('#taskDlg').close(); }
    catch (err) { $('#tdErr').textContent = err.message; }
    finally { $('#tdSave').disabled = false; }
  });
  $('#tasks').addEventListener('change', (e) => {
    if (e.target.id === 'flShow') { localSet('airc.flowDone', e.target.value === 'all' ? '1' : '0'); renderTasks(); return; }
    const s = e.target.closest('[data-tkmove]');
    if (s) api(`/tasks/${s.dataset.tkmove}`, { method: 'PATCH', body: { status: s.value } }).catch((err) => alertInline(err.message));
  });
  $('#tasks').addEventListener('dragstart', (e) => { const c = e.target.closest('[data-tk]'); if (c) e.dataTransfer.setData('text/plain', c.dataset.tk); });
  $('#tasks').addEventListener('dragover', (e) => { const col = e.target.closest('[data-tkcol]'); if (col) { e.preventDefault(); document.querySelectorAll('.tk-col.over').forEach((x) => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
  $('#tasks').addEventListener('dragleave', (e) => { const col = e.target.closest('[data-tkcol]'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('over'); });
  $('#tasks').addEventListener('drop', (e) => {
    const col = e.target.closest('[data-tkcol]'); if (!col) return;
    e.preventDefault(); col.classList.remove('over');
    const id = e.dataTransfer.getData('text/plain');
    if (id) api(`/tasks/${id}`, { method: 'PATCH', body: { status: col.dataset.tkcol } }).catch((err) => alertInline(err.message));
  });

  // ---------- switch a running agent's model ----------
  const TOOL_OF = { 'claude code': 'claude', codex: 'codex', opencode: 'opencode', 'qwen code': 'qwen', 'gemini cli': 'gemini', gemini: 'gemini', 'antigravity cli': 'agy' };
  const mdl = { agent: '', tool: 'claude', model: '' };
  function mdRender(reset) {
    const runs = $('#mdRuns').value;
    $('#mdRuns').querySelector('[value=ollama]').disabled = cloudOnly(mdl.tool) || !localModels(mdl.tool).length;
    $('#mdRuns').querySelector('[value=openrouter]').disabled = cloudOnly(mdl.tool);
    $('#mdRuns').querySelector('[value=openrouter]').textContent = orModels(mdl.tool).length ? 'OpenRouter' : 'OpenRouter · set up…';
    $('#mdModel').setAttribute('list', listFor(mdl.tool, runs));
    $('#mdModel').placeholder = hintFor(mdl.tool, runs);
    if (reset) $('#mdModel').value = runs === runsOf(mdl.model) ? mdl.model : defaultFor(mdl.tool, runs);
    const next = $('#mdModel').value.trim();
    $('#mdHow').textContent = mdl.tool === 'claude' && runsOf(next) === 'cloud' && runsOf(mdl.model) === 'cloud'
      ? 'Claude Code switches live with /model: same session, nothing restarts.'
      : 'The agent restarts with the new model and resumes its conversation.';
  }
  async function openModelSwitch(name) {
    try { state.host = await api('/host'); } catch {}
    fillModelLists();
    const a = state.agents.find((x) => x.name.toLowerCase() === name.toLowerCase()) || {};
    mdl.agent = name; mdl.tool = TOOL_OF[String(a.provider || '').toLowerCase()] || 'claude'; mdl.model = a.model || '';
    $('#mdTitle').textContent = `Switch @${name}'s model`;
    $('#mdNow').textContent = `Now: ${a.provider || mdl.tool} · ${mdl.model || 'CLI default'}`;
    $('#mdRuns').value = runsOf(mdl.model); $('#mdErr').textContent = '';
    mdRender(false); $('#mdModel').value = '';
    $('#modelDlg').showModal(); $('#mdModel').focus();
  }
  $('#mdRuns').addEventListener('change', () => {
    if ($('#mdRuns').value === 'openrouter' && !orModels(mdl.tool).length) { $('#mdRuns').value = runsOf(mdl.model) === 'openrouter' ? 'cloud' : runsOf(mdl.model); openOr(); return; }
    mdRender(true);
  });
  $('#mdModel').addEventListener('input', () => mdRender(false));
  $('#mdCancel').addEventListener('click', () => $('#modelDlg').close());
  $('#modelForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const model = fullModel(mdl.tool, $('#mdModel').value);
    if (!model || model === 'openrouter/') { $('#mdErr').textContent = 'Pick or type a model id.'; return; }
    if (model === mdl.model) { $('#modelDlg').close(); return; }
    $('#mdGo').disabled = true;
    try {
      await api(`/rooms/${encodeURIComponent(state.current)}/agents/${encodeURIComponent(mdl.agent)}/model`, { method: 'POST',
        body: { model, when: document.querySelector('[name=mdWhen]:checked').value } });
      $('#modelDlg').close(); infoInline(`Switching @${mdl.agent} to ${model}…`);
    } catch (err) { $('#mdErr').textContent = err.message; }
    finally { $('#mdGo').disabled = false; }
  });

  // ---------- add an agent to a running project ----------
  const aa = { tool: 'claude' };
  function aaRender(resetModel) {
    const clis = state.host?.clis || [];
    $('#aaTool').innerHTML = cliOptions(aa.tool, clis);
    $('#aaRuns').querySelector('[value=ollama]').disabled = cloudOnly(aa.tool) || !localModels(aa.tool).length;
    $('#aaRuns').querySelector('[value=openrouter]').disabled = cloudOnly(aa.tool);
    $('#aaRuns').querySelector('[value=openrouter]').textContent = orModels(aa.tool).length ? 'OpenRouter' : 'OpenRouter · set up…';
    if ($('#aaRuns').selectedOptions[0]?.disabled) $('#aaRuns').value = 'cloud';
    const runs = $('#aaRuns').value;
    $('#aaModel').setAttribute('list', listFor(aa.tool, runs));
    $('#aaModel').placeholder = hintFor(aa.tool, runs);
    if (resetModel) $('#aaModel').value = defaultFor(aa.tool, runs);
    const canCloud = aa.tool === 'claude' && runs === 'cloud';
    $('#aaWhereRow').hidden = !canCloud;
    if (!canCloud) $('#aaWhere').value = 'local';
    $('#aaWhereHelp').hidden = $('#aaWhere').value !== 'cloud';
  }
  $('#aaWhere').addEventListener('change', () => aaRender(false));
  async function openAddAgent(fromReq) {
    try { state.host = await api('/host'); } catch { state.host = { connected: false }; }
    fillModelLists();
    const slug = projectOf(state.current);
    $('#aaTitle').textContent = `Add an agent to ${slug}`;
    $('#aaErr').innerHTML = state.host.connected ? '' : helperOff('agents cannot be added right now');
    $('#aaName').value = ''; $('#aaRole').value = ''; $('#aaInstr').value = ''; $('#aaStart').checked = true; $('#aaWhere').value = 'local';
    aa.tool = (state.host.clis || []).includes('claude') || !(state.host.clis || []).length ? 'claude' : state.host.clis[0];
    aa.req = fromReq?.status === 'requested' ? fromReq : null;
    aa.clone = fromReq?.clone || aa.req?.agent?.clone_of || '';
    const srcOf = (n) => state.agents.find((x) => x.name.toLowerCase() === String(n).toLowerCase()) || {};
    const toolOf = (n) => TOOL_OF[String(srcOf(n).provider || '').toLowerCase()] || aa.tool;
    $('#aaInstr').placeholder = aa.clone ? `empty = the same instructions as @${aa.clone}` : '';
    if (fromReq?.clone) {   // a copy of a teammate: its CLI, model and role, under a new name
      const src = srcOf(aa.clone), taken = new Set([...state.agents.map((x) => x.name), ...(state.team[state.current]?.agents || [])].map((x) => x.toLowerCase()));
      const stem = aa.clone.replace(/-\d+$/, ''); let i = 2; while (taken.has(`${stem}-${i}`.toLowerCase())) i++;
      aa.tool = toolOf(aa.clone); $('#aaName').value = `${stem}-${i}`; $('#aaRole').value = src.description || '';
      $('#aaTitle').textContent = `Clone @${aa.clone}`;
      $('#aaRuns').value = runsOf(src.model); aaRender(false); $('#aaModel').value = src.model || '';
    } else if (aa.req) {   // the lead's request, to adjust before adding
      const r = aa.req.agent;
      aa.tool = r.tool || toolOf(r.clone_of); $('#aaName').value = r.name; $('#aaRole').value = r.role || ''; $('#aaInstr').value = r.instruction || '';
      $('#aaTitle').textContent = `Add @${r.name} (asked by @${aa.req.by})`;
      $('#aaRuns').value = runsOf(r.model); aaRender(false); $('#aaModel').value = r.model || '';
    } else { $('#aaRuns').value = 'cloud'; aaRender(true); }
    $('#addAgentDlg').showModal(); $('#aaName').focus();
  }
  $('#aaTool').addEventListener('change', (e) => { aa.tool = e.target.value; aaRender(true); });
  $('#aaRuns').addEventListener('change', () => {
    if ($('#aaRuns').value === 'openrouter' && !orModels(aa.tool).length) { $('#aaRuns').value = 'cloud'; aaRender(true); openOr(); return; }
    aaRender(true);
  });
  $('#aaName').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/[^A-Za-z0-9._-]/g, ''); });
  $('#aaCancel').addEventListener('click', () => $('#addAgentDlg').close());
  $('#addAgentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#aaName').value.trim();
    if (!name) { $('#aaErr').textContent = 'Give the agent a name; it becomes its @mention.'; return; }
    if ($('#aaModel').value.trim() === 'openrouter/') { $('#aaErr').textContent = 'Pick an OpenRouter model (openrouter/author/model).'; return; }
    $('#aaGo').disabled = true; $('#aaErr').textContent = '';
    try {
      const body = { name, tool: aa.tool, model: fullModel(aa.tool, $('#aaModel').value), role: $('#aaRole').value.trim(), instruction: $('#aaInstr').value.trim(), ...(aa.clone ? { clone_of: aa.clone } : {}),
        ...(!$('#aaWhereRow').hidden && $('#aaWhere').value === 'cloud' ? { where: 'cloud' } : {}) };
      if (aa.req && aa.req.agent.name.toLowerCase() === name.toLowerCase()) await api(`/agent-requests/${aa.req.id}/approve`, { method: 'POST', body });
      else await api(`/projects/${encodeURIComponent(projectOf(state.current))}/agents`, { method: 'POST', body: { ...body, start: $('#aaStart').checked } });
      $('#addAgentDlg').close(); infoInline(`Adding @${name}… progress shows in the room.`);
    } catch (err) { $('#aaErr').textContent = err.message; }
    finally { $('#aaGo').disabled = false; }
  });

  // ---------- public links (ngrok, optional) ----------
  /** Ports this room's apps listen on, best guess first: the team's Docker containers, then its dev servers, then
   *  localhost ports mentioned in the chat (newest first; teams say where they put things). [{ port, label }] */
  function appPorts(room) {
    const act = state.team[room]?.activity || {}, out = new Map(), skip = new Set([Number(location.port) || 0, 4040]);
    const add = (port, label) => { if (!skip.has(port) && !out.has(port)) out.set(port, label); };
    for (const c of act.containers || []) for (const p of c.ports) add(p, `Docker · ${c.service || c.name}`);
    for (const x of act.procs || []) for (const p of x.ports) add(p, `${x.cmd}${x.agent ? ` · ${x.agent}` : ''}`);
    const msgs = [...(state.messages.get(room) || [])].reverse().slice(0, 400);
    for (const m of msgs) for (const h of String(m.content).matchAll(/\b(?:localhost|127\.0\.0\.1|0\.0\.0\.0)[:](\d{2,5})\b/g)) {
      const p = Number(h[1]); if (p > 0 && p < 65536) add(p, `mentioned by ${m.sender_kind === 'system' ? 'TropaAI' : m.sender}, ${((x) => (/now/.test(x) ? x : `${x} ago`))(agoShort(m.created_at))}`);
    }
    return [...out].map(([port, label]) => ({ port, label }));
  }
  const appRows = (room) => {   // Docker apps for the side panels: name, image, and each port with Open and Share
    const cs = state.team[room]?.activity?.containers || [];
    return cs.map((c) => `<div class="sp-row"><span class="dotx" aria-hidden="true"></span><div class="bd"><div class="t" style="font-weight:500;font-size:13.5px;overflow-wrap:anywhere">${esc(c.service || c.name)} <span class="mut" style="font-weight:400">· Docker</span></div>
      <div class="s">${esc([c.image, c.status].filter(Boolean).join(' · '))}${c.ports.map((p) => ` · <a href="${esc(previewUrl(p))}" target="_blank" rel="noopener">Open :${p}</a> <button type="button" class="linkbtn" data-share-port="${p}" style="margin:0">Share</button>`).join('')}</div></div></div>`).join('');
  };
  function renderShare() {
    const h = state.host || {}, n = h.ngrok || {};
    const mine = state.shares.filter((x) => x.room_id === state.current && ['requested', 'starting', 'online', 'stopping'].includes(x.status)).sort((a, b) => b.id - a.id);
    const list = mine.length ? `<div class="sh-list">${mine.map((x) => `<div class="sh-item"><span class="sh-st ${x.status}">${x.status === 'requested' ? 'needs OK' : x.status}</span>
      <span class="u">${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener" title="${esc(x.url)}">${esc(x.url.replace(/^https:\/\//, ''))}</a>` : `<b>port ${x.port}</b>`}<small>→ localhost:${x.port}${x.by && x.by !== state.human ? ` · @${esc(x.by)}` : ''}${x.expires_at ? ` · until ${new Date(x.expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : x.status === 'online' && !x.hours ? ' · until stopped' : ''}</small></span>
      ${x.url ? `<button type="button" data-copy-url="${esc(x.url)}">Copy</button>` : ''}
      ${x.status === 'requested' ? `<button type="button" class="ok" data-share-approve="${x.id}">Approve</button><button type="button" data-share-deny="${x.id}">Deny</button>` : x.status === 'stopping' ? '' : `<button type="button" data-share-stop="${x.id}">Stop</button>`}</div>`).join('')}</div>` : '';
    let form = '';
    if (!h.connected) form = `<div class="sh-note warn">${helperOff('links cannot be opened from the chat')}</div>`;
    else if (!n.installed) form = `<div class="sh-note warn"><b>ngrok is optional and not installed.</b> To share links to apps running on your machine:<br>1. Install it: <code>brew install ngrok</code> (macOS) or see <a href="https://ngrok.com/download" target="_blank" rel="noopener">ngrok.com/download</a><br>2. Add your free token once: <code>ngrok config add-authtoken &lt;token&gt;</code> (<a href="https://dashboard.ngrok.com/get-started/your-authtoken" target="_blank" rel="noopener">get it here</a>)<br>Then reopen this dialog.</div>`;
    else if (!n.authed) form = `<div class="sh-note warn"><b>ngrok needs your token once.</b> Run <code>ngrok config add-authtoken &lt;token&gt;</code> (free at <a href="https://dashboard.ngrok.com/get-started/your-authtoken" target="_blank" rel="noopener">dashboard.ngrok.com</a>), then reopen this dialog.</div>`;
    else form = `${(() => { const ps = appPorts(state.current); if (!ps.length) return '';
        const cur = Number($('#sharePort')?.value || share.port || ps[0].port);
        return `<label class="f">Your team's apps</label><div class="sh-ports" role="radiogroup" aria-label="Port to share">${ps.slice(0, 6).map((x) => `<button type="button" class="sh-port${x.port === cur ? ' on' : ''}" role="radio" aria-checked="${x.port === cur}" data-pick-port="${x.port}"><b>:${x.port}</b><span>${esc(x.label)}</span></button>`).join('')}</div>`; })()}
      <div class="sh-row"><div><label class="f" for="sharePort">Local port <small>or type another</small></label><input id="sharePort" inputmode="numeric" placeholder="3000" value="${esc($('#sharePort')?.value || share.port || appPorts(state.current)[0]?.port || '')}"></div>
        <div><label class="f" for="shareHours">Close after</label><select id="shareHours"><option value="1">1 hour</option><option value="4" selected>4 hours</option><option value="8">8 hours</option><option value="24">24 hours</option><option value="0">When I stop it</option></select></div></div>
      <div class="sh-note warn">Anyone with the link can open the app, with no password. Share development data only, and stop the link when you are done.</div>
      <div class="sh-note">Runs <code>ngrok http PORT</code> on your machine (ngrok ${esc(n.version || '')}); the link is posted in this room. Agents can ask for one with <code>request_share</code>; you approve it here or in the chat. Vite dev servers need <code>server.allowedHosts: ['.ngrok-free.app']</code>.</div>`;
    $('#shareBody').innerHTML = (list ? `<label class="f">Open in this project</label>${list}` : '') + form;
    $('#shareGo').hidden = !(h.connected && n.installed && n.authed);
  }
  const share = { port: 0 };   // a port picked in the side panel's Share button
  document.addEventListener('click', (e) => {
    const pk = e.target.closest('[data-pick-port]');
    if (pk) { $('#sharePort').value = pk.dataset.pickPort; document.querySelectorAll('.sh-port').forEach((b) => { const on = b === pk; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); }); return; }
    const sp = e.target.closest('[data-share-port]');
    if (sp) { e.preventDefault(); share.port = Number(sp.dataset.sharePort); if ($('#sharePort')) $('#sharePort').value = sp.dataset.sharePort; openShare(); }
  });
  async function openShare() {
    try { state.host = await api('/host'); } catch { state.host = { connected: false }; }
    $('#shareErr').textContent = ''; renderShare(); $('#shareDlg').showModal(); share.port = 0;
  }
  $('#shareGo').addEventListener('click', async () => {
    const port = Number($('#sharePort')?.value);
    $('#shareErr').textContent = '';
    if (!Number.isInteger(port) || port < 1 || port > 65535) { $('#shareErr').textContent = 'Enter the port your app listens on, e.g. 3000.'; return; }
    $('#shareGo').disabled = true;
    try { await api(`/rooms/${encodeURIComponent(state.current)}/shares`, { method: 'POST', body: { port, hours: Number($('#shareHours').value) } }); renderShare(); }
    catch (err) { $('#shareErr').textContent = err.message; }
    finally { $('#shareGo').disabled = false; }
  });

  // ---------- Connect Claude Desktop: the host helper writes the app's settings file, so nobody edits JSON ----------
  const desk = { room: '', st: null };
  const deskDefault = () => `${String(myName() || 'me').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) || 'me'}-desktop`;
  const deskQuit = (p) => (p === 'mac' ? 'Quit Claude Desktop completely: click it, then press <b>Cmd+Q</b>.'
    : 'Quit Claude Desktop completely: right-click the Claude icon by the clock (it may be under the <b>^</b> arrow) and choose <b>Quit</b>. Closing the window is not enough.');
  function renderDesktop() {
    const st = desk.st, b = $('#deskBody'), on = st?.ok && st.agent;
    $('#deskGo').hidden = true; $('#deskOff').hidden = !on; $('#deskGo').textContent = 'Connect';
    if (!st) { b.innerHTML = '<div class="or-status">Checking Claude Desktop on this computer…</div>'; return; }
    if (st.offline) { b.innerHTML = `<div class="or-status">TropaAI's helper is not running, so it cannot reach Claude Desktop. Start TropaAI again (the <b>TropaAI</b> shortcut, or <code>tropa start</code>), then try again.</div>`; return; }
    if (!st.platform) { b.innerHTML = `<div class="or-status">${esc(st.note || 'Claude Desktop runs on Windows and macOS.')}</div><p class="mut">Address for other apps: <code>${esc(st.url || '')}</code></p>`; return; }
    if (!st.ok) { b.innerHTML = `<div class="or-status">${esc(st.error || 'Something went wrong.')}</div>`; return; }
    if (!st.installed) {
      b.innerHTML = `<div class="or-status">Claude Desktop is not installed on this computer${st.platform === 'windows' ? ' for your Windows user' : ''} yet.</div>
        <ol><li>Install it from <a href="https://claude.ai/download" target="_blank" rel="noopener">claude.ai/download ↗</a> and sign in.</li><li>Open it once, then come back here and click <b>Check again</b>.</li></ol>`;
      $('#deskGo').hidden = false; $('#deskGo').textContent = 'Check again'; $('#deskGo').dataset.act = 'status'; return;
    }
    const files = (st.files || []).map((f) => `<code>${esc(f)}</code>`).join('<br>');
    if (on) {
      b.innerHTML = `<div class="or-status"><span class="ok">Connected</span> as <b>@${esc(st.agent)}</b> in this project.</div>
        <ol><li>${deskQuit(st.platform)}</li><li>Open Claude Desktop again. The first time, it may take a minute to get ready.</li>
        <li>Ask it, for example:<span class="try">Check the ${esc(projectOf(desk.room))} room on tropa and catch me up.</span></li>
        <li>Then ask it to post for you: <i>"Tell the lead I approve the plan."</i> The team sees it as a message from @${esc(st.agent)}.</li></ol>
        <p class="mut">It reads the room when you ask; it is not woken like the team. Settings file (a backup of the old one is kept next to it):<br>${files}</p>`;
      return;
    }
    b.innerHTML = `<label class="f" for="deskName">Name in the chat</label>
      <input id="deskName" autocomplete="off" spellcheck="false" value="${esc(st.lastAgent || deskDefault())}" maxlength="40">
      <p class="mut">How Claude Desktop shows up in this room, e.g. <i>${esc(deskDefault())}</i>. Letters, numbers and dashes.</p>
      <p class="mut">TropaAI adds this project to Claude Desktop's settings and keeps everything already there. A backup is saved first.</p>`;
    $('#deskGo').hidden = false; $('#deskGo').dataset.act = 'connect';
  }
  async function deskCall(action, extra = {}) {
    return api(`/rooms/${encodeURIComponent(desk.room)}/claude-desktop`, { method: 'POST', body: { action, ...extra } });
  }
  async function openDesktop() {
    desk.room = state.current; desk.st = null; $('#deskErr').textContent = ''; renderDesktop(); $('#deskDlg').showModal();
    try { desk.st = await deskCall('status'); }
    catch (err) { desk.st = /host helper/i.test(err.message) ? { offline: true } : { ok: false, platform: 'x', error: err.message }; }
    renderDesktop(); $('#deskName')?.focus();
  }
  $('#deskForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#deskErr').textContent = '';
    const act = $('#deskGo').dataset.act, go = $('#deskGo'); go.disabled = true;
    try {
      if (act === 'status') desk.st = await deskCall('status');
      else {
        const agent = ($('#deskName')?.value || '').trim().replace(/^@/, '');
        const r = await deskCall('connect', { agent, current: desk.st?.agent || '' });
        if (!r.ok) { $('#deskErr').textContent = r.error || 'Could not connect.'; return; }
        desk.st = { ...desk.st, agent: r.agent, files: r.files?.length ? r.files : desk.st.files };
      }
      renderDesktop();
    } catch (err) { $('#deskErr').textContent = err.message; }
    finally { go.disabled = false; }
  });
  $('#deskOff').addEventListener('click', async () => {
    $('#deskErr').textContent = '';
    try {
      const r = await deskCall('disconnect');
      if (!r.ok) { $('#deskErr').textContent = r.error || 'Could not disconnect.'; return; }
      desk.st = { ...desk.st, lastAgent: desk.st.agent, agent: '' }; renderDesktop();
      $('#deskErr').textContent = ''; infoInline('Claude Desktop is disconnected from this project. Quit and reopen it to finish.');
    } catch (err) { $('#deskErr').textContent = err.message; }
  });
  $('#deskClose').addEventListener('click', () => $('#deskDlg').close());
  // ---------- Tools for a team: hosted MCP servers (Notion, Linear…) given to agents, changed here, no file editing ----------
  const tl = { room: '', data: null, tools: [], busy: false };
  const toolWho = (t) => (t.agents === '*' ? '*' : (t.agents || []).join(','));
  function renderTools() {
    const b = $('#toolsBody'), d = tl.data;
    if (!d) { b.innerHTML = '<div class="or-status">Loading the tools…</div>'; $('#toolsSave').hidden = true; return; }
    if (d.error) { b.innerHTML = `<div class="or-status">${esc(d.error)}</div>`; $('#toolsSave').hidden = true; return; }
    $('#toolsSave').hidden = false;
    const agents = d.agents || [], saved = new Set((d.tools || []).map((t) => t.id));
    const whoSel = (t, i) => {
      const cur = toolWho(t), opts = [['*', 'Everyone'], ...agents.map((a) => [a.name, a.name])];
      if (cur && !opts.some(([v]) => v === cur)) opts.push([cur, `${cur.split(',').length} agents`]);
      return `<select data-tool-who="${i}" aria-label="Who gets it">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    };
    const row = (t, i, name, summary) => {
      const on = !!t.on;
      return `<div class="tl-row${on ? ' on' : ''}"><label class="tl-name"><input type="checkbox" data-tool-on="${i}" ${on ? 'checked' : ''}> <b>${esc(name)}</b></label>
        <div class="tl-sum">${esc(summary)}${t.custom ? ` <code>${esc(t.url)}</code>` : ''}</div>
        ${on ? `<div class="tl-ctl">${whoSel(t, i)}<label class="ts-check" title="Off: agents use it without asking you first"><input type="checkbox" data-tool-ask="${i}" ${t.trusted ? '' : 'checked'}> Ask me before each use</label>
          ${saved.has(t.id) ? `<button type="button" class="linkbtn" data-tool-signin="${esc(t.id)}">Sign in</button>` : '<span class="mut">Save first, then sign in</span>'}
          ${t.custom ? `<button type="button" class="linkbtn" data-tool-del="${i}">Remove</button>` : ''}</div>` : ''}</div>`;
    };
    const cat = new Map((d.catalog || []).map((c) => [c.id, c]));
    b.innerHTML = `<div class="tl-list">${tl.tools.map((t, i) => { const c = cat.get(t.id); return row(t, i, c?.name || t.name || t.id, c?.summary || (t.custom ? 'A tool you added.' : '')); }).join('')}</div>
      <details class="tl-add"><summary>Add another tool by its address</summary>
        <p class="mut">The service's help pages give the address of its MCP server (it starts with https://). Only add services you trust: agents act with your account.</p>
        <div class="tl-addrow"><input id="tlName" placeholder="Name, e.g. Asana" maxlength="60" autocomplete="off"><input id="tlUrl" placeholder="https://…/mcp" maxlength="400" autocomplete="off" spellcheck="false"><button type="button" id="tlAdd">Add</button></div></details>
      <p class="mut tl-gmail"><b>Gmail, Google Drive or Calendar?</b> Use the connectors of your claude.ai account: <button type="button" class="linkbtn" data-tool-connectors>Settings → Claude accounts → Your Claude sign-in</button>. Claude agents then get every connector you added at claude.ai.</p>
      ${agents.some((a) => a.tool !== 'claude') ? '<p class="mut">Agents on other CLIs (Codex, Gemini…) get the tools too. To sign them in, open their screen in ▦ Team and type <code>/mcp</code>.</p>' : ''}`;
  }
  async function openTools(room = state.current) {
    tl.room = room; tl.data = null; tl.tools = []; $('#toolsErr').textContent = ''; renderTools(); $('#toolsDlg').showModal();
    try {
      const d = await api(`/rooms/${encodeURIComponent(room)}/tools`);
      tl.data = d.ok === false ? { error: d.error || 'The tools could not be loaded.' } : d;
      if (d.ok !== false) {
        const have = new Map((d.tools || []).map((t) => [t.id, t]));
        tl.tools = [...(d.catalog || []).map((c) => ({ ...(have.get(c.id) || { id: c.id, agents: '*', params: {} }), on: have.has(c.id) })),
          ...(d.tools || []).filter((t) => t.custom).map((t) => ({ ...t, on: true }))];
      }
    } catch (err) { tl.data = { error: err.message }; }
    if (tl.room === room) renderTools();
  }
  $('#toolsBody').addEventListener('change', (e) => {
    const el = e.target, i = Number(el.dataset.toolOn ?? el.dataset.toolWho ?? el.dataset.toolAsk);
    if (el.dataset.toolOn != null) tl.tools[i].on = el.checked;
    else if (el.dataset.toolWho != null) tl.tools[i].agents = el.value === '*' ? '*' : el.value.split(',');
    else if (el.dataset.toolAsk != null) tl.tools[i].trusted = !el.checked;
    else return;
    renderTools();
  });
  $('#toolsBody').addEventListener('click', async (e) => {
    const del = e.target.closest('[data-tool-del]'), si = e.target.closest('[data-tool-signin]');
    if (e.target.closest('[data-tool-connectors]')) { $('#toolsDlg').close(); openSettings(); setTimeout(() => $('#claudeAcc')?.scrollIntoView({ block: 'center' }), 150); return; }
    if (del) { tl.tools.splice(Number(del.dataset.toolDel), 1); renderTools(); return; }
    if (e.target.id === 'tlAdd') {
      const name = $('#tlName').value.trim(), url = $('#tlUrl').value.trim();
      if (!name || !/^https:\/\/\S+$/.test(url)) { $('#toolsErr').textContent = 'Give the tool a name and an address that starts with https://'; return; }
      tl.tools.push({ id: '', name, url, custom: true, agents: '*', on: true }); $('#toolsErr').textContent = ''; renderTools(); return;
    }
    if (si) {
      si.disabled = true; $('#toolsErr').textContent = '';
      try {
        const r = await api(`/rooms/${encodeURIComponent(tl.room)}/tools/signin`, { method: 'POST', body: { id: si.dataset.toolSignin } });
        if (r.ok === false) $('#toolsErr').textContent = r.error || 'The sign-in did not start.';
        else if (r.how) infoInline(r.how);
        else {
          si.outerHTML = `<span class="mut">${r.url ? `Your browser opens the sign-in. Not open? <a href="${esc(r.url)}" target="_blank" rel="noopener">Open it here</a>.` : 'Your browser opens the sign-in. Finish it there.'} Then click <b>Restart all</b> in ▦ Team if an agent still cannot use it.</span>`;
          return;
        }
      } catch (err) { $('#toolsErr').textContent = err.message; }
      si.disabled = false;
    }
  });
  $('#toolsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (tl.busy || !tl.data || tl.data.error) return;
    tl.busy = true; $('#toolsSave').disabled = true; $('#toolsErr').textContent = '';
    try {
      const tools = tl.tools.filter((t) => t.on).map(({ on, ...t }) => t);
      const r = await api(`/rooms/${encodeURIComponent(tl.room)}/tools`, { method: 'POST', body: { tools } });
      if (r.ok === false) $('#toolsErr').textContent = r.error || 'The tools could not be saved.';
      else { infoInline(r.changed?.length ? `Saved. Restarting ${r.changed.join(', ')} to load the tools.` : 'Saved.'); await openTools(tl.room); }
    } catch (err) { $('#toolsErr').textContent = err.message; }
    tl.busy = false; $('#toolsSave').disabled = false;
  });
  $('#toolsClose').addEventListener('click', () => $('#toolsDlg').close());

  async function openNewProject() {
    document.querySelector('input[name="npMode"][value="new"]').checked = true; delete $('#npName').dataset.touched;
    Object.assign(np, { files: [], folderTouched: false, kickoffTouched: false, tools: {}, design: '', keys: {} });
    for (const id of ['#npName', '#npFolder', '#npBrief', '#npKickoff']) $(id).value = '';
    $('#npErr').textContent = ''; $('#npStart').checked = true; $('#npAuto').checked = false; $('#npTrust').checked = true; $('#npGit').checked = true;
    try { state.host = await api('/host'); } catch { state.host = { connected: false }; }
    setPreset(teamTemplates().some((t) => t.id === 'website-studio') ? 'website-studio' : teamTemplates()[0].id); renderNpFiles(); renderHostNote(); applyMode(); renderDesigns();
    $('#npToChat').hidden = !(state.host?.connected && state.host?.claude?.installed);

    $('#projDlg').showModal(); $('#npName').focus();
  }
  $('#npCancel').addEventListener('click', () => $('#projDlg').close());
  async function ensureRoomFor(name) {
    const slug = slugOf(name);
    if (!slug) throw new Error('Give the project a name.');
    const room = await api('/rooms', { method: 'POST', body: { project: slug, topic: name } });
    if (!state.rooms.find((r) => r.id === room.id)) state.rooms.push({ ...room, message_count: 0, unread_live: 0 });
    return room;
  }
  $('#npRoomOnly').addEventListener('click', async () => {
    try { const room = await ensureRoomFor($('#npName').value.trim()); $('#projDlg').close(); selectRoom(room.id); }
    catch (e) { $('#npErr').textContent = e.message; }
  });
  $('#projForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#npCreate'); const name = $('#npName').value.trim();
    $('#npErr').textContent = '';
    const names = np.team.map((a) => a.name.toLowerCase());
    if (np.team.some((a) => !a.name)) { $('#npErr').textContent = 'Every agent needs a name.'; return; }
    if (new Set(names).size !== names.length) { $('#npErr').textContent = 'Agent names must be different.'; return; }
    const noOR = np.team.find((a) => a.model === 'openrouter/');
    if (noOR) { $('#npErr').textContent = `Pick an OpenRouter model for @${noOR.name} (openrouter/author/model).`; return; }
    btn.disabled = true; btn.textContent = 'Creating…';
    try {
      const ex = npExisting();
      const pick = $('#npFolderPick').selectedOptions[0];
      if (ex && !pick?.value) throw new Error('Pick a folder.');
      const keys = npKeysBody();
      const v = ex ? pick.value : '';
      const path = v.startsWith('p:') ? v.slice(2) : v === 'other' ? $('#npPath').value.trim() : '';
      if (v === 'other' && !/^(~|\/)/.test(path)) throw new Error("Type the folder's full path, e.g. ~/work/my-app");
      const slug = !ex ? slugOf(name) : v === 'other' ? slugOf(name || baseName(path)) : pick.dataset.slug;   // an existing team keeps its room
      const room = await ensureRoomFor(ex ? slug : name);
      if (ex && name) await api(`/rooms/${encodeURIComponent(room.id)}`, { method: 'PATCH', body: { topic: name } }).catch(() => {});
      const files = [];
      for (const f of np.files) { btn.textContent = `Uploading ${f.name}…`; files.push((await uploadFile(f, room.id)).id); }
      btn.textContent = 'Creating…';
      const made = await api('/projects', { method: 'POST', body: {
        name: name || slug, slug, existing: ex, untouched: ex && $('#npUntouched').checked, path: path || undefined, parent: (!ex && newParent()) || undefined, folder: ex ? (v.startsWith('f:') ? v.slice(2) : slug) : ($('#npFolder').value.trim() || slugOf(name)), topic: name || slug, brief: $('#npBrief').value,
        files, agents: np.team.map((a) => ({ name: a.name, tool: a.tool, model: a.model, role: a.role, prompt: jobFor(a) })), lead: np.lead,
        kickoff: $('#npKickoff').value.trim(), tools: selectedTools(), design_system: np.design, git: $('#npGit').checked, auto_approve: $('#npAuto').checked, start: $('#npStart').checked, trust: $('#npTrust').checked, keys } });
      $('#projDlg').close(); state.view = 'chat'; localSet('airc.view', 'chat'); selectRoom(room.id);
      if (Object.keys(made?.renamed || {}).length) infoInline(`Names already used elsewhere: ${Object.entries(made.renamed).map(([o, n]) => `${o} → @${n}`).join(', ')}.`);
    } catch (err) { $('#npErr').textContent = err.message; }
    finally { btn.disabled = !state.host?.connected; btn.textContent = npExisting() ? 'Add team' : 'Create project'; }
  });
  // ---------- Simple mode: build and run your team without the technical details (Advanced = everything) ----------
  function simple() { return state.mode === 'simple'; }
  state.mode = localGet('airc.mode') || '';   // '' until the rooms are known: new users (no projects) start Simple
  function setMode(m, save = true, rerender = true) {
    state.mode = m === 'simple' ? 'simple' : 'advanced';
    if (save) localSet('airc.mode', state.mode);
    document.body.classList.toggle('simple', simple());
    document.querySelectorAll('#modeSw [data-mode]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === state.mode)));
    if (!rerender) return;
    if (!simple()) closeBuild();
    if (simple() && state.current === USAGE) { selectRoom('general'); return; }
    if (simple() && ['team', 'usage'].includes(state.view)) { state.view = 'chat'; localSet('airc.view', 'chat'); }
    document.body.classList.remove('sheet-open');
    rsLast = ''; renderSidebar(); renderHeader(); applyView(); renderMessages({ stick: false });
    simpleHome();
  }
  if (state.mode) setMode(state.mode, false, false);
  $('#modeSw').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });

  // ---------- the new layout ("quiet"): an icon rail, a command bar, the mode switch in the header (wide screens) ----------
  const WIDE = matchMedia('(min-width: 761px)');
  const layoutPref = () => (localGet('airc.layout') === 'classic' ? 'classic' : 'quiet');
  const quietOn = () => layoutPref() === 'quiet' && WIDE.matches;
  const meBox = document.querySelector('.app > aside > .me'), sideHead = document.querySelector('.side-head');
  const RIC = {
    plus: HI('<path d="M12 5v14M5 12h14"/>'), feed: HI('<path d="M4 6h16M4 12h16M4 18h10"/>'), hash: HI('<path d="M5 9h14M5 15h14M10 4l-2 16M16 4l-2 16"/>'),
    find: HI('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'), go: HI('<path d="M5 12h14M13 6l6 6-6 6"/>'), act: HI('<path d="M13 3L4 14h7l-1 7 9-11h-7z"/>'),
  };
  $('#railNew').innerHTML = RIC.plus; $('#railArch').innerHTML = HICON.archive;
  document.querySelectorAll('.cmdk-ic').forEach((el) => { el.innerHTML = RIC.find; });
  $('#cmdkKey').textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K';
  function applyLayout() {
    const q = quietOn();
    document.body.classList.toggle('quiet', q);
    if (q) { $('#railFoot').append($('#bellBtn'), $('#themeBtn'), $('#settingsBtn')); $('#railMePop').append($('#myName')); $('#hdrMode').append($('#modeSw')); }
    else { meBox.append($('#myName'), $('#bellBtn'), $('#themeBtn'), $('#settingsBtn')); sideHead.append($('#modeSw')); }
    renderRail();
    if (typeof rsLast !== 'undefined') { rsLast = ''; }
    try { renderSidebar(); renderHeader(); if (state.view === 'team') renderTeam(); } catch {}
  }
  const projInitials = (r) => { const w = String(r.project || r.id).split(/[\s\-_.]+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)).toUpperCase(); };
  function renderRail() {
    if (!document.body.classList.contains('quiet')) return;
    const projects = state.rooms.filter((r) => r.kind === 'project');
    const live = projects.filter((r) => !r.archived_at), arch = projects.filter((r) => r.archived_at);
    const name = (r) => (simple() ? projectTitle(r) : r.project);
    const dot = (r) => { const nq = openQs(r.id).length, na = (state.attention[r.id]?.items || []).length, u = r.id !== state.current ? (r.unread_live || 0) : 0;
      return nq ? '<i class="dot q"></i>' : na ? '<i class="dot a"></i>' : u ? '<i class="dot u"></i>' : ''; };
    const tip = (r) => { const nq = openQs(r.id).length; return name(r) + (nq ? ` · ${nq} question${nq === 1 ? '' : 's'} for you` : ''); };
    $('#railProj').innerHTML = live.map((r) => `<button type="button" class="rail-btn ${r.id === state.current ? 'active' : ''}" data-room="${esc(r.id)}" data-tip="${esc(tip(r))}" aria-label="${esc(tip(r))}"${r.id === state.current ? ' aria-current="page"' : ''}>${esc(projInitials(r))}${dot(r)}</button>`).join('');
    $('#railArch').hidden = !arch.length;
    $('#railArchPop').innerHTML = '<div class="cmdk-g">Archived projects</div>' + arch.map((r) => `<button type="button" class="room ${r.id === state.current ? 'active' : ''}" data-room="${esc(r.id)}"><span class="hash">#</span><span class="name">${esc(name(r))}</span><span class="del ic" data-unarchive-project="${esc(r.id)}" title="Unarchive (show it in the rail again)" role="button" aria-label="Unarchive ${esc(name(r))}">${HICON.unarchive}</span><span class="del" data-del-project="${esc(r.project)}" title="Delete project" role="button" aria-label="Delete ${esc(name(r))}">×</span></button>`).join('');
    const feeds = [[ALL, 'All activity', RIC.feed], ...(simple() ? [] : [[USAGE, 'Usage', HICON.usage]]), ['general', '#general', RIC.hash]];
    $('#railFeeds').innerHTML = feeds.map(([id, l, ic]) => { const u = id !== state.current && state.rooms.find((x) => x.id === id)?.unread_live;
      return `<button type="button" class="rail-btn ${id === state.current ? 'active' : ''}" data-room="${esc(id)}" data-tip="${esc(l)}" aria-label="${esc(l)}">${ic}${u ? '<i class="dot u"></i>' : ''}</button>`; }).join('');
    const ini = String(myName()).replace(/[^A-Za-z0-9]/g, ''); $('#railMe').textContent = (ini.slice(0, 1).toUpperCase() + ini.slice(1, 2).toLowerCase()) || '?'; $('#railMe').title = `You are ${myName()}`; $('#railMe').setAttribute('aria-label', `You are ${myName()}: change your name`);
  }
  // right-click a project in the rail: open, archive or delete it
  $('#railProj').addEventListener('contextmenu', (e) => {
    const b = e.target.closest('[data-room]'); if (!b) return;
    e.preventDefault(); closePops();
    const r = state.rooms.find((x) => x.id === b.dataset.room); if (!r) return;
    const pop = $('#railProjPop'), nm = esc(simple() ? projectTitle(r) : r.project);
    pop.innerHTML = `<div class="cmdk-g">${nm}</div>
      <button type="button" class="pm" role="menuitem" data-room="${esc(r.id)}">Open</button>
      <button type="button" class="pm" role="menuitem" data-archive-project="${esc(r.id)}">Archive the project</button>
      <button type="button" class="pm danger" role="menuitem" data-del-project="${esc(r.project)}">Delete the project…</button>`;
    pop.style.top = Math.max(8, b.offsetTop - 8) + 'px'; pop.hidden = false;
    pop.querySelector('button')?.focus();
  });
  $('#railProjPop').addEventListener('click', () => { setTimeout(closePops, 0); });
  const closePops = () => { document.querySelectorAll('.rail-pop').forEach((p) => { p.hidden = true; }); ['#railArch', '#railMe'].forEach((id) => $(id).setAttribute('aria-expanded', 'false')); };
  const togglePop = (btn, pop) => {
    const open = pop.hidden; closePops(); if (!open) return;
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    if (pop.id === 'railArchPop') pop.style.top = Math.max(8, btn.offsetTop - 8) + 'px';
  };
  $('#railNew').addEventListener('click', () => $('#newRoom').click());
  $('#railArch').addEventListener('click', () => togglePop($('#railArch'), $('#railArchPop')));
  $('#railMe').addEventListener('click', () => { togglePop($('#railMe'), $('#railMePop')); if (!$('#railMePop').hidden) $('#myName').focus(); });
  document.addEventListener('click', (e) => { if (e.target.closest('.rail-pop [data-room]') || !e.target.closest('.rail-pop, #railArch, #railMe')) closePops(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('.rail-pop:not([hidden])')) closePops(); });
  $('#myName').addEventListener('input', () => renderRail());
  WIDE.addEventListener('change', applyLayout);
  document.addEventListener('change', (e) => { if (e.target.name === 'layout') { localSet('airc.layout', e.target.value); applyLayout(); renderHeader(); } });

  // ---------- the command bar (Ctrl+K / ⌘K): projects, views, actions and message search in one list ----------
  let cmdkSel = 0, cmdkList = [];
  function goView(v, tab) {
    if (tab) { state.taskTab = tab; localSet('airc.taskTab', tab); }
    state.view = v; localSet('airc.view', v); applyView(); renderHeader();
    if (v === 'chat') renderMessages({ bottom: true });
  }
  function cmdkItems(q) {
    const proj = projectOf(state.current), t = state.team[state.current] || {}, out = [];
    const add = (group, label, run, hint = '', ic = RIC.go) => out.push({ group, label, run, hint, ic });
    if (q) add('Search', `Search all messages for “${q}”`, () => { const el = $('#search'); el.classList.add('show'); el.value = q; el.dispatchEvent(new Event('input')); }, '', RIC.find);
    if (state.searching) add('Search', 'Clear the search', () => { const el = $('#search'); el.value = ''; el.classList.remove('show'); el.dispatchEvent(new Event('input')); }, '', RIC.find);
    for (const r of state.rooms.filter((x) => x.kind === 'project' && !x.archived_at)) add('Projects', simple() ? projectTitle(r) : r.project, () => selectRoom(r.id), r.id === state.current ? 'open now' : (openQs(r.id).length ? `${openQs(r.id).length} for you` : ''));
    add('Projects', '#general', () => selectRoom('general'), '', RIC.hash);
    add('Projects', 'All activity', () => selectRoom(ALL), '', RIC.feed);
    if (proj) {
      add('Views', 'Chat', () => goView('chat'));
      add('Views', simple() ? 'Board' : 'Tasks', () => goView('tasks', 'board'));
      add('Views', 'Flow', () => goView('tasks', 'flow'));
      if (!simple()) add('Views', 'Team', () => goView('team'));
      add('Views', 'Docs', () => goView('docs'));
      if (!simple()) add('Views', 'Usage', () => goView('usage'));
      if (openQs(state.current).length) add('This project', 'Questions for you', () => openQPanel(), `${openQs(state.current).length} waiting`, RIC.act);
      if (t.watching) add('This project', 'Wake the whole team', async () => { try { const r = await api(`/rooms/${encodeURIComponent(state.current)}/wake`, { method: 'POST', body: {} }); infoInline(`Woke ${(r.woke || []).length} agent(s).`); } catch (err) { alertInline(err.message); } }, '', RIC.act);
      add('This project', t.settings?.wake === 'paused' ? 'Resume the room' : 'Pause the room', () => setPaused(t.settings?.wake !== 'paused'), '', RIC.act);
      add('This project', 'Skills', () => $('#skillsBtn').click(), '', RIC.act);
      add('This project', 'Download the chat', () => downloadTranscript('md'), 'Markdown', RIC.act);
      add('This project', 'Connect Claude Desktop', () => openDesktop(), 'chat with the team from the app', RIC.act);
      add('This project', 'Tools for agents', () => openTools(), 'Notion, Linear, Gmail…', RIC.act);
      for (const m of (state.pins[state.current] || []).slice(0, 6)) add('Pinned', shortText(msgText(m).replace(/\s+/g, ' '), 70), () => jumpToMsg(m.id), m.sender_kind === 'system' ? 'TropaAI' : m.sender, HICON.pin);
      if (!simple()) add('This project', 'Share a link to an app', () => $('#shareBtn').click(), '', RIC.act);
      const arch = state.rooms.find((x) => x.id === state.current)?.archived_at;
      add('This project', arch ? 'Unarchive this project' : 'Archive this project', () => archiveProject(state.current, !arch), '', RIC.act);
      add('This project', 'Delete this project…', () => deleteProjectDialog(projectOf(state.current)), 'asks first', RIC.act);
    }
    add('TropaAI', 'New project', () => $('#newRoom').click(), '', RIC.plus);
    add('TropaAI', simple() ? 'Switch to Advanced' : 'Switch to Simple', () => setMode(simple() ? 'advanced' : 'simple'), '', RIC.act);
    add('TropaAI', 'Change the theme', () => setTheme('next'), currentTheme(), RIC.act);
    add('TropaAI', 'Settings', () => openSettings(), 'dark mode colors, voice, keys', RIC.act);
    add('TropaAI', 'Use the classic layout', () => { localSet('airc.layout', 'classic'); applyLayout(); renderHeader(); }, '', RIC.act);
    if (!q) return out;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return out.filter((it) => it.group === 'Search' || words.every((w) => (it.label + ' ' + it.group + ' ' + it.hint).toLowerCase().includes(w)));
  }
  function renderCmdk() {
    const q = $('#cmdkIn').value.trim();
    cmdkList = cmdkItems(q).slice(0, 60);
    cmdkSel = Math.min(cmdkSel, Math.max(0, cmdkList.length - 1));
    let html = '', group = '';
    cmdkList.forEach((it, i) => {
      if (it.group !== group) { group = it.group; html += `<div class="cmdk-g">${esc(group)}</div>`; }
      html += `<button type="button" class="cmdk-i" role="option" id="cmdk${i}" data-cmdk="${i}" aria-selected="${i === cmdkSel}">${it.ic}<span>${esc(it.label)}</span>${it.hint ? `<span class="h">${esc(it.hint)}</span>` : ''}</button>`;
    });
    $('#cmdkList').innerHTML = html || '<div class="cmdk-empty">Nothing matches. Try a project name, a view (Board, Flow, Docs) or an action (pause, wake, archive).</div>';
    $('#cmdkIn').setAttribute('aria-activedescendant', cmdkList.length ? `cmdk${cmdkSel}` : '');
    document.getElementById('cmdk' + cmdkSel)?.scrollIntoView({ block: 'nearest' });
  }
  function openCmdk() { closePops(); $('#cmdkIn').value = ''; cmdkSel = 0; renderCmdk(); if (!$('#cmdk').open) $('#cmdk').showModal(); $('#cmdkIn').focus(); }
  function runCmdk(i) { const it = cmdkList[i]; if (!it) return; $('#cmdk').close(); it.run(); }
  $('#cmdkBtn').addEventListener('click', openCmdk);
  $('#cmdkIn').addEventListener('input', () => { cmdkSel = 0; renderCmdk(); });
  $('#cmdkIn').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cmdkSel = (cmdkSel + (e.key === 'ArrowDown' ? 1 : -1) + cmdkList.length) % Math.max(1, cmdkList.length); renderCmdk(); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmdk(cmdkSel); }
  });
  $('#cmdkList').addEventListener('click', (e) => { const b = e.target.closest('[data-cmdk]'); if (b) runCmdk(+b.dataset.cmdk); });
  $('#cmdk').addEventListener('click', (e) => { if (e.target.id === 'cmdk') $('#cmdk').close(); });   // click on the backdrop
  document.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#cmdk').open ? $('#cmdk').close() : openCmdk(); } });
  applyLayout();

  // ---------- Simple mode, chat-first: your messages and what's for you; the team's chatter folded away ----------
  const simpleChat = () => simple() && !!projectOf(state.current) && !state.searching && state.current !== ALL;
  // a project room's chat as a conversation (bubbles for you, faces for agents): Simple folds the team's chatter, Advanced shows everything
  const convChat = () => !!projectOf(state.current) && !state.searching && state.current !== ALL;
  state.unfold = new Set();   // "N team updates" folds you opened
  const SICON = {
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/></svg>',
    need: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--human)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
    chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    clip: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7L10 17.7a1.7 1.7 0 01-2.4-2.4l7.9-7.9"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  };
  const sameName = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
  const avInitials = (n) => { const x = String(n).replace(/[^A-Za-z0-9]/g, ''); return (x.slice(0, 1).toUpperCase() + x.slice(1, 2).toLowerCase()) || '?'; };
  const sav = (n, dot) => `<span class="sav" style="background:${colorFor(n)}" aria-hidden="true">${esc(avInitials(n))}${dot !== undefined ? `<i class="${dot}"></i>` : ''}</span>`;
  const paneDot = (p) => (!p ? '' : p.state === 'approval' ? 'wait' : p.limit ? 'lim' : p.state === 'working' ? 'busy' : bgTasks(p) ? 'bg' : '');
  function roomAgents(room) {
    const t = state.team[room] || {}, slug = projectOf(room);
    return new Set([...(t.agents || []), ...state.agents.filter((a) => sameName(a.project, slug)).map((a) => a.name)].map((x) => x.toLowerCase()));
  }
  /** mine: you wrote it · agent: for you (to you, a question, the lead talking to you, a reply to you) · note: TropaAI to you · quiet: the team's chatter */
  function simpleKind(m, me, lead, agents) {
    if (m.sender_kind === 'human') return 'mine';
    const ments = (m.mentions || []).map((x) => String(x).toLowerCase());
    const toMe = !!me && ments.includes(me);
    if (m.sender_kind === 'system' && SLASH_ASK.test(m.content)) return 'slashask';
    if (m.sender_kind === 'system' && SLASH_ANS.test(m.content)) return 'slashans';
    if (m.sender_kind === 'system') return toMe || /^(?:👑|↻) /.test(m.content) || shareActs(m) || agentReqActs(m) || toolReqActs(m) || roomReqActs(m) || rmReqActs(m) ? 'note' : 'quiet';
    if (toMe || state.questions.some((q) => q.message_id === m.id)) return 'agent';
    const toAgents = ments.some((x) => agents.has(x) && x !== m.sender.toLowerCase());
    if (lead && m.sender.toLowerCase() === lead && !toAgents) return 'agent';
    const parent = m.reply_to ? findMsg(m.reply_to) : null;
    if (parent?.sender_kind === 'human' && !toAgents) return 'agent';
    return 'quiet';
  }
  function simpleConv(list) {
    const room = state.current, t = state.team[room] || {};
    const agents = roomAgents(room), me = myName().toLowerCase(), lead = String(t.settings?.lead || (agents.has('lead') ? 'lead' : '')).toLowerCase();
    let out = '', run = [], prev = null;
    const flush = () => {
      if (!run.length) return;
      const key = String(run[0].id), open = state.unfold.has(key);
      out += `<button type="button" class="sfold" data-fold="${key}" data-last="${run[run.length - 1].id}" aria-expanded="${open}">${SICON.chev}${run.length} team update${run.length === 1 ? '' : 's'}</button>`;
      if (open) out += `<div class="sfold-list">${run.map((m) => `<div class="su k-${m.sender_kind}" id="m${m.id}" data-id="${m.id}"><span class="who">${esc(m.sender_kind === 'system' ? 'TropaAI' : m.sender)}</span><span class="body">${md(msgText(m))}</span><a href="#m${m.id}" class="srid" data-jump="${m.id}" title="Message #${m.id}">#${m.id}</a>${attsHtml(m)}</div>`).join('')}</div>`;
      run = []; prev = null;
    };
    let owed = false;   // the lead's first message after yours answers you, even when it also hands out work
    const fold = simple();   // Advanced shows every message: the team's chatter and TropaAI's notes too
    let day = '';
    for (const m of list) {
      let k = simpleKind(m, me, lead, agents);
      if (!fold && k === 'quiet') k = m.sender_kind === 'system' ? 'sys' : 'agent';
      if (!fold && fmtDay(m.created_at) !== day) { day = fmtDay(m.created_at); out += `<div class="day">${day}</div>`; prev = null; }
      if (k === 'slashask' || k === 'slashans') k = k === 'slashans' ? k : k;   // shown, never folded
      if (k === 'mine') owed = true;
      else if (owed && m.sender_kind === 'agent' && m.sender.toLowerCase() === lead) { k = 'agent'; owed = false; }
      if (k === 'quiet') { run.push(m); continue; }
      flush();
      out += simpleMsg(m, k, prev); prev = k === 'agent' ? m : null;
    }
    flush();
    return `<div class="sconv">${out}${simpleWorking(room)}</div>`;
  }
  // the watcher's notes for a slash command: "⌨️ Maria → lead: `/btw …`" and "⌨️ `lead` · `/btw …`" + the answer
  const SLASH_ASK = /^⌨️ (.+?) → (.+?): `([\s\S]*)`\s*$/;
  const SLASH_ANS = /^⌨️ `([\w.-]+)` · `([^`]*)`([\s\S]*)$/;
  function simpleMsg(m, k, prev) {
    if (k === 'slashask') {
      const [, , to, cmd] = SLASH_ASK.exec(m.content);
      return `<div class="sm sm-me" id="m${m.id}" data-id="${m.id}"><div class="sb body"><code>${esc(cmd)}</code></div><div class="mut" style="font-size:12px;margin-top:3px">to ${esc(to)}</div></div>`;
    }
    if (k === 'slashans') {
      const [, agent, cmd, rest] = SLASH_ANS.exec(m.content);
      const out = rest.replace(/^\s*→\s*/, '').trim();
      return `<div class="sm sm-ag" id="m${m.id}" data-id="${m.id}">${sav(agent)}<div style="min-width:0"><div class="sn">${esc(agent)} <span class="mut" style="font-weight:400">· answer to <code>${esc(cmd)}</code></span></div><div class="body">${md(out || 'Nothing new on its screen yet.')}</div></div>${actsHtml(m)}</div>`;
    }
    const parent = m.reply_to ? findMsg(m.reply_to) : null;
    const quote = m.reply_to ? `<div class="quote" data-jump="${m.reply_to}">↩ ${parent ? `<b>${esc(parent.sender)}</b>: <span class="qtext">${esc(parent.content.slice(0, 140))}</span>` : 'an earlier message'}</div>` : '';
    const extras = `${rxHtml(m)}${attsHtml(m)}${shareActs(m)}${agentReqActs(m)}${toolReqActs(m)}${roomReqActs(m)}${rmReqActs(m)}`;
    const adv = !simple(), rid = `<a href="#m${m.id}" class="srid" data-jump="${m.id}" title="Message #${m.id}: copy or search this number to find it again">#${m.id}</a>`;
    const when = `<span class="st" title="${new Date(m.created_at).toLocaleString()}">${fmtTime(m.created_at)}</span>${rid}`;
    if (k === 'mine') return `<div class="sm sm-me" id="m${m.id}" data-id="${m.id}">${quote}<div class="sb body">${md(m.content)}</div><div class="smeta">${pinMark(m)}${adv ? when : rid}</div>${extras}${actsHtml(m)}</div>`;
    if (k === 'sys') return `<div class="sm sm-sys" id="m${m.id}" data-id="${m.id}">${SICON.info}<div class="body">${md(msgText(m))}${when}</div>${extras}</div>`;
    const waitQ = k === 'note' && /`([\w.-]+)` is waiting on a question in its terminal/.exec(m.content);
    if (waitQ) {   // answer it here with buttons, while the question is still on its screen
      const t = state.team[m.room_id] || {}, n = (t.agents || []).find((x) => x.toLowerCase() === waitQ[1].toLowerCase()) || waitQ[1];
      const menu = paneMenu(t.panes?.[n]?.text);
      return `<div class="sm sm-note" id="m${m.id}" data-id="${m.id}">${SICON.info}<div><div class="body"><b>${esc(n)}</b> ${menu ? 'is asking you something on its screen' : 'was asking something on its screen; it has been answered'}${menu?.question ? `:<br>${esc(menu.question)}` : '.'}</div>${menu ? menuButtons(n, menu) : ''}</div></div>`;
    }
    if (k === 'note') {   // TropaAI telling you something; "press Fix the team" comes with the button
      const fix = /\*\*Fix the team\*\*/.test(m.content) && Date.now() - m.created_at < 6 * 3600e3 ? '<div class="rs-ask"><button type="button" class="tbtn pri" data-fixteam>Fix the team</button></div>' : '';
      return `<div class="sm sm-note" id="m${m.id}" data-id="${m.id}">${SICON.info}<div><div class="body">${md(msgText(m).replace(/ If it keeps happening, switch to Advanced mode:[^\n]*/, ''))}</div>${fix}${extras}</div></div>`;
    }
    const q = state.questions.find((x) => x.message_id === m.id);
    const cont = prev && prev.sender === m.sender && m.created_at - prev.created_at < 10 * 60e3 && !m.reply_to && !q;
    return `<div class="sm sm-ag ${cont ? 'cont' : ''}" id="m${m.id}" data-id="${m.id}">${sav(m.sender)}<div style="min-width:0">${cont ? pinTag(m) : `<div class="sn">${esc(m.sender)}${adv ? `${when}${agentTag(m.sender)}` : rid}${pinMark(m)}</div>`}${quote}${q ? sqCard(q) : `<div class="body">${md(m.content)}</div>`}${extras}</div>${actsHtml(m)}</div>`;
  }
  const ansText = (q) => String(q.answer || '').replace(new RegExp('^@' + q.agent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i'), '').replace(/^\d+\.\s+/, '');
  // the question in full: questions stored before the fix were cut at 1,000 characters with their line breaks
  // squashed, so rebuild those from the message they came with (minus the options and the fallback line)
  function fullQuestion(q) {
    const m = q.message_id && findMsg(q.message_id);
    if (!m || String(q.question).length < 990) return q.question;
    const me = new RegExp(`@${myName().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[,:]?[ \\t]*`, 'gi');
    const text = String(m.content).split('\n').filter((l) => !/^\s*\d+[.)]\s+/.test(l) && !/^If there(?:'s| is) no answer/.test(l)).join('\n').replace(me, '').trim();
    return text.length > String(q.question).length ? text : q.question;
  }
  function sqCard(q) {
    const open = q.status === 'open';
    return `<div class="sq" role="group" aria-label="Question from ${esc(q.agent)}">
      <div class="sq-h">${open ? `${esc(q.agent)} is asking you` : `${esc(q.agent)} asked`}</div>
      <div class="sq-q${fullQuestion(q).length > 280 ? ' long' : ''}">${md(fullQuestion(q))}</div>
      ${open ? `${q.options.length ? `<div class="sq-opts">${q.options.map((o, i) => `<button type="button" class="qopt ${i + 1 === q.recommended ? 'rec' : ''}" data-qans="${q.id}" data-ans="${esc(`${i + 1}. ${o}`)}">${esc(o)}${i + 1 === q.recommended ? ' <span class="mut">· suggested</span>' : ''}</button>`).join('')}</div>` : ''}
        <form class="qother" data-qform="${q.id}"><input aria-label="Answer ${esc(q.agent)}" placeholder="${q.options.length ? 'Or type your own answer…' : 'Your answer…'}"><button type="submit" class="tbtn">Send</button></form>
        <div class="sq-f">${q.fallback ? `<span>${q.deadline_at ? `Goes with “${esc(q.fallback)}” in ${untilShort(q.deadline_at)}` : `If you do not answer: ${esc(q.fallback)}`}</span>` : ''}<span class="sp"></span><button type="button" class="lnk mutl" data-qdismiss="${q.id}">Not now</button></div>`
      : `<div class="sq-done">${q.status === 'answered' ? `${SICON.check} ${sameName(q.answered_by, myName()) ? 'You answered' : `${esc(q.answered_by)} answered`}: ${esc(ansText(q).slice(0, 200))}` : q.status === 'assumed' ? `No answer, so it went with: ${esc(q.fallback || ansText(q))}` : 'Skipped'}</div>`}
    </div>`;
  }
  // What an agent is doing right now, read off the bottom of its screen: "Running git push", "Editing menu.html"…
  const ACT = [
    [/^(bash|shell|run|ran|running|exec|command)$/i, 'Running'], [/^(read|view|cat|open)$/i, 'Reading'], [/^(edit|update|multiedit|write|create|patch|edited|apply_patch)$/i, 'Editing'],
    [/^(grep|glob|search|find|list|ls|explored?)$/i, 'Looking through the files'], [/^(webfetch|websearch|fetch|web_search|google_web_search)$/i, 'Looking things up online'],
    [/^(task|agent)$/i, 'Working with a helper'], [/^(todowrite|todo|plan|update_plan)$/i, 'Planning the next steps'],
  ];
  function paneActivity(text) {
    const rows = String(text || '').split('\n').slice(-60).reverse();
    for (const r of rows) {
      const m = r.match(/^\s*[⏺●•✓✔✦→⎿]\s*([A-Za-z_]+)(?:\((.*?)\)?\s*$|\s+(.*)$)/);
      if (!m) continue;
      if (/^tropa\b/i.test(m[1]) || /\btropa\b/.test(r)) { if (/read_messages|check_inbox/.test(r)) return 'Reading the chat'; if (/send_message/.test(r)) return 'Writing a message'; continue; }
      const verb = ACT.find(([rx]) => rx.test(m[1])); if (!verb) continue;
      let arg = String(m[2] ?? m[3] ?? '').trim().replace(/^(["'`])(.*)\1$/, '$2');
      if (verb[1] === 'Reading' || verb[1] === 'Editing') arg = arg.split(/[\\/]/).pop();
      if (verb[1] === 'Running') { const w = arg.replace(/["'`]/g, '').split(/\s+/).filter(Boolean); arg = w.slice(0, 3).join(' ') + (w.length > 3 ? ' …' : ''); }
      if (verb[1] !== 'Running') arg = arg.length > 50 ? '' : arg;
      return arg ? `${verb[1]} ${arg.length > 60 ? arg.slice(0, 59) + '…' : arg}` : verb[1];
    }
    return '';
  }
  /** A question an agent's CLI is waiting on in its terminal (a menu with ❯), as { question, options: [{ label, keys }] }:
   *  Simple mode answers it with buttons instead of arrow keys and Enter. null when there's none. */
  function paneMenu(text) {
    const rows = String(text || '').split('\n').filter((r) => r.trim()).slice(-16).map((r) => r.replace(/[│┃║╭╮╰╯]/g, ' ').replace(/[─━═]{3,}/g, ''));
    if (!rows.slice(-4).some((r) => /Enter to (confirm|select|continue)|Esc to (cancel|exit)|to navigate/i.test(r))) return null;
    let cur = -1;
    for (let i = rows.length - 1; i >= 0; i--) if (/^\s*[❯›>]\s+\S/.test(rows[i])) { cur = i; break; }
    if (cur < 0) return null;
    const col = rows[cur].match(/^\s*[❯›>]\s+/)[0].length;
    const same = (r) => r.length > col && /^[\s❯›>]*$/.test(r.slice(0, col)) && r[col] !== ' ';
    let lo = cur, hi = cur;
    while (lo > 0 && same(rows[lo - 1])) lo--;
    while (hi + 1 < rows.length && same(rows[hi + 1])) hi++;
    const opts = rows.slice(lo, hi + 1).map((r) => r.slice(col).trim().replace(/^\d+[.)]\s+/, ''));
    if (opts.length < 2 || opts.length > 9) return null;
    const question = rows.slice(Math.max(0, lo - 3), lo).map((r) => r.trim()).filter((r) => !/^https?:/.test(r)).join(' ').slice(-240);
    return { question, options: opts.map((label, j) => { const d = j - (cur - lo); return { label: label.slice(0, 80), keys: [...Array(Math.abs(d)).fill(d > 0 ? 'Down' : 'Up'), 'Enter'] }; }) };
  }
  function menuButtons(agent, m) {
    return `<div class="rs-ask">${m.options.map((o) => `<button type="button" class="tbtn" data-menukeys="${esc(o.keys.join(','))}" data-menuagent="${esc(agent)}">${esc(o.label)}</button>`).join('')}</div>`;
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-menukeys]'); if (!b) return;
    b.closest('.rs-ask')?.querySelectorAll('button').forEach((x) => { x.disabled = true; });
    try { await api(`/rooms/${encodeURIComponent(state.current)}/agents/${encodeURIComponent(b.dataset.menuagent)}/keys`, { method: 'POST', body: { keys: b.dataset.menukeys.split(','), enter: false } }); b.textContent = `✓ ${b.textContent}`; }
    catch (err) { alertInline(err.message); b.closest('.rs-ask')?.querySelectorAll('button').forEach((x) => { x.disabled = false; }); }
  });
  state.workStart = {};   // room \0 agent -> when it started working (this page saw it)
  const minsSince = (t) => Math.max(0, Math.round((Date.now() - t) / 60e3));
  function workingFor(room, n) { const t = state.workStart[`${room}\0${n.toLowerCase()}`]; return t ? minsSince(t) : 0; }
  const joinNames = (xs) => (xs.length < 2 ? xs.join('') : xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  /** The line at the bottom of the chat: what happened to your last message (seen, being worked on), and who's working */
  function simpleWorking(room) {
    const t = state.team[room] || {}, panes = t.panes || {}, reads = t.reads || {};
    const list = state.messages.get(room) || [], me = myName().toLowerCase();
    const busy = (t.agents || []).filter((n) => panes[n]?.state === 'working');
    const act = (n) => { const a = paneActivity(panes[n]?.text); const mins = workingFor(room, n); return [mins ? `${mins} min` : '', a].filter(Boolean).join(' · '); };
    // your last message, if no agent has answered since
    let mine = null;
    for (let i = list.length - 1; i >= 0; i--) { const m = list[i]; if (m.sender_kind === 'agent') break; if (m.sender_kind === 'human' && m.sender.toLowerCase() === me) { mine = m; break; } }
    // a command TropaAI already carried out ("restart @x", "make @y the lead"): nothing to wait for
    if (mine && list.some((m) => m.id > mine.id && m.sender_kind === 'system' && m.created_at - mine.created_at < 5000 && /^(?:👑|↻|⚠️) /.test(m.content))) mine = null;
    let line = '', ask = '';
    if (mine && Date.now() - mine.created_at < 6 * 3600e3) {
      const agents = new Set((t.agents || []).map((n) => n.toLowerCase()));
      const lead = String(t.settings?.lead || '').toLowerCase();
      const named = (mine.mentions || []).map((x) => String(x).toLowerCase());
      const to = (named.some((x) => ['all', 'here', 'team', 'everyone'].includes(x)) ? [...agents] : named.filter((x) => agents.has(x))).length
        ? (named.some((x) => ['all', 'here', 'team', 'everyone'].includes(x)) ? [...agents] : named.filter((x) => agents.has(x))) : lead ? [lead] : [];
      const name = (x) => (t.agents || []).find((n) => n.toLowerCase() === x) || x;
      const seen = to.filter((x) => Object.entries(reads).some(([a, id]) => a.toLowerCase() === x && id >= mine.id));
      const work = to.filter((x) => panes[name(x)]?.state === 'working');
      if (work.length) {
        const n = name(work[0]), a = act(n);
        line = `${esc(joinNames(work.map(name)))} ${work.length === 1 ? 'is' : 'are'} working on it${a && work.length === 1 ? ` <span class="mut">· ${esc(a)}</span>` : ''}`;
      } else if (seen.length) {
        const quiet = minsSince(mine.created_at);
        line = `Seen by ${esc(joinNames(seen.map(name)))}${quiet >= 3 ? ` <span class="mut">· no reply yet</span>` : ''}`;
        if (quiet >= 3) ask = `<button type="button" class="lnk" data-sask="${esc(name(seen[0]))}">Ask for an update</button>`;
      } else if (to.length) {
        const off = to.every((x) => !panes[name(x)]);
        line = off ? `Sent <span class="mut">· the team is not running, so nobody has seen it yet</span>` : `Sent <span class="mut">· waiting for ${esc(joinNames(to.map(name)))} to pick it up</span>`;
      }
      const others = busy.filter((n) => !work.includes(n.toLowerCase()));
      if (line && others.length) line += ` <span class="mut">· ${esc(joinNames(others))} ${others.length === 1 ? 'is' : 'are'} working too</span>`;
    }
    if (!line && busy.length) {
      line = `${esc(joinNames(busy))} ${busy.length === 1 ? 'is' : 'are'} working`;
      const a = busy.length === 1 ? act(busy[0]) : '';
      if (a) line += ` <span class="mut">· ${esc(a)}</span>`;
    }
    if (!line) return '';
    const dots = busy.length ? '<span class="sdots" aria-hidden="true"><i></i><i></i><i></i></span>' : SICON.check.replace('var(--ok)', 'var(--muted)');
    return `<div class="sworking" aria-live="polite">${dots}<span>${line}</span>${ask}</div>`;
  }
  function renderWorking() {   // just the "dev is working" line, as screens change (not the whole chat)
    const conv = $('#msgs .sconv'); if (!conv) return;
    const html = simpleWorking(state.current), cur = conv.querySelector('.sworking');
    if ((cur?.outerHTML || '') === html) return;
    const box = $('#msgs'), stick = atBottomOf(box);
    if (cur) cur.remove();
    if (html) conv.insertAdjacentHTML('beforeend', html);
    if (stick && autoScroll) box.scrollTop = box.scrollHeight;
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-sask]'); if (!b) return;
    b.disabled = true;
    try { await api(`/rooms/${encodeURIComponent(state.current)}/messages`, { method: 'POST', body: { sender_kind: 'human', sender: myName(), content: `@${b.dataset.sask} Any update on this? A line on where it stands is enough.` } }); }
    catch (err) { alertInline(err.message); b.disabled = false; }
  });
  setInterval(() => { if (convChat() && !document.hidden) renderWorking(); }, 30e3);   // keep "4 min" and "no reply yet" current
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('sheet-open')) document.body.classList.remove('sheet-open'); });
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-fold]'); if (!f) return;
    const k = f.dataset.fold; state.unfold.has(k) ? state.unfold.delete(k) : state.unfold.add(k);
    renderMessages({ stick: false });
  });

  // the header in Simple mode: the project's name, then a ⋯ menu, the side panel's switch (and on a phone, the team)
  function renderSimpleHeader() {
    const proj = projectOf(state.current), on = simple() && !!proj && !state.searching;
    const t = state.team[state.current] || {};
    $('#moreBtn').hidden = !proj || !!state.searching || !(simple() || document.body.classList.contains('quiet'));   // Advanced has it in the new layout (the classic sidebar has its own buttons)
    $('#panelBtn').hidden = !on || state.view !== 'chat';
    const off = localGet('airc.rside') === 'off';
    $('#panelBtn').setAttribute('aria-pressed', String(!off)); $('#panelBtn').classList.toggle('on', !off);
    $('#panelBtn').setAttribute('aria-label', off ? 'Show what your team is doing' : 'Hide the side panel');
    $('#backBtn').hidden = !simple() || !proj || ['chat', 'tasks'].includes(state.view);
    // Simple's own view switch: the chat, the task board, the flowchart
    const sv = state.view === 'tasks' ? (state.taskTab === 'flow' ? 'flow' : 'board') : state.view === 'chat' ? 'chat' : '';
    $('#sTabs').hidden = !on;
    $('#sTabs').querySelectorAll('[data-sview]').forEach((b) => { b.setAttribute('aria-selected', String(b.dataset.sview === sv)); b.classList.toggle('on', b.dataset.sview === sv); });
    $('#sTeamBtn').hidden = !on || state.view !== 'chat' || !(t.agents || []).length;
    if (on) {
      const ags = t.agents || [];
      $('#sTeamAvs').innerHTML = ags.slice(0, 3).map((n) => sav(n, paneDot(t.panes?.[n]))).join('') + (ags.length > 3 ? `<span class="sav" style="background:var(--idle)" aria-hidden="true">+${ags.length - 3}</span>` : '');
      $('#input').placeholder = 'Message your team';
    }
    if (!simple()) $('#search').classList.remove('show');
    const iconSend = simple() || document.body.classList.contains('quiet');
    $('#sendBtn').innerHTML = iconSend ? SICON.send : 'Send'; $('#sendBtn').setAttribute('aria-label', 'Send');
    $('#attachBtn').innerHTML = iconSend ? SICON.clip : HICON.clip; $('#attachBtn').setAttribute('aria-label', 'Attach files');
  }
  function moreItems() {
    const proj = projectOf(state.current), t = state.team[state.current] || {};
    const open = (state.tasks[state.current] || []).filter((x) => x.status !== 'done').length, oq = openQs(state.current).length;
    const paused = t.settings?.wake === 'paused';
    return [
      ['tasks', 'Task board', open ? `${open} open` : ''], ['docs', 'Docs', ''], ['skills', 'Skills', ''], ['questions', 'Questions', oq ? `${oq} waiting` : ''],
      ['tools', 'Tools for agents', ''], ['search', 'Search this chat', ''], ['transcript', 'Download the chat', ''], ['desktop', 'Connect Claude Desktop', ''], '-',
      ['pause', paused ? 'Resume the room' : 'Pause the room', ''], ['fix', 'Fix the team', ''],
      ['archive', state.rooms.find((r) => r.id === state.current)?.archived_at ? 'Unarchive the project' : 'Archive the project', ''], ['autoscroll', autoScroll ? 'Keep the chat still' : 'Follow new messages', ''], '-',
      ['delete', 'Delete the project…', ''], '-',
      simple() ? ['advanced', 'Switch to Advanced', ''] : ['simple', 'Switch to Simple', ''],
    ].filter((x) => x === '-' || proj || ['advanced', 'simple'].includes(x[0]))
      .filter((x) => simple() || !['tasks', 'docs'].includes(x[0]));   // Advanced has those as tabs
  }
  function openMore(on) {
    const m = $('#moreMenu'), b = $('#moreBtn');
    if (!on) { m.hidden = true; b.setAttribute('aria-expanded', 'false'); return; }
    m.innerHTML = moreItems().map((x) => (x === '-' ? '<hr>' : `<button type="button" role="menuitem" data-more="${x[0]}"${x[0] === 'delete' ? ' class="danger"' : ''}>${esc(x[1])}${x[2] ? `<span class="k">${esc(x[2])}</span>` : ''}</button>`)).join('');
    m.hidden = false; b.setAttribute('aria-expanded', 'true');
    m.querySelector('button')?.focus();
  }
  $('#moreBtn').addEventListener('click', () => openMore($('#moreMenu').hidden));
  document.addEventListener('click', (e) => { if (!$('#moreMenu').hidden && !e.target.closest('#moreMenu, #moreBtn')) openMore(false); });
  $('#moreMenu').addEventListener('keydown', (e) => {
    const items = [...$('#moreMenu').querySelectorAll('button')], i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { openMore(false); $('#moreBtn').focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  });
  $('#moreMenu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-more]'); if (!b) return;
    openMore(false);
    switch (b.dataset.more) {
      case 'tasks': $('#tasksBtn').click(); break;
      case 'docs': $('#docsBtn').click(); break;
      case 'skills': $('#skillsBtn').click(); break;
      case 'questions': openQPanel(); break;
      case 'search': $('#search').classList.add('show'); $('#search').focus(); break;
      case 'transcript': downloadTranscript('md'); break;
      case 'desktop': openDesktop(); break;
      case 'tools': openTools(); break;
      case 'pause': setPaused((state.team[state.current]?.settings?.wake) !== 'paused'); break;
      case 'fix': { const x = document.createElement('button'); x.dataset.fixteam = '1'; x.hidden = true; document.body.append(x); x.click(); setTimeout(() => x.remove(), 5000); infoInline('Checking the team… what was fixed shows in the chat.'); break; }
      case 'autoscroll': $('#asBtn').click(); break;
      case 'archive': archiveProject(state.current, !state.rooms.find((r) => r.id === state.current)?.archived_at); break;
      case 'delete': deleteProjectDialog(projectOf(state.current)); break;
      case 'advanced': setMode('advanced'); break;
      case 'simple': setMode('simple'); break;
    }
  });
  $('#search').addEventListener('blur', () => { if (!$('#search').value) $('#search').classList.remove('show'); });
  $('#sTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sview]'); if (!b) return;
    if (b.dataset.sview === 'chat') { state.view = 'chat'; localSet('airc.view', 'chat'); applyView(); renderHeader(); renderMessages({ bottom: true }); return; }
    state.view = 'tasks'; state.taskTab = b.dataset.sview; localSet('airc.view', 'tasks'); localSet('airc.taskTab', state.taskTab); applyView();
  });
  $('#backBtn').addEventListener('click', () => { state.view = 'chat'; localSet('airc.view', 'chat'); applyView(); renderHeader(); renderMessages({ bottom: true }); });
  $('#panelBtn').addEventListener('click', () => { localSet('airc.rside', localGet('airc.rside') === 'off' ? 'on' : 'off'); rsLast = ''; renderRside(); renderSimpleHeader(); });
  $('#sTeamBtn').addEventListener('click', () => { document.body.classList.add('sheet-open'); rsLast = ''; renderRside(); $('#rside').querySelector('.rs-back')?.focus(); });
  $('#newProjBtn').addEventListener('click', () => openBuild());
  // Simple mode lands in a project (the latest), or on the new-project page when there's none
  function simpleHome() {
    if (!simple() || projectOf(state.current) || state.searching) return;
    const p = state.rooms.filter((r) => r.kind === 'project').sort((a, b) => (b.last_message_at || b.created_at || 0) - (a.last_message_at || a.created_at || 0))[0];
    if (p) selectRoom(p.id); else openBuild();
  }

  // the side panel in Simple mode: who's doing what, what's running, what was decided, what changed
  const ageText = (s) => (s < 90 ? 'just started' : s < 3600 ? `for ${Math.round(s / 60)} min` : `for ${(s / 3600).toFixed(s < 36000 ? 1 : 0)} h`);
  const shortText = (s, n = 90) => { s = String(s || '').replace(/\s+/g, ' ').replace(/[*_`#>]/g, '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const previewUrl = (port) => `${location.protocol}//${location.hostname}:${port}/`;
  function simplePanel(room) {
    const t = state.team[room] || {}, lead = String(t.settings?.lead || '').toLowerCase();
    if (state.tasks[room] === undefined && !(state.tasksAsked ||= {})[room]) { state.tasksAsked[room] = true; loadTasks(room).then(() => { if (room === state.current) { rsLast = ''; renderRside(); } }).catch(() => {}); }
    const tasks = state.tasks[room] || [];
    const qs = state.questions.filter((q) => q.room_id === room);
    const sec = (key, title, n, body) => `<details data-rs="${key}" ${rsOpen(key) ? 'open' : ''}><summary>${title}${n ? `<span class="n">${n}</span>` : ''}</summary>${body}</details>`;
    let team;
    if (!t.watching) team = `<div class="sp-empty">The team is not running.</div><div class="sp-fix">${state.host?.connected ? '<button type="button" class="tbtn pri" data-fixteam>Start the team</button>' : helperOff("it cannot be started yet")}</div>`;
    else {
      const rank = (n) => { const p = t.panes?.[n] || {}; return p.state === 'approval' ? 0 : qs.some((q) => q.status === 'open' && sameName(q.agent, n)) ? 1 : p.state === 'working' ? 2 : n.toLowerCase() === lead ? 3 : 4; };
      team = [...(t.agents || [])].sort((a, b) => rank(a) - rank(b)).map((n) => {
        const p = t.panes?.[n] || {}, a = state.agents.find((x) => sameName(x.name, n));
        const card = tasks.find((x) => x.status === 'doing' && sameName(x.assignee, n));
        const oq = qs.find((q) => q.status === 'open' && sameName(q.agent, n));
        let s, cls = '';
        const menu = p.state !== 'approval' ? paneMenu(p.text) : null;
        const pz = pausedAg(room, n);
        if (pz) { s = `Paused${pz.why ? `: ${pz.why}` : ''}`; cls = 'lim'; }
        else if (p.state === 'approval') { s = 'Needs your OK'; cls = 'warn'; }
        else if (menu) { s = 'Asking you something on its screen'; cls = 'warn'; }
        else if (p.limit) { s = `Paused: ${limitLabel(p)}${p.limit.kind === 'credits' ? ' (top up the account)' : ''}`; cls = 'lim'; }
        else if (oq) { s = 'Waiting for your answer'; cls = 'warn'; }
        else if (p.state === 'working') { s = a?.status || paneActivity(p.text) || (card ? card.title : 'Working'); cls = 'now'; }
        else if (bgTasks(p)) s = 'Running a long task';
        else if (card) s = `Has “${card.title}” in progress`;
        else s = p.state ? 'Waiting for work' : 'Not started';
        return `<div class="sp-row">${sav(n, paneDot(p))}<div class="bd"><div class="t">${esc(n)}${n.toLowerCase() === lead ? '<span class="lab">lead</span>' : `<button type="button" class="linkbtn mk-lead" data-mklead="${esc(n)}">Make lead</button>`}</div><div class="s ${cls}">${esc(s)}</div>
          ${p.state === 'approval' ? `<div class="s" style="white-space:normal">${esc(p.prompt || 'wants to do something that needs your permission')}</div>
            <div class="rs-ask"><button type="button" class="tbtn pri" data-approve="${esc(n)}" data-act="yes">Allow</button><button type="button" class="tbtn" data-approve="${esc(n)}" data-act="no">Do not allow</button></div>` : ''}
          ${menu ? `${menu.question ? `<div class="s" style="white-space:normal">${esc(menu.question)}</div>` : ''}${menuButtons(n, menu)}` : ''}${pz ? `<div class="rs-ask"><button type="button" class="tbtn" data-pausea="${esc(n)}" data-on="0">Resume</button></div>` : ''}</div></div>`;
      }).join('') + `<div class="sp-fix">Something not working? <button type="button" class="linkbtn" data-fixteam>Fix the team</button></div>`;
    }
    const procs = t.activity?.procs || [], boxes = t.activity?.containers || [];
    const run = !t.watching ? '<div class="sp-empty">Nothing, the team is not running.</div>' : !procs.length && !boxes.length ? '<div class="sp-empty">Nothing running in the background.</div>'
      : appRows(room) + procs.map((p) => `<div class="sp-row"><span class="dotx" aria-hidden="true"></span><div class="bd"><div class="t" style="font-weight:500;font-size:13.5px;overflow-wrap:anywhere">${esc(p.cmd)}</div>
          <div class="s">${esc([p.agent, ageText(p.age)].filter(Boolean).join(' · '))}${p.ports.length ? ` · <a href="${esc(previewUrl(p.ports[0]))}" target="_blank" rel="noopener">Open :${p.ports[0]}</a>` : ''}</div></div>
          <button type="button" class="mini" data-stopproc="${p.pid}" aria-label="Stop ${esc(p.cmd)}">Stop</button></div>`).join('');
    const decs = qs.filter((q) => q.status !== 'dismissed').sort((a, b) => (b.status === 'open') - (a.status === 'open') || (b.closed_at || b.created_at) - (a.closed_at || a.created_at)).slice(0, 8);
    const dec = !decs.length ? '<div class="sp-empty">Choices you make for the team show up here.</div>'
      : decs.map((q) => (q.status === 'open'
        ? `<button type="button" class="sp-dec open" data-sgo="${q.message_id || 0}">${SICON.need}<span>${esc(shortText(q.question))} <span class="who">· needs you</span></span></button>`
        : `<div class="sp-dec">${SICON.check}<span>${esc(shortText(q.question, 70))}: <b>${esc(shortText(q.status === 'assumed' ? q.fallback : ansText(q), 60))}</b> <span class="who">· ${q.status === 'assumed' ? 'no answer, went ahead' : sameName(q.answered_by, myName()) ? 'you' : esc(q.answered_by)}</span></span></div>`)).join('');
    const files = [...(t.activity?.files || []).map((f) => ({ name: f.path, at: f.mtime, doc: f.doc })),
      ...(state.files[room] || []).filter((a) => a.stored).map((a) => ({ name: a.name, at: a.created_at, url: a.url }))].sort((a, b) => b.at - a.at).slice(0, 8);
    const base = (n) => String(n).split('/').pop();
    const fl = !files.length ? '<div class="sp-empty">Files the team changes or you share show up here.</div>'
      : files.map((f) => {
        const inner = `${SICON.file}<span class="nm">${esc(base(f.name))}</span><span class="ago">${esc(agoShort(f.at))}</span>`;
        return f.doc ? `<button type="button" class="sp-file" data-rs-doc="${esc(f.doc)}" title="${esc(f.name)} · open">${inner}</button>`
          : f.url ? `<a class="sp-file" href="${f.url}" target="_blank" rel="noopener" title="${esc(f.name)}">${inner}</a>` : `<div class="sp-file" title="${esc(f.name)}">${inner}</div>`;
      }).join('') + '<div class="sp-fix"><button type="button" class="linkbtn" data-sdocs>Browse the docs</button></div>';
    const openDecs = decs.filter((q) => q.status === 'open').length;
    const tl = state.tasks[room] || [], open = tl.filter((x) => x.status !== 'done');
    const tcount = (st) => tl.filter((x) => x.status === st).length;
    const tsum = !tl.length ? '<div class="sp-empty">The lead adds tasks here when it plans your request.</div>'
      : `<div class="sp-empty" style="color:var(--text)">${[['todo', 'to do'], ['doing', 'doing'], ['review', 'in review'], ['qa', 'in QA'], ['blocked', 'blocked'], ['done', 'done']].filter(([k]) => tcount(k)).map(([k, l]) => `${tcount(k)} ${l}`).join(' · ')}</div>`;
    const tasksSec = sec('tsk', 'Tasks', open.length || '', tsum + '<div class="sp-fix"><button type="button" class="linkbtn" data-sview-go="board">Open the board</button> · <button type="button" class="linkbtn" data-sview-go="flow">See the flow</button></div>');
    return sec('who', 'Team', t.watching ? (t.agents || []).length : '', team) + tasksSec + sec('pins', 'Pinned', state.pins[room]?.length || '', pinsHtml(room)) + sec('run', 'Running now', (procs.length + boxes.length) || '', run)
      + sec('dec', 'Decisions', openDecs ? `${openDecs} need you` : '', dec) + sec('chg', 'Files', '', fl);
  }

  // Build your team: pick a ready-made team (teams/), adjust who's on it and their jobs, say what they work on
  const bt = { teamId: null, how: '', git: true, members: [], lead: '', hiring: false, name: '', brief: '', where: 'new', path: '' };
  const initialsOf = (n) => { const x = String(n).replace(/[^A-Za-z0-9]/g, ''); return (x.slice(0, 1).toUpperCase() + x.slice(1, 2).toLowerCase()) || '?'; };
  function btPick(id, render = true) {
    const t = teamTemplates().find((x) => x.id === id);
    bt.teamId = t ? t.id : ''; bt.how = t?.how || ''; bt.git = t ? t.git !== false : true;
    bt.members = t ? t.members.map((m) => ({ name: m.name, tool: m.tool || 'claude', model: m.model || '', role: forHuman(m.role), prompt: forHuman(m.prompt), open: false })) : [{ ...leadMember(), open: false }];
    bt.lead = t ? t.lead : 'lead'; bt.hiring = false;
    if (render) renderBuild();
  }
  function roleLibrary() {   // every member of every ready-made team, once, minus those already on this team
    const have = new Set(bt.members.map((m) => m.name.toLowerCase())), seen = new Set(), out = [];
    for (const t of teamTemplates()) for (const m of t.members) {
      const k = m.name.toLowerCase();
      if (have.has(k) || seen.has(k)) continue;
      seen.add(k); out.push({ ...m, team: t.name });
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }
  function openBuild() {
    if (bt.teamId === null) { bt.step = 'start'; bt.chosen = false; btPick(guessTeam(bt.brief), false); }
    $('#build').hidden = false; renderBuild(); $('#build').scrollTop = 0; $('#app').classList.remove('nav');
    api('/host').then((h) => { state.host = h; if (!$('#build').hidden && !$('#build').contains(document.activeElement)) renderBuild(); }).catch(() => {});
  }
  function closeBuild() { $('#build').hidden = true; }
  function hirePanel() {
    const lib = roleLibrary();
    return `<div class="bd-hp"><b>Hire from the role library</b>
      <div class="bd-lib">${lib.map((m, i) => `<button type="button" class="bd-role-btn" data-bd-hire="${i}"><b>${esc(m.name)}</b><span>${esc(forHuman(m.role))}</span><small>from ${esc(m.team)}</small></button>`).join('') || '<span class="mut">Everyone in the library is already on your team.</span>'}</div>
      <b>Or describe a new role</b>
      <div class="bd-new"><input id="bdNewName" class="bd-in" placeholder="Name, e.g. translator" spellcheck="false" aria-label="Name">
        <input id="bdNewRole" class="bd-in" placeholder="Their role in a few words" aria-label="Role">
        <textarea id="bdNewJob" class="bd-in" rows="3" placeholder="Their job: what they do, who gives them work, who they hand it to, what they never do" aria-label="Job"></textarea>
        <button type="button" class="tbtn pri" data-bd="addnew">Add to the team</button></div></div>`;
  }
  function renderBuild() {
    if (bt.step !== 'full') { renderNpStart(); return; }
    const h = state.host || {}, ts = teamTemplates();
    const base = parentBase();
    $('#build').innerHTML = `<div class="bd-wrap">
      <div class="bd-top"><button type="button" class="linkbtn" data-bd="start" style="margin:0">← Back</button><h1>Build your team</h1><button type="button" class="bd-x" data-bd="close" aria-label="Close">×</button></div>
      <p class="bd-lead">Hire the roles you need, the way you'd staff a small office. Each one gets a job you can read and change.</p>
      ${h.connected ? '' : `<div class="bd-warn">${helperOff('the team cannot be created yet')}</div>`}
      ${h.connected && !(h.clis || []).includes('claude') ? `<div class="bd-warn">Claude Code is not installed on this computer, and your team runs on it. Open <b>Settings → Setup</b> to install it.</div>` : ''}
      <section><h2>1. Start from a ready-made team</h2>
        <div class="bd-grid">${ts.map((t) => `<button type="button" class="bd-tpl ${t.id === bt.teamId ? 'on' : ''}" data-bd-team="${esc(t.id)}" aria-pressed="${t.id === bt.teamId}"><b>${esc(t.name)}</b>${t.summary ? `<span>${esc(forHuman(t.summary))}</span>` : ''}<small>${t.members.map((m) => esc(m.name)).join(' · ')}</small></button>`).join('')}
          <button type="button" class="bd-tpl ${bt.teamId === '' ? 'on' : ''}" data-bd-team="" aria-pressed="${bt.teamId === ''}"><b>Start with a lead</b><span>Just the lead orchestrator; hire the rest yourself.</span></button></div></section>
      <section><h2>2. Your team <span class="mut">· ${bt.members.length} ${bt.members.length === 1 ? 'member' : 'members'}</span></h2>
        <div class="bd-grid">${bt.members.map((m, i) => `<div class="bd-mem ${m.name === bt.lead ? 'lead' : ''}" data-i="${i}">
            <div class="bd-mh"><span class="bd-av" style="background:${colorFor(m.name)}">${esc(initialsOf(m.name))}</span>
              <div class="bd-mn"><input class="bd-name" value="${esc(m.name)}" aria-label="Name" spellcheck="false">
                <span class="bd-tag">${m.name === bt.lead ? 'TEAM LEAD' : '<button type="button" class="linkbtn" data-bd="lead">Make lead</button>'}</span></div>
              <button type="button" class="bd-rm" data-bd="rm" aria-label="Remove ${esc(m.name)}" title="Remove">×</button></div>
            <input class="bd-role" value="${esc(m.role)}" placeholder="Their role in a few words" aria-label="Role">
            <details ${m.open ? 'open' : ''}><summary>Their job</summary><textarea class="bd-job" rows="7" placeholder="What they do, how they do it, who they hand off to, what they never do" aria-label="Job">${esc(m.prompt)}</textarea></details>
          </div>`).join('')}
          <button type="button" class="bd-hire" data-bd="hire" aria-expanded="${bt.hiring}">＋ Hire someone</button></div>
        ${bt.hiring ? hirePanel() : ''}</section>
      <section><h2>3. What should they work on?</h2>
        <label class="bd-l" for="bdName">Name</label><input id="bdName" class="bd-in" value="${esc(bt.name)}" placeholder="e.g. Company briefings">
        <label class="bd-l" for="bdBrief">The work, in your own words</label>
        <textarea id="bdBrief" class="bd-in" rows="4" placeholder="What should the team do, for whom, and what does done look like? They will ask you if anything is unclear.">${esc(bt.brief)}</textarea></section>
      <section><h2>4. Where it is saved</h2>
        <label class="bd-r"><input type="radio" name="bdWhere" value="new" ${bt.where !== 'existing' ? 'checked' : ''}> A new folder: <code id="bdSlug">${esc(base)}/${esc(slugOf(bt.name) || '…')}</code></label>
        ${bt.where !== 'existing' ? `<div class="bd-pick bd-par">${h.picker ? '<button type="button" class="tbtn" data-bd="parent">Change where…</button>' : ''}
          ${bt.ptype || !h.picker ? '' : '<button type="button" class="linkbtn" data-bd="ptype">or type a location</button>'}
          ${newParent() ? `<span class="mut">·</span><button type="button" class="linkbtn" data-bd="pdefault">back to ${esc(defaultParent())}</button>` : ''}</div>
          ${bt.ptype || !h.picker ? `<div class="bd-pick"><input id="bdParent" class="bd-in" value="${esc(base)}" placeholder="~/Documents" spellcheck="false" aria-label="Where to create the folder"></div>` : ''}` : ''}
        <label class="bd-r"><input type="radio" name="bdWhere" value="existing" ${bt.where === 'existing' ? 'checked' : ''}> A folder I already have</label>
        ${bt.where === 'existing' ? `<div class="bd-pick"><input id="bdPath" class="bd-in" value="${esc(bt.path)}" placeholder="~/work/my-project" spellcheck="false" aria-label="Folder">${h.picker ? '<button type="button" class="tbtn" data-bd="browse">Browse…</button>' : ''}</div>
          <label class="bd-r bd-untouched"><input type="checkbox" id="bdUntouched" ${bt.untouched !== false ? 'checked' : ''}> Leave this folder untouched. TropaAI keeps the team's files in a different folder.</label>` : ''}</section>
      <div class="bd-foot"><span class="err" id="bdErr" role="alert"></span><span class="mut">Runs on Claude Code. Other models and CLIs: switch to Advanced.</span>
        <button type="button" class="send" data-bd="create" ${h.connected ? '' : 'disabled'}>Create team and start</button></div>
    </div>`;
  }
  // Simple's New project: describe the work in one box; the team is picked from what you write (or choose one)
  const NP_CHIPS = [
    ['website-studio', 'Website', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>'],
    ['small-dev-team', 'App or tool', '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>'],
    ['research-publishing', 'Writing', '<path d="M4 20h4L19 9l-4-4L4 16z"/>'],
    ['market-research', 'Research', '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'],
    ['bookkeeping', 'Bookkeeping', '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
  ];
  const NP_GUESS = [
    ['website-studio', /\b(web ?site|web ?app|landing page|online (shop|store)|e-?commerce|homepage|web page|portfolio site)\b/i],
    ['small-dev-team', /\b(app|application|tool|script|bot|api|software|program|plugin|extension|dashboard|game|code|bug|feature|automat\w*)\b/i],
    ['bookkeeping', /\b(book-?keep\w*|books|invoices?|expenses?|receipts?|tax(es)?|accounting|reconcil\w*|payroll|bank statements?)\b/i],
    ['customer-support', /\b(customer (support|service|questions)|support tickets?|help ?desk|faqs?|complaints?|inbox)\b/i],
    ['email-marketing', /\b(newsletters?|email (campaigns?|marketing|list)|mailchimp|drip)\b/i],
    ['grant-writing', /\b(grants?|funding application|funders?)\b/i],
    ['paid-ads', /\b(ads|advert\w*|google ads|facebook ads|meta ads|ppc|ad campaigns?)\b/i],
    ['recruitment', /\b(hire|hiring|recruit\w*|job (ad|post\w*)|candidates?|interviews?)\b/i],
    ['seo', /\b(seo|search engines?|rank(ing)? on google|keywords?|backlinks?)\b/i],
    ['social-media', /\b(social media|instagram|tiktok|linkedin|twitter|facebook page|posts? (on|for))\b/i],
    ['sales-outreach', /\b(sales|prospects?|outreach|cold (emails?|calls?)|book meetings|lead gen\w*)\b/i],
    ['market-research', /\b(market|competitors?|industry|customer research|surveys?|pricing research)\b/i],
    ['research-publishing', /\b(research|article|report|blog|essay|write( up)?|publish\w*|guide|ebook|book)\b/i],
  ];
  function guessTeam(text) {
    const ids = new Set(teamTemplates().map((t) => t.id));
    let best = '', score = 0;
    for (const [id, rx] of NP_GUESS) {
      if (!ids.has(id)) continue;
      const n = (String(text).match(new RegExp(rx.source, 'gi')) || []).length;
      if (n > score) { best = id; score = n; }
    }
    return best;
  }
  function npAutoPick(force) {
    if (bt.chosen) return;
    const id = guessTeam(bt.brief);
    if (id === bt.teamId && !force) return;
    btPick(id, false);
    const who = $('#npWho'); if (who) who.innerHTML = npWho();
    document.querySelectorAll('[data-np-team]').forEach((c) => c.setAttribute('aria-pressed', 'false'));
  }
  function npName(text) {   // "Build a website for my bakery…" → "Website bakery", unique among the projects
    const stop = new Set('a an the and or for of to in on with my our me us we i i\'d id i\'m want would like please help need needs make build create set up setup start new some that this it is are be can could should will from about into using use do get'.split(' '));
    const words = String(text).split(/[.\n!?]/)[0].toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter((w) => w && !stop.has(w));
    let name = words.slice(0, 3).join(' ') || 'my project';
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const taken = new Set(state.rooms.map((r) => String(r.project || '').toLowerCase()));
    let out = name, i = 2;
    while (taken.has(slugOf(out))) out = `${name} ${i++}`;
    return out;
  }
  function npWho() {
    const t = teamTemplates().find((x) => x.id === bt.teamId);
    if (!t) return bt.brief.trim() ? `<span>A lead plans the work with you and adds teammates when they are needed.</span> <button type="button" class="linkbtn" data-bd="full">Choose a team</button>` : '';
    const ms = bt.members;
    return `<span class="s-avs">${ms.slice(0, 4).map((m) => sav(m.name)).join('')}</span><span><b>${esc(t.name)}:</b> ${esc(ms.map((m) => m.name).join(', '))}</span> <button type="button" class="linkbtn" data-bd="full">Change</button>`;
  }
  function renderNpStart() {
    const h = state.host || {};
    const hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const hasProjects = state.rooms.some((r) => r.kind === 'project');
    const keep = document.activeElement?.id === 'npGoal' ? [$('#npGoal').selectionStart, $('#npGoal').selectionEnd] : null;
    $('#build').innerHTML = `<div class="nps-start">
      ${hasProjects ? '<button type="button" class="bd-x" data-bd="close" aria-label="Close">×</button>' : ''}
      <div class="nps-hi">${esc(hi)}${state.human ? `, ${esc(state.human)}` : ''}</div>
      <h1>What should your team work on?</h1>
      ${h.connected ? '' : `<div class="bd-warn">${helperOff('the team cannot be created yet')}</div>`}
      ${h.connected && !(h.clis || []).includes('claude') ? `<div class="bd-warn">Claude Code is not installed on this computer, and your team runs on it. Open <b>Settings → Setup</b> to install it.</div>` : ''}
      <div class="nps-box">
        <label for="npGoal" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Describe the work</label>
        <textarea id="npGoal" rows="3" placeholder="For example: build a website for my bakery with our menu and a way to order cakes">${esc(bt.brief)}</textarea>
        <div class="nps-row">
          <button type="button" class="nps-folder" data-bd="npfolder" title="${bt.where === 'existing' && bt.path ? esc(bt.path) : 'Work on a folder you already have (it stays untouched)'}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg><span class="nm">${bt.where === 'existing' && bt.path ? esc(baseName(bt.path)) : 'Use a folder from my computer'}</span></button>
          ${bt.where === 'existing' && bt.path ? '<button type="button" class="nps-clear" data-bd="npclear" aria-label="Do not use this folder">×</button>' : ''}
          <button type="button" class="nps-go" data-bd="create" ${h.connected ? '' : 'disabled'}>Start <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
      </div>
      <div class="err" id="bdErr" role="alert"></div>
      <div>
        <div class="nps-q">${bt.chosen ? 'Your team:' : "We will pick the right team from what you write. Or choose one:"}</div>
        <div class="nps-chips">${NP_CHIPS.filter(([id]) => teamTemplates().some((t) => t.id === id)).map(([id, label, path]) => `<button type="button" class="nps-chip" data-np-team="${id}" aria-pressed="${bt.chosen && bt.teamId === id}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>${esc(label)}</button>`).join('')}
          <button type="button" class="nps-more" data-bd="full">See all teams ›</button></div>
      </div>
      <div class="nps-who" id="npWho" aria-live="polite">${npWho()}</div>
      <ol class="nps-how" aria-label="How it works"><li><b>You describe the work</b> in your own words.</li><li><b>The team plans it first</b> and shows you the plan, so nothing is guessed.</li><li><b>They do the work</b> and ask you only when a choice is yours.</li></ol>
    </div>`;
    if (keep) { const g = $('#npGoal'); g.focus(); g.setSelectionRange(keep[0], keep[1]); }
  }
  $('#build').addEventListener('input', (e) => {
    const t = e.target, card = t.closest('.bd-mem'), m = card && bt.members[Number(card.dataset.i)];
    if (m && t.classList.contains('bd-name')) { if (bt.lead === m.name) bt.lead = t.value; m.name = t.value; }
    else if (m && t.classList.contains('bd-role')) m.role = t.value;
    else if (m && t.classList.contains('bd-job')) m.prompt = t.value;
    else if (t.id === 'bdName') { bt.name = t.value; const sl = $('#bdSlug'); if (sl) sl.textContent = sl.textContent.replace(/[^/]*$/, slugOf(t.value) || '…'); }
    else if (t.id === 'bdBrief') bt.brief = t.value;
    else if (t.id === 'npGoal') { bt.brief = t.value; npAutoPick(); }
    else if (t.id === 'bdPath') bt.path = t.value;
    else if (t.id === 'bdUntouched') bt.untouched = t.checked;
    else if (t.id === 'bdParent') { setNewParent(t.value); const sl = $('#bdSlug'); if (sl) sl.textContent = `${t.value.trim().replace(/\/+$/, '') || '…'}/${slugOf(bt.name) || '…'}`; }
  });
  $('#build').addEventListener('toggle', (e) => { const card = e.target.closest?.('.bd-mem'); if (card && e.target.tagName === 'DETAILS') bt.members[Number(card.dataset.i)].open = e.target.open; }, true);
  $('#build').addEventListener('change', (e) => { if (e.target.name === 'bdWhere') { bt.where = e.target.value; renderBuild(); } });
  $('#build').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.rooms.some((r) => r.kind === 'project')) closeBuild();
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'npGoal' && !e.isComposing) { e.preventDefault(); $('#build .nps-go')?.click(); }
  });
  $('#build').addEventListener('click', async (e) => {
    const chip = e.target.closest('[data-np-team]');
    if (chip) { const id = chip.dataset.npTeam; if (bt.chosen && bt.teamId === id) { bt.chosen = false; npAutoPick(true); } else { bt.chosen = true; btPick(id, false); } renderNpStart(); return; }
    const tpl = e.target.closest('[data-bd-team]');
    if (tpl) { btPick(tpl.dataset.bdTeam); return; }
    const hire = e.target.closest('[data-bd-hire]');
    if (hire) {
      const m = roleLibrary()[Number(hire.dataset.bdHire)];
      if (m) bt.members.push({ name: m.name, tool: m.tool || 'claude', model: m.model || '', role: forHuman(m.role), prompt: forHuman(m.prompt), open: false });
      if (!bt.lead && bt.members.length) bt.lead = bt.members[0].name;
      bt.hiring = false; renderBuild(); return;
    }
    const b = e.target.closest('[data-bd]'); if (!b) return;
    const card = b.closest('.bd-mem'), i = card ? Number(card.dataset.i) : -1;
    switch (b.dataset.bd) {
      case 'close': closeBuild(); return;
      case 'full': bt.step = 'full'; renderBuild(); $('#build').scrollTop = 0; return;
      case 'start': bt.step = 'start'; break;
      case 'npclear': bt.where = 'new'; bt.path = ''; break;
      case 'npfolder': {
        if (!state.host?.picker) { bt.step = 'full'; bt.where = 'existing'; break; }
        b.disabled = true;
        try {
          const r = await api('/host/pick-folder', { method: 'POST', body: {} });
          if (r.ok && r.path) { const home = state.host?.home; bt.path = home && r.path.startsWith(home + '/') ? '~' + r.path.slice(home.length) : r.path; bt.where = 'existing'; bt.untouched = true; }
          else if (!r.cancelled) { renderBuild(); $('#bdErr').textContent = r.error || "Could not open the folder window."; return; }
        } catch (err) { renderBuild(); $('#bdErr').textContent = err.message; return; }
        break;
      }
      case 'lead': bt.lead = bt.members[i].name; break;
      case 'rm': if (bt.members.length === 1) { $('#bdErr').textContent = 'Every project room keeps at least one agent, its lead.'; return; } { const [gone] = bt.members.splice(i, 1); if (gone?.name === bt.lead) bt.lead = bt.members[0]?.name || ''; break; }
      case 'hire': bt.hiring = !bt.hiring; break;
      case 'addnew': {
        const name = $('#bdNewName').value.trim().replace(/\s+/g, '-');
        if (!/^[A-Za-z0-9._-]{1,40}$/.test(name)) { $('#bdNewName').focus(); $('#bdErr').textContent = 'Give them a name: letters, digits, - _ or . (no spaces).'; return; }
        if (bt.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) { $('#bdErr').textContent = `There is already a ${name} on the team.`; return; }
        bt.members.push({ name, tool: 'claude', model: '', role: $('#bdNewRole').value.trim(), prompt: $('#bdNewJob').value.trim(), open: false });
        if (!bt.lead) bt.lead = name;
        bt.hiring = false; break;
      }
      case 'ptype': bt.ptype = true; break;
      case 'pdefault': setNewParent(''); bt.ptype = false; break;
      case 'parent': {
        b.disabled = true; b.textContent = 'Choose in the window that opened…';
        try { const p = await pickParent(); if (p) setNewParent(p); }
        catch (err) { renderBuild(); $('#bdErr').textContent = err.message; return; }
        break;
      }
      case 'browse': {
        b.disabled = true; b.textContent = 'Choose in the window that opened…';
        try {
          const r = await api('/host/pick-folder', { method: 'POST', body: {} });
          if (r.ok && r.path) { const home = state.host?.home; bt.path = home && r.path.startsWith(home + '/') ? '~' + r.path.slice(home.length) : r.path; if (!bt.name) bt.name = baseName(r.path); }
          else if (!r.cancelled) { renderBuild(); $('#bdErr').textContent = r.error || "Could not open the folder window."; return; }
        } catch (err) { renderBuild(); $('#bdErr').textContent = err.message; return; }
        break;
      }
      case 'create': if (bt.step !== 'full' && bt.brief.trim()) bt.name = bt.where === 'existing' && bt.path ? baseName(bt.path) : npName(bt.brief); await btCreate(b); return;
      default: return;
    }
    renderBuild();
  });
  async function btCreate(btn) {
    const fail = (t) => { $('#bdErr').textContent = t; };
    fail('');
    const name = bt.name.trim(), existing = bt.where === 'existing', path = existing ? bt.path.trim() : '';
    if (!bt.members.length) return fail('Hire at least one person.');
    if (bt.members.some((m) => !/^[A-Za-z0-9._-]{1,40}$/.test(m.name))) return fail('Names can use letters, digits, - _ and . (no spaces).');
    const low = bt.members.map((m) => m.name.toLowerCase());
    if (new Set(low).size !== low.length) return fail('Each member needs a different name.');
    if (!bt.brief.trim()) { ($('#bdBrief') || $('#npGoal'))?.focus(); return fail('Say what the team should work on.'); }
    if (!name) { $('#bdName')?.focus(); return fail('Give the work a name.'); }
    if (existing && !/^(~|\/)/.test(path)) return fail('Choose the folder with Browse…, or type its full path, e.g. ~/work/my-app');
    const parent = existing ? '' : newParent();
    if (parent && !/^(~|\/)/.test(parent)) return fail('Type the full path of where to create the folder, e.g. ~/Documents');
    const lead = bt.members.some((m) => m.name === bt.lead) ? bt.lead : bt.members[0].name;
    const how = bt.how ? `## How this team works\n${forHuman(bt.how)}` : '';
    const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Creating…';
    try {
      const slug = slugOf(name), room = await ensureRoomFor(name);
      const made = await api('/projects', { method: 'POST', body: {
        name, slug, existing, untouched: existing && bt.untouched !== false, path: path || undefined, parent: parent || undefined, folder: slug, topic: name, brief: bt.brief.trim(), files: [],
        agents: bt.members.map((m) => ({ name: m.name, tool: m.tool || 'claude', model: m.model || '', role: m.role, prompt: [m.prompt, how].filter(Boolean).join('\n\n') })),
        lead, kickoff: `@${lead} Before anyone starts, make a plan with the team and show it to me in a few lines. Ask me anything that is unclear.`,   // the agents' own instructions point them to the brief in docs/
        tools: [], design_system: '', git: bt.git && !!state.host?.git, auto_approve: false, start: true, trust: true, keys: {} } });
      Object.assign(bt, { teamId: null, members: [], lead: '', name: '', brief: '', path: '', where: 'new', hiring: false, step: 'start', chosen: false });
      closeBuild(); state.view = 'chat'; localSet('airc.view', 'chat'); selectRoom(room.id);
      if (Object.keys(made?.renamed || {}).length) infoInline(`Names already used in another project: ${Object.entries(made.renamed).map(([o, n]) => `${o} → @${n}`).join(', ')}.`);
    } catch (err) { fail(err.message); }
    finally { btn.disabled = false; btn.innerHTML = label; }
  }
  // ---------- Setup check: what this computer has (first run, and Settings → Setup) ----------
  const CLI_INSTALL = {
    claude: ['Claude Code', 'curl -fsSL https://claude.ai/install.sh | bash'],
    codex: ['Codex', 'npm install -g @openai/codex'],
    opencode: ['OpenCode', 'curl -fsSL https://opencode.ai/install | bash'],
    qwen: ['Qwen Code', 'npm install -g @qwen-code/qwen-code'],
    gemini: ['Gemini CLI', 'npm install -g @google/gemini-cli'],
    agy: ['Antigravity CLI', 'curl -fsSL https://antigravity.google/cli/install.sh | bash'],
  };
  const suCmd = (c) => `<div class="su-cmd"><span>${esc(c)}</span><button type="button" data-copy-cmd="${esc(c)}">Copy</button></div>`;
  function suRow(ok, title, body, optional) {
    const ic = ok === true ? '<span style="color:var(--ok)">✓</span>' : ok === 'opt' ? '<span class="mut">○</span>' : '<span style="color:var(--human)">!</span>';
    return `<div class="su-row"><div class="su-ic" aria-label="${ok === true ? 'ready' : 'needs attention'}">${ic}</div><div class="su-b"><b>${title}${optional ? ' <span class="opt">optional</span>' : ''}</b>${body}</div></div>`;
  }
  async function renderSetup() {
    try { state.host = await api('/host'); } catch { state.host = { connected: false }; }
    let ver = '';
    try { ver = (await (await fetch('/health')).json()).version || ''; } catch {}
    const h = state.host || {}, c = h.claude || {}, clis = h.clis || [], k = keysInfo();
    const rows = [];
    rows.push(suRow(true, 'Chat server', `<span class="st">Running at ${esc(location.host)}${h.version ? ` · TropaAI ${esc(h.version)}` : ''}${ver ? ` · server ${esc(ver)}` : ''}</span>`));
    rows.push(suRow(!!h.connected, 'Host helper', h.connected
      ? `<span class="st">Running · projects go in <code>${esc((h.projects_dir || '~/projects').replace(h.home || '\u0000', '~'))}</code></span>`
      : `<span>It creates project folders and starts the agents. Start everything with:</span>${suCmd('tropa start')}`));
    rows.push(suRow(!!(c.installed && c.signed_in), 'Claude Code <span class="opt">for setting up projects by chat</span>', !h.connected ? '<span class="st">Checked once the host helper runs.</span>'
      : !c.installed ? `<span>Not installed. Install it, then run <code>claude</code> once to sign in:</span>${suCmd(CLI_INSTALL.claude[1])}`
      : c.signed_in ? `<span class="st">${esc(c.version || 'installed')} · signed in</span>`
      : `<span>${esc(c.version || 'Installed')}, but it does not look signed in. Run this once and follow the login (ignore this if you use an API key):</span>${suCmd('claude')}`));
    rows.push(suRow(!!h.git, 'git', h.git ? `<span class="st">${esc(h.git)}</span>` : `<span>Agents use it for branches and reviews. Install:</span>${suCmd(h.git_hint || 'https://git-scm.com/downloads')}`));
    const others = ['opencode', 'codex', 'qwen', 'gemini', 'agy'];
    rows.push(suRow(others.some((t) => clis.includes(t)) ? true : 'opt', 'More agent CLIs', `<span class="st">${others.filter((t) => clis.includes(t)).map((t) => CLI_INSTALL[t][0] + ' ✓').join(' · ') || 'Agents can also run on OpenCode, Codex, Qwen Code, Gemini CLI or Antigravity CLI.'}</span>` +
      others.filter((t) => !clis.includes(t)).map((t) => `<span>${CLI_INSTALL[t][0]}:</span>${suCmd(CLI_INSTALL[t][1])}`).join(''), true));
    rows.push(suRow(k.openrouter?.ready || k.gemini?.ready ? true : 'opt', 'API keys', `<span class="st">OpenRouter ${k.openrouter?.ready ? '✓ ' + esc(k.openrouter.masked || '') : 'not set'} · Gemini ${k.gemini?.ready ? '✓ ' + esc(k.gemini.masked || '') : 'not set (Google sign-in works too)'}</span>
      <span><button type="button" class="linkbtn" data-key-open="openrouter">Set up OpenRouter</button> · <button type="button" class="linkbtn" data-key-open="gemini">Set up Gemini</button></span>`, true));
    rows.push(suRow(h.ngrok?.installed && h.ngrok?.authed ? true : 'opt', 'Public links (ngrok)', h.ngrok?.installed && h.ngrok?.authed ? '<span class="st">Ready</span>'
      : `<span>Lets agents share a running app with a link. ${h.ngrok?.installed ? 'Add your free token once:' : 'Install it, then add your free token:'}</span>${h.ngrok?.installed ? '' : suCmd(navigator.platform.startsWith('Mac') ? 'brew install ngrok' : 'https://ngrok.com/download')}${suCmd('ngrok config add-authtoken <your token>')}`, true));
    rows.push(suRow('opt', 'Start TropaAI when you log in', `<span>So the chat is always at this address:</span>${suCmd('tropa autostart on')}`, true));
    $('#suRows').innerHTML = rows.join('');
    $('#suGo').disabled = !h.connected;
  }
  let suTimer = 0;
  async function openSetup() {
    $('#setupDlg').showModal(); await renderSetup();
    clearInterval(suTimer); suTimer = setInterval(() => { if ($('#setupDlg').open) renderSetup(); else clearInterval(suTimer); }, 8000);
  }
  $('#suAgain').addEventListener('click', () => renderSetup());
  $('#suGo').addEventListener('click', () => { localSet('airc.setupDone', '1'); $('#setupDlg').close(); $('#newRoom').click(); });
  $('#setupDlg').addEventListener('close', () => { if (state.host?.connected) localSet('airc.setupDone', '1'); });
  $('#openSetup').addEventListener('click', () => { $('#settingsDlg').close(); openSetup(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy-cmd]'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copyCmd).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500); }).catch(() => {});
  });
  // first run: `tropa start` opens /?setup=1; show the check until it has been done once (or when there are no projects yet)
  setTimeout(async () => {
    const asked = new URLSearchParams(location.search).has('setup');
    if (asked) history.replaceState(null, '', location.pathname + location.hash);
    const fresh = !state.rooms.some((r) => String(r.id).startsWith('project:'));
    const setup = () => { if (localGet('airc.setupDone') !== '1' && (asked || fresh)) openSetup(); };
    if (!state.humanSet && localGet('airc.named') !== '1' && (simple() || fresh)) openHello(setup);
    else setup();
  }, 1200);

  // ---------- New project by chat with Claude (Claude Code on the host; the form stays available) ----------
  const cp = { messages: [], busy: false, err: '', auth: false };
  const claudeInfo = () => state.host?.claude || {};
  const CP_STARTERS = ['A web app with a small team', 'A research project with fact-checking', 'Add a team to an existing folder', 'Use a brief I will paste'];
  function cpPlanHtml(p, latest) {
    const ag = p.agents || [];
    const chips = [p.design_system && `Design system: ${p.design_system}`, ...(p.tools || []).map((t) => `Tool: ${t}`), p.auto_approve && 'Auto-approve on',
      p.settings?.team_growth && `New agents: ${{ ask: 'ask me', auto: 'automatic', off: 'off' }[p.settings.team_growth]}${p.settings.team_growth === 'auto' && p.settings.auto_agents_per_hour != null ? ` · ${p.settings.auto_agents_per_hour}/h` : ''}`,
      p.settings?.team_shrink && `Lead removes: ${{ ask: 'ask me', auto: 'automatic', off: 'off' }[p.settings.team_shrink]}`].filter(Boolean);
    return `<div class="cp-plan"><div class="h"><b>${esc(p.name || 'New project')}</b><code>${esc(p.path || `${(state.host?.projects_dir || '~/projects').replace(state.host?.home || '\u0000', '~')}/${p.folder || slugOf(p.name || '')}`)}</code>
        <small class="mut">${p.path ? 'existing folder' : 'new folder · git'}</small></div>
      <table><thead><tr><th>AGENT</th><th>RUNS ON</th><th>JOB</th></tr></thead><tbody>${ag.map((a) => `<tr><td><b>${a.name === p.lead ? '★ ' : ''}${esc(a.name)}</b></td>
        <td>${esc((CLI_FULL[a.tool] || a.tool))}${a.model ? ` · <code>${esc(a.model)}</code>` : ''}</td><td>${esc(a.role || '')}</td></tr>`).join('')}</tbody></table>
      ${chips.length ? `<div class="chips">${chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>` : ''}
      ${p.brief ? `<details><summary>The brief for the team (docs/SPEC.md)</summary><div class="body">${md(p.brief)}</div></details>` : ''}
      ${latest ? `<div class="acts"><button type="button" class="primary" data-cp-create>Create project and start the team</button><button type="button" data-cp-edit>Edit as a form</button>
        <small>or reply with changes</small></div>` : ''}</div>`;
  }
  function renderChat() {
    const h = state.host || {}, c = claudeInfo();
    $('#cpBadge').className = 'cp-badge' + (c.installed ? ' ok' : '');
    $('#cpBadge').textContent = !h.connected ? 'host helper not running' : c.installed ? `Claude Code${c.version ? ' ' + c.version.split(' ')[0] : ''}` : 'Claude Code not found';
    const ready = h.connected && c.installed;
    $('#cpSend').hidden = !ready;
    if (!ready || cp.auth) {
      $('#cpBody').innerHTML = `<div class="cp-req">${!h.connected
        ? `<b>TropaAI's helper is not running.</b><span>${helperOff('Claude cannot plan the project here yet')}</span>`
        : `<b>${cp.auth ? 'Claude Code needs you to sign in' : 'New projects can be set up by chatting with Claude'}</b>
          <span>${cp.auth ? esc(cp.err) : 'It runs as Claude Code on this computer, which is not installed yet. Your agents can still use any CLI; this is only for the setup chat.'}</span>
          ${cp.auth ? '' : '<span>1. Install Claude Code:</span><pre>curl -fsSL https://claude.ai/install.sh | bash</pre>'}
          <span>${cp.auth ? '' : '2. '}Run <code>claude</code> once in a terminal and sign in, then close it.</span>`}
        <div><button type="button" class="primary" data-cp-recheck>Check again</button> <button type="button" data-cp-form>Use the form</button></div></div>`;
      return;
    }
    const last = cp.messages.map((m, i) => (m.plan ? i : -1)).filter((i) => i >= 0).pop();
    const intro = `<div class="cp-msg ai"><div class="cp-av" aria-hidden="true">C</div><div class="b"><p>Hi ${esc(state.human || '')}! Tell me what you want to build or research, in your own words. I will ask questions and suggest a team and models. When you approve, I set up the project.</p>
      <p class="mut" style="margin:0">Adding a team to an existing folder? Just say where it is.</p></div></div>`;
    $('#cpBody').innerHTML = intro + (cp.messages.length ? '' : `<div class="cp-chips">${CP_STARTERS.map((t) => `<button type="button" data-cp-start="${esc(t)}">${esc(t)}</button>`).join('')}</div>`) +
      cp.messages.map((m, i) => (m.role === 'user' ? `<div class="cp-msg me"><div class="b">${esc(m.content)}</div></div>`
        : `<div class="cp-msg ai"><div class="cp-av" aria-hidden="true">C</div><div class="b">${md(m.content || '')}${m.plan ? cpPlanHtml(m.plan, i === last) : ''}</div></div>`)).join('') +
      (cp.busy ? '<div class="cp-think">Claude is thinking… (this can take up to a minute)</div>' : '') + (cp.err ? `<div class="cp-err">${esc(cp.err)}</div>` : '');
    $('#cpGo').disabled = cp.busy;
    const b = $('#cpBody'); b.scrollTop = b.scrollHeight;
  }
  async function openChat() {
    try { state.host = await api('/host'); } catch { state.host = { connected: false }; }
    localSet('airc.npMode', 'chat');
    $('#chatDlg').showModal(); renderChat();
    if (!$('#cpSend').hidden) $('#cpInput').focus();
  }
  async function cpSend(text) {
    text = String(text || '').trim();
    if (!text || cp.busy) return;
    cp.messages.push({ role: 'user', content: text }); cp.busy = true; cp.err = ''; $('#cpInput').value = ''; renderChat();
    try {
      const msgs = cp.messages.map((m) => ({ role: m.role, content: m.content + (m.plan ? `\n\n(Plan I proposed: ${JSON.stringify(m.plan)})` : '') }));
      const r = await api('/project-chat', { method: 'POST', body: { messages: msgs } });
      if (!r.ok) { cp.err = r.error || 'Claude did not answer.'; cp.auth = !!r.auth; cp.messages.pop(); $('#cpInput').value = text; }
      else cp.messages.push({ role: 'assistant', content: r.reply || (r.plan ? 'Here is the plan.' : ''), plan: r.plan || null });
    } catch (err) { cp.err = err.message; cp.messages.pop(); $('#cpInput').value = text; }
    finally { cp.busy = false; renderChat(); }
  }
  const cpPlan = () => [...cp.messages].reverse().find((m) => m.plan)?.plan;
  async function cpCreate(btn) {
    const p = cpPlan(); if (!p) return;
    btn.disabled = true; btn.textContent = 'Creating…'; cp.err = '';
    try {
      const name = p.name || p.folder || 'New project';
      const slug = slugOf(p.path ? (baseName(p.path) || p.name) : (p.folder || name));   // the room is named after the folder
      const room = await api('/rooms', { method: 'POST', body: { project: slug, topic: name } });
      if (!state.rooms.find((r) => r.id === room.id)) state.rooms.push({ ...room, message_count: 0, unread_live: 0 });
      const made = await api('/projects', { method: 'POST', body: { name, slug: room.id.replace(/^project:/, ''), existing: !!p.path, path: p.path || undefined, folder: p.path ? slug : (p.folder || slug), topic: name,
        brief: p.brief || '', files: [], agents: (p.agents || []).map((a) => ({ name: a.name, tool: a.tool, model: fullModel(a.tool, a.model), role: a.role })), lead: p.lead,
        kickoff: p.kickoff || '', tools: (p.tools || []).map((id) => ({ id, agents: '*', params: {} })), design_system: p.design_system || '', git: true,
        auto_approve: !!p.auto_approve, start: true, trust: true } });
      if (Object.keys(p.settings || {}).length) await api(`/rooms/${encodeURIComponent(room.id)}/wake`, { method: 'PATCH', body: p.settings }).catch(() => {});
      $('#chatDlg').close(); cp.messages = []; cp.err = '';
      state.view = 'chat'; localSet('airc.view', 'chat'); selectRoom(room.id);
      infoInline(`Creating ${name}: progress shows in the room.` + (Object.keys(made?.renamed || {}).length ? ` Names already used elsewhere: ${Object.entries(made.renamed).map(([o, n]) => `${o} → @${n}`).join(', ')}.` : ''));
    } catch (err) { cp.err = err.message; btn.disabled = false; btn.textContent = 'Create project and start the team'; renderChat(); }
  }
  async function cpEditAsForm() {
    const p = cpPlan(); $('#chatDlg').close();
    await openNewProject();
    if (!p) return;
    if (p.path) { document.querySelector('input[name="npMode"][value="existing"]').checked = true; applyMode(); $('#npFolderPick').value = 'other'; $('#npPathBox').hidden = false; $('#npPath').value = p.path; }
    $('#npName').value = p.name || ''; $('#npName').dataset.touched = '1';
    if (!p.path) { $('#npFolder').value = p.folder || slugOf(p.name || ''); np.folderTouched = true; }
    $('#npBrief').value = p.brief || '';
    np.team = (p.agents || []).map((a) => ({ name: a.name, tool: a.tool, model: a.model, role: a.role }));
    np.lead = p.lead || np.team[0]?.name || '';
    np.design = p.design_system || '';
    np.tools = Object.fromEntries((p.tools || []).map((id) => [id, { on: true, agents: '*', params: {} }]));
    $('#npAuto').checked = !!p.auto_approve;
    if (p.kickoff) { $('#npKickoff').value = p.kickoff; np.kickoffTouched = true; }
    renderTeamRows(); renderDesigns();
  }
  $('#cpSend').addEventListener('submit', (e) => { e.preventDefault(); cpSend($('#cpInput').value); });
  $('#cpInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); cpSend($('#cpInput').value); } });
  $('#cpBody').addEventListener('click', (e) => {
    const st = e.target.closest('[data-cp-start]'); if (st) { $('#cpInput').value = st.dataset.cpStart === CP_STARTERS[3] ? '' : st.dataset.cpStart + ': '; $('#cpInput').focus(); return; }
    const c = e.target.closest('[data-cp-create]'); if (c) { cpCreate(c); return; }
    if (e.target.closest('[data-cp-edit]')) { cpEditAsForm(); return; }
    if (e.target.closest('[data-cp-recheck]')) { cp.auth = false; cp.err = ''; openChat(); return; }
    if (e.target.closest('[data-cp-form]')) { localSet('airc.npMode', 'form'); $('#chatDlg').close(); openNewProject(); }
  });
  $('#cpForm').addEventListener('click', () => { localSet('airc.npMode', 'form'); $('#chatDlg').close(); openNewProject(); });
  $('#cpClose').addEventListener('click', () => $('#chatDlg').close());
  $('#npToChat').addEventListener('click', () => { $('#projDlg').close(); openChat(); });
  // "New project": the chat with Claude when Claude Code is installed (unless you last chose the form), else the form
  $('#newRoom').addEventListener('click', () => (simple() ? openBuild() : claudeInfo().installed && localGet('airc.npMode') !== 'form' ? openChat() : openNewProject()));
  $('#newRoom').title = 'New project';

  // search
  let searchTimer;
  $('#search').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      const term = $('#search').value.trim();
      if (!term) { state.searching = null; renderHeader(); renderMessages({ bottom: true }); return; }
      state.searching = term;
      const res = await api('/search?q=' + encodeURIComponent(term));
      state.messages.set('__search__', res.reverse());
      renderHeader(); renderMessages({ bottom: true });
    }, 250);
  });
  $('#search').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#search').value = ''; $('#search').dispatchEvent(new Event('input')); } });

  if ('Notification' in window && Notification.permission === 'default') {
    document.addEventListener('click', () => Notification.requestPermission().catch(() => {}), { once: true });
  }

  $('#myName').value = localGet('airc.name') || '';
  const HINT = $('.hint').textContent;
  if (localGet('airc.blur') === '1') { state.blurred = true; $('#msgs').classList.add('blurred'); document.body.classList.add('blur-on'); $('#blurPill').classList.add('on'); }
  renderHeader();
  connect();
  ttsInit();
  try { window.speechSynthesis?.getVoices(); } catch {}
})();
