"""The kit's side of the rules the server has too (python3 -m unittest discover -s tests).

The cases are in tests/parity.json; server/test/parity.test.mjs runs the same cases against the server.
"""
import json, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "kit", ".agent_sync"))
import agent_opts  # noqa: E402
import config  # noqa: E402
import room_watcher  # noqa: E402

with open(os.path.join(HERE, "parity.json"), encoding="utf-8") as f:
    P = json.load(f)


class ParityTest(unittest.TestCase):
    def test_defaults(self):
        for k, v in P["defaults"].items():
            if k != "_about":
                self.assertEqual(config.DEFAULTS[k], v, k)

    def test_is_ack(self):
        for text, want in P["ack"]["cases"]:
            self.assertEqual(room_watcher.is_ack(text), want, repr(text))

    def test_clean_agent_options(self):
        for tool, given, want in P["agent_options"]["cases"]:
            self.assertEqual(agent_opts.clean(given, tool), want, f"{tool} {given!r}")


if __name__ == "__main__":
    unittest.main()
