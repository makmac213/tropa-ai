"""Claude accounts: save more than one setup token and switch (python3 -m unittest discover -s tests)."""
import importlib, json, os, stat, sys, tempfile, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "kit", ".agent_sync"))

A = "sk-ant-oat01-" + "a" * 40
B = "sk-ant-oat01-" + "b" * 40


class ClaudeAccountsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = os.path.join(self.tmp.name, "tropa")
        self.settings = os.path.join(self.tmp.name, "claude", "settings.json")
        os.environ["TROPA_KEYS_DIR"], os.environ["TROPA_CLAUDE_SETTINGS"] = self.base, self.settings
        import claude_accounts
        self.ca = importlib.reload(claude_accounts)

    def tearDown(self):
        os.environ.pop("TROPA_KEYS_DIR", None)
        os.environ.pop("TROPA_CLAUDE_SETTINGS", None)
        self.tmp.cleanup()

    def in_use(self):
        with open(os.path.join(self.base, "claude.token")) as f:
            return f.read().strip()

    def test_first_account_is_used_then_switch(self):
        self.ca.add("work", A)
        self.ca.add("personal", B)
        self.assertEqual(self.in_use(), A)   # the second one waits until you switch
        self.assertEqual(self.ca.active(), "work")
        self.ca.use("personal")
        self.assertEqual(self.in_use(), B)
        self.assertEqual([(a["name"], a["active"]) for a in self.ca.accounts()], [("personal", True), ("work", False)])
        self.assertNotIn("a" * 20, json.dumps(self.ca.accounts()))   # never the token itself
        mode = stat.S_IMODE(os.stat(os.path.join(self.base, "claude-accounts", "work.token")).st_mode)
        self.assertEqual(mode, 0o600)

    def test_new_token_for_the_account_in_use_replaces_it(self):
        self.ca.add("main", A)
        self.ca.add("main", B)
        self.assertEqual(self.in_use(), B)

    def test_old_single_token_becomes_main(self):
        os.makedirs(self.base)
        with open(os.path.join(self.base, "claude.token"), "w") as f:
            f.write(A + "\n")
        self.assertEqual(self.ca.accounts(), [{"name": "main", "masked": self.ca.masked(A), "active": True}])

    def test_remove_the_account_in_use(self):
        self.ca.add("work", A)
        self.ca.remove("work")
        self.assertFalse(os.path.exists(os.path.join(self.base, "claude.token")))
        self.assertEqual(self.ca.accounts(), [])

    def test_settings_file_for_claude_settings_flag(self):
        """start_agent.sh passes this file with `claude --settings`: it wins over ~/.claude/settings.json."""
        self.assertEqual(self.ca.settings_file(), "")   # no account in use: no file
        self.ca.add("work", A)
        fp = self.ca.settings_file()
        with open(fp) as f:
            self.assertEqual(json.load(f), {"env": {"CLAUDE_CODE_OAUTH_TOKEN": A}})
        self.assertEqual(stat.S_IMODE(os.stat(fp).st_mode), 0o600)
        self.ca.add("personal", B, use=True)
        with open(self.ca.settings_file()) as f:
            self.assertEqual(json.load(f)["env"]["CLAUDE_CODE_OAUTH_TOKEN"], B)
        self.ca.remove("personal")
        self.assertEqual(self.ca.settings_file(), "")
        self.assertFalse(os.path.exists(fp), "the file goes with the account in use")

    def test_active_from_the_command_line(self):
        import subprocess
        run = lambda: subprocess.run([sys.executable, self.ca.__file__, "active"], capture_output=True, text=True).stdout.strip()
        self.assertEqual(run(), "")
        self.ca.add("work", A)
        self.assertEqual(run(), "work")

    def test_a_switch_updates_the_team_kits_before_the_agents_restart(self):
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "host"))
        import tropa_host as th
        self.ca.add("work", A); self.ca.add("personal", B)
        h, calls = th.Host.__new__(th.Host), []
        h.update_kits = lambda: calls.append("kits")
        h.http = lambda path, res: calls.append(("answer", res.get("ok")))
        h.claude_account_job({"id": "1", "action": "use", "name": "personal"})
        self.assertEqual(calls, ["kits", ("answer", True)], "the kits are current when the server restarts the agents")
        calls.clear()
        h.claude_account_job({"id": "2", "action": "use", "name": "nobody"})
        self.assertEqual(calls, [("answer", False)], "a failed switch changes nothing")

    def test_your_claude_sign_in_with_connectors(self):
        self.ca.add("work", A)
        self.assertEqual(self.ca.mode(), "account")
        self.ca.use_login()
        self.assertEqual(self.ca.mode(), "login")
        self.assertFalse(os.path.exists(os.path.join(self.base, "claude.token")), "no token: Claude Code uses its own sign-in")
        self.assertEqual(self.ca.settings_file(), "", "no --settings file with a token")
        self.assertEqual([a["active"] for a in self.ca.accounts()], [False], "the saved account is kept")
        self.ca.add("personal", B)
        self.assertEqual(self.ca.mode(), "login", "saving another account does not leave the sign-in")
        self.ca.use("personal")
        self.assertEqual((self.ca.mode(), self.in_use()), ("account", B))

    def test_sign_in_status_leaves_tokens_out(self):
        import shutil, stat as st
        d = tempfile.mkdtemp(); self.addCleanup(shutil.rmtree, d, True)
        fake = os.path.join(d, "claude")
        with open(fake, "w") as f:
            f.write('#!/bin/sh\nif [ -n "$CLAUDE_CODE_OAUTH_TOKEN" ]; then echo \'{"loggedIn": true, "authMethod": "oauth_token"}\'; '
                    'else echo \'{"loggedIn": true, "authMethod": "claude.ai"}\'; fi\n')
        os.chmod(fake, os.stat(fake).st_mode | st.S_IEXEC)
        os.environ["CLAUDE_CODE_OAUTH_TOKEN"] = A
        try:
            self.assertEqual(self.ca.signin_status(fake), {"signed_in": True, "method": "claude.ai"})
        finally:
            os.environ.pop("CLAUDE_CODE_OAUTH_TOKEN")
        with open(fake, "w") as f:
            f.write('#!/bin/sh\necho \'{"loggedIn": false}\'\n')
        self.assertEqual(self.ca.signin_status(fake)["signed_in"], False)
        self.assertEqual(self.ca.signin_status(os.path.join(d, "missing")), {})

    def test_bad_input(self):
        for name, tok in (("bad name", A), ("../x", A), (".hidden", A), ("ok", "short"), ("ok", "has space " + "x" * 30)):
            with self.assertRaises(ValueError):
                self.ca.add(name, tok)
        self.ca.add("work", A)
        with self.assertRaises(ValueError):
            self.ca.add("again", A)   # the same token twice
        with self.assertRaises(ValueError):
            self.ca.use("nobody")

    def test_import_from_claude_settings(self):
        os.makedirs(os.path.dirname(self.settings))
        with open(self.settings, "w") as f:
            json.dump({"model": "opus", "env": {"CLAUDE_CODE_OAUTH_TOKEN": A, "FOO": "1"}}, f)
        self.assertEqual(self.ca.override(environ={})["where"], "settings")
        self.assertEqual(self.ca.import_settings("work"), "work")
        self.assertEqual(self.in_use(), A)
        with open(self.settings) as f:
            self.assertEqual(json.load(f), {"model": "opus", "env": {"FOO": "1"}})   # everything else stays
        self.assertTrue(os.path.exists(self.settings + ".tropa-backup"))
        self.assertEqual(self.ca.override(environ={}), {})
        self.assertEqual(self.ca.override(environ={"CLAUDE_CODE_OAUTH_TOKEN": B})["where"], "env")


if __name__ == "__main__":
    unittest.main()
