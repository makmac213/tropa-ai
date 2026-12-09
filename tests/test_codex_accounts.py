"""Codex accounts (kit/.agent_sync/codex_accounts.py): save, sign in, switch and remove ChatGPT sign-ins."""
import base64, json, os, shutil, stat, sys, tempfile, time, unittest
from unittest import mock

KIT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "kit", ".agent_sync")
sys.path.insert(0, KIT)
import codex_accounts as xa  # noqa: E402


def jwt(claims):
    enc = lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip("=")
    return f"{enc({'alg': 'none'})}.{enc(claims)}.sig"


def auth(email, acct, refresh="r1", plan="plus"):
    return {"OPENAI_API_KEY": None, "last_refresh": "2026-12-01T00:00:00Z",
            "tokens": {"id_token": jwt({"email": email, "https://api.openai.com/auth": {"chatgpt_account_id": acct, "chatgpt_plan_type": plan, "chatgpt_user_id": "u-" + acct}}),
                       "access_token": "a", "refresh_token": refresh, "account_id": acct}}


def read(p):
    with open(p) as f:
        return json.load(f)


def write(p, data):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        json.dump(data, f)


class CodexAccounts(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        base = os.path.join(self.tmp, "tropa")
        for k, v in {"BASE": base, "DIR": os.path.join(base, "codex-accounts"), "LOGIN": os.path.join(base, "codex-accounts", ".login")}.items():
            p = mock.patch.object(xa, k, v); p.start(); self.addCleanup(p.stop)
        self.home = os.path.join(self.tmp, "codex")
        p = mock.patch.dict(os.environ, {"CODEX_HOME": self.home}); p.start(); self.addCleanup(p.stop)
        self.live = os.path.join(self.home, "auth.json")

    def names(self):
        return [(a["name"], a["who"], a["plan"], a["active"]) for a in xa.accounts()["accounts"]]

    def test_identity(self):
        self.assertEqual(xa.identity(auth("ana@x.com", "A"))[1:], ("ana@x.com", "plus"))
        self.assertEqual(xa.identity(auth("ana@x.com", "A"))[0], xa.identity(auth("ana@x.com", "A", refresh="r9"))[0])
        self.assertNotEqual(xa.identity(auth("ana@x.com", "A"))[0], xa.identity(auth("ana@x.com", "B"))[0])   # another workspace
        k, who, plan = xa.identity({"OPENAI_API_KEY": "sk-proj-" + "x" * 30 + "abcd"})
        self.assertEqual((who, plan), ("API key sk-proj…abcd", "api"))
        self.assertEqual(xa.identity({}), ("", "", ""))

    def test_save_use_and_renewed_tokens(self):
        self.assertEqual(xa.accounts(), {"accounts": [], "file": False, "login": {}})
        with self.assertRaises(ValueError):
            xa.save("work")   # not signed in
        write(self.live, auth("ana@work.com", "W"))
        self.assertEqual(self.names(), [], "listing saves nothing by itself")
        xa.save("work")
        self.assertEqual(self.names(), [("work", "ana@work.com", "plus", True)])
        mode = stat.S_IMODE(os.stat(os.path.join(xa.DIR, "work", "auth.json")).st_mode)
        self.assertEqual(mode, 0o600)
        # another sign-in in a terminal: `use` keeps it as "main" before switching
        write(self.live, auth("ana@home.com", "H"))
        xa.use("work")
        self.assertEqual(read(self.live)["tokens"]["account_id"], "W")
        self.assertEqual(sorted(n for n, *_ in self.names()), ["main", "work"])
        # Codex renews the token of the account in use: a switch keeps the renewed one
        write(self.live, auth("ana@work.com", "W", refresh="r2"))
        xa.use("main")
        self.assertEqual(read(os.path.join(xa.DIR, "work", "auth.json"))["tokens"]["refresh_token"], "r2")
        xa.use("work")
        self.assertEqual(read(self.live)["tokens"]["refresh_token"], "r2")
        with self.assertRaises(ValueError):
            xa.save("main")   # that name is another account
        xa.save("job")   # the same account under a new name: renamed
        self.assertEqual(sorted(n for n, *_ in self.names()), ["job", "main"])
        xa.remove("job")
        self.assertTrue(os.path.isfile(self.live), "Codex stays signed in")
        with self.assertRaises(ValueError):
            xa.use("nope")
        with self.assertRaises(ValueError):
            xa.save("../x")

    @unittest.skipIf(os.name == "nt", "the fake codex is a shell script")
    def test_login_in_its_own_folder(self):
        write(self.live, auth("ana@work.com", "W"))
        bin_dir = os.path.join(self.tmp, "bin"); os.makedirs(bin_dir)
        fake = os.path.join(bin_dir, "codex")
        new = json.dumps(auth("bo@home.com", "B"))
        with open(fake, "w") as f:   # prints a link, then "signs in" into $CODEX_HOME a moment later
            f.write(f"#!/bin/sh\necho 'Open https://auth.openai.com/oauth/authorize?x=1 to sign in'\nsleep 0.5\ncat > \"$CODEX_HOME/auth.json\" <<'EOF'\n{new}\nEOF\nsleep 30\n")
        os.chmod(fake, 0o755)
        with mock.patch.dict(os.environ, {"PATH": bin_dir + os.pathsep + os.environ.get("PATH", "")}):
            st = xa.login("home")
        self.assertEqual(st["name"], "home")
        self.assertTrue(st["url"].startswith("https://auth.openai.com/oauth/authorize"))
        for _ in range(50):
            st = xa.login_state()
            if st.get("done"):
                break
            time.sleep(0.1)
        self.assertEqual(st, {"name": "home", "done": True})
        self.assertFalse(os.path.exists(xa.LOGIN), "the sign-in folder is removed and codex login is stopped")
        self.assertEqual(read(self.live)["tokens"]["account_id"], "W", "the sign-in in use did not change")
        self.assertEqual([n for n, *_ in self.names()], ["home"])
        xa.use("home")
        self.assertEqual(read(self.live)["tokens"]["account_id"], "B")
        self.assertEqual(sorted(n for n, *_ in self.names()), ["home", "main"])

    def test_login_errors(self):
        with mock.patch.object(xa.shutil, "which", return_value=None):
            with self.assertRaises(ValueError):
                xa.login("x")
        os.makedirs(xa.LOGIN)
        write(os.path.join(xa.LOGIN, "login.json"), {"name": "x", "pid": 0, "home": os.path.join(xa.LOGIN, "home"), "started": time.time() - 3600})
        self.assertIn("15 minutes", xa.login_state()["error"])
        self.assertEqual(xa.login_state(), {})


if __name__ == "__main__":
    unittest.main()
