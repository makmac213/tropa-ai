"""Connect Claude Desktop to a room without editing JSON (python3 -m unittest discover -s tests).
Windows is faked from inside "WSL": fake cmd.exe and wslpath map C:\\... to a temp folder."""
import json, os, stat, sys, tempfile, unittest
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "host"))
import desktop_link as dl  # noqa: E402


def load(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def script(path, body):
    with open(path, "w") as f:
        f.write("#!/bin/sh\n" + body)
    os.chmod(path, os.stat(path).st_mode | stat.S_IEXEC)


class WindowsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.c = os.path.join(self.tmp, "c")
        self.roaming = os.path.join(self.c, "Users", "maria", "AppData", "Roaming")
        self.local = os.path.join(self.c, "Users", "maria", "AppData", "Local")
        os.makedirs(self.roaming); os.makedirs(self.local)
        bin_ = os.path.join(self.tmp, "bin"); os.makedirs(bin_)
        script(os.path.join(bin_, "cmd.exe"),
               'case "$3" in *LOCALAPPDATA*) printf "%s\\n" "C:\\Users\\maria\\AppData\\Local";; '
               '*APPDATA*) printf "%s\\n" "C:\\Users\\maria\\AppData\\Roaming";; esac\n')
        # wslpath -u 'C:\\a\\b' -> <tmp>/c/a/b ; wslpath -w <tmp>/c/a/b -> C:\\a\\b
        script(os.path.join(bin_, "wslpath"),
               f'if [ "$1" = -u ]; then printf "%s\\n" "$2" | sed -e "s#^C:#{self.c}#" -e "s#\\\\\\\\#/#g"; '
               f'else printf "%s\\n" "$2" | sed -e "s#^{self.c}#C:#" -e "s#/#\\\\\\\\#g"; fi\n')
        script(os.path.join(bin_, "npx"), "exit 0\n")
        script(os.path.join(bin_, "node"), "exit 0\n")
        self.env = mock.patch.dict(os.environ, {"WSL_DISTRO_NAME": "Ubuntu", "PATH": bin_ + ":" + os.environ["PATH"]})
        self.env.start()
        self.plat = mock.patch.object(dl.sys, "platform", "linux"); self.plat.start()
        self.bin = bin_

    def tearDown(self):
        self.env.stop(); self.plat.stop()

    def cfg(self, d=None):
        return os.path.join(d or os.path.join(self.roaming, "Claude"), dl.CONFIG)

    def test_not_installed(self):
        st = dl.status("my-app")
        self.assertEqual((st["platform"], st["installed"]), ("windows", False))
        with self.assertRaisesRegex(ValueError, "is not|does not seem to be installed"):
            dl.connect("http://localhost:8888", "my-app", "maria-desktop")

    def test_connect_keeps_other_servers_and_backs_up(self):
        os.makedirs(os.path.join(self.roaming, "Claude"))
        with open(self.cfg(), "w", encoding="utf-8-sig") as f:   # Notepad-style BOM
            json.dump({"mcpServers": {"files": {"command": "x"}}, "globalShortcut": "Ctrl+Space"}, f)
        res = dl.connect("http://localhost:8888", "my-app", "maria-desktop")
        self.assertTrue(res["ok"]); self.assertTrue(res["files"][0].startswith("C:\\Users\\maria"))
        data = json.loads(load(self.cfg()))
        self.assertEqual(data["globalShortcut"], "Ctrl+Space")
        self.assertIn("files", data["mcpServers"])
        e = data["mcpServers"]["tropa-my-app"]
        self.assertEqual(e["command"], "wsl.exe")
        self.assertEqual(e["args"][:4], ["-d", "Ubuntu", "--exec", "/usr/bin/env"])
        self.assertTrue(e["args"][4].startswith(f"PATH={self.bin}:"))
        self.assertEqual(e["args"][5:8], ["npx", "-y", "mcp-remote"])
        self.assertEqual(e["args"][-1], "http://localhost:8888/mcp?agent=maria-desktop&project=my-app")
        self.assertTrue(os.path.exists(self.cfg() + ".tropa-backup"))
        st = dl.status("my-app")
        self.assertEqual(st["agent"], "maria-desktop")
        self.assertEqual(dl.status("other")["agent"], "")
        # a second room adds its own entry; disconnecting one leaves the rest
        dl.connect("http://localhost:8888", "other", "maria-desktop")
        self.assertTrue(dl.disconnect("my-app")["removed"])
        servers = json.loads(load(self.cfg()))["mcpServers"]
        self.assertEqual(sorted(servers), ["files", "tropa-other"])
        self.assertFalse(dl.disconnect("my-app")["removed"])

    def test_store_version_and_bad_json(self):
        store = os.path.join(self.local, "Packages", "Claude_pzs8sxrjxfjjc", "LocalCache", "Roaming", "Claude")
        os.makedirs(store)
        dl.connect("http://localhost:8888", "my-app", "maria-desktop")   # no file yet: created in the Store app's folder
        self.assertTrue(os.path.exists(self.cfg(store)))
        with open(self.cfg(store), "w") as f:
            f.write("{ not json")
        with self.assertRaisesRegex(ValueError, "is not valid JSON"):
            dl.connect("http://localhost:8888", "my-app", "maria-desktop")
        self.assertEqual(load(self.cfg(store)), "{ not json")   # left alone

    def test_bad_name(self):
        os.makedirs(os.path.join(self.roaming, "Claude"))
        with self.assertRaisesRegex(ValueError, "Pick a name"):
            dl.connect("http://localhost:8888", "my-app", "maria desktop")


class MacTest(unittest.TestCase):
    def test_mac_entry(self):
        home = tempfile.mkdtemp(); bin_ = os.path.join(home, "node", "bin"); os.makedirs(bin_)
        script(os.path.join(bin_, "npx"), "exit 0\n"); script(os.path.join(bin_, "node"), "exit 0\n")
        os.makedirs(os.path.join(home, "Library", "Application Support", "Claude"))
        with mock.patch.dict(os.environ, {"HOME": home, "PATH": bin_ + ":/usr/bin:/bin"}), mock.patch.object(dl.sys, "platform", "darwin"):
            os.environ.pop("WSL_DISTRO_NAME", None)
            res = dl.connect("http://localhost:8888", "my-app", "mark-desktop")
            self.assertEqual(res["files"], [f"~/Library/Application Support/Claude/{dl.CONFIG}"])
            e = json.loads(load(os.path.join(home, "Library", "Application Support", "Claude", dl.CONFIG)))["mcpServers"]["tropa-my-app"]
            self.assertEqual(e["command"], os.path.join(bin_, "npx"))
            self.assertEqual(e["env"]["PATH"].split(":")[0], bin_)

    def test_linux_unsupported(self):
        with mock.patch.dict(os.environ, {}), mock.patch.object(dl.sys, "platform", "linux"):
            os.environ.pop("WSL_DISTRO_NAME", None)
            st = dl.status("my-app")
            self.assertEqual((st["platform"], st["installed"]), ("", False))
            self.assertIn("Windows and macOS", st["note"])


if __name__ == "__main__":
    unittest.main()
