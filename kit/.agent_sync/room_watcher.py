#!/usr/bin/env python3
"""TropaAI room watcher: the hands of the team on this machine.

TropaAI decides who to wake (mentions, lead, @all, pause, cooldown, hourly limit; set per
room in settings.json or the monitor's Team view). This watcher:
  - long-polls TropaAI (/api/watch/poll) for wake and command events and types the wake
    prompt into the agent's tmux window;
  - never types into an agent sitting on an approval prompt: it posts the prompt to the room
    once, holds the wake, and delivers it when the prompt clears;
  - clears known CLI pop-ups (feedback surveys and the like) by pressing their keys
    (settings: dismiss_prompts), so wakes are not typed into them;
  - runs `@watcher approve|always|deny NAME` (from the room or the Team view) by pressing the
    CLI's keys (settings: approval_keys);
  - streams each agent's screen to TropaAI so the monitor can show the whole team working;
  - keeps the routing keys in settings.json and TropaAI in sync (edit either one);
  - copies files shared in the room into the project (docs/attachments/...) and uploads
    files that agents share with the share_file tool;
  - lists the project's docs folder (settings: docs_dir) for the monitor's Docs view, sends a
    file when someone opens it there, and changes the folder when asked from the Docs view.

Manual trigger: touch .agent_sync/chatroom/broadcast.txt, or run wake_all.sh.

  room_watcher.py               run the watcher
  room_watcher.py wake [NAME..] wake the named agents (or all) once and exit
"""
import hashlib, json, os, re, stat, subprocess, sys, threading, time, urllib.parse, urllib.request
sys.dont_write_bytecode = True
import config
import reap
import agent_opts
import tropa_api
from tropa_api import tropa_key  # noqa: F401  (also used by tests and the file uploads below)
try:
    import team_skills
except ImportError:   # mid `tropa update`, like slash below
    team_skills = None
try:
    import live_code
except Exception:   # an older kit without it: no Live code panel
    live_code = None
try:
    import slash
except ImportError:   # mid `tropa update`: slash.py isn't copied yet; its arrival restarts the watcher
    slash = None

HERE = config.HERE
CHATROOM = os.path.join(HERE, "chatroom")
BROADCAST = os.path.join(CHATROOM, "broadcast.txt")
SYNC = os.path.join(CHATROOM, ".wake_sync.json")
SKIP_WINDOWS = {"ControlCenter", "watcher"}
ROUTING = ["lead", "wake", "wake_rules", "max_wakes_per_agent_per_hour", "auto_approve", "auto_heal", "auto_compact", "compact_at_k", "compact_idle_min",
           "cooldown_seconds", "debounce_seconds", "history_limit", "attention"]
SCROLL_BOX = re.compile(r"↑/↓ to scroll|Esc to close", re.I)   # a CLI's scrolling answer box (Claude Code's /btw)
PANE_EVERY = 2.0          # seconds between screen captures
PANE_LINES = 60
WORKING_FOR = 6.0         # screen changed within this many seconds -> "working"
SILENT_AFTER = 45.0       # idle this long after working, with an unanswered assignment -> nudge
MAX_NUDGES = 2            # per assignment; then tell the human
RESTART_SETTLE = 45      # seconds after a restart before a limit on screen counts or held messages are typed in
PROBE_EVERY = 30 * 60     # at a usage limit with no reset time on screen: check again this often
HUNG_MIN = 30             # minutes "working" with nothing on screen changing but timers: interrupt the step (settings: hung_minutes)
BOX = re.compile(r"[│┃║╭╮╰╯─━═┌┐└┘]+")


def log(msg):
    print(time.strftime("%H:%M:%S"), msg, flush=True)


# ---------- agents in Claude's cloud (cloud_agent.py) ----------
def is_cloud(cfg, a):
    try:
        with open(os.path.join(cfg["root"], "agents", a, "agent.json")) as f:
            return json.load(f).get("where") == "cloud"
    except (OSError, ValueError):
        return False


def cloud_text(cfg, a, ev):
    """What a cloud agent gets for a wake: the messages themselves (it cannot call read_messages), then why."""
    ids = sorted(int(i) for i in (ev.get("message_ids") or []) if str(i).isdigit())
    parts = []
    if ids:
        try:
            msgs = http(cfg, f"/rooms/{urllib.parse.quote(cfg['room'], safe='')}/messages?after={ids[0] - 1}&limit=60") or []
            for m in msgs:
                if m.get("id") in ids:
                    parts.append(f"[#{m['id']}] {m.get('sender')}{' (human)' if m.get('sender_kind') == 'human' else ''}: {m.get('content', '')}")
        except Exception as e:
            log(f"could not read messages for {a}: {e}")
    reason = str(ev.get("reason") or "").strip()
    head = f"New in the team room ({cfg['room']}):" if parts else "From the team room:"
    return "\n\n".join([head, *parts, *([f"({reason})"] if reason and not parts else [])])


def cloud_send(cfg, a, text):
    try:
        r = subprocess.run([sys.executable, os.path.join(HERE, "cloud_agent.py"), "send", a], input=text, capture_output=True, text=True, timeout=300)
        log(f"{a} (cloud): {'message sent' if r.returncode == 0 else 'message not delivered'}")
    except Exception as e:
        log(f"{a} (cloud): {e}")


# ---------- TropaAI ----------
def http(cfg, path, body=None, timeout=10, method=None):
    return tropa_api.request(cfg["server"], path, body, timeout=timeout, method=method)

def room_q(cfg):
    return urllib.parse.quote(cfg["room"], safe="")


def say(cfg, content):
    try:
        http(cfg, "/watch/say", {"room": cfg["room"], "content": content})
    except Exception as e:
        log(f"could not post to room: {e}")


# ---------- tmux ----------
def agent_windows(cfg):
    try:
        out = subprocess.run(["tmux", "list-windows", "-t", cfg["tmux_session"], "-F", "#{window_name}"],
                             capture_output=True, text=True, check=True).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        return []
    # only the team's agents: a window whose agent was removed (agents/<name>/ archived) or a stray shell
    # window doesn't count, so it never shows in the Team view or graph and is never woken
    return [w for w in out.split() if w and w not in SKIP_WINDOWS
            and os.path.isfile(os.path.join(cfg["root"], "agents", w, "agent.json"))]


def pane_rows(cfg, window):
    out = subprocess.run(["tmux", "capture-pane", "-p", "-J", "-t", f"{cfg['tmux_session']}:{window}"],
                         capture_output=True, text=True).stdout
    return [r.rstrip() for r in out.splitlines()]


OPTION = re.compile(r"^[\s│┃║]*[❯>›▶●○◯◉]?\s*(\d+[.)]\s+\S|\[[ xX]\]\s+\S|(Yes|No),\s)")   # "❯ 1. Yes", "2) No", "[ ] Allow", "> Yes, allow"
# Prompts every project knows, on top of settings.approval_patterns (a new CLI's prompts reach existing projects too)
BUILTIN_APPROVAL = [r"Yes, allow (tool call|access|creation)", r"Run this command\?", r"Yes, grant permission for"]   # Antigravity CLI
INPUT_BOX = re.compile(r"^\s*[─━]{20,}")                                           # Claude's idle input box border
PROMPT_TAIL = 5                                                                    # rows allowed after the last option (footers, borders)


def real_prompt(rows, i):
    """A pattern hit only counts if the CLI is waiting on it right now. Rejects:
      - an agent merely writing the words ("push to origin (y/n)?" in its own reply),
      - a prompt that was already answered and is still visible higher up the screen (Qwen/Codex leave it there).
    Accepts: answer options at (or just under) the hit, ending near the bottom of the screen with only a
    footer/box border after them ("Esc to cancel", "╰───╯"), or a bare question on the very last line."""
    below = rows[i + 1:]
    if any(INPUT_BOX.match(r) for r in below):        # Claude draws its idle input box again once a prompt is answered
        return False
    opts = [j for j in range(i, min(len(rows), i + 12)) if OPTION.match(rows[j])]
    if not opts:
        return not below                              # "Overwrite? (y/n)" with nothing after it
    return len(rows) - 1 - opts[-1] <= PROMPT_TAIL     # anything more after the options = output that came later


def approval_in(cfg, rows):
    """(signature, snippet) if these screen rows show an approval prompt, else None."""
    rows = [r for r in rows if r.strip()][-30:]
    pats = [re.compile(p, re.I) for p in list(cfg.get("approval_patterns", [])) + BUILTIN_APPROVAL]
    for i in range(len(rows) - 1, -1, -1):
        if any(p.search(rows[i]) for p in pats) and real_prompt(rows, i):
            clean = [BOX.sub(" ", r).strip() for r in rows[max(0, i - 8): i + 6]]
            sig = re.sub(r"\s+", " ", re.sub(r"[│┃║╭╮╰╯─━═┌┐└┘❯>]+", " ", rows[i])).strip()
            return sig, "\n".join(r for r in clean if r)[:900]
    return None


def approval_prompt(cfg, window):
    return approval_in(cfg, pane_rows(cfg, window))


DISMISS_ROWS = 12   # pop-ups sit just above the input box, so only the bottom of the screen counts


def dismiss_in(cfg, tool, rows):
    """The dismiss_prompts entry showing at the bottom of this screen (a CLI pop-up to clear), else None."""
    tail = [r for r in rows if r.strip()][-DISMISS_ROWS:]
    for d in cfg.get("dismiss_prompts") or []:
        if not isinstance(d, dict) or d.get("enabled") is False or not d.get("pattern") or not d.get("keys"):
            continue
        if d.get("tool") and str(d["tool"]).lower() != tool:
            continue
        try:
            pat = re.compile(d["pattern"], re.I)
        except re.error:
            continue
        if any(pat.search(r) for r in tail):
            return d
    return None


def type_into(cfg, window, text):
    target = f"{cfg['tmux_session']}:{window}"
    subprocess.run(["tmux", "send-keys", "-t", target, "-l", text], check=False)
    time.sleep(0.4)   # so the TUI doesn't treat Enter as part of a paste
    subprocess.run(["tmux", "send-keys", "-t", target, "Enter"], check=False)


def press(cfg, window, keys):
    for k in keys:
        subprocess.run(["tmux", "send-keys", "-t", f"{cfg['tmux_session']}:{window}", k], check=False)
        time.sleep(0.3)


def agent_tool(cfg, name):
    try:
        with open(os.path.join(cfg["root"], "agents", name, "agent.json")) as f:
            return json.load(f).get("tool", "claude")
    except Exception:
        return "claude"


def approval_alert(cfg, a, snippet):
    return (f"@{cfg['human']} `{a}` is waiting for your approval (tmux window `{a}`, session `{cfg['tmux_session']}`):\n"
            f"```\n{snippet}\n```\n"
            f"Reply `@watcher approve {a}` (yes once), `@watcher always {a}` (yes, do not ask again this session) "
            f"or `@watcher deny {a}` — or use the buttons in the monitor's Team view.")


AUTH_ERR = re.compile(r"Please run /login|OAuth (access )?token (has )?expired|401 .*(authenticat|OAuth)|Invalid API key|Not logged in", re.I)


# Out of credits, a usage limit or a rate limit: the agent sits idle until it resets, someone tops up, or its model
# changes. Every CLI words it differently. Bottom of the screen only, so it clears by itself once the agent works again;
# generic words ("rate limit", "429") only count next to error wording, so an agent *writing about* rate limits doesn't trip it.
LIMIT_KINDS = [
    ("credits", re.compile(r"credit balance is too low|insufficient (credits|balance|funds|quota)|out of credits|requires more credits|"
                           r"\b402\b.{0,40}payment|payment required|exceeded your current quota|check your plan and billing", re.I)),
    ("limit", re.compile(r"usage limit (reached|exceeded|hit)|(claude|codex|gemini|5-hour|weekly|daily|session|opus|sonnet) (usage )?limit (reached|hit|exceeded)|"
                         r"hit your (usage |weekly |daily |session )?limit|limit reached\W.{0,30}reset|quota (exceeded|exhausted)|"
                         r"exhausted your .{0,20}quota|RESOURCE_EXHAUSTED", re.I)),
    ("rate", re.compile(r"rate.?limit|too many requests|\b429\b|overloaded|\b529\b", re.I)),
]
# Lines that only quote a limit: room messages and notes the agent is reading (`names`, @mentions, "> " quotes, TropaAI's
# wording), not an error from the agent's own CLI.
ECHO = re.compile(r"`|@\w|\btropa\b|^\s*>|is out of credits with its|\bis paused\b|can't work for now|cannot work (?:for now|at this time)", re.I)
LIMIT_CONTEXT = re.compile(r"error|status|retry|retrying|failed|exceeded|reached|try again|rejected", re.I)
RESETS = re.compile(r"(?:resets?|reset|available again|try again)\s*((?:at|in|on)\s+)?((?:[0-9]|tomorrow|(?:mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b)[^.·∙|│\]]{0,40})", re.I)


def resets_text(m):
    """ "in 2 hours 13 minutes", "at 3pm (Asia/Manila)", "Mon 9:00 AM" from a RESETS match."""
    when = re.split(r"\s*\((?:attempt|retry)", m.group(2), maxsplit=1)[0].strip().rstrip(",;:")
    if when.count("(") > when.count(")"):
        when += ")"
    return ((m.group(1) or "").strip() + " " + when).strip()


def resets_at(text, now=None):
    """When a limit resets, as a timestamp, from "in 2 hours 13 minutes", "in 45m", "at 3pm", "3:30 PM (Asia/Manila)"; else None."""
    now = now or time.time()
    t = (text or "").lower()
    m = re.search(r"\bin\s+(?:(\d+)\s*(?:hours?|hrs?|h)(?![a-z]))?\s*(?:(\d+)\s*(?:minutes?|mins?|m)(?![a-z]))?", t)
    if m and (m.group(1) or m.group(2)):
        return now + int(m.group(1) or 0) * 3600 + int(m.group(2) or 0) * 60
    m = re.search(r"\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b", t) or re.search(r"\b(\d{1,2}):(\d{2})\b()", t)
    if not m:
        return None
    h, mi = int(m.group(1)) % (12 if m.group(3) else 24), int(m.group(2) or 0)
    if m.group(3) == "pm":
        h += 12
    lt = time.localtime(now)
    at = time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, h, mi, 0, 0, 0, -1))
    return at + 86400 if at <= now else at


def limit_in(rows):
    """(kind, line, resets) when the bottom of the screen shows a usage, rate or credit limit, else None.
    kind: "credits" (top up), "limit" (usage limit, waits for its reset) or "rate" (provider throttling, retries by itself)."""
    # the last few lines only (the CLI's own error sits just above its input box): an error from earlier, e.g. before
    # the account was switched, scrolls out of range after one normal reply
    tail = [BOX.sub(" ", r).strip() for r in rows if r.strip()][-9:]
    for r in reversed(tail):
        if ECHO.search(r):   # chat or tool output quoting an error (TropaAI's own notes, a teammate's message): not this CLI's
            continue
        for kind, rx in LIMIT_KINDS:
            if rx.search(r) and (kind != "rate" or LIMIT_CONTEXT.search(r)):
                m = RESETS.search(r) or next((x for x in (RESETS.search(t) for t in tail) if x), None)
                return kind, r[:200], (resets_text(m) if m else "")[:60]
    return None


def limit_alert(cfg, a, kind, line, resets, tool=""):
    h = cfg["human"]
    other = ("To keep going now, switch to another Claude account (⚙ Settings → Claude accounts → **Use**), switch its model "
             "(**Model** on its card in ▦ Team) or **Clone** it on another model." if tool == "claude" else
             "To keep going now, switch its model (**Model** on its card in ▦ Team) or **Clone** it on another model.")
    if kind == "credits":
        return (f"@{h} 💳 `{a}` is out of credits with its AI provider, so TropaAI pauses it: nothing is typed into it until "
                f"you resume it. Top up that account, then click **Resume** on its card in ▦ Team (or in the team list). Or switch "
                f"`{a}` to another model (**Model**) or **Clone** it on another model.\n> {line}")
    if kind == "limit":
        return (f"@{h} ⏳ `{a}` reached its usage limit{f', which resets {resets}' if resets else ''}, so it is paused until then. "
                f"{other}\n> {line}")
    return (f"🐢 `{a}` has been rate-limited by its AI provider for over a minute. It tries again automatically; "
            f"if this keeps happening, switch it to another model.\n> {line}")


def auth_error(rows):
    """The last auth-error line on screen (only if it is still among the bottom rows), else ''."""
    rows = [r for r in rows if r.strip()][-12:]
    for r in reversed(rows):
        if AUTH_ERR.search(r):
            return BOX.sub(" ", r).strip()[:200]
    return ""


# The agent lost its connection to the tropa tool (the chat server restarted or was down for a moment, or the CLI was
# updated underneath it). Claude Code doesn't reconnect by itself; a restart that resumes the conversation does.
MCP_LOST = re.compile(r"\bMCP servers? failed\b|\btropa\b[^\n]{0,80}\b(dropped|disconnected|not connected|failed to connect|unavailable|isn't connected|is down)\b"
                      r"|\b(reconnect|run /mcp)\b[^\n]{0,60}\btropa\b", re.I)


# Claude Code's first-run questions for a folder. Unanswered, they block the agent; Enter alone picks "No", and then it
# runs without the tropa tool. tropa wrote these folders itself, so it answers "Yes" (the 2nd option) unless
# settings.trust_agent_folders is off.
FOLDER_DLG = re.compile(r"Yes, I trust this folder|Yes, allow external imports", re.I)


# Claude Code's one-time warning when it starts with --dangerously-skip-permissions (TropaAI's Auto-approve). The human
# chose that in TropaAI, so the watcher answers "Yes, I accept"; without Auto-approve the warning never appears.
BYPASS_DLG = re.compile(r"Bypass Permissions mode", re.I)


def menu_keys(rows, want):
    """Keys that move a menu's cursor (❯) to the option matching `want` and pick it, or None. Options are the lines
    beside the cursor's line whose text starts in the same column."""
    tail = [BOX.sub(lambda m: " " * len(m.group(0)), r) for r in rows if r.strip()][-16:]
    cur = next((i for i in range(len(tail) - 1, -1, -1) if re.match(r"^\s*[❯›>]\s+\S", tail[i])), None)
    if cur is None:
        return None
    col = re.match(r"^(\s*[❯›>]\s+)", tail[cur]).end()
    same = lambda r: len(r) > col and r[:col].strip() in ("", "❯", "›", ">") and r[col] != " "
    lo = cur
    while lo > 0 and same(tail[lo - 1]):
        lo -= 1
    hi = cur
    while hi + 1 < len(tail) and same(tail[hi + 1]):
        hi += 1
    opts = [tail[i][col:].strip() for i in range(lo, hi + 1)]
    j = next((i for i, o in enumerate(opts) if re.search(want, o, re.I)), None)
    if j is None:
        return None
    d = j - (cur - lo)
    return (["Down"] * d if d > 0 else ["Up"] * -d) + ["Enter"]


def bypass_dialog(rows):
    tail = [r for r in rows if r.strip()][-16:]
    return any(BYPASS_DLG.search(r) for r in tail) and any(re.search(r"Yes, I accept", r) for r in tail)


def folder_dialog(rows):
    tail = [r for r in rows if r.strip()][-14:]
    return any(FOLDER_DLG.search(r) for r in tail) and any(re.search(r"Enter to confirm", r) for r in tail)


# Any other question a CLI waits on in its terminal (a new first-run screen after an update, a menu we don't know):
# never type a wake into it (Enter would pick an answer), and tell the human once.
MENU = re.compile(r"Enter to (confirm|select|continue)|Press Enter to continue|\((y/n|Y/n|y/N)\)\s*\??\s*$|\[(y/N|Y/n)\]", re.I)


# A CLI on its first-run screens (theme, login): it isn't signed in on this computer, or it's a different install
# of the CLI than the one you signed in with.
FIRST_RUN = re.compile(r"Select login method|Choose the text style that looks best|Welcome to Claude Code.*\n.*Let's get started|"
                       r"Sign in with ChatGPT|How would you like to authenticate|Get started with Gemini|"
                       r"Welcome to Antigravity CLI!|Terms of Service & Data Use", re.I)


def first_run(rows):
    return bool(FIRST_RUN.search("\n".join(r.strip() for r in rows[-40:])))


def stuck_menu(rows):
    """The question at the bottom of the screen, if the CLI is waiting on one, else ''."""
    tail = [r for r in rows if r.strip()][-10:]
    if not any(MENU.search(r) for r in tail[-4:]):
        return ""
    return "\n".join(BOX.sub(" ", r).strip() for r in tail)[-700:]


def mcp_lost(rows):
    """True when the bottom of the screen says the tropa connection is gone."""
    text = " ".join(BOX.sub(" ", r).strip() for r in [r for r in rows if r.strip()][-25:])
    return bool(MCP_LOST.search(text))


def auth_alert(cfg, a, line):
    return (f"@{cfg['human']} 🔑 `{a}` cannot reach Claude: its login expired or was rejected.\n```\n{line}\n```\n"
            f"Fix now: run `claude` in a normal terminal and type `/login` (one login covers every agent), then wake `{a}`.\n"
            f"Stop it happening again: run `claude setup-token`, then `tropa claude-token set` and restart the Claude agents. "
            f"Agents then use a year-long token instead of a login that expires when several sessions refresh it at once.")


def auto_on(cfg, a=None):
    """Auto-approve for agent a: its own setting from the agent dialog (agent.json "options"), else the team's."""
    if a:
        try:
            return agent_opts.auto_on(cfg, agent_opts.load(cfg, a)[0])
        except (OSError, ValueError):
            pass
    return cfg.get("auto_approve") in (True, "true", 1, "1")


def wake_text(cfg, name, reason):
    return (f"[tropa] {reason} Read your unread messages in {cfg['room']} "
            f"(tropa read_messages, agent \"{name}\", limit {cfg['history_limit']}). "
            f"If it gives you work: post a one-line plan and do the work. Then post a message that @mentions the next agent (result, blocker or done). "
            f"If it is not for you, or it only acknowledges something, end your turn and do not post. Do not reply to acknowledgements. "
            f"Do not @mention an agent only to say that you are idle, because a mention wakes it.")


# the server's isAck (keep in step; tests/parity.json checks both; re.A: \w and \b are ASCII, as in JavaScript): an acknowledgement asks nothing of anyone, so it isn't an assignment
ACK_RE = re.compile(r"\b(ok(ay)?|ack(nowledged)?|noted|thanks|thank you|thx|got it|will do|sounds good|understood|roger|copy that|standing by|on standby|stand(ing)? down|idle|no action (needed|required)|nothing (needed|to do|more|else|pending)|all (good|set|clear)|no (further )?(changes|updates|action))\b|👍|✅|🙏", re.I | re.A)
ASK_RE = re.compile(r"\?|\b(please|can you|could you|would you|need you|needs? (your|you)|assign|review|test|fix|implement|start|do this|next step|todo|task #?\d|blocked|error|fail)", re.I | re.A)


def is_ack(text):
    t = re.sub(r"\s+", " ", re.sub(r"[*_`>#-]", " ", re.sub(r"@[\w.-]+", "", str(text or ""), flags=re.A))).strip()
    return 0 < len(t) <= 160 and bool(ACK_RE.search(t)) and not ASK_RE.search(t)


# ---------- files ----------
MAX_FILE = 25 * 1024 * 1024
BLOCKED = re.compile(r"(^|/)(\.git|\.ssh|\.env[^/]*|id_rsa[^/]*|\.npmrc|\.netrc)(/|$)")


def project_file(cfg, rel):
    """Absolute path for a project-relative path; refuses anything outside the project. "@code/<path>" is a path in
    the project's code folder when the team's files are kept apart from it (settings code_dir)."""
    root = os.path.realpath(cfg["root"])
    if rel.startswith("@code/") and cfg.get("code_dir"):
        root, rel = os.path.realpath(cfg["code_dir"]), rel[len("@code/"):]
    p = rel if os.path.isabs(rel) else os.path.join(root, rel)
    p = os.path.realpath(p)
    if p != root and not p.startswith(root + os.sep):
        raise ValueError("path is outside the project folder")
    if BLOCKED.search(os.path.relpath(p, root).replace(os.sep, "/")):
        raise ValueError("that file cannot be shared")
    return p


def drop_junk_attachments(cfg):
    """An old chat-page bug saved the room's name, one character at a time, as tiny '<id>-pasted.png' files in
    docs/attachments. A real image is never 4 bytes or less: remove those."""
    d = os.path.join(cfg["root"], "docs", "attachments")
    try:
        names = os.listdir(d)
    except OSError:
        return
    n = 0
    for f in names:
        p = os.path.join(d, f)
        if re.fullmatch(r"\d+-pasted\.png", f) and os.path.isfile(p) and os.path.getsize(p) <= 4:
            try:
                os.remove(p); n += 1
            except OSError:
                pass
    if n:
        log(f"removed {n} empty pasted.png files from docs/attachments (left by an old chat-page bug)")


def sync_files(cfg, resp):
    for a in resp.get("files") or []:          # room -> project
        if a.get("name") == "pasted.png" and int(a.get("size") or 0) <= 4 and not a.get("message_id"):
            try:   # junk from an old chat-page bug: never write it; marking it failed takes it off the server's list
                http(cfg, f"/watch/files/{a['id']}/failed", {"error": "empty pasted.png from an old chat-page bug; not saved"})
            except Exception:
                pass
            continue
        try:
            dest = project_file(cfg, a["path"])
            req = urllib.request.Request(cfg["server"] + a["url"])
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, "wb") as f:
                f.write(data)
            http(cfg, f"/watch/files/{a['id']}/synced", {})
            log(f"saved {a['path']} ({len(data)} bytes)")
        except Exception as e:
            log(f"could not save {a.get('path')}: {e}")
            try:
                http(cfg, f"/watch/files/{a['id']}/failed", {"error": f"could not save into the project: {e}"})
            except Exception:
                pass
    for a in resp.get("uploads") or []:        # project -> room (agent share_file)
        try:
            src = project_file(cfg, a["path"])
            if not os.path.isfile(src):
                raise ValueError(f"no such file in the project: {a['path']}")
            if os.path.getsize(src) > MAX_FILE:
                raise ValueError("file is larger than 25 MB")
            with open(src, "rb") as f:
                data = f.read()
            req = urllib.request.Request(cfg["server"] + f"/api/watch/files/{a['id']}", data=data, method="PUT",
                                         headers={"Content-Type": "application/octet-stream", "X-Tropa-Key": tropa_key(cfg["server"])})
            urllib.request.urlopen(req, timeout=60).read()
            log(f"uploaded {a['path']} for {a.get('uploader')}")
        except Exception as e:
            log(f"could not upload {a.get('path')}: {e}")
            try:
                http(cfg, f"/watch/files/{a['id']}/failed", {"error": str(e)})
            except Exception:
                pass


# ---------- docs viewer ----------
DOCS_EVERY = 5.0          # seconds between scans of the docs folder
SLASH_EVERY = 60.0        # seconds between scans for the agents' slash commands (skills, custom commands)
SLASH_REPOST = 600.0
DOCS_REPOST = 30.0        # re-send the list at least this often (e.g. after a server restart)
DOC_LIMIT = 3000
DOC_SKIP = {"node_modules", "__pycache__"}


# ---------- the chat's side panel: what's running, what changed ----------
ACTIVITY_EVERY = 15.0     # seconds between looks at the team's background commands and recently changed files
FILES_SKIP = {"node_modules", "__pycache__", "agents", "dist", "build", "out", "target", "venv", "env", "coverage", "vendor", "attachments"}
FILES_MAX_SEEN = 20000


def recent_files(cfg, n=12, within=3 * 86400):
    """The project files changed most recently (last 3 days): [{path, mtime, doc}] newest first. doc: the path inside
    the docs folder when it is there (the chat opens those), else ''. Hidden folders, dependencies and secrets are left out."""
    root = os.path.realpath(cfg.get("code_dir") or cfg["root"])
    try:
        docs = docs_base(cfg)
    except ValueError:
        docs = ""
    now, seen, out = time.time(), 0, []
    for cur, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if not d.startswith(".") and d not in FILES_SKIP]
        for f in files:
            seen += 1
            if f.startswith(".") or seen > FILES_MAX_SEEN:
                continue
            p = os.path.join(cur, f)
            rel = os.path.relpath(p, root).replace(os.sep, "/")
            if BLOCKED.search(rel):
                continue
            try:
                m = os.stat(p).st_mtime
            except OSError:
                continue
            if now - m < within:
                out.append((m, p, rel))
        if seen > FILES_MAX_SEEN:
            break
    out.sort(reverse=True)
    res = []
    for m, p, rel in out[:n]:
        rp = os.path.realpath(p)
        doc = os.path.relpath(rp, docs).replace(os.sep, "/") if docs and rp.startswith(docs + os.sep) else ""
        res.append({"path": rel, "mtime": int(m * 1000), "doc": doc})
    return res


def docs_rel(cfg):
    return os.path.relpath(cfg["docs_path"], cfg["root"]).replace(os.sep, "/")


def docs_base(cfg):
    """The docs folder's real path; refuses one outside the project (or the project itself)."""
    root = os.path.realpath(cfg["root"])
    base = os.path.realpath(cfg["docs_path"])
    if base == root or not base.startswith(root + os.sep):
        raise ValueError(f"docs_dir ({cfg.get('docs_dir')}) must be a folder inside the project")
    return base


def scan_docs(cfg):
    """(folder, [{path, size, mtime}], error, truncated) for the docs folder. Hidden files and folders,
    node_modules and secrets are left out; paths are relative to the docs folder."""
    rel_dir = docs_rel(cfg)
    try:
        base = docs_base(cfg)
    except ValueError as e:
        return rel_dir, [], str(e), False
    if not os.path.isdir(base):
        return rel_dir, [], f"{rel_dir}/ does not exist yet", False
    tree = []
    for cur, dirs, files in os.walk(base):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d not in DOC_SKIP)
        for n in sorted(files):
            if n.startswith("."):
                continue
            p = os.path.join(cur, n)
            rel = os.path.relpath(p, base).replace(os.sep, "/")
            if BLOCKED.search(rel) or not os.path.realpath(p).startswith(base + os.sep):
                continue
            try:
                st = os.stat(p)
            except OSError:
                continue
            if not stat.S_ISREG(st.st_mode):
                continue
            tree.append({"path": rel, "size": st.st_size, "mtime": int(st.st_mtime * 1000)})
            if len(tree) >= DOC_LIMIT:
                return rel_dir, tree, "", True
    return rel_dir, tree, "", False


def doc_file(cfg, rel):
    """Absolute path of a file in the docs folder; refuses anything else."""
    base = docs_base(cfg)
    p = os.path.realpath(os.path.join(base, rel))
    if not p.startswith(base + os.sep) or BLOCKED.search(rel) or any(x.startswith(".") for x in rel.split("/")):
        raise ValueError("that file is not in the docs folder")
    if not os.path.isfile(p):
        raise ValueError(f"no such file: {rel}")
    if os.path.getsize(p) > MAX_FILE:
        raise ValueError("file is larger than 25 MB")
    return p


def clean_docs_dir(d):
    d = str(d or "").strip().replace("\\", "/").rstrip("/")
    if d.startswith("./"):
        d = d[2:]
    parts = d.split("/")
    if not d or d == "." or os.path.isabs(d) or any(x in ("", "..") or x.startswith(".") for x in parts):
        raise ValueError("use a folder inside the project (no .., no hidden folders)")
    return d


# ---------- settings sync (settings.json <-> TropaAI room settings) ----------
def routing(d):
    return {k: d.get(k) for k in ROUTING if k in d}


def read_sync():
    try:
        with open(SYNC) as f:
            return json.load(f)
    except Exception:
        return None


def write_sync(d):
    with open(SYNC, "w") as f:
        json.dump(d, f)


class Watcher:
    def __init__(self):
        self.cfg = config.load()
        self.held = {}          # agent -> wake text waiting for an approval prompt to clear
        self.alerted = {}       # agent -> signature of the prompt we already posted
        self.panes = {}         # agent -> {text, state, prompt, changed_at}
        self.worked = {}        # agent -> time it was last seen working (cleared once checked)
        self.nudges = {}        # agent -> (assignment message id, nudges sent)
        self.auto_pressed = {}  # agent -> prompt signature we already auto-approved once
        self.auth_alerted = {}  # agent -> auth-error line we already posted
        self.limit_alerted = {}  # agent -> the credit/usage/rate limit we already posted ("kind:resets")
        self.limit_since = {}    # agent -> (that limit, when we first saw it)
        self.restarted_at = {}   # agent -> when restart() relaunched it (its CLI starts up; the old screen may still show)
        self.reconnected = {}   # agent -> time we last restarted it because its tropa connection was lost
        self.dismissed = {}     # agent -> (pop-up pattern, last press time, presses)
        self.model_switch = {}  # agent -> new model, applied once the agent is idle
        self.option_change = {}  # agent -> its new settings from the agent dialog, applied once it's idle
        self.renames = {}       # agent -> new name, applied once the agent is idle
        self.sent_panes = {}    # agent -> (text, state) last sent
        self.last_pane_post = 0
        self.stream_code = True     # TropaAI's "Stream code changes" for this project (poll reply)
        self.live = live_code.LiveCode(self.cfg.get("code_dir") or self.cfg["root"]) if live_code else None
        self.code = {}              # agent -> latest Live code payload
        self.last_code_scan, self.code_busy = 0, 0
        self.last_art_scan, self.art_sent = 0, {}   # artifacts: when last looked for, and {path: mtime} already sent
        self.last_capture = 0
        self.docs_sig = None    # last docs list sent to TropaAI
        self.last_docs = 0      # last scan
        self.last_docs_post = 0
        self.bmtime = self.mtime(BROADCAST)
        self.slash_sig = None   # last slash-command lists sent to TropaAI
        self.last_slash = 0
        self.last_slash_post = 0
        self.slash_agents = None
        self.contexts = {}      # agent -> its context size at its latest call (tokens), from TropaAI (read off the CLIs' logs)
        self.compact_due = {}   # agent -> why it should be compacted when idle: "card" (handed one on) or "asked" (compact_me)
        self.compacted = {}     # agent -> when it was last compacted
        self.since_compact = {} # agent -> it was given work since its last compaction
        self.lead_asked = {}    # lead -> (when, tokens) it was last asked to compact itself
        self.skills_sig = None  # last skills list sent to TropaAI
        self.last_skills_post = 0
        self.slash_busy = {}    # agent -> [lock, commands queued] while slash commands run in its terminal
        self.slash_mu = threading.Lock()
        self.probe_at = {}      # agent -> when to check again whether its usage limit has reset
        self.real = {}          # agent -> (screen without digits and spinners, when that last changed)
        self.unhung = {}        # agent -> times a hung step was interrupted
        self.last_activity = 0  # last look at background commands and changed files (the chat's side panel)
        self.activity_sig = None

    @staticmethod
    def mtime(p):
        try:
            return os.stat(p).st_mtime
        except FileNotFoundError:
            return 0

    # -- events from TropaAI --
    def poll(self, agents, timeout):
        local = routing(self.cfg)
        snap = read_sync()
        changed = snap is not None and local != snap
        r = http(self.cfg, "/watch/poll", {"room": self.cfg["room"], "agents": agents,
                                           "tmux_session": self.cfg["tmux_session"],
                                           "settings": local, "settings_changed": changed,
                                           "profiles": self.profiles(agents),
                                           "timeout": timeout, "caps": ["rename_agent", "keys", "activity", "agent_options"] + (["live_code"] if live_code else []) + (["slash"] if slash else []) + (["skills"] if team_skills else [])}, timeout=timeout + 10)
        server = routing(r.get("settings") or {})
        self.stream_code = r.get("stream_code") is not False
        self.paused = {str(k).lower() for k in ((r.get("settings") or {}).get("paused_agents") or {})}   # taken off work in TropaAI
        if changed:
            log(f"pushed settings to TropaAI: {local}")
        elif server != (snap or local) and server != local:
            for k, v in server.items():
                if self.cfg.get(k) != v:
                    config.save_key(k, json.dumps(v))
            log(f"pulled settings from TropaAI: {server}")
            if server.get("lead") != local.get("lead"):
                subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "refresh"], capture_output=True)
            self.cfg = config.load()
        write_sync(server)
        self.last_resp = r
        self.contexts = {str(k): int(v) for k, v in (r.get("contexts") or {}).items() if str(v).isdigit()}
        if r.get("human") and r["human"] != self.cfg["human"] and getattr(self, "human_noted", None) != r["human"]:
            self.human_noted = r["human"]   # once per name, not on every poll
            self.adopt_human(r["human"])
        return r.get("events") or []

    def handle(self, ev, agents):
        by_lower = {a.lower(): a for a in agents}
        a = by_lower.get(str(ev.get("agent", "")).lower())
        if ev.get("type") == "stop":
            log(f"stopping the team: {ev.get('reason', 'asked by TropaAI')} (tmux session {self.cfg['tmux_session']})")
            reap.reap(self.cfg)   # the agents' dev servers and shells, which outlive their tmux windows
            subprocess.run(["tmux", "kill-session", "-t", self.cfg["tmux_session"]], check=False)   # ends this watcher too
            sys.exit(0)
        if ev.get("type") == "set_options":
            if not a:
                say(self.cfg, f"@{self.cfg['human']} no running agent named `{ev.get('agent')}`."); return
            self.option_change[a] = ev.get("options") if isinstance(ev.get("options"), dict) else {}
            st = (self.panes.get(a) or {}).get("state")
            if ev.get("when") == "now" or st in (None, "idle"):
                self.apply_options(a)
            else:
                say(self.cfg, f"⚙ `{a}`'s new settings apply as soon as it is idle (so that its current step can finish).")
            return
        if ev.get("type") == "set_model":
            if not a:
                say(self.cfg, f"@{self.cfg['human']} no running agent named `{ev.get('agent')}`."); return
            self.model_switch[a] = ev.get("model") or ""
            st = (self.panes.get(a) or {}).get("state")
            if ev.get("when") == "now" or st == "idle":
                self.switch_model(a)
            else:
                say(self.cfg, f"🔁 `{a}` will switch to `{self.model_switch[a] or 'its CLI default'}` as soon as it is idle (so that its current step can finish).")
            return
        if ev.get("type") == "rename_agent":
            old, new = str(ev.get("agent", "")), str(ev.get("new_name", ""))
            if not all(re.fullmatch(r"[A-Za-z0-9._-]{1,40}", x) and not x.startswith(".") for x in (old, new)):
                return
            st = (self.panes.get(a or old) or {}).get("state")
            if ev.get("when") == "now" or not a or st in (None, "idle"):
                self.rename(old, new)
            else:
                self.renames[a] = new
                log(f"{a} will become {new} once it is idle")
            return
        if ev.get("type") == "remove_agent":
            name = str(ev.get("agent", ""))
            if not re.fullmatch(r"[A-Za-z0-9._-]{1,40}", name) or name.startswith("."):
                return
            r = subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "remove", name], capture_output=True, text=True)
            for d in (self.held, self.alerted, self.auto_pressed, self.model_switch, self.worked, self.nudges, self.panes,
                      getattr(self, "auth_alerted", {})):
                d.pop(name, None)
            self.cfg = config.load()
            out = r.stdout.strip() or r.stderr.strip()[-300:] or "done"
            log(f"removed {name}: {out}")
            say(self.cfg, f"🗑 Removed @{name}: {out}. TEAM.md is updated." if r.returncode == 0 else f"@{self.cfg['human']} could not fully remove `{name}`: {out}")
            return
        if ev.get("type") == "stop_proc":   # Stop on a "Running now" row
            try:
                pid = int(ev.get("pid") or 0)
            except (TypeError, ValueError):
                pid = 0
            ok = pid > 1 and hasattr(reap, "stop_one") and reap.stop_one(self.cfg, pid)
            log(f"stop {pid}: {'stopped' if ok else 'not one of the team’s commands'}")
            self.last_activity = 0; self.activity_sig = None
            return
        if ev.get("type") == "doc_read":
            self.send_doc(ev); return
        if ev.get("type") == "set_docs_dir":
            self.set_docs_dir(ev.get("dir")); return
        if ev.get("type") == "write_plan":
            self.write_plan(ev); return
        if ev.get("type") == "restart":
            self.restart(a or str(ev.get("agent", "")), quiet=bool(ev.get("quiet"))); return
        if ev.get("type") == "keys":   # the human typing into the agent's terminal from the Team view
            if not a:
                say(self.cfg, f"@{self.cfg['human']} no running agent named `{ev.get('agent')}`; nothing typed."); return
            keys = [k for k in ev.get("keys") or [] if re.fullmatch(r"Enter|Escape|Up|Down|Left|Right|Tab|BTab|Space|BSpace|C-c|[0-9yn]", str(k))]
            text = re.sub(r"[\x00-\x1f\x7f]", "", str(ev.get("text") or ""))[:4000]
            if keys:
                press(self.cfg, a, keys)
            if text:
                if ev.get("enter", True):
                    type_into(self.cfg, a, text)
                else:
                    subprocess.run(["tmux", "send-keys", "-t", f"{self.cfg['tmux_session']}:{a}", "-l", text], check=False)
            log(f"typed into {a}: {' '.join(keys + ([repr(text[:60])] if text else []))}")
            self.alerted.pop(a, None)   # a question it was stuck on may be answered now
            self.last_capture = 0       # show the new screen right away
            return
        if ev.get("type") == "compact":   # a card handed on, or the agent asked (compact_me): compact it once it's idle
            if a:
                self.compact_due[a] = "asked" if ev.get("why") == "asked" else self.compact_due.get(a) or "card"
                self.since_compact[a] = True
            return
        if ev.get("type") in ("skill_save", "skill_delete"):
            self.edit_skill(ev); return
        if ev.get("type") == "slash":   # the human ran /cmd for this agent from the chat
            if not slash:
                return
            text = re.sub(r"[\x00-\x1f\x7f]", " ", str(ev.get("text") or ""))[:4000].strip()
            name = text[1:].split(" ")[0] if text.startswith("/") else ""
            if not a or not slash.NAME.match(name) or name.lower() in slash.BLOCKED:
                say(self.cfg, f"@{self.cfg['human']} could not send `{text[:80]}` to `{ev.get('agent')}`."); return
            threading.Thread(target=self.run_slash, args=(a, text, ev.get("kind") or ""), daemon=True).start()
            return
        if ev.get("type") == "wake":
            if not a:
                return
            if is_cloud(self.cfg, a):   # it can't read the room: send it the messages themselves
                threading.Thread(target=cloud_send, args=(self.cfg, a, cloud_text(self.cfg, a, ev)), daemon=True).start()
                return
            self.deliver(a, ev.get("text") or wake_text(self.cfg, a, ev.get("reason", "")), ev.get("reason", ""), resumed=bool(ev.get("resumed")))
        elif ev.get("type") == "command":
            act = ev.get("action")
            if not a:
                say(self.cfg, f"@{self.cfg['human']} no running agent named `{ev.get('agent')}`.")
                return
            if not approval_prompt(self.cfg, a):
                say(self.cfg, f"@{self.cfg['human']} `{a}` is not on an approval prompt right now; nothing sent.")
                return
            keys = self.cfg["approval_keys"].get(agent_tool(self.cfg, a), {}).get(act)
            if not keys:
                say(self.cfg, f"@{self.cfg['human']} no `{act}` key mapping for `{a}`'s CLI (settings: approval_keys).")
                return
            press(self.cfg, a, keys)
            log(f"{act} {a}: sent {keys}")
            say(self.cfg, f"{'✅' if act != 'no' else '🚫'} `{a}`: {act} (sent {' '.join(keys)})")
            self.last_capture = 0   # refresh screens soon

    def deliver(self, a, text, reason="", resumed=False):
        self.since_compact[a] = True
        text += self.lead_compact_ask(a)
        if a in self.slash_busy:   # a slash command from the chat is running: don't type into its answer
            self.held[a] = text
            return
        if time.time() - self.restarted_at.get(a, 0) < RESTART_SETTLE:   # its CLI is still starting: type it in once ready
            self.held[a] = text
            return
        if self.dismiss(a):
            time.sleep(0.8)   # let the CLI redraw
        if dismiss_in(self.cfg, agent_tool(self.cfg, a), pane_rows(self.cfg, a)):
            self.held[a] = text   # still up: deliver once it clears (capture() retries)
            if self.dismissed.get(a, ("", 0, 0))[2] < 4:   # quiet once the human has been told
                log(f"{a} has a pop-up that did not clear yet; wake held")
            return
        if folder_dialog(pane_rows(self.cfg, a)):   # Claude's "trust this folder?": typing + Enter would answer No
            self.held[a] = text
            log(f"{a} is on Claude's folder question; wake held")
            return
        if first_run(pane_rows(self.cfg, a)) or (not approval_prompt(self.cfg, a) and stuck_menu(pane_rows(self.cfg, a))):   # some other question: don't answer it by accident
            self.held[a] = text
            log(f"{a} is waiting on a question in its terminal; wake held")
            return
        lim = limit_in(pane_rows(self.cfg, a))
        if lim and lim[0] in ("credits", "limit") and self.heal_on() and not resumed:   # typed into a CLI at its limit, the wake is lost
            # (resumed: the human put it back to work, e.g. after a top-up; the old error line may still be on screen)
            self.held[a] = text
            log(f"{a} cannot work ({lim[0]}); wake held until it can again")
            return
        prompt = approval_prompt(self.cfg, a)
        if prompt:
            self.held[a] = text
            if self.alerted.get(a) != prompt[0] and not auto_on(self.cfg, a):
                say(self.cfg, approval_alert(self.cfg, a, prompt[1]))
                self.alerted[a] = prompt[0]
            log(f"{a} is on an approval prompt; wake held")
            return
        self.held.pop(a, None)
        type_into(self.cfg, a, text)
        log(f"woke {a}: {reason}")

    def dismiss(self, a, rows=None):
        """Clear a known CLI pop-up (settings: dismiss_prompts) by pressing its keys. True if pressed.
        Presses at most every 3 s and 3 times per pop-up; after that it tells the human once."""
        rows = pane_rows(self.cfg, a) if rows is None else rows
        d = dismiss_in(self.cfg, agent_tool(self.cfg, a), rows)
        if not d:
            self.dismissed.pop(a, None)
            return False
        sig, at, n = self.dismissed.get(a, ("", 0, 0))
        same, now = sig == d["pattern"], time.time()
        if same and now - at < 3:
            return False
        if same and n >= 3:
            if n == 3:
                say(self.cfg, f"@{self.cfg['human']} `{a}` is stuck on a pop-up the watcher could not clear "
                              f"({d.get('label') or d['pattern']}; settings: dismiss_prompts). Check tmux window `{a}`.")
                self.dismissed[a] = (sig, now, n + 1)
            return False
        keys = [str(k) for k in d["keys"]]
        press(self.cfg, a, keys)
        self.dismissed[a] = (d["pattern"], now, (n if same else 0) + 1)
        log(f"cleared {d.get('label') or d['pattern']} in {a}: sent {' '.join(keys)}")
        return True

    # -- the team's skills, listed in and edited from the chat's Skills panel --
    def post_skills(self, force=False):
        if not team_skills:
            return
        now = time.time()
        skills = team_skills.list_skills(self.cfg["root"])
        sig = json.dumps(skills, sort_keys=True)
        if not force and sig == self.skills_sig and now - self.last_skills_post < SLASH_REPOST:
            return
        http(self.cfg, "/watch/skills", {"room": self.cfg["room"], "skills": skills})
        self.skills_sig, self.last_skills_post = sig, now

    def edit_skill(self, ev):
        name, who = str(ev.get("name") or ""), str(ev.get("by") or self.cfg["human"])
        if not team_skills:
            return
        try:
            if ev["type"] == "skill_delete":
                team_skills.remove_skill(self.cfg["root"], name)
            else:
                team_skills.save_skill(self.cfg["root"], name, ev.get("description"), ev.get("roles"), ev.get("body"))
        except (ValueError, OSError) as e:
            say(self.cfg, f"@{who} could not {'remove' if ev['type'] == 'skill_delete' else 'save'} the skill `{name}`: {e}")
            return
        # relink the skills into each agent's folder and update the skill list in their AGENT.md
        r = subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "refresh"], capture_output=True, text=True)
        if r.returncode != 0:
            log(f"setup_agent refresh after a skill change: {r.stderr.strip()[-300:]}")
        roles = [x for x in ev.get("roles") or [] if x != "all"]
        if ev["type"] == "skill_delete":
            say(self.cfg, f"🧩 {who} removed the skill `{name}`.")
        else:
            say(self.cfg, f"🧩 {who} {'added' if ev.get('created') else 'updated'} the skill `{name}`, for {', '.join(roles) if roles else 'everyone'}"
                          f" (`.agents/skills/{name}/SKILL.md`). Agents load it the next time they start; ↻ Restart in ▦ Team applies it now.")
        log(f"skill {ev['type'].split('_')[1]}: {name}")
        self.skills_sig = None
        self.slash_sig, self.last_slash = None, 0   # the slash menu lists skills too
        try:
            self.post_skills(force=True)
        except Exception as e:
            log(f"could not send the skills list: {e}")

    # -- slash commands from the chat --
    def post_slash(self, agents):
        self.last_slash = now = time.time()
        if not slash:
            return
        self.slash_agents = sorted(agents)
        cmds = {a: slash.discover(self.cfg, a, agent_tool(self.cfg, a)) for a in agents}
        sig = json.dumps(cmds, sort_keys=True)
        if sig == self.slash_sig and now - self.last_slash_post < SLASH_REPOST:
            return
        http(self.cfg, "/watch/commands", {"room": self.cfg["room"], "commands": cmds})
        self.slash_sig, self.last_slash_post = sig, now

    def run_slash(self, a, text, kind):
        """Type the command into the agent's terminal, wait for its answer and post that to the room.
        One at a time per agent; wakes for it are held meanwhile (capture() delivers them after)."""
        with self.slash_mu:
            ent = self.slash_busy.setdefault(a, [threading.Lock(), 0])
            ent[1] += 1
        with ent[0]:
            try:
                self._run_slash(a, text, kind)
            finally:
                with self.slash_mu:
                    ent[1] -= 1
                    if not ent[1]:
                        self.slash_busy.pop(a, None)

    def _run_slash(self, a, text, kind):
        try:
            rows = pane_rows(self.cfg, a)
            if approval_prompt(self.cfg, a) or folder_dialog(rows) or first_run(rows) or stuck_menu(rows):
                say(self.cfg, f"@{self.cfg['human']} `{a}` is waiting on a question in its terminal, so `{text[:60]}` was not sent. "
                              "Answer it first (▦ Team → its screen).")
                return
            if self.dismiss(a):
                time.sleep(0.8)
            type_into(self.cfg, a, text)
            log(f"slash {a}: {text[:80]}")
            self.last_capture = 0
            out = self.slash_output(a, text, 90 if kind == "builtin" else 600)
            prose = text.lower().startswith("/btw")   # a written answer, not a table: show it as text, not code
            say(self.cfg, f"⌨️ `{a}` · `{text[:60]}`" + ((f"\n{out}" if prose else f"\n```\n{out}\n```") if out else " → nothing new on its screen yet (▦ Team shows it)."))
        except Exception as e:
            log(f"slash {a} failed: {e}")
            say(self.cfg, f"@{self.cfg['human']} `{text[:60]}` for `{a}` failed: {e}")

    def slash_output(self, a, text, wait):
        """What the agent's screen shows after the command line, once it stops changing (or after `wait` s)."""
        def screen():
            out = subprocess.run(["tmux", "capture-pane", "-p", "-J", "-S", "-300", "-t", f"{self.cfg['tmux_session']}:{a}"],
                                 capture_output=True, text=True).stdout
            return [r.rstrip() for r in out.splitlines()]
        start, last, since = time.time(), None, time.time()
        while time.time() - start < wait:
            time.sleep(1.5)
            rows = screen()
            if rows != last:
                last, since = rows, time.time()
            elif time.time() - since >= 5 and time.time() - start >= 4:
                break
            if approval_in(self.cfg, rows):
                break
        rows = list(last or [])
        if any(SCROLL_BOX.search(r) for r in rows[-8:]):   # the answer sits in a box that scrolls (Claude Code's /btw): read all of it
            return self.scroll_box(a, text, rows, screen)
        while rows and not rows[-1].strip():
            rows.pop()
        head = text[:40]
        at = max((i for i, r in enumerate(rows) if r.lstrip(" >❯›│┃").startswith(head)), default=-1)   # the line it was typed on
        rows = rows[at + 1:]
        tail = [i for i, r in enumerate(rows) if INPUT_BOX.match(r) and i >= len(rows) - 8]
        if tail:
            rows = rows[:tail[0]]          # the CLI's own input box and footer
        if stuck_menu(pane_rows(self.cfg, a)) and not approval_prompt(self.cfg, a):
            press(self.cfg, a, ["Escape"])  # a command that opened a menu nobody can see: close it
        lines = [BOX.sub(" ", r).rstrip() for r in rows]
        lines = [r for r in lines if r.strip()][-60:]
        return "\n".join(lines)[-3000:].replace("```", "ˋˋˋ")

    def scroll_box(self, a, text, rows, screen):
        """Read a scrolling answer box to the end (↓, a few lines at a time), then close it (Esc) so the agent can
        carry on. Overlapping screens are stitched together."""
        def body(rs):
            rs = [r.rstrip() for r in rs]
            foot = max((i for i, r in enumerate(rs) if SCROLL_BOX.search(r)), default=len(rs))
            head = text[:40]
            top = max((i for i, r in enumerate(rs[:foot]) if r.lstrip(" >❯›│┃").startswith(head)), default=-1)
            out = [BOX.sub(" ", r).rstrip() for r in rs[top + 1:foot]]
            while out and not out[0].strip():
                out.pop(0)
            while out and not out[-1].strip():
                out.pop()
            return out
        got = body(rows)
        for _ in range(60):
            press(self.cfg, a, ["Down"] * 6)
            time.sleep(0.5)
            new = body(screen())
            if not new or new == got[-len(new):]:
                break
            k = next((n for n in range(min(len(got), len(new)), 0, -1) if got[-n:] == new[:n]), 0)
            if k == 0 and new[0] in got:   # scrolled less than a screen: line up on the first line
                k = len(got) - got.index(new[0])
                k = k if got[-k:] == new[:k] else 0
            got += new[k:]
            if len(got) > 400:
                break
        press(self.cfg, a, ["Escape"])     # close the box: it would sit over the agent's input
        ind = min((len(r) - len(r.lstrip()) for r in got if r.strip()), default=0)
        lines = [r[ind:] for r in got]
        return "\n".join(lines).strip()[-6000:].replace("```", "ˋˋˋ")

    # -- docs viewer --
    def post_activity(self, force=False):
        """The team's background commands (dev servers…) and the recently changed files, for the chat's side panel."""
        procs = reap.background(self.cfg) if hasattr(reap, "background") else []
        files = recent_files(self.cfg)
        boxes = reap.containers(self.cfg) if hasattr(reap, "containers") else []   # Docker apps: their ports are on this computer too
        sig = json.dumps([[(p["pid"], p["ports"]) for p in procs], files, [(c["name"], c["ports"]) for c in boxes]])
        if sig == self.activity_sig and not force and time.time() - getattr(self, "activity_sent", 0) < 120:
            return
        http(self.cfg, "/watch/activity", {"room": self.cfg["room"], "procs": procs, "files": files, "containers": boxes})
        self.activity_sig, self.activity_sent = sig, time.time()

    def post_docs(self, force=False):
        now = time.time()
        self.last_docs = now
        rel_dir, tree, error, truncated = scan_docs(self.cfg)
        sig = json.dumps([rel_dir, tree, error, truncated])
        if not force and sig == self.docs_sig and now - self.last_docs_post < DOCS_REPOST:
            return
        http(self.cfg, "/watch/docs", {"room": self.cfg["room"], "dir": rel_dir, "tree": tree, "error": error, "truncated": truncated})
        self.docs_sig, self.last_docs_post = sig, now

    def send_doc(self, ev):
        rid, rel = str(ev.get("id", "")), str(ev.get("path", ""))
        try:
            with open(doc_file(self.cfg, rel), "rb") as f:
                data = f.read()
            req = urllib.request.Request(self.cfg["server"] + f"/api/watch/docs/{urllib.parse.quote(rid)}", data=data, method="PUT",
                                         headers={"Content-Type": "application/octet-stream", "X-Tropa-Key": tropa_key(self.cfg["server"])})
            urllib.request.urlopen(req, timeout=60).read()
        except Exception as e:
            log(f"could not send doc {rel}: {e}")
            try:
                http(self.cfg, f"/watch/docs/{urllib.parse.quote(rid)}/failed", {"error": str(e)})
            except Exception:
                pass

    def write_plan(self, ev):
        """Keep <docs>/PLAN.md in step with the task board (settings: auto_plan). A PLAN.md without
        tropa's marker line is the team's own and is left alone."""
        if self.cfg.get("auto_plan", True) in (False, "false", 0):
            return
        content, mark = str(ev.get("content") or ""), str(ev.get("mark") or "")
        try:
            base = docs_base(self.cfg)
        except ValueError:
            return
        p = os.path.join(base, "PLAN.md")
        try:
            with open(p, encoding="utf-8") as f:
                cur = f.read()
            if mark and mark not in cur:
                return                       # written by someone else: theirs
            if cur == content:
                return
        except FileNotFoundError:
            pass
        except OSError as e:
            log(f"could not read PLAN.md: {e}"); return
        try:
            os.makedirs(base, exist_ok=True)
            with open(p, "w", encoding="utf-8") as f:
                f.write(content)
            log(f"updated {docs_rel(self.cfg)}/PLAN.md from the task board")
        except OSError as e:
            log(f"could not write PLAN.md: {e}")

    def set_docs_dir(self, d):
        try:
            d = clean_docs_dir(d)
            root = os.path.realpath(self.cfg["root"])
            full = os.path.realpath(os.path.join(root, d))
            if full == root or not full.startswith(root + os.sep):
                raise ValueError("that folder is outside the project")
            if os.path.exists(full) and not os.path.isdir(full):
                raise ValueError(f"{d} is a file, not a folder")
        except ValueError as e:
            say(self.cfg, f"@{self.cfg['human']} could not change the docs folder to `{d}`: {e}")
            return
        os.makedirs(full, exist_ok=True)
        config.save_key("docs_dir", json.dumps(d))
        self.cfg = config.load()
        subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "refresh"], capture_output=True)
        log(f"docs folder is now {d}/")
        say(self.cfg, f"📄 The docs folder is now `{d}/`. Agents started from now on look there; running agents pick it up when they restart.")
        try:
            self.post_docs(force=True)
        except Exception as e:
            log(f"could not send the docs list: {e}")

    def adopt_human(self, name):
        """The human chose what the team calls them in the chat: use it here too (settings, TEAM.md, every AGENT.md)."""
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9._-]{0,29}", name):
            return
        old = self.cfg["human"]
        config.save_key("human", json.dumps(name))
        self.cfg = config.load()
        # roles and jobs written with the old name ("reports to DESKTOP-7Q2X"): @old always, the bare word unless it's
        # the generic "human" (that appears in ordinary sentences)
        pat = re.compile(r"(?<![\w@-])" + (r"@" if old.lower() == "human" else r"@?") + rf"{re.escape(old)}(?![\w-])")
        adir = os.path.join(config.ROOT, "agents")
        for a in os.listdir(adir) if os.path.isdir(adir) else []:
            path = os.path.join(adir, a, "agent.json")
            try:
                with open(path) as f:
                    agent = json.load(f)
            except (OSError, ValueError):
                continue
            new_agent = {k: pat.sub(lambda m: ("@" if m.group(0).startswith("@") else "") + name, v) if k in ("role", "instruction", "prompt") and isinstance(v, str) else v
                         for k, v in agent.items()}
            if new_agent != agent:
                with open(path, "w") as f:
                    json.dump(new_agent, f, indent=2)
        r = subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "refresh"], capture_output=True, text=True)
        log(f"the human is now @{name} (was @{old})" + ("" if r.returncode == 0 else f"; refresh failed: {r.stderr.strip()[-200:]}"))
        say(self.cfg, f"📛 From now on, call the human **@{name}** (not @{old}). Your instructions are updated; mention @{name} for questions and hand-offs.")

    # -- screens --
    def capture(self, agents):
        now = time.time()
        for a in agents:
            rows = pane_rows(self.cfg, a)
            if folder_dialog(rows) and agent_tool(self.cfg, a) == "claude":
                if self.cfg.get("trust_agent_folders", True) not in (False, "false", 0, "0"):
                    press(self.cfg, a, ["Down"]); time.sleep(0.3); press(self.cfg, a, ["Enter"])
                    log(f"{a}: answered Claude's folder question with Yes")
                    self.last_capture = 0
                    continue
                if self.alerted.get(a) != "folder":
                    self.alerted[a] = "folder"
                    say(self.cfg, f"@{self.cfg['human']} `{a}` is waiting on Claude's \"trust this folder\" question in its terminal "
                                  f"(`tmux attach -t {self.cfg['tmux_session']}`). Choose Yes, or it runs without the tropa tool.")
                continue
            if bypass_dialog(rows) and auto_on(self.cfg, a):
                keys = menu_keys(rows, r"^yes, i accept")
                if keys and time.time() - self.dismissed.get("bypass:" + a, (0,))[0] > 10:
                    self.dismissed["bypass:" + a] = (time.time(),)
                    for k in keys:
                        press(self.cfg, a, [k]); time.sleep(0.25)
                    log(f"{a}: accepted Claude Code's Bypass Permissions warning (Auto-approve is on)")
                    say(self.cfg, f"⚡ `{a}` started without permission prompts (Auto-approve is on), so its \"Bypass Permissions mode\" warning was accepted. "
                                  f"Turn Auto-approve off in the team settings to have agents ask again.")
                    self.last_capture = 0
                    continue
            if self.dismiss(a, rows):
                self.last_capture = 0   # look again right after it redraws
                continue
            popup = dismiss_in(self.cfg, agent_tool(self.cfg, a), rows) is not None   # one that won't clear: type nothing
            while rows and not rows[-1].strip():
                rows.pop()
            text = "\n".join(rows[-PANE_LINES:])
            prompt = approval_in(self.cfg, rows)
            prev = self.panes.get(a)
            changed_at = now if not prev or prev["text"] != text else prev["changed_at"]
            state = "approval" if prompt else ("working" if now - changed_at < WORKING_FOR and prev else "idle")
            # just restarted (e.g. on another account): the resumed conversation can still show the old limit error
            lim = None if prompt or now - self.restarted_at.get(a, 0) < RESTART_SETTLE else limit_in(rows)
            self.panes[a] = {"text": text, "state": state, "prompt": prompt[0] if prompt else "", "changed_at": changed_at,
                             "limit": {"kind": lim[0], "text": lim[1], "resets": lim[2]} if lim else None}
            # auto-approve: press the CLI's "yes" once per prompt; if the prompt stays, fall back to asking
            sig, at, n = self.auto_pressed.get(a, ("", 0, 0))
            same = prompt and sig == prompt[0]
            # same prompt again after a few seconds = the same command asked twice; give up after 3 tries
            if prompt and auto_on(self.cfg, a) and (not same or (now - at > 4 and n < 3)):
                keys = self.cfg["approval_keys"].get(agent_tool(self.cfg, a), {}).get("yes")
                if keys:
                    press(self.cfg, a, keys)
                    self.auto_pressed[a] = (prompt[0], now, (n if same else 0) + 1)
                    log(f"auto-approved {a}: {prompt[0][:80]}")
                    what = " · ".join(l.strip() for l in prompt[1].splitlines() if l.strip() and not re.match(r"^[❯>]?\s*\d\.", l.strip()))
                    say(self.cfg, f"⚡ auto-approved `{a}`: {what[:200]}")
                    self.last_capture = 0
                    continue
            if not prompt:
                self.auto_pressed.pop(a, None)
            # out of credits / usage limit / rate-limited: tell the room once (a rate limit only after a minute: CLIs retry those)
            if lim:
                sig = f"{lim[0]}:{lim[2]}"
                first = self.limit_since.setdefault(a, (sig, now))
                if first[0] != sig:
                    self.limit_since[a] = first = (sig, now)
                if self.limit_alerted.get(a) != sig and (lim[0] != "rate" or now - first[1] >= 60):
                    self.limit_alerted[a] = sig
                    say(self.cfg, limit_alert(self.cfg, a, *lim, tool=agent_tool(self.cfg, a)))
                    log(f"{a}: {lim[0]} limit on screen; posted to room")
            else:
                self.limit_since.pop(a, None); self.limit_alerted.pop(a, None); self.probe_at.pop(a, None)
            if lim and lim[0] in ("credits", "limit") and state == "idle" and not popup:
                self.probe(a, lim, now)
            if self.unhang(a, text, now, state == "working" and not prompt and not popup):
                continue
            bad = auth_error(rows)
            if bad and self.auth_alerted.get(a) != bad:
                say(self.cfg, auth_alert(self.cfg, a, bad))
                self.auth_alerted[a] = bad
                log(f"{a}: auth error on screen; posted to room")
            elif not bad:
                self.auth_alerted.pop(a, None)
            # approvals: alert once per prompt, deliver held wakes once it clears
            if first_run(rows):
                if self.alerted.get(a) != "first_run":
                    self.alerted[a] = "first_run"
                    tool = agent_tool(self.cfg, a)
                    binl = next((r.strip() for r in rows if r.strip().startswith(f"▶ {tool}:")), "")
                    log(f"{a}: {tool} is on its first-run/login screen; posted to room")
                    say(self.cfg, f"@{self.cfg['human']} 🔑 `{a}`'s {tool} is not signed in on this computer: it is showing its first-run setup "
                                  f"(theme / login){f' — `{binl[2:]}`' if binl else ''}. Run `{tool}` once in a terminal and sign in, then press "
                                  f"Restart on its card. Already signed in? Then the agent runs a different install: check `which -a {tool}` "
                                  f"and remove the old one, then run `tropa start` once from your terminal (agents use its PATH).")
                continue
            menu = "" if prompt or popup else stuck_menu(rows)
            if menu and state == "idle" and self.alerted.get(a) != "menu:" + menu[-120:]:
                self.alerted[a] = "menu:" + menu[-120:]
                log(f"{a} is waiting on a question in its terminal; posted to room")
                say(self.cfg, f"@{self.cfg['human']} `{a}` is waiting on a question in its terminal (often a new screen after a CLI update), "
                              f"so it cannot work or read the room:\n```\n{menu}\n```\nAnswer it with `tmux attach -t {self.cfg['tmux_session']}` "
                              f"(window `{a}`), or press Restart on its card.")
            if prompt and self.alerted.get(a) != prompt[0]:
                say(self.cfg, approval_alert(self.cfg, a, prompt[1]))
                self.alerted[a] = prompt[0]
                log(f"{a} is on an approval prompt; posted to room")
            elif not prompt and not menu:
                self.alerted.pop(a, None)
                if a in self.held and now - self.restarted_at.get(a, 0) >= RESTART_SETTLE:   # its CLI is ready
                    self.deliver(a, self.held.pop(a), "held wake")
            if state == "idle" and not prompt and not popup and not menu and mcp_lost(rows) and time.time() - self.reconnected.get(a, 0) > 600:
                self.reconnected[a] = time.time()
                log(f"{a} lost its tropa connection; restarting it (it resumes its conversation)")
                say(self.cfg, f"🔌 `{a}` lost its connection to the chat; restarting it.")
                self.restart(a)
                continue
            if state == "idle" and a in self.model_switch and not popup:
                self.switch_model(a)
            if state == "idle" and a in self.option_change and not popup:
                self.apply_options(a)
            if state == "idle" and a in self.renames and not popup:
                self.rename(a, self.renames.pop(a))
                continue
            if state == "working":
                self.worked[a] = now
            elif state == "idle" and a in self.worked and now - changed_at >= SILENT_AFTER and not popup:
                self.worked.pop(a, None)
                self.check_silent(a)
            if state == "idle" and not prompt and not popup and not menu and not lim:
                self.maybe_compact(a, now - changed_at)
        for a in list(self.panes):
            if a not in agents:
                self.panes.pop(a); self.held.pop(a, None)
        self.scan_code(agents, now)
        self.post_artifacts(agents, now)
        for a, p in self.panes.items():
            p["code"] = self.code.get(a)
        sig = lambda p: (p["text"], p["state"], (p.get("code") or {}).get("at"))
        out = {a: {**p, "changed_at": int(p["changed_at"] * 1000)} for a, p in self.panes.items()
               if self.sent_panes.get(a) != sig(p)}
        if out or now - self.last_pane_post > 10:
            try:
                http(self.cfg, "/watch/panes", {"room": self.cfg["room"],
                                                "panes": out or {a: {**p, "changed_at": int(p["changed_at"] * 1000)} for a, p in self.panes.items()}})
                for a, p in self.panes.items():
                    self.sent_panes[a] = sig(p)
                self.last_pane_post = now
            except Exception as e:
                log(f"could not send screens: {e}")

    def post_artifacts(self, agents, now):
        """Files the team made to be looked at (screenshots, PDFs, slides…): sent to TropaAI, which lists them under
        "Files shared" and asks for their bytes. Every 10 s while the team works (and a minute after), once at start."""
        if not self.live or self.art_sent is None:
            return
        busy = any(p["state"] in ("working", "approval") for p in self.panes.values())
        if busy:
            self.art_busy = now
        if self.last_art_scan and (now - self.last_art_scan < 10 or now - getattr(self, "art_busy", 0) > 60):
            return
        self.last_art_scan = now
        try:
            pre = "@code/" if self.cfg.get("code_dir") and os.path.realpath(self.cfg["code_dir"]) != os.path.realpath(self.cfg["root"]) else ""
            files = [{**f, "path": pre + f["path"]} for f in self.live.artifacts(agents, self.panes) if self.art_sent.get(pre + f["path"]) != f["mtime"]]
            if not files:
                return
            http(self.cfg, "/watch/artifacts", {"room": self.cfg["room"], "files": files})
            for f in files:
                self.art_sent[f["path"]] = f["mtime"]
        except Exception as e:
            if str(e) in ("HTTP 404", "not found"):   # an older TropaAI without it: stop asking
                self.art_sent = None
            log(f"artifacts: {e}")

    def scan_code(self, agents, now):
        """Live code: every 3 s while an agent works (and 20 s after), the file each agent changed. Off: nothing is read."""
        if not self.live or not self.stream_code:
            self.code.clear()
            if self.live:
                self.live.seen.clear(); self.live.text.clear()
            return
        busy = any(p["state"] in ("working", "approval") for p in self.panes.values())
        if busy:
            self.code_busy = now
        if now - self.last_code_scan < 3 or now - self.code_busy > 20:
            return
        self.last_code_scan = now
        try:
            self.live.forget(agents)
            self.code.update(self.live.scan(agents, self.panes))
            for a in list(self.code):
                if a not in agents:
                    self.code.pop(a)
        except Exception as e:
            log(f"live code: {e}")

    # -- model switch: live for Claude (/model), otherwise a restart that resumes the conversation --
    def restart(self, a, quiet=False):
        """Relaunch an agent's CLI in its tmux window (start_agent.sh replaces a running or dead window)."""
        if not re.fullmatch(r"[A-Za-z0-9._-]{1,40}", a or "") or not os.path.isfile(os.path.join(self.cfg["root"], "agents", a, "agent.json")):
            say(self.cfg, f"@{self.cfg['human']} there is no agent named `{a}` in this project."); return
        # messages held for it (at a usage limit, on a prompt) are kept: they are typed in once the new CLI is ready, so
        # an agent restarted on another account gets what came in while it was at its limit. A limit is checked afresh.
        for d in (self.alerted, self.auto_pressed, self.model_switch, self.worked, self.nudges, getattr(self, "auth_alerted", {}),
                  self.limit_alerted, self.limit_since, self.probe_at):
            d.pop(a, None)
        self.restarted_at[a] = time.time()
        r = subprocess.run([os.path.join(HERE, "start_agent.sh"), a], capture_output=True, text=True)
        if r.returncode != 0:
            err = (r.stdout + r.stderr).strip()[-400:]
            say(self.cfg, f"@{self.cfg['human']} could not restart `{a}`:\n```\n{err or 'start_agent.sh failed'}\n```"); return
        how = "it continues its conversation" if self.cfg.get("resume_sessions", True) not in (False, "false", 0) else "with a fresh session"
        log(f"restarted {a}")
        if not quiet:
            say(self.cfg, f"↻ Restarted `{a}`: {how}.")
        for d in (self.real, self.probe_at):
            d.pop(a, None)
        self.last_capture = 0

    def rename(self, old, new):
        """Rename the agent's folder and configs and restart it under its new name (setup_agent.py rename)."""
        r = subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "rename", old, new], capture_output=True, text=True)
        for d in (self.held, self.alerted, self.auto_pressed, self.model_switch, self.worked, self.nudges, self.panes,
                  self.sent_panes, self.renames, getattr(self, "auth_alerted", {}), self.dismissed):
            if old in d:
                v = d.pop(old)
                if d is self.model_switch:
                    d[new] = v
        self.cfg = config.load()
        out = (r.stdout.strip() or r.stderr.strip()[-300:] or "done")
        log(f"renamed {old} → {new}: {out}")
        if r.returncode != 0:
            say(self.cfg, f"@{self.cfg['human']} `{old}` is now `{new}` in the chat, but its folder could not be renamed: {out}")
        else:
            say(self.cfg, f"✏️ `{old}` → `{new}` on this machine: {out}.")
        self.last_capture = 0

    def profiles(self, agents):
        """Each agent's CLI and its own settings (agent.json "options"), for TropaAI's agent dialog."""
        out = {}
        for a in agents:
            try:
                ag, _ = agent_opts.load(self.cfg, a)
            except (OSError, ValueError):
                continue
            tool = ag.get("tool", "claude")
            out[a] = {"tool": tool, "options": agent_opts.options(ag)}
            if a in self.option_change:   # saved in the dialog, waiting for the agent to be idle
                out[a].update(options=agent_opts.clean(self.option_change[a], tool), pending=True)
        return out

    def apply_options(self, a):
        """Save an agent's settings from the agent dialog and restart it with them (its conversation carries on)."""
        new = self.option_change.pop(a, None)
        if new is None:
            return
        try:
            ag, path = agent_opts.load(self.cfg, a)
        except (OSError, ValueError) as e:
            say(self.cfg, f"@{self.cfg['human']} could not change `{a}`'s settings: {e}"); return
        tool = ag.get("tool", "claude")
        old, ag["options"] = agent_opts.options(ag), agent_opts.clean(new, tool)
        if not ag["options"]:
            del ag["options"]
        with open(path, "w") as f:
            json.dump(ag, f, indent=2)
        now = agent_opts.options(ag)
        if now == old:
            return
        self.restart(a, quiet=True)
        fresh = now.get("resume") is False or not agent_opts.resume_on(self.cfg, ag)
        say(self.cfg, f"⚙ `{a}` now runs with {agent_opts.describe(now, tool)}: restarted, "
                      + ("with a fresh conversation." if fresh else "and it continues its conversation."))

    def switch_model(self, a):
        new = self.model_switch.pop(a, None)
        if new is None:
            return
        path = os.path.join(self.cfg["root"], "agents", a, "agent.json")
        try:
            with open(path) as f:
                agent = json.load(f)
        except (OSError, ValueError) as e:
            say(self.cfg, f"@{self.cfg['human']} could not switch `{a}`'s model: {e}"); return
        old, tool = agent.get("model") or "", agent.get("tool", "claude")
        agent["model"] = new
        with open(path, "w") as f:
            json.dump(agent, f, indent=2)
        subprocess.run([sys.executable, os.path.join(HERE, "setup_agent.py"), "refresh", a], capture_output=True)
        local = lambda m: m.startswith(("ollama/", "openrouter/"))   # these need a different endpoint: restart, not /model
        if tool == "claude" and new and not local(new) and not local(old):
            type_into(self.cfg, a, f"/model {new}")
            how = "live, same conversation"
        else:
            session = self.cfg["tmux_session"]
            reap.reap(self.cfg, a)
            subprocess.run(["tmux", "kill-window", "-t", f"{session}:{a}"], capture_output=True)
            time.sleep(1)
            subprocess.run([os.path.join(HERE, "start_agent.sh"), a], capture_output=True)
            how = "restarted; it continues its conversation" if self.cfg.get("resume_sessions", True) not in (False, "false", 0) else "restarted with a fresh session"
        log(f"{a}: model {old or 'default'} → {new or 'default'} ({how})")
        say(self.cfg, f"🔁 `{a}` now runs on `{new or 'its CLI default'}` (was `{old or 'default'}`): {how}.")

    # -- automatic compaction: keep sessions small, for every CLI (its own /compact or /compress) --
    COMPACT = {"gemini": "/compress", "qwen": "/compress"}   # the others (agy too): /compact

    def compact_settings(self):
        on = self.cfg.get("auto_compact", True) not in (False, "false", 0, "0")
        return on, int(self.cfg.get("compact_at_k") or 150) * 1000, int(self.cfg.get("compact_idle_min") or 10) * 60

    def maybe_compact(self, a, idle_for):
        """Idle agent: compact its session when it asked to; or (not the lead) when it is large and it just handed a card
        on, or has been idle past the prompt cache's life (its next call re-sends everything at full price anyway)."""
        if a in self.held or a in self.slash_busy:
            return
        why = self.compact_due.get(a)
        if why == "asked":
            return self.compact(a, "it asked to be compacted")
        on, at, idle_max = self.compact_settings()
        if not on or a == self.cfg.get("lead") or time.time() - self.compacted.get(a, 0) < 600:
            if not on or a == self.cfg.get("lead"):
                self.compact_due.pop(a, None)
            return
        tokens = self.contexts.get(a)
        if why == "card":
            if tokens is not None and tokens < at:
                self.compact_due.pop(a, None)   # small enough: nothing to do
            else:   # large, or a CLI whose context TropaAI can't read: a handed-on card is a safe moment either way
                self.compact(a, "it handed its card on")
        elif self.since_compact.get(a) and tokens is not None and tokens >= at and idle_for >= idle_max:
            self.compact(a, f"idle for {int(idle_for // 60)} min, so its next turn would re-send everything uncached")

    def compact(self, a, why):
        tool = agent_tool(self.cfg, a)
        cmd = self.COMPACT.get(tool, "/compact")
        tokens = self.contexts.get(a)
        if self.dismiss(a):
            time.sleep(0.8)
        type_into(self.cfg, a, cmd)
        self.compacted[a] = time.time()
        self.compact_due.pop(a, None)
        self.since_compact[a] = False
        self.last_capture = 0
        log(f"compacted {a} ({cmd}): {why}{f'; context was ~{tokens // 1000}k tokens' if tokens else ''}")
        say(self.cfg, f"🗜 Compacted `{a}`'s session{f' (~{tokens // 1000}k tokens)' if tokens else ''}: {why}. It keeps a summary and continues.")

    def lead_compact_ask(self, a):
        """The lead is not compacted automatically: when its session is large, the next wake it gets anyway asks it to
        call compact_me at a good moment (asking with a wake of its own would cost a full call)."""
        on, at, _ = self.compact_settings()
        tokens = self.contexts.get(a)
        if not on or a != self.cfg.get("lead") or tokens is None or tokens < at:
            return ""
        when, was = self.lead_asked.get(a, (0, 0))
        if time.time() - when < 7200 and tokens < was + 100000:
            return ""
        self.lead_asked[a] = (time.time(), tokens)
        return (f" Also: your session is large (~{tokens // 1000}k tokens), so every turn re-sends all of it. When you are at a good "
                f"stopping point (not mid-task), call tropa compact_me (room \"{self.cfg['room']}\"): your conversation is replaced by a summary.")

    # -- auto-heal: usage limits that reset, steps that hang (the host helper restarts CLIs that stopped) --
    def heal_on(self):
        return self.cfg.get("auto_heal", True) not in (False, "false", 0, "0")

    def probe(self, a, lim, now):
        """At a usage limit or out of credits: once it should have reset (or every half hour), try again."""
        if a not in self.probe_at:
            at = resets_at(lim[2], now)
            self.probe_at[a] = min(at + 60, now + 6 * 3600) if at else now + PROBE_EVERY
            return
        if now < self.probe_at[a] or not self.heal_on() or self.cfg.get("wake") == "paused" or a.lower() in getattr(self, "paused", set()):
            return   # a paused agent is left alone until the human resumes it
        self.probe_at[a] = now + PROBE_EVERY
        text = self.held.pop(a, None) or (f"[tropa] Checking whether you can work again after your {'credits ran out' if lim[0] == 'credits' else 'usage limit'}. "
                                          f"If you can, continue from where you stopped: post a one-line status in {self.cfg['room']} first.")
        log(f"{a}: trying again after its {'credits ran out' if lim[0] == 'credits' else 'usage limit'}")
        type_into(self.cfg, a, text)

    def unhang(self, a, text, now, working):
        """A step that has run for HUNG_MIN with only timers and spinners changing: interrupt it, and say why.
        A second hang within the hour restarts the agent. True when it acted."""
        norm = re.sub(r"[^A-Za-z]+", " ", text)
        prev = self.real.get(a)
        if not prev or prev[0] != norm or not working:
            self.real[a] = (norm, now); return False
        mins = self.cfg.get("hung_minutes", HUNG_MIN)
        try:
            mins = float(mins)
        except (TypeError, ValueError):
            mins = HUNG_MIN
        if not mins or not self.heal_on() or now - prev[1] < mins * 60:
            return False
        self.real[a] = (norm, now)
        hist = [t for t in self.unhung.get(a, []) if now - t < 3600]
        self.unhung[a] = hist + [now]
        if hist:
            log(f"{a}: hung again; restarting it")
            say(self.cfg, f"🩹 `{a}` got stuck on one step again (nothing changed for {int(mins)} min), so it was restarted.")
            self.restart(a, quiet=True)
            return True
        log(f"{a}: nothing changed for {int(mins)} min while working; interrupting the step")
        press(self.cfg, a, ["Escape"]); time.sleep(1.5)
        type_into(self.cfg, a, f"[tropa] Your last step ran for {int(mins)} minutes without any progress on screen, so it was interrupted. "
                               f"Continue your task in a different way (run long commands in the background, with a timeout), "
                               f"and post a one-line status in {self.cfg['room']}.")
        say(self.cfg, f"🩹 `{a}` was stuck on one step for {int(mins)} min, so the watcher interrupted that step. The agent continues.")
        self.last_capture = 0
        return True

    # -- silent stops: an agent finished a turn on assigned work without reporting in the room --
    def owed(self, a, msgs):
        """Id of the latest message that assigned work to `a` and that `a` has not answered since. Any post of
        its own answers it: "nothing to do here" is a fine answer, and demanding an @mention made idle agents
        trade "standing by" acks. An acknowledgement from another agent is not an assignment."""
        me, lead = a.lower(), str(self.cfg.get("lead") or "").lower()
        agents = {x.lower() for x in agent_windows(self.cfg)}
        assigned = answered = 0
        for m in msgs:
            kind, who, ments = m.get("sender_kind"), str(m.get("sender", "")).lower(), m.get("mentions") or []
            if kind == "system":
                continue
            if who == me:
                answered = m["id"]
                continue
            if kind == "agent" and is_ack(m.get("content")):
                continue
            if me in ments or (me == lead and kind == "human" and not any(x in agents for x in ments)):
                assigned = m["id"]
        return assigned if assigned > answered else 0

    def check_silent(self, a):
        if self.cfg.get("wake") == "paused" or a in self.held:
            return
        try:
            msgs = sorted(http(self.cfg, f"/rooms/{room_q(self.cfg)}/messages?limit=60") or [], key=lambda m: m["id"])
        except Exception as e:
            log(f"silent check for {a}: {e}"); return
        mid = self.owed(a, msgs)
        if not mid:
            return
        last_id, n = self.nudges.get(a, (0, 0))
        n = n if last_id == mid else 0
        if n >= MAX_NUDGES:
            if n == MAX_NUDGES:
                say(self.cfg, f"@{self.cfg['human']} `{a}` stopped without reporting on #{mid} (nudged {n}×). "
                              f"Check its screen in the ▦ Team view, or give it a nudge yourself.")
                self.nudges[a] = (mid, n + 1)
            return
        src = next((m for m in msgs if m["id"] == mid), {})
        type_into(self.cfg, a, (
            f"[tropa] You stopped without reporting in {self.cfg['room']}: message #{mid} from {src.get('sender', '?')} "
            f"assigned you work and you have not answered yet. Do it now with tropa send_message: done (result, "
            f"and @mention who is next), blocked (what you need, and from whom), still running (what you are "
            f"waiting for and when you will report), or nothing for you to do (one line, no @mention). If you "
            f"started a server you still need, keep it running and continue the task. Stop the servers that you do not need."))
        self.nudges[a] = (mid, n + 1)
        log(f"nudged {a}: stopped without reporting on #{mid} ({n + 1}/{MAX_NUDGES})")

    CODE = ("room_watcher.py", "config.py", "slash.py", "team_skills.py")

    @staticmethod
    def code_stamp():
        """Content hashes of the watcher's own scripts (not mtimes: those can change on network drives without an edit)."""
        out = []
        for f in Watcher.CODE:
            try:
                with open(os.path.join(HERE, f), "rb") as fh:
                    out.append(hashlib.sha1(fh.read()).hexdigest())
            except OSError:
                out.append("")
        return tuple(out)

    def code_changed(self, stamp):
        """True when the scripts were updated (tropa update) to code that compiles and has stopped changing."""
        now = time.time()
        if now - getattr(self, "_code_checked", 0) < 10:   # check every 10 s, not every loop
            return False
        self._code_checked = now
        if self.code_stamp() == stamp:
            return False
        time.sleep(2)                                      # let a copy in progress finish
        new = self.code_stamp()
        if new != self.code_stamp() or "" in new:
            return False
        for f in Watcher.CODE:
            try:
                with open(os.path.join(HERE, f), encoding="utf-8") as fh:
                    compile(fh.read(), f, "exec")
            except (OSError, SyntaxError, ValueError) as e:
                if getattr(self, "_bad_code", None) != new:
                    self._bad_code = new
                    log(f"the updated {f} does not compile ({e}); keeping the running watcher")
                return False
        # restarted 3 times in the last 2 minutes? something is off: stop auto-restarting and say so
        hist = [float(t) for t in os.environ.get("TROPA_WATCHER_RESTARTS", "").split(",") if t]
        hist = [t for t in hist if now - t < 120]
        if len(hist) >= 3:
            if not getattr(self, "_restart_off", False):
                self._restart_off = True
                log("watcher scripts keep changing; not restarting automatically any more (restart it with tropa panel → 3)")
            return False
        os.environ["TROPA_WATCHER_RESTARTS"] = ",".join(str(t) for t in hist + [now])
        return True

    def run(self):
        stamp = self.code_stamp()
        os.makedirs(CHATROOM, exist_ok=True)
        open(BROADCAST, "a").close()
        log(f"watching {self.cfg['room']} on {self.cfg['server']}; tmux '{self.cfg['tmux_session']}'")
        drop_junk_attachments(self.cfg)
        ok = None
        while True:
            if self.code_changed(stamp) and not self.slash_busy:   # updated on disk (tropa update): restart on the new code
                log("watcher scripts changed; restarting")
                os.execv(sys.executable, [sys.executable] + sys.argv)
            self.cfg = config.load()
            agents = agent_windows(self.cfg)
            try:
                events = self.poll(agents, timeout=PANE_EVERY)
                if ok is not True:
                    log(f"connected; agents: {', '.join(agents) or 'none yet'}"); ok = True
                    self.docs_sig = None   # (re)connected: send the docs list again
                    self.slash_sig, self.last_slash = None, 0
                    self.skills_sig = None
                for ev in events:
                    try:
                        self.handle(ev, agents)
                    except Exception as e:
                        import traceback
                        log(f"could not handle {ev.get('type')}: {e}\n" + traceback.format_exc()[-1500:])
                sync_files(self.cfg, getattr(self, "last_resp", {}) or {})
            except Exception as e:
                if ok is not False:
                    if "404" in str(e) or "Not Found" in str(e):
                        log(f"{self.cfg['server']} is an older AI-IRC without wake routing. "
                            f"Replace it: docker rm -f ai-irc && tropa server up  (retrying)")
                    else:
                        log(f"TropaAI not reachable at {self.cfg['server']} ({e}); retrying")
                    ok = False
                time.sleep(5)
                continue
            m = self.mtime(BROADCAST)
            if m != self.bmtime:
                self.bmtime = m
                log("broadcast.txt touched -> waking all")
                wake_all(self.cfg, [])
            if time.time() - self.last_capture >= PANE_EVERY:
                self.last_capture = time.time()
                try:
                    self.capture(agents)
                except Exception as e:   # one odd screen must not stop the whole watcher (the room would go deaf)
                    if getattr(self, "_capture_err", None) != str(e):
                        self._capture_err = str(e)
                        import traceback
                        log("reading the screens failed; carrying on:\n" + traceback.format_exc()[-1500:])
            if time.time() - self.last_slash >= SLASH_EVERY or sorted(agents) != self.slash_agents:
                try:
                    self.post_slash(agents)
                except Exception as e:
                    log(f"could not send the slash commands: {e}")
                try:
                    self.post_skills()
                except Exception as e:
                    log(f"could not send the skills list: {e}")
            if time.time() - self.last_activity >= ACTIVITY_EVERY:
                self.last_activity = time.time()
                try:
                    self.post_activity()
                except Exception as e:
                    log(f"could not send what is running: {e}")
            if time.time() - self.last_docs >= DOCS_EVERY:
                try:
                    self.post_docs()
                except Exception as e:
                    log(f"could not send the docs list: {e}")


def wake_all(cfg, names):
    """Ask TropaAI to wake agents now (bypasses pause/cooldown). Falls back to typing directly."""
    reason = f"{cfg['human']} asked everyone to check the room."
    try:
        r = http(cfg, f"/rooms/{room_q(cfg)}/wake", {"agents": names, "reason": reason})
        return r.get("woke", [])
    except Exception as e:
        log(f"TropaAI wake failed ({e}); typing directly")
    agents = agent_windows(cfg)
    woke = []
    for a in (names or agents):
        if a not in agents:
            print(f"no tmux window named {a} in session {cfg['tmux_session']}")
        elif approval_prompt(cfg, a):
            print(f"{a} is on an approval prompt — not typing into it")
        else:
            type_into(cfg, a, wake_text(cfg, a, reason)); woke.append(a)
    return woke


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "wake":
        for a in wake_all(config.load(), sys.argv[2:]):
            print(f"woke {a}")
    else:
        try:
            Watcher().run()
        except KeyboardInterrupt:
            pass
