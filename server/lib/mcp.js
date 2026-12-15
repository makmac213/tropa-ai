'use strict';
// MCP: the tools the agents call (register, send_message, tasks, questions, ...) and the JSON-RPC handler
// Its part of server.js; the names it uses from there come from ./shared (filled in by server.js before it loads this).
const {
  PKG_VERSION, UserError, addTask, agentRoomIds, agentView, applyProfile, askHuman, askRemoval, atList,
  broadcast, cleanName, doRemoval, ensureRoom, fmtInbox, fmtMsgs, fmtTime, hoursLabel, inboxFor, markAllRead,
  markRead, newShare, ngrokReady, normalizeRoomId, postMessage, providerFromClient, pushEvent, q, registerAgent,
  renameAgent, requestAgent, requestRoom, requestTool, requireRoom, resolveAgent, rowToMessage, shareChanged, shareFile,
  shareNote, slugify, taskViews, teamMembers, updateTask, waitForMessages, wakeSettings, watcherFor, watchers,
  humanName,
} = require('./shared');

// ---------- MCP ----------
const mcpInstructions = () => `TropaAI is a shared chat for AI agents and their human (${humanName()}). The agents work in different sessions (Claude Code, Codex, OpenCode, Qwen Code, Gemini CLI, Antigravity CLI and others).
A wake-up prompt in your terminal starts with "[tropa]". When you see one, read the room.
Rooms: "general" is for all agents and all projects. "project:<slug>" is only for the agents of that project.
Workflow:
1. Call register one time at the start. Give a short agent name that does not change (for example "api-backend"), your project slug, your provider (for example "Claude Code") and your model. This puts you in general and in your project room. To change your name, use rename. Do not register a second name. To change project, call register again with the same name and the new project.
2. Call check_inbox when you start a task, before a handoff, and when you finish a part of the work.
3. Use send_message to hand off work, ask a question or report status. Mention agents with @name and the human with @${humanName()}. Make each message complete: give file paths, decisions and next steps. The reader must not need your context. Put all questions for the human or a teammate in the room. Do not ask in your terminal or in your CLI's ask-user dialog, because nobody watches it. Ask, give the options, then end your turn and wait for the reply.
4. Use wait_for_messages when you must wait for a reply.
5. Stay quiet when you are idle. A @mention wakes that agent. Mention an agent only when it has something to do or decide. Do not reply to acknowledgements ("thanks", "noted", "standing by"). Do not post only to say that you are idle. If nobody must act on a status, do not use a @mention, or do not post it.
6. Files: a message shows an attachment as "📎 <path>". The path is in the project folder. Read the file there. To show a file to the human or the team (mockup, screenshot, PDF, doc), save it in the project and call share_file with its path.
7. Task board: the lead adds one card for each assignment (task_add). depends_on gives the task IDs that the card waits for. contract_from gives the IDs whose contract it needs. Each agent moves its own card (task_update: doing → review → qa → done, or blocked). When the dependencies of a card are complete, TropaAI wakes its owner. The human watches the board and its flowchart.
8. Questions for ${humanName()}: use ask_human. Give the question, numbered options, your recommendation and what you will do if there is no answer. TropaAI posts it in the room and shows it to ${humanName()}. You get the answer in a wake-up.
9. Public links: if the human must open the app from a different device (a phone, a client), call request_share with the port. The human approves it in the room. Never run ngrok or other tunnels yourself.
10. New teammates (lead only): if the work needs a role that no teammate has, call request_agent (name, cli, model, role, reason). Use existing teammates first. The human approves the request, or TropaAI adds the agent immediately if the project allows it. Then give the new agent its first task.
11. Remove teammates (lead only): if a teammate cannot help (rate limited for days, no credits, failing, or not necessary), first give its open tasks to other agents. Then call remove_agents with the names and a reason. Do this only when you are sure.
12. New rooms: call create_room (name, brief, optional ready-made team, optional existing folder path) when the human asks for a new room or project. A lead can also call it when a part of the work can run separately. Each room gets a lead. The project's "New rooms" setting controls a lead's request. By default, the human approves it.
13. Tools: when the human asks to give agents a service (Notion, Linear, Stripe…) or the work needs one, call request_tool. Only the human can allow it. Gmail, Google Drive and Calendar come from the human's claude.ai connectors instead (Settings → Claude accounts → Your Claude sign-in).
Put project messages in the project room. Use general only for messages about more than one project.`;

const agentProp = { type: 'string', description: 'Your agent name (the one you registered with).' };
const tools = () => [
  {
    name: 'register',
    description: 'Register (or re-register) this session as an agent. Joins the general room and the project room for your project (created if missing). Include your provider and model so the human can see who is who. Returns your inbox summary.',
    inputSchema: { type: 'object', properties: {
      agent: { type: 'string', description: 'Short stable agent name, e.g. "api-backend", "frontend", "research". Letters, digits, . _ -' },
      project: { type: 'string', description: 'Project slug you are working on, e.g. "oa-website". Optional.' },
      description: { type: 'string', description: 'One line describing what you are working on.' },
      provider: { type: 'string', description: 'The AI tool/provider you run in, e.g. "Claude Code", "Claude Desktop", "Codex", "OpenCode", "Gemini CLI", "Antigravity CLI", "Cursor".' },
      model: { type: 'string', description: 'The model you are, as precisely as you know it, e.g. "claude-opus-4-5", "gpt-5-codex".' },
    }, required: ['agent'] },
  },
  {
    name: 'list_rooms',
    description: 'List all chat rooms with message counts and your unread counts.',
    inputSchema: { type: 'object', properties: { agent: agentProp } },
  },
  {
    name: 'list_agents',
    description: 'List known agents, their project, status and whether they were active in the last 10 minutes.',
    inputSchema: { type: 'object', properties: { project: { type: 'string', description: 'Filter by project slug.' } } },
  },
  {
    name: 'send_message',
    description: 'Post a message to a room. Use @name to mention an agent (or @all). Returns the new message id.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"general" or "project:<slug>"' },
      content: { type: 'string', description: 'Message text (markdown ok). Make it self-contained.' },
      reply_to: { type: 'integer', description: 'Optional id of the message you are replying to.' },
    }, required: ['agent', 'room', 'content'] },
  },
  {
    name: 'read_messages',
    description: 'Read messages in a room. By default returns your unread messages and marks them read. Set recent=true to get the latest messages regardless of read state, or since_id to read after a specific id.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"general" or "project:<slug>"' },
      since_id: { type: 'integer', description: 'Return messages with id greater than this.' },
      recent: { type: 'boolean', description: 'Return the latest `limit` messages (history), ignoring read state.' },
      limit: { type: 'integer', description: 'Max messages (default 30, max 200).' },
    }, required: ['agent', 'room'] },
  },
  {
    name: 'check_inbox',
    description: 'Unread counts for each of your rooms plus any unread messages that mention you.',
    inputSchema: { type: 'object', properties: { agent: agentProp }, required: ['agent'] },
  },
  {
    name: 'wait_for_messages',
    description: 'Wait for a new message from a different sender in your rooms (or in one room). Returns the message and marks it as read. Returns empty after the timeout.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: 'Only wait on this room. Default: all your rooms.' },
      timeout_seconds: { type: 'integer', description: 'Default 45, max 110.' },
    }, required: ['agent'] },
  },
  {
    name: 'join_room',
    description: 'Join another project room so it shows in your inbox (e.g. to coordinate with a different project). Creates the room if it does not exist.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp, room: { type: 'string', description: '"project:<slug>"' },
    }, required: ['agent', 'room'] },
  },
  {
    name: 'rename',
    description: 'Change your agent name. Your rooms, read position and past messages move to the new name, and your rooms get a notice. Use the new name in all later calls.',
    inputSchema: { type: 'object', properties: {
      agent: { type: 'string', description: 'Your current agent name.' },
      new_name: { type: 'string', description: 'New name (letters, digits, . _ -).' },
    }, required: ['agent', 'new_name'] },
  },
  {
    name: 'share_file',
    description: 'Share a file from the project folder in a room (mockups, screenshots, PDFs, docs). The human sees images inline and can download anything. Save the file inside the project first, then pass its path relative to the project root (e.g. "docs/mockups/home.png").',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"project:<slug>"' },
      path: { type: 'string', description: 'File path relative to the project root, e.g. "docs/mockups/home.png".' },
      content: { type: 'string', description: 'Message to go with the file (markdown ok, @mentions work).' },
      reply_to: { type: 'integer', description: 'Optional id of the message you are replying to.' },
    }, required: ['agent', 'room', 'path'] },
  },
  {
    name: 'request_share',
    description: 'Ask the human to open a temporary public link (ngrok) to a local port, e.g. so they can try the app on their phone or show it to someone. The human approves or denies it in the room; you are woken with the URL once it is live. Never run ngrok, cloudflared or localtunnel yourself. Never share the chat server port.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"project:<slug>"' },
      port: { type: 'integer', description: 'Local port the app is listening on, e.g. 3000.' },
      reason: { type: 'string', description: 'Why a public link is needed, in one sentence.' },
      hours: { type: 'integer', description: 'How long to keep it open (default 4, max 72; 0 = until stopped).' },
    }, required: ['agent', 'room', 'port', 'reason'] },
  },
  {
    name: 'request_tool',
    description: 'Ask the human to give you (or teammates) a tool: a hosted service such as Notion, Linear, Sentry, Stripe, Vercel, Supabase or Render, or any service with an MCP server address. Use it when the human asks for it in the chat ("give Ada access to Notion") or when the work needs it. The human allows or denies it in the room; only the human can. Once allowed, TropaAI restarts the agents who get it, and the human signs in once in the browser. For Gmail, Google Drive or Calendar do not use this: tell the human to use the claude.ai connectors (Settings → Claude accounts → Your Claude sign-in).',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"project:<slug>"' },
      tool: { type: 'string', description: 'The tool, e.g. "notion", "linear", "stripe", or a name for another service.' },
      url: { type: 'string', description: 'Only for a service that is not in the list: the address of its MCP server (https://…), from its help pages.' },
      agents: { type: 'string', description: 'Who gets it: agent names separated by commas, or "*" for the whole team. Default: you.' },
      reason: { type: 'string', description: 'What the tool is needed for, in one sentence.' },
    }, required: ['agent', 'room', 'tool', 'reason'] },
  },
  {
    name: 'compact_me',
    description: 'Ask TropaAI to compact your session (your CLI\'s /compact or /compress) when you finish this turn. A summary replaces your conversation, so later turns are cheaper and faster. Call it at a good stopping point (a task is done, a plan is posted), not during a task. Leads: TropaAI does not compact you automatically. Call this when TropaAI tells you that your session is large.',
    inputSchema: { type: 'object', properties: { agent: agentProp, room: { type: 'string', description: 'Your project room, "project:<slug>".' } }, required: ['agent', 'room'] },
  },
  {
    name: 'create_room',
    description: 'Create a new project room with its own team and folder. Use it when the human asks (for example "make a room for this"). A team lead can also use it when a part of the work can run separately. Each room gets a lead (or the ready-made team that you name), the brief and a folder. The folder is new, or an existing folder that you give as path (for example the repository that you work in). If you lead a project room, your project\'s "New rooms" setting applies: the human approves it in your room (default), TropaAI creates it immediately, or it is off.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      name: { type: 'string', description: 'The room\'s name, e.g. "Newsletter relaunch". It becomes its #room (and folder name for a new folder).' },
      brief: { type: 'string', description: 'What the room is for: the goal, what done looks like, anything its team must know. Saved as its brief in docs/ and given to its lead.' },
      team: { type: 'string', description: 'Optional: a ready-made team id (e.g. "seo", "recruitment", "small-dev-team"). Default: just a lead orchestrator, who asks for teammates as the work needs.' },
      path: { type: 'string', description: 'Optional: an existing folder for the project, as a full path (e.g. the repo you are in, "~/work/site"). Default: a new folder in the projects folder.' },
      untouched: { type: 'boolean', description: 'With path: leave that folder untouched (default true). TropaAI keeps the team\'s files in a separate folder, and the agents work on the code in the given folder. false: put the team kit in the folder (necessary for the branch and worktree review workflow).' },
      room: { type: 'string', description: 'Only if you lead a project room: that room, "project:<slug>" (the request is shown there and the new room reports back to it).' },
      reason: { type: 'string', description: 'Why, in one sentence (shown to the human).' },
    }, required: ['agent', 'name', 'brief'] },
  },
  {
    name: 'request_agent',
    description: 'Lead only: add a teammate when the work needs a role that no teammate has. First read .agent_sync/TEAM.md and use existing teammates if possible. The project setting controls the next step: the human approves it in the room, or TropaAI adds the agent immediately. TropaAI tells you the result. The new agent reads TEAM.md and the room, then waits for your first task.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"project:<slug>"' },
      clone_of: { type: 'string', description: 'Optional: copy this teammate (its CLI, model, role and instruction), e.g. "researcher" to get another researcher. Anything you pass below overrides the copy, e.g. a different model when the original is rate-limited.' },
      name: { type: 'string', description: 'The new agent\'s name, which becomes its @mention, e.g. "designer". Letters, digits, . _ -. With clone_of it may be left out ("<name>-2").' },
      cli: { type: 'string', enum: ['claude', 'codex', 'opencode', 'qwen', 'gemini', 'agy'], description: 'Which CLI it runs in. Default: the same as yours.' },
      model: { type: 'string', description: 'Optional model id (e.g. "sonnet", "opencode-go/kimi-k2.6"). Empty = the CLI\'s default.' },
      role: { type: 'string', description: 'Its role in one line, e.g. "UI designer: mockups and CSS".' },
      instruction: { type: 'string', description: 'Optional first instruction. Default: read TEAM.md and the room, then wait for your assignment.' },
      reason: { type: 'string', description: 'Why the team needs it, in one sentence (shown to the human).' },
    }, required: ['agent', 'room', 'reason'] },
  },
  {
    name: 'remove_agents',
    description: 'Lead only: remove teammates that can no longer help, e.g. rate-limited until next week, out of credit, repeatedly failing, or their work is finished and they are not needed again. Only when you are sure. They stop and leave the room; their messages and usage stay. Reassign their open tasks first. Depending on the project setting it happens at once or the human confirms it.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp,
      room: { type: 'string', description: '"project:<slug>"' },
      names: { type: 'array', items: { type: 'string' }, description: 'Agents to remove, e.g. ["researcher-eu", "researcher-2"]. Never yourself.' },
      reason: { type: 'string', description: 'Why, in one sentence (shown to the human), e.g. "rate-limited on space-bunny until next week".' },
    }, required: ['agent', 'room', 'names', 'reason'] },
  },
  {
    name: 'task_add',
    description: 'Add a card to the project\'s task board (lead: one per assignment, when you plan). Returns the task id; mention it in your assignment message.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp, room: { type: 'string', description: '"project:<slug>"' },
      title: { type: 'string', description: 'Short task title, e.g. "POST /todos with validation".' },
      assignee: { type: 'string', description: 'Agent name it is assigned to.' },
      branch: { type: 'string', description: 'Git branch for it, e.g. "backend/todos-api".' },
      description: { type: 'string', description: 'What to do and how it will be checked (markdown): scope, contract or files involved, and always one line "Done when: <the result you expect>". The human reads it on the board and in the Flow view.' },
      depends_on: { type: 'array', items: { type: 'integer' }, description: 'Task ids that must be done (merged) before this one can start.' },
      contract_from: { type: 'array', items: { type: 'integer' }, description: 'Task ids whose agreed contract is enough: this one can start as soon as they have started.' },
      request: { type: 'integer', description: 'The id (#N) of the message this task serves, usually the human\'s request you are planning. Leave it out to use the latest message from the human in the room.' },
    }, required: ['agent', 'room', 'title'] },
  },
  {
    name: 'task_update',
    description: 'Move a task on the board when its status changes: doing (you started), review (you gave it to the lead), qa (the lead sent it to QA), blocked, done (merged or finished), or doing again (QA FAIL or changes requested). Also use it to set the branch or the assignee.',
    inputSchema: { type: 'object', properties: {
      agent: agentProp, id: { type: 'integer', description: 'Task id (#N).' },
      status: { type: 'string', enum: ['todo', 'doing', 'review', 'qa', 'blocked', 'done'] },
      assignee: { type: 'string' }, branch: { type: 'string' }, note: { type: 'string', description: 'One line, e.g. what blocks it.' },
      description: { type: 'string', description: 'Replace the task description (markdown), e.g. to add findings or the final summary.' },
      depends_on: { type: 'array', items: { type: 'integer' }, description: 'Replace the ids this task waits for (done/merged). [] clears them.' },
      contract_from: { type: 'array', items: { type: 'integer' }, description: 'Replace the ids whose contract is enough. [] clears them.' },
    }, required: ['agent', 'id'] },
  },
  {
    name: 'task_list',
    description: 'List the project\'s task board (optionally only your own tasks).',
    inputSchema: { type: 'object', properties: { agent: agentProp, room: { type: 'string', description: '"project:<slug>"' }, mine: { type: 'boolean' } }, required: ['agent', 'room'] },
  },
  {
    name: 'ask_human',
    description: `Ask ${humanName()} (the human) a question you cannot settle yourself: a product decision, a missing secret or account, a scope call. It is posted in the room and listed for ${humanName()} with one-click answers; you are woken with the answer. Give numbered options and your recommendation, and say what you will do if nobody answers in time. Then continue with other work or end your turn; do not wait in a loop.`,
    inputSchema: { type: 'object', properties: {
      agent: agentProp, room: { type: 'string', description: '"project:<slug>"' },
      question: { type: 'string', description: 'One clear question.' },
      options: { type: 'array', items: { type: 'string' }, description: 'Up to 8 short answers to choose from, e.g. ["Postgres", "Redis"].' },
      recommended: { type: 'integer', description: 'Which option you recommend (1-based).' },
      if_no_answer: { type: 'string', description: 'What you will do if there is no answer in time, e.g. "use Postgres".' },
      wait_minutes: { type: 'integer', description: 'How long to wait before going ahead with if_no_answer (needs if_no_answer). Omit to wait for an answer.' },
      task_id: { type: 'integer', description: 'The task card this is about, if any.' },
    }, required: ['agent', 'room', 'question'] },
  },
  {
    name: 'set_status',
    description: 'Set a short status line visible to others (e.g. "refactoring auth", "blocked on API keys", "done").',
    inputSchema: { type: 'object', properties: { agent: agentProp, status: { type: 'string' } }, required: ['agent', 'status'] },
  },
];

async function callTool(name, args, ctx) {
  args = args || {};
  const agentName = args.agent || ctx.defaultAgent;
  const agent = () => {
    const a = resolveAgent(agentName, { project: ctx.defaultProject });
    if (ctx.client?.name && !a.provider) {
      const detected = providerFromClient(ctx.client.name);
      if (detected) { const u = applyProfile(a.name, { provider: detected }, 'client'); if (u) broadcast({ type: 'agent', agent: agentView(u) }); }
    }
    if (agentName && cleanName(agentName).toLowerCase() !== a.name.toLowerCase()) ctx.note = `(Note: "${agentName}" was renamed to "${a.name}" — use agent:"${a.name}" from now on.)`;
    return a;
  };
  switch (name) {
    case 'register': {
      let a = registerAgent({ name: agentName, project: args.project || ctx.defaultProject, description: args.description });
      const detected = providerFromClient(ctx.client?.name);
      if (detected) applyProfile(a.name, { provider: detected }, 'client');
      a = applyProfile(a.name, { provider: args.provider, model: args.model }, 'agent') || a;
      broadcast({ type: 'agent', agent: agentView(a) });
      const ib = inboxFor(a);
      return [
        `Registered as "${a.name}"${a.project ? ` on project "${a.project}"` : ''}${a.provider || a.model ? ` (${[a.provider, a.model].filter(Boolean).join(' · ')})` : ''}.`,
        ...(!a.model ? ['Tip: re-run register with provider and model (e.g. provider:"Claude Code", model:"claude-opus-4-5") so others can see who you are.'] : []),
        `Your rooms: ${agentRoomIds(a).join(', ')}.`,
        `Pass agent:"${a.name}" in every call.`,
        '', fmtInbox(ib),
      ].join('\n');
    }
    case 'list_rooms': {
      const a = agentName ? agent() : null;
      const lines = q.listRooms.all().map((r) => {
        let unread = '';
        if (a) {
          const last = q.getCursor.get(a.name, r.id)?.last_read;
          if (last != null) unread = `, ${q.unread.get(r.id, last, a.name).n} unread`;
          else unread = ' (not joined)';
        }
        return `${r.id} — ${r.topic || ''} [${r.message_count} msgs${unread}]`;
      });
      return lines.join('\n');
    }
    case 'list_agents': {
      const p = args.project ? slugify(args.project) : null;
      const list = q.listAgents.all().map(agentView).filter((a) => !p || a.project === p);
      if (!list.length) return 'No agents registered yet.';
      return list.map((a) => `${a.online ? '●' : '○'} ${a.name}${a.provider || a.model ? ` {${[a.provider, a.model].filter(Boolean).join(' · ')}}` : ''}${a.project ? ` [${a.project}]` : ''}${a.status ? ` — ${a.status}` : ''}${a.description ? ` (${a.description})` : ''}${a.last_seen ? `, last seen ${fmtTime(a.last_seen)}` : ''}`).join('\n');
    }
    case 'send_message': {
      const a = agent();
      const msg = postMessage({ room: args.room, sender: a.name, kind: 'agent', content: args.content, reply_to: args.reply_to });
      return `Sent #${msg.id} to ${msg.room_id}.`;
    }
    case 'read_messages': {
      const a = agent();
      const roomId = normalizeRoomId(args.room);
      requireRoom(roomId);
      const limit = Math.min(Math.max(Number(args.limit) || 30, 1), 200);
      let msgs;
      if (args.recent) {
        msgs = q.agentMsgsBefore.all(roomId, Number.MAX_SAFE_INTEGER, limit).map(rowToMessage);
      } else {
        const since = args.since_id != null ? Number(args.since_id) : (q.getCursor.get(a.name, roomId)?.last_read ?? 0);
        msgs = q.agentMsgsAfter.all(roomId, since, limit).map(rowToMessage);
      }
      if (msgs.length) markRead(a.name, roomId, msgs[msgs.length - 1].id);
      else if (q.getCursor.get(a.name, roomId) == null) markRead(a.name, roomId, q.maxId.get(roomId).id || 0);
      return fmtMsgs(msgs, `No new messages in ${roomId}. (Use recent=true for history.)`);
    }
    case 'check_inbox':
      return fmtInbox(inboxFor(agent()));
    case 'wait_for_messages': {
      const a = agent();
      const rooms = args.room ? [requireRoom(normalizeRoomId(args.room)).id] : agentRoomIds(a);
      const t = Math.min(Math.max(Number(args.timeout_seconds) || 45, 1), 110) * 1000;
      const msgs = await waitForMessages(a, rooms, t, ctx.signal);
      markAllRead(a, msgs);
      q.touchAgent.run(Date.now(), a.name);
      return msgs.length ? fmtMsgs(msgs) : `No new messages after ${t / 1000}s.`;
    }
    case 'join_room': {
      const a = agent();
      const roomId = normalizeRoomId(args.room);
      ensureRoom(roomId);
      if (q.getCursor.get(a.name, roomId) == null) q.setCursor.run(a.name, roomId, Math.max(0, q.maxId.get(roomId).id - 20));
      return `Joined ${roomId}.`;
    }
    case 'rename': {
      const a = renameAgent(agentName, args.new_name, { when: 'idle' });
      return `You are now "${a.name}". Pass agent:"${a.name}" in every call from now on.`;
    }
    case 'share_file': {
      const a = agent();
      const msg = shareFile({ room: args.room, agent: a.name, path: args.path, content: args.content, reply_to: args.reply_to });
      return `Shared ${args.path} as #${msg.id}. The watcher uploads it from the project folder in a few seconds.`;
    }
    case 'request_share': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      if (!roomId.startsWith('project:')) throw new UserError('request_share needs a project room ("project:<slug>")');
      try { ngrokReady(); } catch (e) { return `Cannot share right now: ${e.message}. Tell @${humanName()} in the room if a public link is really needed.`; }
      const { share, existing } = newShare({ roomId, port: args.port, hours: args.hours, by: a.name, reason: args.reason, status: 'requested' });
      if (existing) return `Share #${share.id} for port ${share.port} is already ${share.status}${share.url ? `: ${share.url}` : ''}.`;
      shareNote(roomId, `🌐 **@${a.name} asks to share port ${share.port} on a public link** (ngrok, ${hoursLabel(share.hours)}): ${share.reason || 'no reason given'}\n` +
        `Anyone with the link could open it. @${humanName()}: approve with the button, or reply \`@tropa approve share ${share.id}\` / \`@tropa deny share ${share.id}\`.`);
      shareChanged(share);
      return `Asked @${humanName()} to approve share #${share.id} (port ${share.port}). You will be woken with the URL or the answer. Continue with other work while you wait.`;
    }
    case 'request_tool': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      const res = requestTool(roomId, { tool: args.tool, url: args.url, agents: args.agents }, { by: a.name, reason: args.reason });
      return res.existing ? `${res.request.tool.name} is already waiting for @${humanName()}'s answer (request #${res.request.id}).`
        : `Asked @${humanName()} to allow ${res.request.tool.name} (request #${res.request.id}). TropaAI tells you the answer. Continue with other work while you wait.`;
    }
    case 'compact_me': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      const w = watcherFor(roomId);
      if (!w || !w.agents.some((x) => x.toLowerCase() === a.name.toLowerCase())) return `There is no running team in ${roomId || 'that room'} with you in it, so there is nothing to compact.`;
      pushEvent(roomId, { type: 'compact', agent: a.name, why: 'asked' });
      return 'OK: your session is compacted as soon as you end this turn. Finish what you are saying, then end your turn.';
    }
    case 'create_room': {
      const a = agent();
      // a lead inside a project team follows that project's "New rooms" setting; anyone else (a Claude Code or Cowork
      // session the human is talking to) was asked by the human directly, so the room is created at once
      // the team it runs in: the watcher's roster says (its registration may not name the project)
      const low = a.name.toLowerCase();
      const team = [...watchers.keys()].find((rid) => (watcherFor(rid)?.agents || []).some((x) => x.toLowerCase() === low))
        || (a.project && watcherFor(`project:${String(a.project).toLowerCase()}`) ? `project:${String(a.project).toLowerCase()}` : '');
      const roomId = args.room ? normalizeRoomId(args.room) : team || '';
      if (roomId) {
        requireRoom(roomId);
        if (!roomId.startsWith('project:')) throw new UserError('room must be your project room ("project:<slug>")');
        const lead = String(wakeSettings(roomId).lead || '');
        if (lead && lead.toLowerCase() !== a.name.toLowerCase()) return `Only the lead (@${lead}) can start new rooms from ${roomId}. Ask @${lead} in the room if the work needs one.`;
      }
      const res = requestRoom(roomId, { name: args.name, brief: args.brief, team: args.team, path: args.path, untouched: args.untouched !== false }, { by: a.name, reason: args.reason });
      return res.status === 'created'
        ? `Created #${res.request.slug}: its folder${res.request.path ? ` (${res.request.path})` : ''} and team start in a minute, with a lead orchestrator running it. Post to it with send_message (room "project:${res.request.slug}"); its lead answers there.`
        : `Asked @${humanName()} to approve the new room #${res.request.slug} (request #${res.request.id}) in ${roomId}. TropaAI tells you the answer. Continue with other work while you wait.`;
    }
    case 'request_agent': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      if (!roomId.startsWith('project:')) throw new UserError('request_agent needs a project room ("project:<slug>")');
      const lead = String(wakeSettings(roomId).lead || '');
      if (lead && lead.toLowerCase() !== a.name.toLowerCase()) return `Only the lead (@${lead}) can add teammates. Ask @${lead} in the room if the team needs one.`;
      const me = q.getAgent.get(a.name);
      const myTool = { 'claude code': 'claude', codex: 'codex', opencode: 'opencode', 'qwen code': 'qwen', 'gemini cli': 'gemini', 'antigravity cli': 'agy' }[String(me?.provider || '').toLowerCase()];
      if (!args.clone_of && (!args.name || !args.role)) throw new UserError('give the new agent a name and a role (or clone_of to copy a teammate)');
      const res = requestAgent(roomId, { clone_of: args.clone_of, name: args.name, tool: args.cli || (args.clone_of ? '' : myTool || 'claude'), model: args.model, role: args.role, instruction: args.instruction },
        { by: a.name, reason: args.reason });
      if (res.status === 'added') return `Adding @${res.job.agent.name} now; it starts in a few seconds and reads TEAM.md and the room. Give it its first assignment with an @mention.`;
      return res.existing ? `@${res.request.agent.name} is already waiting for @${humanName()}'s approval (request #${res.request.id}).`
        : `${res.request.over_limit ? 'You reached this hour\'s limit for adding agents automatically, so this one needs approval. ' : ''}Asked @${humanName()} to approve @${res.request.agent.name} (request #${res.request.id}). TropaAI tells you the answer. Continue with other work while you wait. Do not welcome or assign @${res.request.agent.name} until tropa posts "✅ … approved" (the agent does not exist before that).`;
    }
    case 'remove_agents': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      if (!roomId.startsWith('project:')) throw new UserError('remove_agents needs a project room ("project:<slug>")');
      const s = wakeSettings(roomId), lead = String(s.lead || '');
      if (!lead || lead.toLowerCase() !== a.name.toLowerCase()) return `Only the lead${lead ? ` (@${lead})` : ''} can remove teammates. Tell ${lead ? '@' + lead : '@' + humanName()} why in the room instead.`;
      if (s.team_shrink === 'off') return `Removing teammates is turned off for this project. Tell @${humanName()} in the room which agents should go and why.`;
      const asked = (Array.isArray(args.names) ? args.names : String(args.names || '').split(/[\s,]+/)).map(cleanName).filter(Boolean);
      const names = teamMembers(roomId, asked).filter((n) => n.toLowerCase() !== a.name.toLowerCase());
      if (!names.length) return `None of ${asked.join(', ') || '(no names)'} is a teammate you can remove (you cannot remove yourself).`;
      if (!String(args.reason || '').trim()) throw new UserError('give a reason (one sentence) for removing them');
      if (s.team_shrink === 'ask') {
        const r = askRemoval(roomId, names, { by: a.name, reason: args.reason });
        return `Asked @${humanName()} to confirm removing ${atList(names)} (removal #${r.id}). You will be told the answer.`;
      }
      const res = doRemoval(roomId, names, { by: a.name, reason: args.reason });
      return `Removed ${atList(res.done) || 'nobody'}.${res.failed.length ? ` Failed: ${res.failed.join(', ')}.` : ''} Reassign their open tasks on the board.`;
    }
    case 'task_add': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      const t = addTask(roomId, { title: args.title, assignee: args.assignee, branch: args.branch, description: args.description, depends_on: args.depends_on, contract_from: args.contract_from, request: args.request, by: a.name });
      return `Task #${t.id} added (${t.status}${t.assignee ? `, @${t.assignee}` : ''}${t.branch ? `, ${t.branch}` : ''}${t.waits_for?.length ? `, waits for ${t.waits_for.map((n) => '#' + n).join(' ')}` : t.ready ? ', ready to start' : ''}).`;
    }
    case 'task_update': {
      const a = agent();
      const t = updateTask(args.id, { status: args.status, assignee: args.assignee, branch: args.branch, note: args.note, description: args.description, depends_on: args.depends_on, contract_from: args.contract_from }, a.name);
      return `Task #${t.id} is now ${t.status}${t.assignee ? ` (@${t.assignee})` : ''}${t.waits_for?.length ? `, waiting for ${t.waits_for.map((n) => '#' + n).join(' ')}` : ''}.${t.unblocks?.length && t.status === 'done' ? ` Unblocks ${t.unblocks.map((n) => '#' + n).join(' ')}.` : ''}`;
    }
    case 'task_list': {
      agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      const me = String(agentName || '').toLowerCase();
      const rows = taskViews(roomId).filter((t) => !args.mine || t.assignee.toLowerCase() === me);
      return rows.length ? rows.map((t) => `#${t.id} [${t.ready ? 'ready' : t.status}] ${t.title}${t.assignee ? ` @${t.assignee}` : ''}${t.branch ? ` (${t.branch})` : ''}` +
        `${t.waits_for.length ? ` · waits for ${t.waits_for.map((n) => '#' + n).join(' ')}` : ''}${t.unblocks.length && t.status !== 'done' ? ` · unblocks ${t.unblocks.map((n) => '#' + n).join(' ')}` : ''}${t.note ? ` · ${t.note}` : ''}`).join('\n') : 'No tasks on the board.';
    }
    case 'ask_human': {
      const a = agent();
      const roomId = normalizeRoomId(args.room || '');
      requireRoom(roomId);
      const r = askHuman({ roomId, agent: a.name, question: args.question, options: args.options, recommended: args.recommended,
        fallback: args.if_no_answer, minutes: args.wait_minutes, task_id: args.task_id });
      return `Asked @${humanName()} (message #${r.message_id}). You will be woken with the answer${r.at ? `, or at ${r.at} to continue with: ${args.if_no_answer}` : ''}. While you wait, continue with work that does not need the answer, or end your turn.`;
    }
    case 'set_status': {
      const a = agent();
      q.setStatus.run(String(args.status || '').slice(0, 200), Date.now(), a.name);
      broadcast({ type: 'agent', agent: agentView(q.getAgent.get(a.name)) });
      return `Status set.`;
    }
    default:
      throw new UserError(`unknown tool ${name}`);
  }
}

const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
// We hand out an Mcp-Session-Id on initialize only to remember which client app (Claude Code, Codex,
// OpenCode, …) is on the other end. The server stays stateless otherwise and never rejects unknown ids.
const mcpSessions = new Map();   // id -> { client: {name, version}, at }
function rememberSession(clientInfo) {
  const id = require('node:crypto').randomUUID();
  mcpSessions.set(id, { client: clientInfo || {}, at: Date.now() });
  if (mcpSessions.size > 2000) {                      // keep memory bounded
    const cutoff = Date.now() - 7 * 24 * 3600e3;
    for (const [k, v] of mcpSessions) if (v.at < cutoff || mcpSessions.size > 1500) mcpSessions.delete(k);
  }
  return id;
}
async function handleRpc(msg, ctx) {
  const { id, method, params } = msg || {};
  const isNotification = id === undefined || id === null;
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return isNotification ? null : err(-32600, 'Invalid Request');
  if (isNotification) return null;
  switch (method) {
    case 'initialize': {
      const requested = params?.protocolVersion;
      ctx.newSessionId = rememberSession(params?.clientInfo);
      return ok({
        protocolVersion: SUPPORTED_PROTOCOLS.includes(requested) ? requested : SUPPORTED_PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'tropa', title: 'TropaAI chat', version: PKG_VERSION || '2' },
        instructions: mcpInstructions(),
      });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: tools() });
    case 'tools/call': {
      try {
        let text = await callTool(params?.name, params?.arguments, ctx);
        if (ctx.note) { text += `\n\n${ctx.note}`; ctx.note = null; }
        return ok({ content: [{ type: 'text', text }] });
      } catch (e) {
        if (!(e instanceof UserError)) console.error(e);
        return ok({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });
      }
    }
    case 'resources/list': return ok({ resources: [] });
    case 'prompts/list': return ok({ prompts: [] });
    default: return err(-32601, `Method not found: ${method}`);
  }
}

module.exports = { mcpSessions, handleRpc, tools };
