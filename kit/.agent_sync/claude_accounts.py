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
  claude_accounts.py use-login             agents use your Claude sign-in (claude /login), which also loads the
                                           connectors of your claude.ai account (Gmail, Drive…); a setup token cannot
  claude_accounts.py mode                  "account", "login" or "" (nothing chosen: the normal sign-in)

Your Claude sign-in ("login" mode): ~/.config/tropa/claude.login is there and no token is in use. start_agent.sh then
also clears CLAUDE_CODE_OAUTH_TOKEN and API keys from the agent's environment, because any of them would hide the
connectors.
"""
import json, os, re, shutil, subprocess, sys, time

sys.dont_write_bytecode = True
BASE = os.environ.get("TROPA_KEYS_DIR") or os.path.expanduser("~/.config/tropa")
DIR = os.path.join(BASE, "claude-accounts")
IN_USE = os.path.join(BASE, "claude.token")
LOGIN_MODE = os.path.join(BASE, "claude.login")
SIGNIN_LOG = os.path.join(BASE, "claude-signin.log")
SIGNIN_TIMEOUT = 15 * 60
HIDE_VARS = ("CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN")
URL_RE = re.compile(r"https://\S+")
_SIGNIN = {}   # the `claude auth login` this process started: {proc, started}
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
    if use or was_active or not (_read(IN_USE) or os.path.exists(LOGIN_MODE)):   # a new token for the account in use replaces it
        _write(IN_USE, token)
        _drop(LOGIN_MODE)
    return accounts()


def use(name):
    t = _read(_path(name))
    if not t:
        raise ValueError(f"no Claude account named {name}")
    _write(IN_USE, t)
    _drop(LOGIN_MODE)
    return accounts()


def _drop(fp):
    try:
        os.remove(fp)
    except OSError:
        pass


def use_login():
    """Agents use your Claude sign-in (claude /login) instead of a saved token. The saved accounts are kept."""
    _drop(IN_USE)
    _write(LOGIN_MODE, "login")
    settings_file()
    return accounts()


def mode():
    """"account" (a saved token is in use), "login" (your Claude sign-in, with connectors) or "" (neither chosen)."""
    if _read(IN_USE):
        return "account"
    return "login" if os.path.exists(LOGIN_MODE) else ""


def _clean_env():
    return {k: v for k, v in os.environ.items() if k not in HIDE_VARS}


def signin_status(claude="claude"):
    """Is Claude Code signed in with a Claude account (what loads your connectors)? {signed_in, method} or {} when
    Claude Code is missing. A token in the environment is left out, as start_agent.sh does in login mode."""
    exe = shutil.which(claude)
    if not exe:
        return {}
    try:
        r = subprocess.run([exe, "auth", "status", "--json"], capture_output=True, text=True, timeout=20,
                           stdin=subprocess.DEVNULL, env=_clean_env(), cwd=os.path.expanduser("~"))
        data = json.loads(r.stdout or "{}")
    except (OSError, ValueError, subprocess.SubprocessError):
        return {"signed_in": False, "method": ""}
    method = str(data.get("authMethod") or "")
    token = method in ("oauth_token", "api_key", "apiKey", "apiKeyHelper")   # these never load connectors
    return {"signed_in": bool(data.get("loggedIn")) and not token, "method": method[:40]}


def signin(claude="claude", wait_url=6.0):
    """Start `claude auth login` (Claude subscription). It opens the browser on this computer."""
    exe = shutil.which(claude)
    if not exe:
        raise ValueError("Claude Code is not installed on this computer")
    cancel_signin()
    os.makedirs(BASE, mode=0o700, exist_ok=True)
    with open(SIGNIN_LOG, "wb") as out:
        proc = subprocess.Popen([exe, "auth", "login", "--claudeai"], stdin=subprocess.DEVNULL, stdout=out,
                                stderr=subprocess.STDOUT, env=_clean_env(), start_new_session=True)
    _SIGNIN.update(proc=proc, started=time.time())
    end = time.time() + wait_url
    while time.time() < end and not _signin_url() and proc.poll() is None:
        time.sleep(0.2)
    return signin_state()


def _signin_url():
    try:
        with open(SIGNIN_LOG, encoding="utf-8", errors="replace") as f:
            m = URL_RE.search(f.read())
        return m.group(0).rstrip(".,)") if m else ""
    except OSError:
        return ""


def signin_state():
    """{running, url, started} while `claude auth login` runs, {done: True, ok} once it ended, or {}."""
    proc = _SIGNIN.get("proc")
    if not proc:
        return {}
    if proc.poll() is None and time.time() - _SIGNIN["started"] > SIGNIN_TIMEOUT:
        cancel_signin()
        return {"done": True, "ok": False, "error": "the sign-in took longer than 15 minutes and was stopped"}
    if proc.poll() is None:
        return {"running": True, "url": _signin_url(), "started": int(_SIGNIN["started"] * 1000)}
    ok = proc.returncode == 0
    _SIGNIN.clear()
    _drop(SIGNIN_LOG)
    return {"done": True, "ok": ok, **({} if ok else {"error": "claude auth login stopped before the sign-in was done"})}


def cancel_signin():
    proc = _SIGNIN.pop("proc", None)
    _SIGNIN.clear()
    if proc and proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill(); proc.wait()
    _drop(SIGNIN_LOG)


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
        elif cmd == "use-login":
            use_login()
            print("✅ Claude agents use your Claude sign-in from their next start (your claude.ai connectors work)")
        elif cmd == "mode":
            print(mode())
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
