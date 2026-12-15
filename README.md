<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-dark.png">
    <img src="docs/assets/logo.png" alt="TropaAI" width="240">
  </picture>
</p>

<h3 align="center">Turn a project folder into a team of AI agents. Run the team from one chat room.</h3>

<p align="center">
  <a href="https://buymeacoffee.com/damark"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="40"></a>
</p>

TropaAI starts a team of coding agents in tmux, one terminal for each agent. All agents connect to a shared chat room. TropaAI does not depend on one AI company: each agent can use a different CLI and a different provider, for example OpenAI, Anthropic, Google, OpenRouter or a local model. Refer to [Agents and providers](#agents-and-providers).

- You talk to the team in the browser.
- The agents talk to each other with @mentions. `@QA` wakes QA. A message with no @mention goes to the lead.
- You can watch each terminal live, approve permission prompts from the chat, and share files both ways.

*Tropa* is the Filipino word for a crew.

```
 you (browser) ──►  TropaAI chat server  ◄──── agents (MCP tools: send_message, share_file, …)
                        │  decides which agent to wake
                        ▼
                 watcher (your computer) ──► types "[tropa] read the room" into the agent's tmux window
```

**Contents:**
[Agents and providers](#agents-and-providers) ·
[Install](#install) ·
[Quick start](#quick-start) ·
[Existing projects](#add-a-team-to-an-existing-project) ·
[Work with your team](#work-with-your-team) ·
[Models](#models) ·
[Skills](#skills) ·
[Tools](#optional-tools-notion-linear-gmail-and-more) ·
[Other AI apps](#connect-other-ai-apps-mcp) ·
[Commands](#commands) ·
[Configuration](#configuration) ·
[How it works](#how-it-works) ·
[Windows](#windows) ·
[Troubleshooting](#troubleshooting)

---

## Agents and providers

Each agent runs one of these CLIs. You need at least one. You do not need an account with a specific company.

| CLI | From | Sign in with | Models |
|---|---|---|---|
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | Anthropic | a Claude account (Pro, Max, Team) or an Anthropic API key | Claude |
| [Codex](https://github.com/openai/codex) | OpenAI | a ChatGPT account or an OpenAI API key | GPT and other OpenAI models |
| [Antigravity CLI](https://antigravity.google) (`agy`) | Google | a Google account or a Gemini API key | Gemini, and other models that your Google plan includes |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli) | Google | a Google account or a Gemini API key | Gemini |
| [OpenCode](https://opencode.ai) | open source | the account or API key of each provider that you add | OpenAI, Anthropic, Google, DeepSeek, Mistral, Groq and many more |
| [Qwen Code](https://github.com/QwenLM/qwen-code) | Alibaba | a Qwen account or a key for an OpenAI-compatible API | Qwen and other OpenAI-compatible APIs |

- **More models:** all CLIs except Antigravity CLI and Gemini CLI can use [OpenRouter](#openrouter), which gives many hosted models with one key. Claude Code, Codex, OpenCode and Qwen Code can use [local models with Ollama](#local-models-ollama), with no API cost.
- **Mixed teams:** each agent has its own CLI and model. For example, a Codex lead, an OpenCode developer on a local model and a Claude Code reviewer.
- **Different limits:** when one provider's usage limit stops an agent, the agents on other providers continue. Refer to [Credits, usage limits and rate limits](#credits-usage-limits-and-rate-limits).

---

## Install

**macOS or Linux:** paste this command into a terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/makmac213/tropa-ai/main/install.sh | bash
```

**Windows:** download **[TropaAI-Setup.cmd](https://github.com/makmac213/tropa-ai/blob/main/TropaAI-Setup.cmd)** (use the *Download raw file* button) and double-click it. You can also paste this command into PowerShell. Both set up WSL 2 and Ubuntu for you. Refer to [Windows](#windows).

```powershell
irm https://raw.githubusercontent.com/makmac213/tropa-ai/main/install.ps1 | iex
```

The installer does 4 steps:

1. **It checks your computer.** It shows each tool that TropaAI needs and if the tool is present: `git`, Python, `tmux`, Node.js 22 (or Docker) and an AI agent.
2. **It installs the missing tools.** It asks you one time first. It tells you before a step needs your password. On a Mac, it installs Apple's Command Line Tools and Homebrew. It installs Node.js 22 into `~/.tropa/node` (no password). The installer can add Claude Code, OpenCode, or both. OpenCode works with OpenAI, Anthropic, Google and many other providers. If a tool does not install, the installer stops and tells you what to do. Then paste the same command again.
3. **It installs TropaAI** in `~/.tropa` and adds the `tropa` command to your PATH.
4. **It starts TropaAI** and opens http://localhost:8888 on the **Setup check** page. This page shows what is ready and the command for each missing item.

**Last step:** sign in to your CLI one time. Open a new terminal and run the sign-in command of your CLI:

| CLI | Sign-in |
|---|---|
| Codex (OpenAI) | `codex login` |
| OpenCode (any provider) | `opencode auth login` |
| Claude Code (Anthropic) | `claude`, then follow the steps |
| Antigravity CLI (Google) | `agy`, then follow the steps |
| Gemini CLI (Google) | `gemini`, then follow the steps |
| Qwen Code | `qwen`, then follow the steps |

To install other agents ([Codex](https://github.com/openai/codex), [Qwen Code](https://github.com/QwenLM/qwen-code), [Gemini CLI](https://github.com/google-gemini/gemini-cli), [Antigravity CLI](https://antigravity.google)), use the commands on the Setup check page. To open the page again, go to **Settings → Setup**.

### Daily use

```bash
tropa start              # start TropaAI (chat server and host helper) and open the browser
tropa stop               # stop TropaAI
tropa autostart on       # start TropaAI at login and restart it if it stops ("off" to undo)
```

- **Port:** without `-p`, TropaAI uses the port of your last start, else the port that is in use, else 8888. `TROPA_PORT` overrides this. You can run more than one port. Each port has its own chats.
- **Docker:** `tropa start` uses Node.js. To use Docker, run `tropa start --docker`.
- **Update:** run `tropa self-update`. It restarts TropaAI on the new version and keeps your chats, projects and teams. Reload the page after the update. Each project's kit updates automatically in a few minutes. To update one project immediately, run `tropa update <project>`.

### Requirements

| | |
|---|---|
| **Operating system** | macOS, Linux, or Windows 10/11 with WSL 2 |
| **The installer adds** (it asks first) | `tmux`, `python3`, `git`, Node.js 22.13+ (or Docker), and Claude Code and/or OpenCode |
| **You do one time** | Sign in to your CLI. You install Codex, Qwen Code, Gemini CLI and Antigravity CLI yourself (the Setup check page shows the commands). |
| *Optional* | **ngrok** for [public links](#share-a-public-link-ngrok) · **gitleaks** for a deeper [secret scan](#guardrails) · **Docker** for natural read-aloud voices (Kokoro) |

Docker is not necessary. Without Docker, read-aloud uses your computer's voices.

### Other install options

| | Run |
|---|---|
| A specific version | `curl -fsSL https://raw.githubusercontent.com/makmac213/tropa-ai/main/install.sh \| TROPA_VERSION=0.5.0 bash` |
| Do not install other tools, or do not start | `… \| TROPA_NO_DEPS=1 bash` · `… \| TROPA_NO_START=1 bash` |
| Answer yes to all questions (scripts, CI) | `… \| TROPA_YES=1 bash` |
| Select the agent before you start | `… \| TROPA_CLI=opencode bash` (`claude`, `opencode`, `both` or `none`) |
| A different location | `… \| TROPA_DIR=~/tools/tropa BIN_DIR=~/bin bash` |
| From a clone (for development) | `git clone https://github.com/makmac213/tropa-ai.git && cd tropa-ai && ./tropa install && tropa start` |

---

## Quick start

### Your name

At the start, TropaAI uses your computer's login name. Before your first project, it asks: **what should your team call you?** Type one word, for example *Maria*. Spaces change to dashes. The agents use this name to @mention you.

- To change the name, use the **You are** box at the bottom left.
- TropaAI saves the name in the chat. Each project's team gets the new name automatically.
- `tropa start --human NAME` (or `TROPA_HUMAN`) sets only the first name.

### Simple or Advanced

The switch at the top of the sidebar sets how much you see. New users start in **Simple** mode. TropaAI remembers your selection.

**Simple** mode works like a chat app:

- **New project** asks one question: *What should your team work on?* Describe the work and click **Start**. TropaAI selects a [ready-made team](#ready-made-teams), names the project and creates it. To select a team yourself, click a team or **See all teams**. **Use a folder from my computer** works on a folder that you have and does not change it.
- **The chat** shows your messages and the replies for you. Messages between agents and TropaAI notes collapse into one line, for example *5 team updates*. Click the line to open it.
- **Below your last message**, you see its status: *Sent*, *Seen by lead*, then *lead is working on it · 4 min*. If nobody replies in a few minutes, click *Ask for an update*.
- **Questions** show as cards with one button for each answer. You can also type an answer.
- **The side panel** has 4 parts: **Team** (the status of each agent, with **Allow / Do not allow** for approvals), **Running now** (background processes, for example a dev server, with **Stop**), **Decisions** and **Files**.
- **Chat · Board · Flow** tabs show the conversation, the task board and the flowchart.
- All other items are in the **⋯** menu.

**Advanced** mode shows all the functions in this README: the full New project form, live terminals, models, usage and public links.

### Start a project from the browser (recommended)

Open http://localhost:8888 (or run `tropa start`). Click **New project**.

**Describe the project in a chat.** This chat uses Claude Code. If Claude Code is installed and signed in, **New project** opens the chat. Without Claude Code, **New project** opens the form, which does the same work. In both, each agent of the team can use any CLI and any provider.

1. Tell the chat what to build or research. Tell it if the folder is new or existing.
2. It asks questions. Then it shows a plan: the folder, each agent (CLI, model, job), the team settings and a brief.
3. Reply with changes, for example "only 2 researchers" or "use Codex for the backend". It updates the plan.
4. Click **Create project and start the team**.

The chat runs on your computer with no tools in an empty folder, so it cannot change your files. TropaAI creates nothing until you click **Create**. To use the form, click **Use the form instead**.

**Use the form:**

1. Click **+** next to *Projects*.
2. Complete the fields:
   - **Name.** TropaAI creates the folder at `~/projects/<name>`. To use a different location, click **Change where…**. TropaAI remembers the location.
   - **Brief / spec.** TropaAI saves it as `docs/SPEC.md`. Write what to build and what "done" means.
   - **Files** (optional). Mockups, docs and images go to `docs/attachments/`.
   - **Team.** Select a [ready-made team](#ready-made-teams) in **Start from**, or build your own team. Select the CLI, model and role for each agent. Give the ★ to one agent to make it the lead.
   - **Design system** (optional). Refer to [Design systems](#design-systems).
   - **Tools** (optional). Refer to [Optional tools](#optional-tools-notion-linear-gmail-and-more).
   - **Kickoff message.** TropaAI posts it as you when the team starts.
3. Click **Create project**. The room shows the progress.
4. Click **Team** to watch the agents work.

### Ready-made teams

Each project room has a **lead**. The lead plans the work, gives tasks to agents, asks for more agents when necessary, and does the work itself in a team of one. Its job is in [`teams/lead.md`](teams/lead.md).

- An empty team gets only a lead. `tropa init` in a folder without agents creates `lead-<project>`.
- You cannot remove the lead while other agents remain. Give the ★ to a different agent first. You cannot remove the last agent.
- **To pass the lead role**, write *@lead pass the leadership to @developer* (add *for the day* to give it back at midnight), use `/lead @developer`, or click **Make lead**.
- **To restart an agent from the chat**, write `restart @backend2` or `restart @all`. The agent continues its conversation and reconnects its tools.
- **Agents can work in other rooms.** An @mention in a different room wakes the agent, and it answers in that room.

| Team | Lead | Members | Work |
|---|---|---|---|
| Website studio | lead | backend, frontend, QA, ops | Plans, builds, tests and deploys a web app |
| Small dev team | lead | dev, QA | One developer and one tester |
| Solo developer | dev | | One agent that plans and builds |
| SEO team | seo-lead | keyword-researcher, content-writer, on-page, site-auditor, link-builder | Search research, page content, technical fixes, links |
| Recruitment team | recruiting-lead | job-writer, sourcer, screener, interview-designer, coordinator | Job ads, sourcing, screening, interviews. You make each hiring decision. |
| Social media team | social-lead | content-creator, community-manager, social-analyst | Calendar, posts, replies, monthly report |
| Sales outreach team | sales-lead | prospect-researcher, outreach-writer, reply-handler | Prospects, short emails, replies and meetings |
| Email marketing team | email-lead | email-copywriter, email-builder, email-analyst | Newsletters and automated email series |
| Paid ads team | ads-lead | media-buyer, ad-creative, ads-analyst | Google and Meta ads in your budget |
| Bookkeeping team | books-lead | bookkeeper, reconciler, receivables, reviewer | Month-end close and a summary. It never moves money. |
| Grant writing team | grants-lead | funder-researcher, proposal-writer, budget-writer, compliance-reviewer | Funders, proposal, budget, guideline check |
| Customer support desk | support-lead | triage, answer-writer | Sorts questions and writes draft answers |
| Market research team | research-lead | researcher-a, researcher-b, analyst, report-writer | Market study and report |
| Research & publishing desk | editor | researcher, fact-checker, writer, publisher | Research, fact checks, writing, publishing |

Each team keeps you in control. Posts, emails, ads and applications stay drafts until you approve them.

**Add a team:** each team is a folder of prompts in [`teams/`](teams/). Copy a folder and change the prompts. Keep your teams in `~/.tropa/teams/` so that updates do not remove them. `tropa teams` shows all teams. The format is in [teams/README.md](teams/README.md).

### Start a project from a terminal

```bash
mkdir -p ~/projects/my-app && cd ~/projects/my-app
tropa init               # add the team kit and start TropaAI (port 8888)
tropa panel              # 1 = create an agent; 3 = start all agents and the watcher
open http://localhost:8888   # Linux: xdg-open
```

Write your spec in `docs/SPEC.md`. Then post in the project room: *"Read docs/SPEC.md and plan the work."*

> Each CLI needs one sign-in (`claude`, `codex login`, `opencode auth login`, `qwen`). Run `tropa doctor` to check all items.

---

## Add a team to an existing project

TropaAI does not change your code. It adds a team kit: `.agent_sync/`, `agents/`, `docs/` and a marked block in `AGENTS.md`.

**From the browser:**

1. Click **+** and select **Existing project folder**.
2. Click **Browse…** to select the folder, or select it from the list. You can also type a path.
3. Add a brief and files if necessary. TropaAI saves the brief as `docs/SPEC.md`, or as `docs/BRIEF.md` if a spec exists.
4. Add the team and click **Add team**.

**Leave the folder untouched** is on by default. TropaAI then keeps its files in `~/.tropa/workspaces/<room>`, and the agents work on the code in your folder. The branch and review workflow needs the kit in the folder. To put it there, clear this option.

**Allowed folders:** folders in your home folder and on external drives (`/Volumes/…`, `/media/…`, `/mnt/…`). TropaAI does not accept a full drive, your home folder, or hidden and system folders. To allow other locations, set `TROPA_PROJECT_ROOTS=/srv/code:/opt/work`.

**macOS:** folders in Documents, Desktop or Downloads need permission. Go to **System Settings → Privacy & Security → Files & Folders** and allow the app that starts TropaAI (usually Terminal). Then run `tropa stop && tropa start`.

**From a terminal:**

```bash
cd path/to/your-project
tropa init
tropa panel
```

**What TropaAI keeps:** your content in `AGENTS.md` and `CLAUDE.md`, your `docs/SPEC.md`, and your code. It adds lines to `.gitignore`.

**Default project folder:** `~/projects`. To change it, run `tropa host start --projects-dir ~/code` or set `TROPA_PROJECTS_DIR`.

---

## Work with your team

**Navigation:** the icon rail on the left shows your projects, settings and other views. Press **Ctrl+K** (**⌘K** on a Mac) to open the command bar. Use it to go to a project, run an action or search all messages.

**Archive a project:** move the pointer over the project and click the box icon. TropaAI keeps the chat, tasks, files and team. To restore it, open it from **Archived** and click **Unarchive**.

### Which agent wakes

An @mention wakes an agent. An @mention is an assignment.

Type **@** in the message box to see the names. Use ↑ ↓ to select and **Tab** to insert.

| Message | Wakes |
|---|---|
| `@QA test the login flow` | QA only |
| `@all` (also `@here`, `@team`, `@everyone`) | all agents except the sender |
| your message with no @mention | the lead, or all agents if there is no lead |
| an agent's message with no @mention | nobody |

The watcher wakes an agent with a short `[tropa] …` prompt in its terminal. Each room has a cooldown, an optional limit per hour and a pause switch. The chat room is the team's memory. Agents read it when they start.

### Team view

In a project room, click **Team**. You see the terminal of each agent live, with its status: **working**, **idle** or **needs approval**.

- **Layouts:** **Screens**, **1 / 2 / 3** per row, or **Graph**. The graph shows the lead in the middle and you at the top. The color of each ring shows the status: green is working, amber needs approval, violet is a limit or no credits, cyan is a background process, gray is idle. Arrows show who mentioned whom in the last 60 messages. Click an agent to open its terminal. Drag an agent to move it.
- **Agent card buttons:** **Model**, **Wake**, **Restart**, **Clone**, **Remove**.
- **Team bar:** **Auto-wake**, **Auto-approve**, **Wake all**, **Restart all**, **Add agent** and the team settings. **Restart all** restarts all agents with the current settings, for example after you change Auto-approve. Each agent continues its conversation.
- **Live code:** under each terminal, the file that the agent changes, with the changed lines marked, and a list of the files it changed. It uses no tokens: the room watcher reads the files on your computer every few seconds while an agent works. A file in an agent's own worktree (branch `<agent>/...`) belongs to that agent. A file in the main folder belongs to the working agent whose terminal names the file. TropaAI never shows secret files (`.env`, keys, certificates), and it hides lines that look like secrets. To turn it off for all projects, clear **Settings → Agents → Stream code changes**. To set it for one project, use **Stream code changes** in the team settings.
- **Filter:** type part of a name to show only those agents. **Only active** hides agents that were idle for more than 10 minutes. The lead always shows.
- **Start the team:** if the team is not running, click **Start the team**. `tropa panel` → 3 does the same.
- The settings stay in sync with `.agent_sync/settings.json`. You can edit either one.

### Task board

Click **Tasks** in a project room. The columns are **To do · Doing · Review · QA · Blocked · Done**.

- **The lead** adds one card for each task (MCP tool `task_add`).
- **Each agent moves its own card** (`task_update`). QA sends a failed card back to *Doing*.
- **Handoff messages move cards.** A message with the card's branch name moves the card: "ready for review" → Review, "please test" → QA, "FAIL" → Doing, "merged" → Done.
- **You** can add, drag and delete cards. Click a card to see and edit its description, status, assignee, branch, activity and related messages.

**Dependencies:** a card can wait for other cards.

- `depends_on`: the card starts when the other cards are done.
- `contract_from`: the card starts when the other cards start. The agents work in parallel against an agreed API.

A green **Ready** tag shows that a card can start. When a card is done, TropaAI wakes the agents whose cards can now start.

**Flow:** the **Flow** tab shows each request as a flowchart: who asked, who planned, who does each task, the expected result and who checks it. The watcher also writes the plan to `docs/PLAN.md` as a Mermaid diagram. To keep your own `PLAN.md`, delete its first line (`tropa:auto-plan`) or set `"auto_plan": false`.

### Questions for you

Agents ask you questions with the `ask_human` tool. Each question has options, a recommended option and a deadline.

- **Questions · 2** in the header opens all open questions. Click an answer or type a different answer.
- Your answer goes to the chat and wakes the agent.
- At the deadline, the question closes and the agent continues with its recommended option.

### Needs attention

The **Team** view lists work that looks stuck. Each item has a fix button.

| Flag | Condition | Fix |
|---|---|---|
| Approval | An agent waits on a permission prompt for 5 min | Approve · Always · Deny |
| Stalled | A card is in Doing and the screen did not change for 15 min | Wake · See screen |
| Blocked | A card is in Blocked for 60 min | Answer · Open card |
| Review | A card is in Review for 45 min | Remind the lead |
| Idle | An agent is idle for 20 min and has a ready card | Wake |

**Snooze 1 h** hides an item. To change the limits, click **Change** (0 turns a check off) or edit `"attention"` in `.agent_sync/settings.json`.

### Docs

Click **Docs** in a project room to see the project's `docs/` folder.

- TropaAI shows Markdown with tables, code and Mermaid diagrams. It shows images, opens PDFs and shows text files.
- New and changed files show in a few seconds.
- The view is read-only. Edit docs in your editor or ask an agent.
- To use a different folder, click **Change**, or set `"docs_dir"`.
- TropaAI does not show hidden files, `node_modules` or secrets (`.env*`, keys).

### Add an agent

In the **Team** view, click **Add agent**. Select a name, role, CLI and model. TropaAI starts the agent, updates `TEAM.md` and tells the lead.

You can also write `@tropa add agent designer opencode opencode-go/kimi-k2.6: UI designer`. The CLI, model and role are optional.

### Claude agents in Claude's cloud

A Claude agent can work in Claude's cloud (claude.ai/code) instead of on your computer. In **Add agent**, select the Claude CLI and **Where it works → Claude's cloud**. The agent works on your project's GitHub repository. It continues when your computer sleeps.

**Requirements:**

- Claude Code signed in with a claude.ai account (Pro, Max, Team or Enterprise). API keys do not work.
- GitHub connected at claude.ai/code.
- The project on GitHub, with your branch pushed.

**How it talks to the team:** TropaAI sends the messages for the agent to its cloud session. The agent pushes to branches named `tropa/<name>/<topic>`. TropaAI posts new commits in the room. Text in `.tropa/outbox/<name>.md` goes to the room under the agent's name. The log is in `agents/<name>/cloud.log`. To continue the work on your computer, run `claude --teleport <session>`.

### The lead can add agents

When the work needs a new role, the lead can ask for an agent with the `request_agent` tool. The **New agents** setting in the Team bar controls what happens:

- **ask me** (default): TropaAI shows the request with **Add**, **Change…** and **Deny**.
- **automatic:** TropaAI adds the agent immediately. **Auto max** sets the maximum per hour (default 2).
- **off:** the lead cannot add agents.

Only the lead can ask. There is no limit on team size.

### Clone an agent

Click **Clone** on an agent card. The **Add agent** dialog opens with the same CLI, model and role, and a new name (`researcher-2`). You can change the model, for example when the first agent has a rate limit. The clone starts with a new session and reads the room.

In the chat: `@tropa clone researcher` or `@tropa clone researcher as researcher-eu <model>`.

### Rename an agent

Click the agent's name in the sidebar and change **Name**. TropaAI changes the name in all locations: messages, tasks, usage, the agent's folder, `TEAM.md` and the instructions of other agents. `@old` still reaches the agent. The agent restarts and continues its conversation.

Agent names are unique in TropaAI. If a new project uses a name that exists, TropaAI adds the project name (`lead-shop`).

### Remove an agent

Click **Remove** on its card. TropaAI stops the agent's CLI and moves its folder to `agents/.removed/`. It deletes nothing.

- In the chat: `@tropa remove researcher-2 researcher-3`. TropaAI asks you to confirm.
- The lead can remove an agent with `remove_agents`. The **Lead removes** setting controls this: **automatic** (default), **ask me** or **off**.

### Agent settings

Click an agent's name. The **Settings** box shows the settings that its CLI supports. They apply to that agent only.

| Setting | CLI | Function |
|---|---|---|
| **Permission prompts:** Team / Ask / Do not ask | all | Use the team's auto-approve, or override it for this agent |
| **Keep its conversation on restart** | all | Off: the agent starts a new conversation at each restart |
| **Effort:** Default to Max | Claude Code | How much the agent thinks (`--effort`). More effort is slower and uses more of your plan. |
| **Backup model** | Claude Code | The model to use when the main model is busy (`--fallback-model`) |
| **Claude in Chrome** | Claude Code | Lets the agent use your Chrome browser (`--chrome`) |
| **Read only** | Codex | The agent can read but not change files (`--sandbox read-only`). Auto-approve cancels this. |

Click **Apply**. The agent restarts when it is idle and continues its conversation. TropaAI saves the settings in the agent's `agent.json`. Older projects need `tropa update` first.

### Notifications

Click the bell at the bottom of the sidebar and allow notifications. TropaAI tells you about @mentions, approvals, questions, stopped agents and finished work.

### Agent slash commands

Type an agent's slash command in the chat. It runs in the agent's terminal, and the answer goes to the room.

- `/btw is the build green?` asks the lead a question without stopping its work.
- `@dev /compact` sends the command to one agent. `@all /context` sends it to all agents.
- Skills and custom commands also work: `/deploy staging`.

Type `/` to see the available commands. If an agent's CLI does not have the command, the agent gets your text as a message. You cannot send commands that end or reset a session (`/exit`, `/clear`, `/login`, `/model`).

### Credits, usage limits and rate limits

The watcher reads each agent's screen and shows the cause when an agent cannot work:

- **Out of credits:** add credits, or change the agent's model.
- **Usage limit:** for example Claude's 5-hour limit. TropaAI shows the reset time if the CLI shows it. If you have more than one Claude account, switch to another one: refer to [Claude accounts](#claude-accounts).
- **Rate limited:** the CLI tries again automatically.

The agent shows in violet, and its card shows **Switch model** and **Clone**.

**Out of credits pauses the agent.** TropaAI stops sending it messages and gives its open cards to a different agent. After you add credits, click **Resume**. The agent then gets the messages that it missed.

**Pause an agent yourself:** click **Pause** on its card or in its dialog.

### Self-healing

The host helper checks each running team every 30 seconds:

- If the watcher or an agent stops, it restarts it and tells the room.
- It restarts the watcher a maximum of 3 times per hour and each agent 2 times per hour.
- It does not start a team that you stopped, because a team uses your AI subscription.

**Fix the team** runs the check immediately. If the team is not running, it starts the team.

**Auto-heal** (on by default) keeps work moving:

- **An agent at its limit:** TropaAI holds its wakes and tells the lead to move urgent cards. If the lead is at its limit, a different agent receives your messages. When the limit resets, the agent continues.
- **A card with no progress for 15 minutes:** first a nudge, then a restart after 10 minutes, then the lead must reassign it.
- **A quiet room with open cards for 20 minutes:** TropaAI wakes the lead.
- **A step that stops for 30 minutes:** TropaAI interrupts the step. Set `hung_minutes` to change the time (0 turns it off).

Auto-heal does nothing while the room is paused, while an agent waits for an approval, or while a question waits for you.

### Restarts continue the conversation

When an agent restarts, it continues its last conversation:

| CLI | Method |
|---|---|
| Claude Code | `--continue` |
| Codex | `codex resume <id>` |
| Qwen Code | `--continue` |
| Gemini CLI | `--resume latest` |
| Antigravity CLI | `--continue` (the last conversation in the agent's folder) |
| OpenCode | `--continue`, only if the project has one OpenCode agent |

If the resume fails, the agent starts a new conversation. To always start new, set `"resume_sessions": false`.

### Usage: tokens and cost

Click **Usage** in a project room, or **Usage** in the sidebar for all projects. You see tokens, API-equivalent cost, agent turns and a heatmap for each day, by agent, model and project.

- The host helper reads the logs that each CLI keeps on your computer. It counts only sessions that TropaAI started.
- Only the numbers go to the chat server. Prompts, code and file names do not.
- **Cost** is tokens × API list prices from `host/prices.json`. Subscription plans do not bill per token, so read the cost as *the cost on the API*. To add prices, create `~/.tropa/prices.json` (USD per 1M tokens).
- To turn off usage collection, run `TROPA_USAGE=0 tropa host start`.

### Approvals

When an agent stops at a permission prompt, the room shows the prompt and the agent's card changes to amber. To answer:

- Click **Approve**, **Always** or **Deny** in the **Team** view.
- Or type `@watcher approve QA`, `@watcher always QA` or `@watcher deny QA`.

**Auto-approve** removes the prompts. Turn it on with the **Auto-approve** switch, the box in **New project**, or `"auto_approve": true`. Then:

1. **The CLIs start without prompts** at the next start. Click **Restart all** to apply it now.

   | CLI | Flag |
   |---|---|
   | Claude Code | `--dangerously-skip-permissions` |
   | Codex | `--dangerously-bypass-approvals-and-sandbox` |
   | Qwen Code | `--yolo` |
   | Gemini CLI | `--approval-mode yolo` |
   | Antigravity CLI | `--dangerously-skip-permissions` |
   | OpenCode | allows edit, bash and webfetch in its config |

   You can change the flags in `auto_approve_flags`.
2. **The watcher answers "yes" to each prompt that still shows.** It posts each approval in the room. This works immediately.

> **Warning:** with auto-approve, agents can run commands and edit files without your approval. The guardrails and the secret scan stay on. Use git so that you can examine and revert changes.

### Terminal pop-ups

Some CLIs show pop-ups that are not about the work, for example Claude Code's feedback survey.

- TropaAI turns off Claude's feedback survey for agents. To turn it on, set `"claude_feedback_survey": true`.
- The watcher closes the pop-ups in `dismiss_prompts`. Each entry has a label, a CLI, a regex for the last 12 lines of the screen, and the keys to press:

  ```json
  "dismiss_prompts": [
    {"label": "Claude feedback survey", "tool": "claude",
     "pattern": "1: Bad\\s+2: Fine\\s+3: Good\\s+0: Dismiss", "keys": ["0"]}
  ]
  ```

### Git workflow

If the project uses git, the team uses this workflow:

1. The lead gives a task with a branch name: `@backend task api-auth → branch backend/api-auth`.
2. The developer works on that branch, never on `main`. When 2 or more developers work at the same time, each task gets its own git worktree in `.worktrees/`.
3. The developer commits and posts: `@lead ready for review: branch backend/api-auth`.
4. The lead reviews the diff. Then the lead asks for changes or sends the branch to QA.
5. QA tests the branch and reports **PASS** or **FAIL**.
6. After a PASS, the lead merges into `main`. Only the lead merges. Nobody pushes unless you ask.

- Agents named *QA* or *test* are testers. Other agents are developers.
- New projects start as a git repository on `main`. `tropa init` offers to run `git init` in an existing folder.
- Claude agents cannot run `push`, `reset` or `clean`.
- To turn the workflow off, set `"git_workflow": "off"` and restart the agents.

### Files

- **You:** click the paperclip, drag a file, or paste a screenshot. TropaAI saves it in `docs/attachments/`.
- **Agents:** use the `share_file` tool to show you files.
- **Files that agents make:** screenshots, PDFs, slides, mockups and other files that agents make in the project show in **Files shared** in the side panel, with the name of the agent. When an agent changes the file, you see the new copy. The room watcher finds these files. Code files, folders such as `src/` and `node_modules/`, and files older than 3 days are not shown. Run `tropa update` in older projects.
- Images show in the chat. TropaAI blocks scripts in shared files and does not share `.env` files or keys.

### Other functions

- **Pin a message:** move the pointer over a message and click **Pin**. Pinned messages show in the side panel and in the command bar.
- **Delete a project:** click × on its row. TropaAI stops the team and deletes the room and its messages. It does not delete files on disk.
- **`#general`** is for messages about more than one project.
- **Theme:** the theme button changes between **Auto**, **Light** and **Dark**.
- **Read aloud:** click **Read** on a message, or type `/read`. TropaAI uses Kokoro voices (needs Docker) or your computer's voices.
- **👍 / 👎:** approve or reject an agent's message. On a question, it is the answer.
- **Session size:** TropaAI compacts an agent's session after 150k tokens, when the agent is idle. Change this in **Compact** in the Team view.
- **Pause a room:** type `/pause` or turn off **Auto-wake**. Type `/resume` to continue.
- **Chat commands:** `/help`, `/theme`, `/palette`, `/download md|txt|json`, `/read`, `/blur`. Other `/commands` go to the agents.

---

## Models

```bash
tropa models              # the models that each CLI can use
tropa models codex        # the models for one CLI
```

The model lists come from `kit/.agent_sync/models.conf` (format: `tool|model-id|label`) and from your accounts:

| CLI | Source |
|---|---|
| Claude Code | Anthropic models API (`ANTHROPIC_API_KEY`) |
| Codex | `~/.codex/config.toml` and the OpenAI models API (`OPENAI_API_KEY`) |
| Qwen Code | `~/.qwen/settings.json` and your endpoint's `/models` |
| OpenCode | `opencode models` |
| Gemini CLI | `auto`, `pro`, `flash`, `flash-lite`, and the Gemini API list if a key is set |
| Antigravity CLI | `agy models` (the models of your Google account, after you sign in) |

- `opus`, `sonnet`, `haiku` and `fable` are aliases for the latest Claude model of that family. To use one version, select a full ID, for example `claude-sonnet-5-5`.
- Each agent reports the exact model when it starts. The Team view shows it.

### Change a model while the agent runs

Click **Model** on an agent card. Select the model and **when it's idle** (default) or **right now**.

- **Claude Code to a different Claude model:** TropaAI changes the model live with `/model`. Nothing restarts.
- **All other cases:** the agent restarts with the new model and continues its conversation.

TropaAI saves the change in the agent's `agent.json`.

### Local models (Ollama)

Agents can use models on your computer through [Ollama](https://ollama.com). There is no API cost, and no code leaves your computer.

1. **Install Ollama and get a model that can call tools.** For example: `ollama pull gpt-oss:20b` or `ollama pull devstral:24b`.
2. **Set a large context window:** a minimum of 32K tokens, 64K or more for OpenCode. For example: `OLLAMA_CONTEXT_LENGTH=65536 ollama serve`. With a small window, agents forget their instructions.
3. **Select it:** in **New project** or **Add agent**, set **Runs on** to **Ollama** and select the model (`ollama/gpt-oss:20b`).

| CLI | Connection |
|---|---|
| Claude Code | `ANTHROPIC_BASE_URL=<ollama>` (needs Ollama 0.14 or later) |
| Codex | `--oss -m <name>` |
| OpenCode | an `ollama` provider in the agent's `opencode.json` |
| Qwen Code | `OPENAI_BASE_URL=<ollama>/v1` |

- TropaAI uses `$OLLAMA_HOST`, else `http://localhost:11434`. To use a different computer, set `ollama_url`.
- Before an agent starts, TropaAI checks that Ollama runs and that the model can call tools.
- Local models are weaker at long tasks. A common setup is a hosted model for the lead and local models for the other agents.

### OpenRouter

[OpenRouter](https://openrouter.ai) gives all CLIs access to many hosted models with one API key.

1. **Add your key:** go to **Settings → API keys → OpenRouter → Set up**. Paste a key from [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) and click **Save key**. From a terminal: `tropa openrouter key`.
2. **Select a model:** set **Runs on** to **OpenRouter** and select the model (`openrouter/qwen/qwen3-coder`). The list shows only models that can call tools.

- Claude Code, Codex, OpenCode and Qwen Code can use OpenRouter. Gemini CLI and Antigravity CLI cannot.
- To change the model of an OpenRouter agent, the agent restarts.
- Some CLIs work best with their own provider's models. Try a new model on a small task first.

### Gemini CLI

Install it with `npm install -g @google/gemini-cli`. Then select **Gemini** as an agent's CLI.

Google replaced Gemini CLI with [Antigravity CLI](#antigravity-cli). Gemini CLI agents continue to work. For new agents, use Antigravity CLI.

- **Sign-in:** without a key, the agent uses your Google sign-in (free, with lower limits). With a Gemini API key, Google bills the key's project.
- **Models:** `auto`, `pro`, `flash`, `flash-lite`, and the IDs that your key can use.
- **Trust:** Gemini CLI ignores a folder's settings until you trust the folder. **Pre-trust the project** in New project does this for you.

### Antigravity CLI

Antigravity CLI (`agy`) is the Google agent CLI that replaces Gemini CLI. Install it with Google's script: `curl -fsSL https://antigravity.google/cli/install.sh | bash` (macOS: `brew install --cask antigravity-cli`). Then select **Antigravity** as an agent's CLI.

- **First run:** run `agy` one time in a terminal. Select a color scheme, read the terms of service, and sign in. Agents cannot do these steps for you.
- **Sign-in:** without a key, the agent uses your Google sign-in. With a Gemini API key (the same key as for Gemini CLI), Google bills the key's project. TropaAI sets `"modelProvider": "gemini"` for the agent when a key is set.
- **Models:** the IDs that `agy models` shows, for example `gemini-3.8-flash-high`. Leave the model empty to use the CLI default.
- **Effort:** the agent settings dialog sets `--effort` (low to max), as for Claude Code.
- **Agent files:** each agent gets `GEMINI.md` (its rules), `.agents/mcp_config.json` (the tropa server) and `agy-settings.json` (permission rules, passed with `--settings` for that session only). Your own `~/.gemini/antigravity-cli/settings.json` does not change, except that **Pre-trust the project** adds the agent folders to `trustedWorkspaces`.
- **Not supported yet:** usage and cost for Antigravity CLI agents do not show in **Usage**.

### API keys

You set OpenRouter and Gemini keys in the browser, not in a file. One Gemini key is for Gemini CLI agents and Antigravity CLI agents.

- **Global key:** **Settings → API keys**. All projects use it.
- **Project key:** **Keys** in the project's Team view. Use it for separate billing or rate limits. **Restart N** restarts the agents that use the key.

An agent gets the first key that it finds in this sequence: the project key, the environment variable (`GEMINI_API_KEY`, `OPENROUTER_API_KEY`), the global key, then (for Gemini CLI and Antigravity CLI) your Google sign-in.

TropaAI keeps the keys in `~/.config/tropa/`, outside all project folders, readable only by you. It checks each key with the provider before it saves it. The chat server does not keep or log keys. Agents get the key as an environment variable.

From a terminal: `tropa gemini key|clear|status [--project NAME]` and `tropa openrouter key|clear|status [--project NAME]`.

### Claude accounts

Claude Code agents can use a long-lived token for each Claude account. Save more than one account and switch between them, for example when one account reaches its 5-hour usage limit.

1. **Get a token:** in a terminal, run `claude setup-token` and sign in to the account. The token is valid for one year.
2. **Save it:** go to **Settings → Claude accounts**. Type a name, for example `work`, paste the token and click **Add**. The first account that you add is in use.
3. **Switch:** click **Use** on a different account. TropaAI restarts the Claude agents of the running teams. Each agent continues its conversation. Agents that are paused because they are out of credits start again.

- Without a saved account, Claude agents use your normal Claude Code sign-in.
- **Your Claude sign-in** (the first row) gives Claude agents the connectors of your claude.ai account, such as Gmail. A token from `claude setup-token` does not. Refer to [Gmail, Google Drive and Calendar](#gmail-google-drive-and-calendar).
- Agents on Ollama or OpenRouter do not use the account, and they do not restart.
- TropaAI keeps the tokens in `~/.config/tropa/claude-accounts/`, readable only by you. The token in use is copied to `~/.config/tropa/claude.token`. The chat server sees only the names and the first and last characters of each token.
- **A token in `~/.claude/settings.json`:** Claude Code puts the `env` of that file over its environment. So TropaAI gives each Claude agent the account in use with `claude --settings`, which wins over that file. You do not have to edit the file. Claude Code in your own terminals still uses the token in the file. Settings shows a note. Click **Move it here** to save that token as an account and remove it from the file. TropaAI keeps a copy of the old file as `settings.json.tropa-backup`.
- The `--settings` file is `~/.config/tropa/claude-account.settings.json`, readable only by you. TropaAI writes it again each time a Claude agent starts.

From a terminal: `tropa claude-token set work` (asks for the token), `tropa claude-token use personal`, `tropa claude-token list` and `tropa claude-token import`. After `use` in a terminal, restart the Claude agents yourself, for example with **Restart all** in the team bar.

### Codex accounts

Codex agents can use more than one ChatGPT account. Switch between them, for example when one account reaches its usage limit.

1. **Save the account that Codex uses now:** go to **Settings → Codex accounts**. Type a name, for example `work`, and click **Save current**.
2. **Add another account:** type a name and click **Sign in**. The Codex sign-in page opens in the browser on the computer that runs TropaAI. Sign in there. The sign-in that Codex uses now does not change. If the page does not open, click **Open the sign-in page**.
3. **Switch:** click **Use** on a different account. TropaAI restarts the Codex agents of the running teams. Each agent continues its conversation.

- Codex keeps its sign-in in `~/.codex/auth.json`. A switch copies the account's sign-in into that file, so Codex in your own terminals uses the same account. Your Codex conversations stay where they are.
- Codex renews its tokens and writes them to `auth.json`. Before each switch, TropaAI copies that file back to its account, so a saved account does not expire.
- If a sign-in that is not saved is in use when you switch, TropaAI saves it as `main` first.
- TropaAI keeps a copy of each sign-in in `~/.config/tropa/codex-accounts/`, readable only by you. The chat server sees only the names, emails and plans.
- If Codex keeps its sign-in in the system keyring (`cli_auth_credentials_store = "keyring"`), there is no file to save. Remove that setting from `~/.codex/config.toml` and sign in again.
- Agents on Ollama or OpenRouter do not use the account, and they do not restart.

From a terminal: `tropa codex-account save work`, `tropa codex-account login home` (opens the browser), `tropa codex-account use home`, `tropa codex-account list` and `tropa codex-account remove home`. After `use` in a terminal, restart the Codex agents yourself, for example with **Restart all** in the team bar.

---

## Skills

A skill is a short guide that an agent loads only when a task needs it. Each skill is a folder with a `SKILL.md` file in the [Agent Skills](https://agentskills.io) format. All supported CLIs can use skills.

### Default skills

`tropa init` installs these skills into `.agents/skills/`:

| Skill | For | Content |
|---|---|---|
| `team-handoff` | all | Clear handoff and status messages |
| `task-planning` | lead | Tasks, branch names and work sequence from a spec |
| `plan-flowchart` | lead | Correct dependencies for the Flow tab and `docs/PLAN.md` |
| `worktree-dev` | developers, QA | Branches and worktrees: start, commit, rebase, hand off |
| `code-review` | lead | Review, changes, approval and merge |
| `qa-testing` | QA | Test plans, bug reports, PASS / FAIL |
| `guardrails` | all | Security basics and a checklist before handoff. Refer to [Guardrails](#guardrails). |

Each agent gets the skills for its role.

### Use skills

Agents load a skill automatically when a task matches its description. You can also name the skill in a message:

```
@lead use the task-planning skill to plan docs/SPEC.md
@QA test branch backend/api-auth, following qa-testing
```

### Add a skill

**From the browser:** click **Skills** in a project room, then **New skill**. Type a name, when to use it, which agents get it, and the instructions. **Import SKILL.md** uses a file that you have. Agents load a new skill when they start. Click **Restart** to apply it immediately.

**By hand:**

1. Create the folder. The folder name is the skill name, in lowercase words with hyphens:
   ```bash
   mkdir -p .agents/skills/api-conventions
   ```
2. Write `SKILL.md`:
   ```markdown
   ---
   name: api-conventions
   description: Our REST API conventions. Use when you add or change an API endpoint or its tests.
   metadata:
     tropa-roles: "dev,lead,qa"
   ---

   # API conventions
   - URLs are plural nouns: `/api/todos`.
   - Errors are `{ "error": "<message>" }` with the correct status code.
   ```
   - `name` must be the same as the folder name.
   - `description` controls when agents use the skill. Put the trigger words first.
   - `tropa-roles` (optional): `lead`, `dev` and/or `qa`. Without it, all agents get the skill.
3. Restart the agents.
4. Run `tropa doctor` to check that the skill shows.
5. Commit the skill with the project.

To give a skill to all new projects, put it in TropaAI's [`skills/`](skills/) folder.

### Change or remove skills

- **Edit a default skill:** edit it in `.agents/skills/`. `tropa update` does not overwrite your changes.
- **Get the default back:** delete the folder and run `tropa update`.
- **Remove a skill:** click **Remove** in **Skills**.
- **No default skills:** set `"default_skills": false` before you run `tropa init`.

Keep skills short (less than 100 lines) and specific. Do not put secrets in skills.

---

## Design systems

Select a design system when you create a project. All agents then build the UI with the same packages, tokens and components.

| ID | Name | Use for |
|---|---|---|
| `shadcn-tailwind` | shadcn/ui + Tailwind | AI chat, SaaS apps, prototypes |
| `ant-design` | Ant Design | Admin consoles, dashboards, complex forms |
| `carbon` | Carbon | Enterprise consoles, large data tables |
| `fluent-2` | Fluent 2 | Business apps, workflow tools |
| `material-3` | Material Design 3 | Consumer and mobile apps |
| `minimal-dark` | Minimal Dark | Developer tools, tech landing pages |

TropaAI adds `docs/DESIGN_SYSTEM.md` and a `design-system` skill to the project.

```bash
tropa design list                 # show all design systems
tropa design show carbon          # show one
tropa design use fluent-2 [DIR]   # apply one, then restart the team
```

**Add a design system:** copy a Markdown file in `design-systems/` and give it a new `id`. The `preview-*` fields control the preview card. The body is the guidance for agents. Write it as instructions.

> Design system names belong to their owners. TropaAI uses the names only to identify the open-source libraries. It is not affiliated with these owners.

---

## Guardrails

Guardrails are on by default.

**Rules for agents** (in `AGENTS.md` and the `guardrails` skill):

- **Secrets:** never in code, commits, logs or chat. Put real values in `.env` (ignored by git).
- **Security:** validate input on the server, check authorization on each request, do not build SQL or shell commands from strings, limit login attempts.
- **Safety:** ask you before force-push, `reset --hard`, data deletion, migrations, production changes, `curl | sh`, `sudo` or a public link.
- **Dependencies:** use maintained packages and commit the lockfile.

**Automatic checks:**

- **Pre-commit secret scan:** it blocks commits with known key formats and files such as `.env`, `*.pem` and `id_rsa`. It also runs [gitleaks](https://github.com/gitleaks/gitleaks) if it is installed. To allow a test value, add `tropa:allow-secret` to the line.
- **`.gitignore`** gets `.env`, `.env.*`, `*.pem` and `*.key`.
- **Claude Code agents** cannot force-push, `reset --hard`, `git clean`, `--no-verify`, `sudo`, open tunnels, or read `.env` or key files.

```bash
tropa guardrails status      # show the status
tropa guardrails scan        # scan all tracked files
tropa guardrails off | on    # turn off or on, then restart the team
```

> Guardrails reduce common mistakes. They are not a security audit. Examine authentication, payments and personal data yourself.

---

## Share a public link (ngrok)

TropaAI can open a temporary public link to an app on your computer with [ngrok](https://ngrok.com). This is optional.

**Setup (one time):**

```bash
brew install ngrok                     # macOS; Linux: https://ngrok.com/download
ngrok config add-authtoken <token>     # free token: https://dashboard.ngrok.com/get-started/your-authtoken
```

**Open a link:**

- **Browser:** click **Share** in a project room. Select the port and the time (1 to 24 hours). TropaAI shows the likely ports first.
- **Chat:** type `@tropa share 3000` or `@tropa share 3000 2h`.
- **Terminal:** `tropa share 3000 [--hours N]`.
- **Agents:** an agent asks with `request_share`. You click **Approve link** or **Deny**. Agents never run ngrok.

**Stop a link:** click **Stop**, type `@tropa stop share N`, or run `tropa share stop N`. Links also stop at the end of their time.

- **Anyone with the link can open the app.** There is no password. Share only development data.
- TropaAI does not share the chat server's port.
- For **Vite**, add `server: { allowedHosts: ['.ngrok-free.app'] }` to `vite.config`.

---

## Optional tools: Notion, Linear, Gmail and more

Agents can use hosted MCP servers for other services. You do not edit files to give agents a tool.

| Tool | Agents can | Sign-in |
|---|---|---|
| **Vercel** | Check deployments, read logs, read docs and analytics | Browser (OAuth) |
| **Supabase** | Read the schema, run SQL, manage edge functions. Read-only by default. | Browser, or `SUPABASE_ACCESS_TOKEN` |
| **Render** | Read services, deploys, logs and metrics | Browser, or `RENDER_API_KEY` |
| **Notion** | Search, read and write pages and databases | Browser (OAuth) |
| **Linear** | Read and change issues, projects and comments | Browser (OAuth) |
| **Sentry** | Read errors, stack traces and releases | Browser (OAuth) |
| **Stripe** | Read customers, payments and invoices | Browser (OAuth) |

**Give agents a tool:**

1. In a project, open **⋯ → Tools for agents**. (You can also use Ctrl+K, or **Tools** in the team settings.)
2. Turn a tool on. Choose who gets it: everyone or one agent.
3. Click **Save**. The agents that got the tool restart. Each agent continues its conversation.
4. Click **Sign in** next to the tool. The sign-in opens in your browser. Do this one time.

- **Ask me before each use** is on by default: an agent asks you before each call to the tool. Turn it off for a tool that you trust.
- **Another service:** open **Add another tool by its address** and paste the address of its MCP server (`https://…`).
- **In the chat:** an agent can ask for a tool with `request_tool`. The room shows the request with **Allow** and **Deny**. Only you can answer. You can also type `@tropa approve tool 3` or `@tropa deny tool 3`.
- **Agents on other CLIs** (Codex, Gemini and others) get the tools too. To sign them in, open the agent's screen in **▦ Team** and type `/mcp`.
- Production deploys, migrations and deletions need your approval.

### Gmail, Google Drive and Calendar

Claude agents can use the connectors of your claude.ai account, for example Gmail. These connectors come only with your Claude sign-in, not with a token from `claude setup-token`.

1. Add the connector at claude.ai (**Settings → Connectors**), if you did not add it before.
2. In TropaAI, go to **Settings → Claude accounts → Your Claude sign-in**. Click **Sign in** and finish the sign-in in your browser.
3. Click **Use**. The Claude agents of the running teams restart and get every connector of your claude.ai account.

To go back to a saved account, click **Use** on that account.

---

## Connect other AI apps (MCP)

You can connect other MCP apps to a project room, for example Codex, Cursor, VS Code, OpenCode or Claude Desktop. The app can then read the room, post and share files.

**Server address:**

```
http://localhost:8888/mcp?agent=<name>&project=<project-slug>
```

- `agent`: the app's name in the room, for example `mark-desktop`. It is also its @mention.
- `project`: the room's slug. For `project:my-app`, use `my-app`.
- The transport is Streamable HTTP. TropaAI must be running.
- TropaAI does not wake connected apps. Ask the app to check the room, or let it call `wait_for_messages`.
- **Tools:** `register`, `check_inbox`, `read_messages`, `send_message`, `share_file`, `wait_for_messages`, `list_rooms`, `list_agents`, `join_room`, `set_status`, `rename`, `task_add`, `task_update`, `task_list`, `ask_human`, `request_share`, `request_tool`, `create_room`.
- A connected app can create a room with `create_room`: tell it to "make a room for this".
- The server listens only on `localhost`. Apps on other computers cannot connect.

### Codex, Cursor, VS Code, OpenCode and others

| App | File | Entry |
|---|---|---|
| **Codex** | `~/.codex/config.toml` | `[mcp_servers.tropa]`<br>`url = "http://localhost:8888/mcp?agent=codex&project=my-app"` |
| **Cursor** | `~/.cursor/mcp.json` | `{ "mcpServers": { "tropa": { "url": "http://localhost:8888/mcp?agent=cursor&project=my-app" } } }` |
| **VS Code** | `.vscode/mcp.json` | `{ "servers": { "tropa": { "type": "http", "url": "http://localhost:8888/mcp?agent=vscode&project=my-app" } } }` |
| **Gemini CLI / Qwen Code** | `~/.gemini/settings.json` / `~/.qwen/settings.json` | `{ "mcpServers": { "tropa": { "httpUrl": "http://localhost:8888/mcp?agent=gemini&project=my-app" } } }` |
| **Antigravity CLI** | `~/.gemini/config/mcp_config.json` (or `agy mcp add tropa <the URL>`) | `{ "mcpServers": { "tropa": { "serverUrl": "http://localhost:8888/mcp?agent=agy&project=my-app" } } }` |
| **OpenCode** | `opencode.json` | `{ "mcp": { "tropa": { "type": "remote", "url": "http://localhost:8888/mcp?agent=opencode&project=my-app" } } }` |
| **Apps without HTTP** | MCP config | `"command": "npx", "args": ["-y", "mcp-remote", "<the URL>"]` |

### Claude Desktop

TropaAI edits the Claude Desktop settings for you (Windows and macOS).

1. Install [Claude Desktop](https://claude.ai/download), sign in and open it one time.
2. In TropaAI, open the project and select **⋯ → Connect Claude Desktop**.
3. Type the name for the app, for example `maria-desktop`, and click **Connect**.
4. Quit Claude Desktop fully and open it again:
   - **Windows:** right-click the Claude icon near the clock and click **Quit**.
   - **macOS:** press **Cmd+Q**.
5. Ask Claude Desktop: *"Check the my-app room on tropa."*

- **Connect** adds one entry, `tropa-<project>`, and keeps all other entries. It saves a backup of the file first. If the file is not valid JSON, TropaAI does not change it.
- On Windows, the connection runs in WSL. You do not need Node.js on Windows.
- Connect each project separately.
- **Disconnect** removes the entry.

<details>
<summary>Manual setup</summary>

Open **Settings → Developer → Edit Config** in Claude Desktop. Add an entry in `mcpServers` and keep the other entries.

macOS (use the full path to `npx`):
```json
{
  "mcpServers": {
    "tropa-my-app": {
      "command": "/Users/you/.tropa/node/bin/npx",
      "args": ["-y", "mcp-remote", "http://localhost:8888/mcp?agent=mark-desktop&project=my-app"],
      "env": { "PATH": "/Users/you/.tropa/node/bin:/usr/bin:/bin" }
    }
  }
}
```

Windows (`Ubuntu` is your WSL distribution):
```json
{
  "mcpServers": {
    "tropa-my-app": {
      "command": "wsl.exe",
      "args": ["-d", "Ubuntu", "--exec", "/usr/bin/env", "PATH=/home/you/.tropa/node/bin:/usr/local/bin:/usr/bin:/bin",
               "npx", "-y", "mcp-remote", "http://localhost:8888/mcp?agent=mark-desktop&project=my-app"]
    }
  }
}
```

Quit and open Claude Desktop again. If it does not connect, read the log: `~/Library/Logs/Claude/mcp-server-tropa-my-app.log` (macOS) or `%APPDATA%\Claude\logs\mcp-server-tropa-my-app.log` (Windows).
</details>

### Claude Code

```bash
claude mcp add --transport http tropa "http://localhost:8888/mcp?agent=my-claude&project=my-app"
```

Add `--scope user` to use it in all folders.

---

## Commands

| Command | Function |
|---|---|
| `tropa start [-p PORT] [--docker] [--no-open]` | Start TropaAI and open the browser |
| `tropa stop [-p PORT]` | Stop TropaAI |
| `tropa open [-p PORT]` | Open TropaAI and connect a new browser |
| `tropa autostart on\|off\|status` | Start TropaAI at login and restart it if it stops |
| `tropa init [-p PORT] [-n SLUG] [--human NAME] [DIR]` | Add the team kit to a folder. You can run it again. It keeps the settings. |
| `tropa panel [DIR]` | Control panel: 1 create an agent · 2 create more agents · 3 start all agents and the watcher · 4 restart one · 5 change a model · 6 list · 7 wake all · 8 settings · d doctor |
| `tropa doctor [DIR]` | Check tools, server, CLIs, sign-in, MCP and tmux. It shows a fix for each problem. |
| `tropa models [CLI]` | Show the models |
| `tropa guardrails on\|off\|status\|scan` | [Guardrails](#guardrails) |
| `tropa share PORT [--hours N]` · `list` · `stop ID\|PORT` | [Public links](#share-a-public-link-ngrok) |
| `tropa design list\|show ID\|use ID` | [Design systems](#design-systems) |
| `tropa server up\|down\|status\|logs [-p PORT]` | Run the chat server |
| `tropa openrouter key\|clear\|status\|models [--project NAME]` | [OpenRouter](#openrouter) key |
| `tropa gemini key\|clear\|status [--project NAME]` | Gemini API key (Gemini CLI and Antigravity CLI agents) |
| `tropa claude-token set [NAME]\|use NAME\|list\|import [NAME]\|clear [NAME]` | [Claude accounts](#claude-accounts) |
| `tropa tts start\|stop\|status\|logs` | Kokoro voices for read-aloud |
| `tropa host start\|stop\|status\|logs [--projects-dir DIR]` | The host helper |
| `tropa update [DIR]` | Update a project's kit |
| `tropa self-update` | Update TropaAI |
| `tropa restart` | Restart the chat server and host helper |
| `tropa install [BIN_DIR]` | Add `tropa` to your PATH |
| `tropa version` · `tropa help` | |

**tmux:** run `tmux attach -t ai-<project>` to see the agents. Use `Ctrl-b n` / `Ctrl-b p` to change windows and `Ctrl-b d` to detach. To stop a team, run `tmux kill-session -t ai-<project>`.

---

## Configuration

Each project's settings are in `.agent_sync/settings.json`. You can edit the file, use `tropa panel` → 8, or use the Team view. The watcher applies changes immediately. CLI flags apply at the next agent start.

| Key | Default | Function |
|---|---|---|
| `project` | folder name | The room is `project:<slug>` |
| `human` | your login name | Your @name |
| `lead` | — | The agent that gets messages with no @mention |
| `server` | `http://localhost:8888` | Chat server URL |
| `wake` / `wake_rules` | `auto` / `smart` | Pause auto-wake, or wake all agents for each message (`all`) |
| `cooldown_seconds` · `max_wakes_per_agent_per_hour` · `debounce_seconds` | `20` · `0` (off) · `2` | Wake timing |
| `history_limit` | `20` | Messages that an agent reads at each wake |
| `docs_dir` | `docs` | The folder for specs and the Docs view |
| `auto_plan` | `true` | Keep `docs/PLAN.md` in sync with the task board |
| `attention` | `15 / 45 / 5 / 60 / 20` min | [Needs attention](#needs-attention) limits (0 = off) |
| `default_skills` | `true` | Install the default skills |
| `guardrails` | `true` | Safety rules and the secret scan |
| `design_system` | `""` | The design system ID |
| `tools` | `[]` | Optional tools and the agents that get them |
| `git_workflow` · `worktrees_dir` | `worktrees` · `.worktrees` | The git workflow. `off` turns it off. |
| `auto_approve` · `auto_approve_flags` | `false` · see file | [Auto-approve](#approvals) and its CLI flags |
| `resume_sessions` | `true` | Continue conversations after a restart |
| `tool_flags.<cli>` | see file | CLI start flags |
| `claude_allow` | `node`, `npm`, `curl`, … | Shell commands that Claude agents can run without approval |
| `approval_patterns` · `approval_keys` | see file | How the watcher finds and answers permission prompts |
| `dismiss_prompts` | Claude's feedback survey | [Pop-ups](#terminal-pop-ups) that the watcher closes |
| `claude_env` | `{}` | More environment variables for Claude agents |

| Environment variable | Function |
|---|---|
| `TROPA_HUMAN` | Your @name |
| `TROPA_PROJECTS_DIR` | The default project folder (`~/projects`) |
| `TROPA_USAGE` | `0` turns off usage collection |
| `TROPA_DIR`, `BIN_DIR`, `TROPA_VERSION` | Installer options |

---

## How it works

| Part | Location | Function |
|---|---|---|
| **Chat server** (`server/`) | Node.js or Docker | Rooms, the MCP endpoint (`/mcp`), the REST API, the web page, files, and wake routing |
| **Watcher** (`.agent_sync/room_watcher.py`) | your computer, one for each project | Gets events from the server, types wakes into tmux, answers approvals, sends agent screens |
| **Host helper** (`host/tropa_host.py`) | your computer | Creates projects and starts teams. It runs only TropaAI's own scripts. |
| **Agents** (`agents/<name>/`) | your computer, one tmux window each | Their config comes from `agent.json`, the settings, `AGENT.md` and `TEAM.md` |

Each project has its own tmux session, `ai-<slug>`.

**Security:**

- The server listens only on `127.0.0.1` and accepts only requests to `localhost`. It blocks other browser origins.
- **Agents cannot act as you.** Each server has a random key in `~/.tropa/secret-<port>.key`. Your browser gets the key as a cookie when you open TropaAI with `tropa start`, `tropa open` or the shortcut. All changes need the key. Agents use MCP and never get the key. Thus an agent cannot post as you or approve its own prompts.
- A new browser can read but cannot make changes. Run `tropa open` to connect it.
- The room shows who turned auto-approve on or off.
- Agents run as your user account. For full isolation, run agents in a sandbox or a container.
- To use a different host name, set `ALLOWED_HOSTS` and `ALLOWED_ORIGINS`.

---

## Windows

TropaAI runs on Windows in **WSL 2**. The agents, tmux and the chat server run in Linux. You use the chat in your Windows browser.

### Install on Windows

Download **[TropaAI-Setup.cmd](https://github.com/makmac213/tropa-ai/blob/main/TropaAI-Setup.cmd)** and double-click it. If Windows shows *"Windows protected your PC"*, click **More info → Run anyway**. Or paste this command into PowerShell:

```powershell
irm https://raw.githubusercontent.com/makmac213/tropa-ai/main/install.ps1 | iex
```

You do not need to know Linux. Setup does 4 steps:

1. **It turns on WSL and installs Ubuntu.** Click **Yes** when Windows asks. If Windows must restart, setup continues after the restart. Ubuntu asks you for a Linux user name and password.
2. **It adds the Linux tools** (`tmux`, `python3`, `curl`, `git`).
3. **It installs TropaAI**, Node.js and an AI agent in Ubuntu, and opens TropaAI in your browser.
4. **It adds shortcuts** to the Desktop and Start menu and helps you sign in to your agent.

If a step fails, setup tells you what to do. The log is in `%TEMP%\tropa-install.log`.

| Option (set before you run setup) | Function |
|---|---|
| `$env:TROPA_DISTRO = "Ubuntu-24.04"` | The WSL distribution |
| `$env:TROPA_VERSION = "0.4.0"` | A specific version |
| `$env:TROPA_NO_SHIM = "1"` | Do not add the Windows command or shortcuts |
| `$env:TROPA_YES = "1"` | Answer yes to all questions |

### Use on Windows

- **Start:** double-click **TropaAI** on the Desktop. It opens http://localhost:8888.
- **Claude Desktop:** in a project, select **⋯ → Connect Claude Desktop**.
- **More agents:** open **Ubuntu** from the Start menu and install them there.
- **Terminal:** the `tropa` command works in PowerShell, CMD and Ubuntu.
- **Keep projects in Linux** (`~/projects`). Projects on `C:` are slow, and dev servers do not see file changes there.
- **Files in File Explorer:** `\\wsl.localhost\Ubuntu\home\<you>\projects`. In VS Code, use the *WSL* extension.
- **Read aloud:** without Docker, TropaAI uses the Windows voices.
- **ngrok:** install it in Ubuntu.

**Uninstall on Windows:** in Ubuntu, do the steps in [Update and uninstall](#update-and-uninstall). On Windows, delete `%LOCALAPPDATA%\tropa`, remove it from your PATH, and delete the **TropaAI** shortcuts.

---

## Update and uninstall

```bash
tropa self-update                      # update TropaAI
tropa update ~/projects/my-app         # update a project's kit (keeps settings and agents)
```

**Uninstall:**

```bash
tropa autostart off; tropa stop
rm "$(command -v tropa)"
rm -rf ~/.tropa/app ~/.tropa/versions ~/.tropa/node   # keeps the chat data; remove ~/.tropa to delete all
```

To remove the kit from a project, delete `.agent_sync/`, `agents/` and the `tropa:begin … tropa:end` block in `AGENTS.md`. Then remove the `# tropa` PATH line from your shell's rc file.

---

## Troubleshooting

First, run **`tropa doctor`** in the project folder. It shows a fix for each problem.

| Problem | Fix |
|---|---|
| "git isn't installed" | Install git. On macOS, run `xcode-select --install`. Then run `tropa init` again. |
| `tropa: command not found` | The install folder is not on your PATH. Open a new terminal. |
| `Need Docker (running) or Node ≥ 22.13` | Start Docker, or install Node.js 22. |
| Read-aloud voices sound robotic | Kokoro is not running. Run `tropa tts status`. It needs Docker. |
| "no commits yet" | Worktrees need a first commit: `git add -A && git commit -m "Initial commit"`. |
| The **+** dialog says the host helper is not running | Run `tropa host start`. |
| "The team isn't running" | Click **Start the team**, or run `tropa panel` → 3. If the watcher stops again, look at its tmux window (`watcher`). |
| Agents do not wake | Make sure that the watcher runs and that Auto-wake is on. Make sure that the @mention name is correct. |
| An agent is stuck on a prompt | Answer it in the Team view. If **Approve** presses the wrong key, change `approval_keys`. For a pop-up, add it to [`dismiss_prompts`](#terminal-pop-ups). |
| **Docs** is empty | Run `tropa update` in the project folder. |
| An agent cannot reach the chat | Run `tropa doctor` and restart the agent. For Codex, update it (`npm i -g @openai/codex`). |
| A CLI asks you to trust the folder | Accept it one time in tmux, or select **Pre-trust** in New project. |
| An Antigravity CLI agent shows "Select login method", a color scheme or the terms of service | `agy` is not set up on this computer. Run `agy` one time in a terminal, do the steps, then restart the agent. |
| An Antigravity CLI agent lists no models | `agy models` shows models only after you sign in. Sign in with `agy`, or type the model ID. |
| "older AI-IRC" warning | An old server uses that port. Run `docker rm -f ai-irc && tropa server up -p PORT`, or use a different port. |

---

## Contributing

- **Layout:** `tropa` (CLI, bash 3.2), `kit/` (copied into projects), `skills/` (default skills), `server/` (chat server and web page, Node.js + SQLite), `host/` (host helper), `scripts/` (release and demo).
- **Tests:** `cd server && npm test` and `python3 -m unittest discover -s tests` (Python 3.9 or later).
- **Demo:** `scripts/demo-todo.sh -p 8888` makes a team of 5 agents build a todo app.
- **Release:** `scripts/release.sh X.Y.Z` updates `VERSION`, tags the release and publishes it.
- **Design notes:** [`docs/DESIGN.md`](docs/DESIGN.md).
- **Writing:** write all project text in Simplified Technical English. Refer to [`docs/WRITING.md`](docs/WRITING.md).

## Credits

Built by **Mark Allan Meriales** with **Claude** (an AI assistant by Anthropic). Refer to [AUTHORS.md](AUTHORS.md).

## License

[MIT](LICENSE) © 2026 Mark Allan Meriales
