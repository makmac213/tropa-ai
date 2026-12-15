#!/usr/bin/env python3
"""Tools a project gives its agents (hosted MCP servers), changed from TropaAI (Team settings → Tools, or an agent's
request in the chat that the human allows). No file editing: this saves `tools` in the project's
.agent_sync/settings.json, writes the agents' MCP configs again (setup_agent.py refresh) and says which agents must
restart to load them.

A tool is {id, agents: "*" | [names], params: {}} for one of the kit's tools.json, or
{id, name, url, custom: true, agents} for one the human added by its address. trusted: true means "do not ask before
each use" (Claude agents get an `ask` permission rule otherwise).
"""
import json, os, re, shutil, subprocess, sys, time

ID_RE = re.compile(r"[a-z0-9][a-z0-9_-]{0,39}")
NAME_RE = re.compile(r"[A-Za-z0-9._-]{1,40}")
URL_RE = re.compile(r"https://[A-Za-z0-9.-]+(:\d{1,5})?(/[A-Za-z0-9._~/%-]*)?(\?[A-Za-z0-9._~=&%,-]*)?|"
                    r"http://(localhost|127\.0\.0\.1)(:\d{1,5})?(/[A-Za-z0-9._~/%-]*)?")
_SIGNIN = {}   # tool id -> {proc, started, log}: `claude mcp login` runs this process started


def catalog(root):
    try:
        with open(os.path.join(root, ".agent_sync", "tools.json"), encoding="utf-8") as f:
            return {t["id"]: t for t in json.load(f).get("tools", [])}
    except (OSError, ValueError, KeyError):
        return {}


def _settings(root):
    try:
        with open(os.path.join(root, ".agent_sync", "settings.json"), encoding="utf-8") as f:
            d = json.load(f)
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def agents(root):
    """[{name, tool}] of the project's agents."""
    out, base = [], os.path.join(root, "agents")
    for n in sorted(os.listdir(base)) if os.path.isdir(base) else []:
        try:
            with open(os.path.join(base, n, "agent.json"), encoding="utf-8") as f:
                a = json.load(f)
            out.append({"name": a.get("name", n), "tool": a.get("tool", "claude")})
        except (OSError, ValueError):
            continue
    return out


def slug(name):
    return re.sub(r"[^a-z0-9_-]+", "-", str(name or "").lower()).strip("-")[:40] or "tool"


def clean(root, tools):
    """The tools as the project keeps them; anything not valid is left out (ValueError for a bad address)."""
    cat, names, out, seen = catalog(root), {a["name"] for a in agents(root)}, [], set()
    for t in (tools if isinstance(tools, list) else [])[:30]:
        if not isinstance(t, dict):
            continue
        who = t.get("agents", "*")
        who = "*" if who == "*" else [n for n in (who if isinstance(who, list) else []) if n in names]
        if who != "*" and not who:
            continue   # nobody has it: the same as off
        if t.get("custom"):
            url = str(t.get("url") or "").strip()
            if not URL_RE.fullmatch(url):
                raise ValueError(f"that is not a tool address TropaAI can use: {url[:80]} (it starts with https://)")
            tid = slug(t.get("id") or t.get("name") or url.split("/")[2])
            while tid == "tropa" or tid in cat or tid in seen:   # never the chat's own server or a built-in tool's name
                tid = slug(tid[:36] + "-x")
            item = {"id": tid, "name": str(t.get("name") or tid).strip()[:60], "url": url, "custom": True, "agents": who}
        else:
            tid = str(t.get("id") or "")
            if tid not in cat:
                continue
            item = {"id": tid, "agents": who, "params": {k: v for k, v in (t.get("params") or {}).items()
                                                          if isinstance(v, (str, bool)) and len(str(v)) < 300}}
        if item["id"] in seen:
            continue
        seen.add(item["id"])
        if t.get("trusted") is True:
            item["trusted"] = True
        out.append(item)
    return out


def get(root):
    cat = catalog(root)
    return {"tools": _settings(root).get("tools") or [], "agents": agents(root),
            "catalog": [{"id": c["id"], "name": c.get("name", c["id"]), "summary": c.get("summary", ""),
                         "params": c.get("params", []), "token_env": c.get("token_env", "")} for c in cat.values()]}


def _has(tools, name):
    """{tool id: trusted} for one agent."""
    return {t["id"]: bool(t.get("trusted")) for t in tools if t.get("agents") == "*" or name in (t.get("agents") or [])}


def save(root, tools, python=sys.executable):
    """Save the project's tools and write the agents' configs again. Returns {tools, changed: [agent names]}: those
    agents load the change when they restart."""
    new, old = clean(root, tools), _settings(root).get("tools") or []
    sync = os.path.join(root, ".agent_sync")
    r = subprocess.run([python, os.path.join(sync, "config.py"), "set", "tools", json.dumps(new)], capture_output=True, text=True)
    if r.returncode != 0:
        raise ValueError(f"could not save the tools: {(r.stderr or r.stdout).strip()[-200:]}")
    subprocess.run([python, os.path.join(sync, "setup_agent.py"), "refresh"], capture_output=True, text=True)
    changed = [a["name"] for a in agents(root) if _has(new, a["name"]) != _has(old, a["name"])]
    return {"tools": new, "changed": changed}


def signin(root, tid, claude="claude", wait_url=6.0):
    """Sign in to a tool once, in the browser of this computer: `claude mcp login` in the folder of a Claude agent
    that has it (Claude Code keeps the sign-in for every agent). Other CLIs: {how} says what to type."""
    tools = _settings(root).get("tools") or []
    t = next((x for x in tools if x.get("id") == tid), None)
    if not t:
        raise ValueError(f"this project has no tool {tid}")
    team = [a for a in agents(root) if t.get("agents") == "*" or a["name"] in (t.get("agents") or [])]
    exe = shutil.which(claude)
    who = next((a for a in team if a["tool"] == "claude"), None)
    if not who or not exe:
        return {"how": f"Open the agent's screen in ▦ Team and type /mcp, then sign in to {tid}."}
    old = _SIGNIN.pop(tid, None)
    if old and old["proc"].poll() is None:
        old["proc"].terminate()
    ws = os.path.join(root, "agents", who["name"])
    log = os.path.join(ws, ".tropa-mcp-login.log")
    env = {k: v for k, v in os.environ.items() if k not in ("CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN")}
    with open(log, "wb") as out:
        proc = subprocess.Popen([exe, "mcp", "login", tid], cwd=ws, stdin=subprocess.DEVNULL, stdout=out,
                                stderr=subprocess.STDOUT, env=env, start_new_session=True)
    _SIGNIN[tid] = {"proc": proc, "started": time.time(), "log": log}
    end = time.time() + wait_url
    url = ""
    while time.time() < end and proc.poll() is None and not url:
        time.sleep(0.2)
        url = _url(log)
    if proc.poll() not in (None, 0):
        text = _read(log)[-300:].strip()
        raise ValueError(f"the sign-in did not start: {text or 'claude mcp login failed'}")
    return {"started": True, "agent": who["name"], "url": url or _url(log), "done": proc.poll() == 0}


def _read(fp):
    try:
        with open(fp, encoding="utf-8", errors="replace") as f:
            return f.read()
    except OSError:
        return ""


def _url(fp):
    m = re.search(r"https://\S+", _read(fp))
    return m.group(0).rstrip(".,)") if m else ""
