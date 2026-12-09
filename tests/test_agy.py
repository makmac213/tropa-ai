"""Antigravity CLI (agy) agents: their config files, flags and folder trust (python3 -m unittest discover -s tests)."""
import json, os, stat, sys, tempfile, unittest
from unittest import mock

KIT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "kit", ".agent_sync")
sys.path.insert(0, KIT)
sys.path.insert(0, os.path.join(os.path.dirname(KIT), "..", "host"))
import agent_opts as ao  # noqa: E402
import config  # noqa: E402
import setup_agent as sa  # noqa: E402


def read(p):
    with open(p) as f:
        return f.read()


def save(p, text):
    with open(p, "w") as f:
        f.write(text)


def team(root, **kw):
    return dict(config.DEFAULTS, root=root, project="demo", room="demo", human="ana", server="http://localhost:8888",
                docs_path=os.path.join(root, "docs"), lead="", **kw)


class AgyFilesTest(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.mkdtemp()
        self.root = tempfile.mkdtemp()
        p = mock.patch.dict(os.environ, {"HOME": self.home})
        p.start(); self.addCleanup(p.stop)
        k = mock.patch.object(sa, "gemini_key", lambda cfg: False)
        k.start(); self.addCleanup(k.stop)

    def write(self, **kw):
        a = {"name": "gem", "tool": "agy", "role": "dev", "provider": "Antigravity CLI", "model": ""}
        return sa.write_agent(team(self.root, **kw), a)

    def test_files(self):
        ws = self.write()
        mcp = json.loads(read(os.path.join(ws, ".agents", "mcp_config.json")))
        self.assertEqual(mcp["mcpServers"]["tropa"], {"serverUrl": "http://localhost:8888/mcp?agent=gem&project=demo"})
        rules = read(os.path.join(ws, "GEMINI.md"))
        self.assertIn(f"@[identity]({os.path.join(ws, 'AGENT.md')})", rules)
        self.assertIn(f"@[team rules]({os.path.join(self.root, 'AGENTS.md')})", rules)
        st = json.loads(read(os.path.join(ws, "agy-settings.json")))
        self.assertNotIn("modelProvider", st)
        self.assertEqual(st["permissions"]["allow"][0], "mcp(tropa/*)")
        self.assertIn("command(git commit)", st["permissions"]["allow"])
        self.assertIn("command(git push --force)", st["permissions"]["deny"])
        self.assertIn("Runs in:** Antigravity CLI", read(os.path.join(ws, "AGENT.md")))

    def test_api_key_and_options_off(self):
        with mock.patch.object(sa, "gemini_key", lambda cfg: True):
            ws = self.write(git_workflow="off", guardrails=False)
        st = json.loads(read(os.path.join(ws, "agy-settings.json")))
        self.assertEqual(st, {"modelProvider": "gemini", "permissions": {"allow": ["mcp(tropa/*)"]}})

    def test_trust(self):
        p = os.path.join(self.home, ".gemini", "antigravity-cli", "settings.json")
        os.makedirs(os.path.dirname(p))
        save(p, json.dumps({"trustedWorkspaces": ["/other"], "toolPermission": "strict"}))
        ws = self.write()
        d = json.loads(read(p))
        self.assertEqual(d["toolPermission"], "strict")                      # the user's own settings stay
        self.assertEqual(d["trustedWorkspaces"][0], "/other")
        self.assertIn(os.path.realpath(ws), d["trustedWorkspaces"])
        self.assertIn(os.path.realpath(self.root), d["trustedWorkspaces"])
        self.assertEqual(stat.S_IMODE(os.stat(p).st_mode), 0o600)
        before = read(p)
        self.write()                                                          # nothing new to add: file untouched
        self.assertEqual(read(p), before)

    def test_trust_leaves_an_odd_file_alone(self):
        p = os.path.join(self.home, ".gemini", "antigravity-cli", "settings.json")
        os.makedirs(os.path.dirname(p))
        save(p, '{"trustedWorkspaces": "x"}')
        self.write()
        self.assertEqual(read(p), '{"trustedWorkspaces": "x"}')

    def test_trust_off(self):
        self.write(trust_agent_folders=False)
        self.assertFalse(os.path.exists(os.path.join(self.home, ".gemini", "antigravity-cli", "settings.json")))


class AgyFlagsTest(unittest.TestCase):
    def test_flags(self):
        cfg = dict(config.DEFAULTS)
        self.assertEqual(ao.flags(cfg, {"tool": "agy"}), ["--mode", "accept-edits"])
        self.assertEqual(ao.flags(cfg, {"tool": "agy", "options": {"effort": "high"}}), ["--mode", "accept-edits", "--effort", "high"])
        self.assertEqual(ao.flags(cfg, {"tool": "agy", "options": {"auto_approve": True}}), ["--dangerously-skip-permissions"])
        self.assertEqual(config.DEFAULTS["approval_keys"]["agy"]["yes"], ["y"])


class AgyModelsTest(unittest.TestCase):
    def test_parse(self):
        import tropa_host as th
        self.assertEqual(th.agy_model_ids("Fetching available models...\nError: Please sign in to view available models."), [])
        self.assertEqual(th.agy_model_ids("\x1b[1mAvailable models:\x1b[0m\n  gemini-4-neon-high   Gemini 4 Neon (High)\n"
                                          "* gemini-3.8-flash-medium (Gemini 3.8 Flash)\ngemini-pro-orchestrator\n"),
                         [("gemini-4-neon-high", "Gemini 4 Neon (High)"), ("gemini-3.8-flash-medium", "Gemini 3.8 Flash"),
                          ("gemini-pro-orchestrator", "")])


class AgyWatcherTest(unittest.TestCase):
    def test_prompt_and_first_run(self):
        import room_watcher as rw
        rows = ["⚙ tool: run_command npm test", "Run this command?", "  npm test", "> Yes, allow tool call",
                "  Yes, and always allow tool 'run_command' in this conversation", "  No, deny tool call", "", "↑/↓ Navigate · enter Select"]
        self.assertIsNotNone(rw.approval_in({"approval_patterns": []}, rows))
        self.assertTrue(rw.first_run(["Welcome to Antigravity CLI!", "Choose your color scheme:"]))
        self.assertTrue(rw.first_run(["Welcome to the Antigravity CLI. You are currently not signed in.", "Select login method:"]))


if __name__ == "__main__":
    unittest.main()
