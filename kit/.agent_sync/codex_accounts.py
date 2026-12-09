#!/usr/bin/env python3
"""Codex accounts for Codex agents: more than one ChatGPT sign-in (or API key) on one computer, one in use.

Codex keeps its sign-in in ~/.codex/auth.json (or $CODEX_HOME/auth.json). Its conversations are in the same
folder, and agents resume them from there, so TropaAI does not change the folder: switching an account copies
that account's auth.json into place. Codex renews its tokens and writes them back to auth.json, so before every
change TropaAI copies the file in use back to its account first. Agents use the new account when they restart.

  ~/.config/tropa/codex-accounts/<name>/auth.json   a saved account (mode 600, folders mode 700)
  ~/.config/tropa/codex-accounts/.login/            a sign-in that is in progress (codex login in its own folder)

  codex_accounts.py list              the accounts as JSON (never a token): {accounts: [{name, who, plan, active}], ...}
  codex_accounts.py save NAME         save the sign-in Codex uses now as NAME
  codex_accounts.py login NAME        sign in to another account (opens the browser) and save it as NAME
  codex_accounts.py use NAME          Codex agents use NAME from their next start
  codex_accounts.py remove NAME       delete the saved copy of NAME (Codex stays signed in if NAME is in use)
"""
import base64, json, os, re, shutil, signal, subprocess, sys, time

sys.dont_write_bytecode = True
BASE = os.environ.get("TROPA_KEYS_DIR") or os.path.expanduser("~/.config/tropa")
DIR = os.path.join(BASE, "codex-accounts")
LOGIN = os.path.join(DIR, ".login")
NAME_RE = re.compile(r"[A-Za-z0-9._-]{1,40}")
LOGIN_TIMEOUT = 15 * 60
URL_RE = re.compile(r"https://\S+")
_PROCS = {}   # pid -> the codex login this process started (reaped when the sign-in ends)


def codex_home():
    return os.environ.get("CODEX_HOME") or os.path.expanduser("~/.codex")


def live_path():
    return os.path.join(codex_home(), "auth.json")


def _name(name):
    name = str(name or "").strip()
    if not NAME_RE.fullmatch(name) or name.startswith("."):
        raise ValueError("give the account a short name: letters, numbers, dots, dashes or underscores (up to 40), e.g. work")
    return name


def _dir(name):
    return os.path.join(DIR, _name(name))


def _private_dir(d):
    for x in (BASE, DIR, d):
        os.makedirs(x, mode=0o700, exist_ok=True)
        try:
            os.chmod(x, 0o700)
        except OSError:
            pass


def _load(fp):
    try:
        with open(fp, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else None
    except (OSError, ValueError):
        return None


def _write(fp, data):
    tmp = fp + ".tropa-tmp"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")
    os.replace(tmp, fp)
    try:
        os.chmod(fp, 0o600)
    except OSError:
        pass


def _claims(jwt):
    """The payload of a JWT (no check of the signature: only to name the account)."""
    try:
        part = str(jwt).split(".")[1]
        return json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))
    except Exception:
        return {}


def identity(auth):
    """(key, who, plan) of a Codex auth.json: the same account gives the same key after its tokens are renewed."""
    if not auth:
        return "", "", ""
    tokens = auth.get("tokens") if isinstance(auth.get("tokens"), dict) else {}
    if tokens.get("id_token") or tokens.get("account_id"):
        c = _claims(tokens.get("id_token"))
        oa = c.get("https://api.openai.com/auth") if isinstance(c.get("https://api.openai.com/auth"), dict) else {}
        acct = str(tokens.get("account_id") or oa.get("chatgpt_account_id") or "")
        user = str(oa.get("chatgpt_user_id") or oa.get("user_id") or c.get("sub") or "")
        email = str(c.get("email") or "")
        if acct or user or email:
            return f"chatgpt:{acct}:{user or email}", email or "ChatGPT account", str(oa.get("chatgpt_plan_type") or "")
    key = str(auth.get("OPENAI_API_KEY") or "").strip()
    if key:
        return "apikey:" + key, f"API key {key[:7]}…{key[-4:]}" if len(key) > 16 else "API key", "api"
    return "", "", ""


def _saved():
    """{name: auth} of the saved accounts."""
    try:
        names = sorted(n for n in os.listdir(DIR) if not n.startswith(".") and NAME_RE.fullmatch(n))
    except OSError:
        return {}
    out = {}
    for n in names:
        a = _load(os.path.join(DIR, n, "auth.json"))
        if a and identity(a)[0]:
            out[n] = a
    return out


def _owner(key, saved=None):
    return next((n for n, a in (saved if saved is not None else _saved()).items() if identity(a)[0] == key), "")


def sync(adopt=False):
    """Copy the sign-in in use back to its saved account (Codex renews tokens). adopt: save an unknown one as
    "main", so that a switch never loses it. Returns the name of the account in use, or ''."""
    live = _load(live_path())
    key = identity(live)[0]
    if not key:
        return ""
    saved = _saved()
    name = _owner(key, saved)
    if not name and not adopt:
        return ""
    if not name:
        name, n = "main", 2
        while name in saved or os.path.exists(os.path.join(DIR, name)):
            name, n = f"main{n}", n + 1
    if saved.get(name) != live:
        _private_dir(_dir(name))
        _write(os.path.join(_dir(name), "auth.json"), live)
    return name


def accounts():
    """{accounts: [{name, who, plan, active}], file, login}: file is False when Codex keeps no auth.json
    (signed out, or the sign-in is in the system keyring)."""
    try:
        sync()
    except OSError:
        pass
    key = identity(_load(live_path()))[0]
    rows = []
    for n, a in _saved().items():
        k, who, plan = identity(a)
        rows.append({"name": n, "who": who, "plan": plan, "active": bool(key) and k == key})
    return {"accounts": rows, "file": os.path.isfile(live_path()), "login": login_state()}


def active():
    return next((a["name"] for a in accounts()["accounts"] if a["active"]), "")


def save(name):
    """Save the sign-in Codex uses now as NAME (renames it if it is saved under another name)."""
    name = _name(name)
    live = _load(live_path())
    key = identity(live)[0]
    if not key:
        raise ValueError(f"Codex is not signed in on this computer ({live_path()} is missing). Run `codex login` first")
    saved = _saved()
    old = _owner(key, saved)
    if name in saved and old != name:
        raise ValueError(f"there is already a Codex account named {name}")
    _private_dir(_dir(name))
    _write(os.path.join(_dir(name), "auth.json"), live)
    if old and old != name:
        shutil.rmtree(_dir(old), ignore_errors=True)
    return accounts()


def use(name):
    name = _name(name)
    a = _load(os.path.join(_dir(name), "auth.json"))
    if not a:
        raise ValueError(f"no Codex account named {name}")
    sync(adopt=True)   # keep the renewed tokens of the account in use, and a sign-in that is not saved yet
    os.makedirs(codex_home(), exist_ok=True)
    _write(live_path(), a)
    return accounts()


def remove(name):
    name = _name(name)
    if not os.path.isdir(_dir(name)):
        raise ValueError(f"no Codex account named {name}")
    shutil.rmtree(_dir(name))
    return accounts()


# -- signing in to another account: `codex login` in a folder of its own, so the sign-in in use stays --
def _pending():
    return _load(os.path.join(LOGIN, "login.json"))


def _end_login(p, kill=True):
    pid = int((p or {}).get("pid") or 0)
    proc = _PROCS.pop(pid, None)
    if kill and pid:
        try:
            proc.terminate() if proc else os.kill(pid, signal.SIGTERM)
        except (OSError, ValueError):
            pass
    if proc:
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill(); proc.wait()
    shutil.rmtree(LOGIN, ignore_errors=True)


def login(name, codex="codex", wait_url=6.0):
    """Start `codex login` for account NAME. It opens the browser on this computer; the sign-in is saved once it
    is done (login_state). Returns the login state with the sign-in link when Codex printed one."""
    name = _name(name)
    if name in _saved():
        raise ValueError(f"there is already a Codex account named {name}")
    exe = shutil.which(codex)
    if not exe:
        raise ValueError("Codex is not installed on this computer (npm install -g @openai/codex)")
    _end_login(_pending())
    _private_dir(LOGIN)
    home = os.path.join(LOGIN, "home")
    os.makedirs(home, mode=0o700, exist_ok=True)
    with open(os.path.join(home, "config.toml"), "w", encoding="utf-8") as f:
        f.write('cli_auth_credentials_store = "file"\n')   # a file TropaAI can save, not the system keyring
    log = os.path.join(LOGIN, "login.log")
    with open(log, "wb") as out:
        proc = subprocess.Popen([exe, "login"], stdin=subprocess.DEVNULL, stdout=out, stderr=subprocess.STDOUT,
                                env={**os.environ, "CODEX_HOME": home}, start_new_session=True)
    _PROCS[proc.pid] = proc
    _write(os.path.join(LOGIN, "login.json"), {"name": name, "pid": proc.pid, "home": home, "started": time.time()})
    end = time.time() + wait_url
    while time.time() < end and not _login_url() and proc.poll() is None:
        time.sleep(0.2)
    return login_state()


def _login_url():
    try:
        with open(os.path.join(LOGIN, "login.log"), encoding="utf-8", errors="replace") as f:
            m = URL_RE.search(f.read())
        return m.group(0).rstrip(".,)") if m else ""
    except OSError:
        return ""


def _alive(pid):
    proc = _PROCS.get(int(pid or 0))
    if proc:
        return proc.poll() is None
    if os.name == "nt":   # os.kill(pid, 0) ends the process on Windows: rely on the time limit there
        return True
    try:
        os.kill(int(pid), 0)
        return True
    except (OSError, ValueError):
        return False


def login_state():
    """The sign-in in progress: {name, url, started}, {name, done: True} once saved, {name, error} if it failed, or {}.
    A finished sign-in is saved here, so whoever asks for the accounts next saves it."""
    p = _pending()
    if not p:
        return {}
    name = str(p.get("name") or "")
    auth = _load(os.path.join(str(p.get("home") or ""), "auth.json"))
    if identity(auth)[0]:
        other = _owner(identity(auth)[0])
        _end_login(p)
        if other:
            return {"name": name, "error": f"that account is already saved as {other}"}
        _private_dir(_dir(name))
        _write(os.path.join(_dir(name), "auth.json"), auth)
        return {"name": name, "done": True}
    if time.time() - float(p.get("started") or 0) > LOGIN_TIMEOUT:
        _end_login(p)
        return {"name": name, "error": "the sign-in took longer than 15 minutes and was stopped"}
    if not _alive(p.get("pid")):
        _end_login(p, kill=False)
        return {"name": name, "error": "codex login stopped before the sign-in was done"}
    return {"name": name, "url": _login_url(), "started": int(float(p.get("started") or 0) * 1000)}


def cancel_login():
    _end_login(_pending())
    return accounts()


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    cmd, rest = args[0], args[1:]
    try:
        if cmd == "list":
            print(json.dumps(accounts()))
        elif cmd == "save" and rest:
            save(rest[0])
            print(f"✅ saved the Codex sign-in as {rest[0]}")
        elif cmd == "login" and rest:
            st = login(rest[0])
            print(f"🌐 sign in in the browser{': ' + st['url'] if st.get('url') else ''}")
            while st and not st.get("done") and not st.get("error"):
                time.sleep(2)
                st = login_state()
            if st.get("error"):
                sys.exit(f"❌ {st['error']}")
            print(f"✅ saved the Codex account {rest[0]}")
        elif cmd == "use" and rest:
            use(rest[0])
            print(f"✅ Codex agents use the account {rest[0]} from their next start")
        elif cmd == "remove" and rest:
            remove(rest[0])
            print(f"🗑  removed the saved Codex account {rest[0]}")
        else:
            sys.exit(__doc__)
    except ValueError as e:
        sys.exit(f"❌ {e}")


if __name__ == "__main__":
    main()
