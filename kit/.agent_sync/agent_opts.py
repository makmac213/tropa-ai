"""Per-agent settings, set in TropaAI's agent dialog and kept in agents/<name>/agent.json "options".

They apply when the agent's CLI (re)starts. Every agent has:
  auto_approve  true / false: override the team's auto-approve for this agent (absent = the team's setting)
  resume        false: start a fresh conversation on every restart (absent = keep it, per the team's setting)
Claude Code agents also have:
  effort        low | medium | high | xhigh | max   (claude --effort)
  fallback      a model to use when the main one is busy or unavailable   (claude --fallback-model)
  chrome        true: Claude in Chrome, so it can use your browser   (claude --chrome)
Antigravity CLI agents also have:
  effort        low | medium | high | xhigh | max   (agy --effort)
Codex agents also have:
  sandbox       read-only: it can read the project but not change it   (codex --sandbox; default workspace-write)

CLI:  agent_opts.py flags NAME     the CLI flags for NAME's next start (the team's flags, adjusted)
      agent_opts.py auto NAME      on / off: is auto-approve on for NAME
      agent_opts.py resume NAME    on / off: does NAME continue its conversation on a restart
      agent_opts.py show NAME      its options as JSON
"""
import json, os, re, shlex, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config  # noqa: E402

EFFORTS = ("low", "medium", "high", "xhigh", "max")
MODEL_RE = re.compile(r"[A-Za-z0-9._:/@-]{1,100}")   # fullmatch: "$" would also match before a last newline
TRUE = (True, "true", 1, "1")


def clean(opts, tool):
    """Only the options this CLI has, with valid values. Anything else is dropped."""
    opts = opts if isinstance(opts, dict) else {}
    out = {}
    if isinstance(opts.get("auto_approve"), bool):   # not 1 or 0 (1 == True in Python)
        out["auto_approve"] = opts["auto_approve"]
    if opts.get("resume") is False:
        out["resume"] = False
    if tool == "claude":
        if opts.get("effort") in EFFORTS:
            out["effort"] = opts["effort"]
        fb = opts.get("fallback")
        if isinstance(fb, str) and MODEL_RE.fullmatch(fb) and not fb.startswith(("ollama/", "openrouter/")):
            out["fallback"] = fb
        if opts.get("chrome") is True:
            out["chrome"] = True
    if tool == "agy" and opts.get("effort") in EFFORTS:
        out["effort"] = opts["effort"]
    if tool == "codex" and opts.get("sandbox") == "read-only":
        out["sandbox"] = "read-only"
    return out


def load(cfg, name):
    path = os.path.join(cfg["root"], "agents", name, "agent.json")
    with open(path) as f:
        a = json.load(f)
    return a, path


def options(a):
    return clean(a.get("options"), a.get("tool", "claude"))


def auto_on(cfg, a):
    """Auto-approve for this agent: its own setting, else the team's."""
    o = options(a)
    return o["auto_approve"] if "auto_approve" in o else cfg.get("auto_approve") in TRUE


def resume_on(cfg, a):
    return options(a).get("resume", True) is not False and cfg.get("resume_sessions", True) not in (False, "false", 0, "0")


def flags(cfg, a):
    tool, o = a.get("tool", "claude"), options(a)
    base = (cfg.get("auto_approve_flags") if auto_on(cfg, a) else cfg.get("tool_flags")) or {}
    parts = shlex.split(str(base.get(tool) or ""))
    if tool == "claude":
        if o.get("effort"):
            parts += ["--effort", o["effort"]]
        if o.get("fallback"):
            parts += ["--fallback-model", o["fallback"]]
        if o.get("chrome"):
            parts += ["--chrome"]
    if tool == "agy" and o.get("effort"):
        parts += ["--effort", o["effort"]]
    if tool == "codex" and o.get("sandbox") == "read-only" and not auto_on(cfg, a):
        if "--sandbox" in parts:
            parts[parts.index("--sandbox") + 1:parts.index("--sandbox") + 2] = ["read-only"]
        else:
            parts += ["--sandbox", "read-only"]
    return parts


def describe(o, tool):
    """In words, for the room: "effort high, falls back to sonnet, no auto-approve"."""
    words = []
    if "auto_approve" in o:
        words.append("auto-approve on" if o["auto_approve"] else "auto-approve off")
    if o.get("resume") is False:
        words.append("a fresh conversation on every restart")
    if o.get("effort"):
        words.append(f"effort {o['effort']}")
    if o.get("fallback"):
        words.append(f"falls back to {o['fallback']}")
    if o.get("chrome"):
        words.append("Claude in Chrome on")
    if o.get("sandbox") == "read-only":
        words.append("read-only")
    return ", ".join(words) or "the team's defaults"


def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("flags", "auto", "resume", "show"):
        print(__doc__.strip()); sys.exit(2)
    cfg = config.load()
    try:
        a, _ = load(cfg, sys.argv[2])
    except (OSError, ValueError):
        a = {"tool": "claude"}
    cmd = sys.argv[1]
    if cmd == "flags":
        print(" ".join(shlex.quote(p) for p in flags(cfg, a)))
    elif cmd == "auto":
        print("on" if auto_on(cfg, a) else "off")
    elif cmd == "resume":
        print("on" if resume_on(cfg, a) else "off")
    else:
        print(json.dumps(options(a)))


if __name__ == "__main__":
    main()
