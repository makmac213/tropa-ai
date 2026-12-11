#!/usr/bin/env python3
"""Claude accounts for Claude Code agents: long-lived tokens from `claude setup-token`, one for each account.

You can save more than one account and switch between them, for example when one account reaches its
usage limit. The token in use is ~/.config/tropa/claude.token: start_agent.sh and the host helper read only
that file, so switching an account copies its token there. Agents use the new token when they restart.

Claude Code puts the "env" of ~/.claude/settings.json over the environment it starts with, so a token there
would win over $CLAUDE_CODE_OAUTH_TOKEN. start_agent.sh therefore also passes the token in a settings file of
its own (claude --settings FILE, which wins over ~/.claude/settings.json): see settings_file().

  ~/.config/tropa/claude-accounts/<name>.token   a saved account (mode 600, folder mode 700)
  ~/.config/tropa/claude.token                   the token in use (a copy of one account's token)

  claude_accounts.py list                  the accounts as JSON (never a token): [{name, masked, active}]
  claude_accounts.py add NAME [--use]      read a token from stdin and save it as NAME
  claude_accounts.py use NAME              agents use NAME from their next start
  claude_accounts.py remove NAME           delete NAME (if it is in use, agents use your normal sign-in)
  claude_accounts.py override              JSON: a token set somewhere that wins over the account in use
  claude_accounts.py import NAME           move the token in ~/.claude/settings.json into account NAME
  claude_accounts.py settings-file         write the settings file for `claude --settings` and print its path
                                           (exit 1 and no file when no account is in use)
"""
import json, os, re, sys

sys.dont_write_bytecode = True
BASE = os.environ.get("TROPA_KEYS_DIR") or os.path.expanduser("~/.config/tropa")
DIR = os.path.join(BASE, "claude-accounts")
IN_USE = os.path.join(BASE, "claude.token")
RUN_SETTINGS = os.path.join(BASE, "claude-account.settings.json")
CLAUDE_SETTINGS = os.environ.get("TROPA_CLAUDE_SETTINGS") or os.path.expanduser("~/.claude/settings.json")
NAME_RE = re.compile(r"[A-Za-z0-9._-]{1,40}")
TOKEN_RE = re.compile(r"[\x21-\x7e]{20,400}")
TOKEN_VAR = "CLAUDE_CODE_OAUTH_TOKEN"


def masked(t):
    return f"{t[:13]}…{t[-4:]}" if len(t) > 24 else ("set" if t else "")


def _read(fp):
    try:
        with open(fp) as f:
            return f.read().strip()
    except OSError:
        return ""


def _write(fp, text):
    for d in (BASE, os.path.dirname(fp)):
        os.makedirs(d, mode=0o700, exist_ok=True)
        try:
            os.chmod(d, 0o700)
        except OSError:
            pass
    tmp = fp + ".tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(text.strip() + "\n")
    os.replace(tmp, fp)
    os.chmod(fp, 0o600)


def _name(name):
    name = str(name or "").strip()
    if not NAME_RE.fullmatch(name) or name.startswith("."):
        raise ValueError("give the account a short name: letters, numbers, dots, dashes or underscores (up to 40), e.g. work")
    return name


def _token(token):
    token = str(token or "").strip()
    if not TOKEN_RE.fullmatch(token):
        raise ValueError("that does not look like a Claude token. Run `claude setup-token` in a terminal and paste what it prints (sk-ant-oat…)")
    return token


def _path(name):
    return os.path.join(DIR, _name(name) + ".token")


def _saved():
    """{name: token} of the saved accounts."""
    try:
        files = sorted(f for f in os.listdir(DIR) if f.endswith(".token") and not f.startswith("."))
    except OSError:
        return {}
    out = {}
    for f in files:
        t = _read(os.path.join(DIR, f))
        if t:
            out[f[:-len(".token")]] = t
    return out


def _adopt():
    """A token set before accounts existed (`tropa claude-token set`) becomes the account "main"."""
    cur = _read(IN_USE)
    saved = _saved()
    if cur and cur not in saved.values():
        name = "main"
        n = 2
        while name in saved:
            name, n = f"main{n}", n + 1
        _write(os.path.join(DIR, name + ".token"), cur)


def accounts():
    """[{name, masked, active}]: active is the account whose token is in use."""
    _adopt()
    cur = _read(IN_USE)
    return [{"name": n, "masked": masked(t), "active": bool(cur) and t == cur} for n, t in _saved().items()]


def active():
    return next((a["name"] for a in accounts() if a["active"]), "")


def add(name, token, use=False):
    name, token = _name(name), _token(token)
    _adopt()
    for n, t in _saved().items():
        if t == token and n != name:
            raise ValueError(f"this token is already saved as {n}")
    was_active = bool(_read(IN_USE)) and _read(_path(name)) == _read(IN_USE)
    _write(_path(name), token)
    if use or was_active or not _read(IN_USE):   # a new token for the account in use replaces it
        _write(IN_USE, token)
    return accounts()


def use(name):
    t = _read(_path(name))
    if not t:
        raise ValueError(f"no Claude account named {name}")
    _write(IN_USE, t)
    return accounts()


def remove(name):
    fp = _path(name)
    t = _read(fp)
    if not t:
        raise ValueError(f"no Claude account named {name}")
    if _read(IN_USE) == t:
        os.remove(IN_USE)
    os.remove(fp)
    return accounts()


def _settings():
    try:
        with open(CLAUDE_SETTINGS, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def override(environ=None):
    """A Claude token set outside TropaAI, or {}: in the "env" of ~/.claude/settings.json (Claude Code in your own
    terminals uses it), or in the environment of the helper. Agents use the account in use here all the same
    (start_agent.sh passes it with --settings); without an account in use, they use this token."""
    env = (_settings().get("env") or {})
    t = str(env.get(TOKEN_VAR) or "").strip() if isinstance(env, dict) else ""
    if t:
        return {"where": "settings", "file": CLAUDE_SETTINGS, "masked": masked(t)}
    t = str((os.environ if environ is None else environ).get(TOKEN_VAR) or "").strip()
    if t:
        return {"where": "env", "masked": masked(t)}
    return {}


def settings_file():
    """Write {"env": {"CLAUDE_CODE_OAUTH_TOKEN": <token in use>}} (mode 600) for `claude --settings`, and return its
    path. Settings given with --settings win over ~/.claude/settings.json and over the environment, so the account
    in use here is the one the agents use. No account in use: the file is removed and '' is returned."""
    t = _read(IN_USE)
    if not t:
        try:
            os.remove(RUN_SETTINGS)
        except OSError:
            pass
        return ""
    _write(RUN_SETTINGS, json.dumps({"env": {TOKEN_VAR: t}}))
    return RUN_SETTINGS


def import_settings(name):
    """Move the token in ~/.claude/settings.json "env" into account NAME and use it. The file keeps everything else;
    a copy of the old file is kept next to it as settings.json.tropa-backup."""
    data = _settings()
    env = data.get("env") if isinstance(data.get("env"), dict) else {}
    token = str(env.get(TOKEN_VAR) or "").strip()
    if not token:
        raise ValueError(f"{CLAUDE_SETTINGS} has no {TOKEN_VAR}")
    _token(token)
    existing = next((n for n, t in _saved().items() if t == token), "")
    if existing:
        use(existing)
    else:
        add(name, token, use=True)
    with open(CLAUDE_SETTINGS, encoding="utf-8") as f:
        old = f.read()
    _write(CLAUDE_SETTINGS + ".tropa-backup", old)
    del env[TOKEN_VAR]
    if env:
        data["env"] = env
    else:
        data.pop("env", None)
    tmp = CLAUDE_SETTINGS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")
    os.replace(tmp, CLAUDE_SETTINGS)
    return existing or name


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    cmd, rest = args[0], args[1:]
    try:
        if cmd == "list":
            print(json.dumps(accounts()))
        elif cmd == "add" and rest:
            add(rest[0], sys.stdin.readline(), use="--use" in rest)
            print(f"✅ saved the Claude account {rest[0]}" + (" and agents use it from their next start" if active() == rest[0] else ""))
        elif cmd == "use" and rest:
            use(rest[0])
            print(f"✅ Claude agents use the account {rest[0]} from their next start")
        elif cmd == "remove" and rest:
            remove(rest[0])
            print(f"🗑  removed the Claude account {rest[0]}")
        elif cmd == "active":
            print(active())
        elif cmd == "override":
            print(json.dumps(override()))
        elif cmd == "settings-file":
            fp = settings_file()
            if not fp:
                sys.exit(1)
            print(fp)
        elif cmd == "import" and rest:
            n = import_settings(rest[0])
            print(f"✅ moved the token from {CLAUDE_SETTINGS} into the account {n}; agents use it from their next start")
        else:
            sys.exit(__doc__)
    except ValueError as e:
        sys.exit(f"❌ {e}")


if __name__ == "__main__":
    main()
