"""Per-agent settings from the agent dialog (python3 -m unittest discover -s tests)."""
import json, os, sys, tempfile, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "kit", ".agent_sync"))
import agent_opts as ao  # noqa: E402

CFG = {
    "auto_approve": False,
    "tool_flags": {"claude": "", "codex": "--sandbox workspace-write", "opencode": ""},
    "auto_approve_flags": {"claude": "--dangerously-skip-permissions", "codex": "--dangerously-bypass-approvals-and-sandbox"},
}


class CleanTest(unittest.TestCase):
    def test_keeps_only_what_the_cli_has(self):
        o = {"auto_approve": True, "resume": False, "effort": "high", "fallback": "sonnet", "chrome": True, "sandbox": "read-only", "x": 1}
        self.assertEqual(ao.clean(o, "claude"), {"auto_approve": True, "resume": False, "effort": "high", "fallback": "sonnet", "chrome": True})
        self.assertEqual(ao.clean(o, "codex"), {"auto_approve": True, "resume": False, "sandbox": "read-only"})
        self.assertEqual(ao.clean(o, "opencode"), {"auto_approve": True, "resume": False})

    def test_rejects_bad_values(self):
        o = {"auto_approve": "yes", "resume": True, "effort": "turbo", "fallback": "x; rm -rf /", "chrome": "true"}
        self.assertEqual(ao.clean(o, "claude"), {})
        self.assertEqual(ao.clean({"fallback": "ollama/qwen3"}, "claude"), {})
        self.assertEqual(ao.clean(None, "claude"), {})


class FlagsTest(unittest.TestCase):
    def test_claude(self):
        a = {"tool": "claude", "options": {"effort": "max", "fallback": "sonnet", "chrome": True}}
        self.assertEqual(ao.flags(CFG, a), ["--effort", "max", "--fallback-model", "sonnet", "--chrome"])
        a["options"]["auto_approve"] = True
        self.assertTrue(ao.auto_on(CFG, a))
        self.assertEqual(ao.flags(CFG, a)[0], "--dangerously-skip-permissions")

    def test_agent_overrides_team_auto_approve(self):
        team_on = dict(CFG, auto_approve=True)
        a = {"tool": "claude", "options": {"auto_approve": False}}
        self.assertFalse(ao.auto_on(team_on, a))
        self.assertEqual(ao.flags(team_on, a), [])
        self.assertTrue(ao.auto_on(team_on, {"tool": "claude"}))

    def test_codex_read_only(self):
        a = {"tool": "codex", "options": {"sandbox": "read-only"}}
        self.assertEqual(ao.flags(CFG, a), ["--sandbox", "read-only"])
        a["options"]["auto_approve"] = True   # bypassing the sandbox wins
        self.assertEqual(ao.flags(CFG, a), ["--dangerously-bypass-approvals-and-sandbox"])

    def test_resume(self):
        self.assertTrue(ao.resume_on(CFG, {"tool": "claude"}))
        self.assertFalse(ao.resume_on(CFG, {"tool": "claude", "options": {"resume": False}}))
        self.assertFalse(ao.resume_on(dict(CFG, resume_sessions=False), {"tool": "claude"}))

    def test_describe(self):
        self.assertEqual(ao.describe({}, "claude"), "the team's defaults")
        self.assertEqual(ao.describe({"effort": "high", "fallback": "sonnet"}, "claude"), "effort high, falls back to sonnet")

    def test_load(self):
        root = tempfile.mkdtemp(); os.makedirs(os.path.join(root, "agents", "ana"))
        with open(os.path.join(root, "agents", "ana", "agent.json"), "w") as f:
            json.dump({"tool": "claude", "options": {"effort": "low", "bogus": 1}}, f)
        a, _ = ao.load({"root": root}, "ana")
        self.assertEqual(ao.options(a), {"effort": "low"})


if __name__ == "__main__":
    unittest.main()
