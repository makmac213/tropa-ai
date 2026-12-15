"""Tools for a team from TropaAI (Team settings → Tools, or an agent's request the human allows): saved without editing
files, the agents' MCP configs written again (python3 -m unittest discover -s tests)."""
import json, os, shutil, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "host"))
import project_tools as pt  # noqa: E402


class ProjectToolsTest(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.root, True)
        shutil.copytree(os.path.join(HERE, "kit", ".agent_sync"), os.path.join(self.root, ".agent_sync"),
                        ignore=shutil.ignore_patterns("__pycache__"))
        for name, tool in (("ada", "claude"), ("bo", "codex")):
            subprocess.run([sys.executable, os.path.join(self.root, ".agent_sync", "setup_agent.py"), "create", name, tool, "dev", "build"],
                           cwd=self.root, capture_output=True, check=True)

    def agent_file(self, a, *p):
        with open(os.path.join(self.root, "agents", a, *p), encoding="utf-8") as f:
            return f.read()

    def test_save_writes_every_agent_config(self):
        r = pt.save(self.root, [{"id": "notion", "agents": "*"},
                                {"custom": True, "name": "Asana", "url": "https://mcp.asana.com/sse", "agents": ["ada"]}])
        self.assertEqual(sorted(r["changed"]), ["ada", "bo"])
        servers = json.loads(self.agent_file("ada", ".mcp.json"))["mcpServers"]
        self.assertEqual(servers["notion"], {"type": "http", "url": "https://mcp.notion.com/mcp"})
        self.assertEqual(servers["asana"], {"type": "sse", "url": "https://mcp.asana.com/sse"})
        self.assertEqual(json.loads(self.agent_file("ada", ".claude", "settings.json"))["permissions"]["ask"], ["mcp__notion", "mcp__asana"])
        self.assertIn('mcp_servers.notion.url="https://mcp.notion.com/mcp"', self.agent_file("bo", "codex-tools.args"))
        self.assertNotIn("asana", self.agent_file("bo", "codex-tools.args"), "only ada got it")
        self.assertIn("Asana", self.agent_file("ada", "AGENT.md"))
        got = pt.get(self.root)
        self.assertEqual([t["id"] for t in got["tools"]], ["notion", "asana"])
        self.assertEqual([a["name"] for a in got["agents"]], ["ada", "bo"])
        self.assertIn("linear", [c["id"] for c in got["catalog"]])

    def test_do_not_ask_and_who_gets_it(self):
        pt.save(self.root, [{"id": "notion", "agents": "*"}])
        r = pt.save(self.root, [{"id": "notion", "agents": "*", "trusted": True}])
        self.assertEqual(json.loads(self.agent_file("ada", ".claude", "settings.json"))["permissions"]["ask"], [])
        self.assertEqual(sorted(r["changed"]), ["ada", "bo"])
        r = pt.save(self.root, [{"id": "notion", "agents": ["bo"], "trusted": True}])
        self.assertEqual(r["changed"], ["ada"], "only ada lost it")
        self.assertNotIn("notion", json.loads(self.agent_file("ada", ".mcp.json"))["mcpServers"])

    def test_bad_input_is_left_out_or_refused(self):
        r = pt.save(self.root, [{"id": "nope"}, {"id": "notion", "agents": ["ghost"]}, "x", {"id": "linear", "agents": "*"},
                                {"id": "linear", "agents": "*"}])
        self.assertEqual([t["id"] for t in r["tools"]], ["linear"])
        for url in ("http://evil.example/mcp", "https://a.example/mcp\"; rm -rf /", "ftp://x", "https://x y"):
            with self.assertRaises(ValueError, msg=url):
                pt.clean(self.root, [{"custom": True, "name": "X", "url": url}])
        t = pt.clean(self.root, [{"custom": True, "name": "Tropa", "url": "https://x.example/mcp", "id": "tropa"},
                                 {"custom": True, "name": "Notion copy", "url": "https://y.example/mcp", "id": "notion"}])
        self.assertNotIn("tropa", [x["id"] for x in t])
        self.assertNotIn("notion", [x["id"] for x in t], "a custom tool never takes a built-in's name")

    def test_signin_tells_other_clis_what_to_do(self):
        pt.save(self.root, [{"id": "notion", "agents": ["bo"]}])
        self.assertIn("/mcp", pt.signin(self.root, "notion")["how"])
        with self.assertRaises(ValueError):
            pt.signin(self.root, "linear")


if __name__ == "__main__":
    unittest.main()
