"""Live code (kit/.agent_sync/live_code.py): which file each agent changes, and what is shown of it."""
import os, shutil, subprocess, sys, tempfile, unittest

KIT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "kit", ".agent_sync")
sys.path.insert(0, KIT)
import live_code as lc  # noqa: E402

HAS_GIT = shutil.which("git") is not None


def save(p, text, bump=0):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", newline="\n") as f:
        f.write(text)
    if bump:   # a new mtime even on file systems with coarse times
        st = os.stat(p)
        os.utime(p, (st.st_atime, st.st_mtime + bump))


def git(root, *args):
    subprocess.run(["git", "-C", root, "-c", "user.name=t", "-c", "user.email=t@t", *args], check=True, capture_output=True)


class Helpers(unittest.TestCase):
    def test_secret_and_build_files_are_not_shown(self):
        for rel in (".env", "app/.env.local", "certs/server.pem", "id_rsa", "node_modules/x/index.js", "dist/app.js",
                    "logo.png", "package-lock.json", ".ssh/config", "agents/dev/notes.md", ".agent_sync/settings.json"):
            self.assertFalse(lc.shown(rel), rel)
        for rel in ("src/app.js", ".env.example", "README.md", "api/server.py"):
            self.assertTrue(lc.shown(rel), rel)

    def test_secret_lines_are_hidden(self):
        self.assertEqual(lc.redact('KEY = "sk-ant-' + "a" * 40 + '"'), lc.HIDDEN_LINE)
        self.assertEqual(lc.redact("-----BEGIN RSA PRIVATE KEY-----"), lc.HIDDEN_LINE)
        self.assertEqual(lc.redact("const x = 1;"), "const x = 1;")
        self.assertEqual(len(lc.redact("y" * 1000)), lc.LINE_MAX)

    def test_what_counts_as_an_artifact(self):
        for rel in ("docs/shots/home.png", "report.pdf", "out/slides.pptx", "data/export.csv", "mockups/login.html", "docs/flow.svg",
                    ".worktrees/dev-x/screens/a.png"[len(".worktrees/dev-x/"):]):
            self.assertTrue(lc.artifact(rel), rel)
        for rel in ("src/index.html", "public/logo.svg", "app/page.html", "node_modules/x/a.png", ".git/a.png", ".hidden.png",
                    "agents/dev/shot.png", "attachments/12-up.png", "certs/key.pem", ".env.png", "src/app.js", "README.md"):
            self.assertFalse(lc.artifact(rel), rel)

    def test_change_marks_the_new_lines(self):
        first, marks, add, rem = lc.change(["a", "b", "c"], ["a", "B", "b2", "c"])
        self.assertEqual((first, marks, add, rem), (1, [1, 2], 2, 1))
        self.assertEqual(lc.change(["a"], ["a"])[0], None)

    def test_guess_uses_the_screen(self):
        g = lc.LiveCode.guess
        self.assertEqual(g("src/app.js", ["ada", "bo"], {"ada": "Update(src/app.js)", "bo": "Bash(npm test)"}, set()), "ada")
        self.assertEqual(g("src/app.js", ["ada"], {"ada": "thinking"}, set()), "ada")   # the only one working
        self.assertEqual(g("src/app.js", ["ada", "bo"], {"ada": "", "bo": ""}, set()), "")   # cannot tell
        self.assertEqual(g("src/app.js", ["ada", "bo"], {"ada": "", "bo": ""}, {"bo"}), "ada")   # bo works in its own worktree
        self.assertEqual(g("src/app.js", ["ada"], {"ada": "Update(src/app.jsx)"}, set()), "ada")


class Folder(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.root, True)
        self.clock = [1000.0]

    def live(self):
        return lc.LiveCode(self.root, now=lambda: self.clock[0])

    def test_folder_without_git(self):
        save(os.path.join(self.root, "src", "app.js"), "a\nb\nc\n")
        save(os.path.join(self.root, ".env"), "TOKEN=x\n")
        live = self.live()
        panes = {"ada": {"state": "working", "text": "Update(src/app.js)"}}
        self.assertEqual(live.scan(["ada"], panes), {})   # the first scan only records
        save(os.path.join(self.root, "src", "app.js"), "a\nb\nnew line\nc\n", bump=5)
        save(os.path.join(self.root, ".env"), "TOKEN=y\n", bump=5)
        out = live.scan(["ada"], panes)
        self.assertEqual(list(out), ["ada"])
        p = out["ada"]
        self.assertEqual(p["file"], "src/app.js")
        self.assertEqual((p["marks"], p["new"]), ([], False))   # no earlier version to compare with: shown, nothing marked
        self.assertEqual([f["path"] for f in p["files"]], ["src/app.js"])
        self.assertNotIn(".env", str(out))
        # the next change compares with the version seen last
        save(os.path.join(self.root, "src", "app.js"), "a\nb\nnew line\nc\nd\n", bump=10)
        p = live.scan(["ada"], panes)["ada"]
        self.assertEqual((p["add"], p["del"]), (1, 0))
        self.assertEqual(p["lines"][p["marks"][0]], "d")
        self.assertEqual(p["files"][0]["add"], 1)
        save(os.path.join(self.root, "src", "new.js"), "export {}\n", bump=15)
        p = live.scan(["ada"], panes)["ada"]
        self.assertEqual((p["file"], p["new"], p["marks"]), ("src/new.js", True, [0]))
        self.assertEqual([f["path"] for f in p["files"]], ["src/new.js", "src/app.js"])

    def test_nobody_working_nothing_shown(self):
        save(os.path.join(self.root, "a.py"), "x = 1\n")
        live = self.live()
        live.scan(["ada", "bo"], {})
        save(os.path.join(self.root, "a.py"), "x = 2\n", bump=5)
        self.assertEqual(live.scan(["ada", "bo"], {"ada": {"state": "idle"}, "bo": {"state": "idle"}}), {})

    def test_binary_and_large_files_are_skipped(self):
        live = self.live()
        live.scan(["ada"], {})
        with open(os.path.join(self.root, "blob.txt"), "wb") as f:
            f.write(b"abc\0def")
        save(os.path.join(self.root, "big.txt"), "x" * (lc.MAX_BYTES + 10))
        self.assertEqual(live.scan(["ada"], {"ada": {"state": "working", "text": ""}}), {})

    @unittest.skipUnless(HAS_GIT, "git is not installed")
    def test_git_worktrees_belong_to_their_agent(self):
        save(os.path.join(self.root, "app.py"), "def main():\n    pass\n")
        git(self.root, "init", "-q", "-b", "main")
        git(self.root, "add", "-A"); git(self.root, "commit", "-qm", "init")
        wt = os.path.join(self.root, ".worktrees", "bo-login")
        git(self.root, "worktree", "add", "-q", wt, "-b", "bo/login")
        live = self.live()
        panes = {"ada": {"state": "working", "text": ""}, "bo": {"state": "working", "text": ""}}
        live.scan(["ada", "bo"], panes)
        save(os.path.join(wt, "app.py"), "def main():\n    login()\n", bump=5)
        save(os.path.join(self.root, "notes.md"), "# notes\n", bump=5)
        out = live.scan(["ada", "bo"], panes)
        self.assertEqual(out["bo"]["file"], ".worktrees/bo-login/app.py")
        self.assertFalse(out["bo"]["new"])   # compared with the committed version
        self.assertEqual((out["bo"]["add"], out["bo"]["del"]), (1, 1))
        self.assertEqual(out["ada"]["file"], "notes.md")   # bo has its own worktree, so the main folder is ada's
        self.assertTrue(out["ada"]["new"])


class Artifacts(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.root, True)
        self.clock = [2000.0]

    def live(self):
        return lc.LiveCode(self.root, now=lambda: self.clock[0])

    def test_folder_without_git_reports_what_is_new(self):
        save(os.path.join(self.root, "old.png"), "x")
        live = self.live()
        self.assertEqual(live.artifacts(["ada"], {}), [], "the first look only records")
        self.clock[0] = os.stat(os.path.join(self.root, "old.png")).st_mtime + 5
        save(os.path.join(self.root, "shots", "new.png"), "png")
        out = live.artifacts(["ada"], {"ada": {"state": "working", "text": "Saved shots/new.png"}})
        self.assertEqual([(f["path"], f["agent"], f["size"]) for f in out], [("shots/new.png", "ada", 3)])
        self.assertEqual(live.artifacts(["ada"], {}), [], "unchanged: not sent again")

    @unittest.skipUnless(HAS_GIT, "git is not installed")
    def test_git_reports_new_and_changed_artifacts(self):
        save(os.path.join(self.root, "logo.png"), "v1")
        save(os.path.join(self.root, "src", "index.html"), "<p>")
        git(self.root, "init", "-q", "-b", "main")
        git(self.root, "add", "-A"); git(self.root, "commit", "-qm", "init")
        wt = os.path.join(self.root, ".worktrees", "bo-ui")
        git(self.root, "worktree", "add", "-q", wt, "-b", "bo/ui")
        save(os.path.join(self.root, "report.pdf"), "%PDF")
        save(os.path.join(self.root, "src", "index.html"), "<p>changed")
        save(os.path.join(wt, "mockups", "home.html"), "<html>")
        live = lc.LiveCode(self.root)
        out = {f["path"]: f["agent"] for f in live.artifacts(["ada", "bo"], {})}
        self.assertEqual(out, {"report.pdf": "", ".worktrees/bo-ui/mockups/home.html": "bo"})   # code and committed files are left out
        self.assertEqual(live.artifacts(["ada", "bo"], {}), [])
        save(os.path.join(self.root, "logo.png"), "v2", bump=5)
        self.assertEqual([f["path"] for f in live.artifacts(["ada", "bo"], {})], ["logo.png"])


if __name__ == "__main__":
    unittest.main()
