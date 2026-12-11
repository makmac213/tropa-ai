#!/usr/bin/env python3
"""Live code: the file each agent is changing, for the Live code panel in the Team view.

The room watcher calls LiveCode.scan() every few seconds while an agent works. It reads the project's files on this
computer only (git status, or a walk of the folder when the project has no git). It uses no tokens.

Which agent changed a file:
  - a file in a git worktree whose branch is `<agent>/...` (or whose folder is `<agent>-...`) belongs to that agent;
  - a file in the main folder belongs to the working agent whose screen names it, or to the only agent that works.
Secret files (.env, keys, certificates) are never read. A line that looks like a secret is hidden.
"""
import difflib, os, re, subprocess, time

try:
    import secret_scan
    SECRET_LINE = [re.compile(p) for _, p in secret_scan.BLOCK + secret_scan.WARN]
    SECRET_FILE = secret_scan.SECRET_FILE
except Exception:   # keep the panel working without the scanner, but hide nothing less
    SECRET_LINE = [re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY"), re.compile(r"(?i)(api[_-]?key|secret|token|passw(or)?d)\s*[:=]")]
    SECRET_FILE = re.compile(r"(?:^|/)(?:\.env(?:\.[\w.-]+)?|id_(?:rsa|dsa|ecdsa|ed25519)|[^/]+\.(?:pem|key|p12|pfx|keystore|jks)|\.npmrc|\.pypirc)$")

HIDDEN_LINE = "••• hidden: this line looks like a secret"
SKIP_PARTS = {".git", "node_modules", "__pycache__", "dist", "build", "out", "target", "venv", ".venv", "env", "coverage", "vendor",
              ".next", ".nuxt", ".cache", ".agent_sync", "agents", "chatroom", "attachments", ".worktrees"}
SKIP_FILE = re.compile(r"(?:^|/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock|poetry\.lock|uv\.lock|Cargo\.lock|go\.sum|\.DS_Store)$|"
                       r"\.(?:png|jpe?g|gif|webp|ico|bmp|pdf|zip|gz|tgz|bz2|xz|7z|woff2?|ttf|otf|eot|mp[34]|mov|wav|wasm|so|dylib|dll|exe|bin|pyc|class|o|a|db|sqlite3?|lock|min\.js|map)$", re.I)
SECRETISH = re.compile(r"(?:^|/)(?:\.ssh|\.gnupg|\.aws|secrets?)(?:/|$)|(?:^|/)\.netrc$|(?:^|/)credentials[^/]*$", re.I)
# Artifacts: what the team makes for people to look at (screenshots, mockups, PDFs, slides, sheets, media), listed under
# "Files shared" in the chat. HTML and SVG count only outside source folders, where they are usually app code.
ARTIFACT = re.compile(r"\.(?:png|jpe?g|gif|webp|avif|pdf|docx|xlsx|pptx|csv|mp4|mov|webm|mp3|wav|zip)$", re.I)
ARTIFACT_PAGE = re.compile(r"\.(?:html?|svg)$", re.I)
SOURCE_PARTS = {"src", "app", "lib", "components", "pages", "public", "static", "assets", "templates", "styles", "views", "layouts",
                "test", "tests", "spec", "__tests__", "e2e", "fixtures", "node_modules", "vendor", "dist", "build", "out", "coverage"}
ARTIFACT_MAX = 25 * 1024 * 1024
ARTIFACT_DAYS = 3
MAX_BYTES = 512 * 1024
WINDOW = 40         # lines shown around a change
LINE_MAX = 240      # characters kept per line
WALK_MAX = 20000    # files looked at in a folder without git
KEEP = 80           # file contents kept to diff the next change against
FILES_SHOWN = 8     # files listed under the panel, per agent


def git(d, *args, timeout=10):
    try:
        r = subprocess.run(["git", "-C", d, *args], capture_output=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError):
        return None
    return r.stdout if r.returncode == 0 else None


def shown(rel):
    """True when a project file may be shown: not a secret, not a dependency or build output, not binary by name."""
    rel = rel.replace(os.sep, "/")
    if SECRET_FILE.search(rel) or SECRETISH.search(rel) or SKIP_FILE.search(rel):
        return False
    return not any(p in SKIP_PARTS for p in rel.split("/")[:-1])


def artifact(rel):
    """True when a project file is something made to be looked at, not code (see ARTIFACT)."""
    rel = rel.replace(os.sep, "/")
    if SECRET_FILE.search(rel) or SECRETISH.search(rel):
        return False
    parts = rel.split("/")
    if any(p.startswith(".") or p in ("agents", "chatroom", "attachments", ".agent_sync") for p in parts[:-1]) or parts[-1].startswith("."):
        return False
    if ARTIFACT.search(rel):
        return not any(p in ("node_modules", "vendor", "coverage", "__pycache__") for p in parts[:-1])
    return bool(ARTIFACT_PAGE.search(rel)) and not any(p.lower() in SOURCE_PARTS for p in parts[:-1])


def redact(line):
    for rx in SECRET_LINE:
        if rx.search(line):
            return HIDDEN_LINE
    return line[:LINE_MAX]


def read_text(p):
    """The file's lines, or None for a missing, large or binary file."""
    try:
        if os.path.getsize(p) > MAX_BYTES:
            return None
        with open(p, "rb") as f:
            raw = f.read(MAX_BYTES + 1)
    except OSError:
        return None
    if b"\0" in raw[:8192]:
        return None
    return raw.decode("utf-8", errors="replace").splitlines()


def change(old, new):
    """(first changed line, added line indexes in NEW, lines added, lines removed) between two versions of a file."""
    first, marks, add, rem = None, [], 0, 0
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, old, new, autojunk=False).get_opcodes():
        if tag == "equal":
            continue
        if first is None:
            first = j1
        marks.extend(range(j1, j2))
        add += j2 - j1
        rem += i2 - i1
    return first, marks, add, rem


class LiveCode:
    def __init__(self, root, now=time.time):
        self.root = os.path.realpath(root)
        self.now = now
        self.seen = {}          # folder -> {abs path: (mtime, size)}; a folder's first scan only records
        self.text = {}          # abs path -> lines, the version last seen
        self.files = {}         # agent -> {rel: {"path", "add", "del", "new", "at"}}
        self.last = {}          # agent -> payload of its latest change
        self.trees = ([], 0.0)  # ([(folder, owner, is_git)], when listed)

    # -- where agents edit --
    def worktrees(self, agents):
        """[(folder, owning agent or '', uses git)]: the main folder and each git worktree. Listed again every 15 s."""
        got, at = self.trees
        if got and self.now() - at < 15:
            return self.own(got, agents)
        out = git(self.root, "worktree", "list", "--porcelain")
        if out is None:
            got = [(self.root, "", False)]
        else:
            got, cur = [], {}
            for line in out.decode("utf-8", "replace").splitlines() + [""]:
                if line.startswith("worktree "):
                    cur = {"path": line[9:]}
                elif line.startswith("branch "):
                    cur["branch"] = line[7:].replace("refs/heads/", "", 1)
                elif not line and cur.get("path"):
                    got.append((os.path.realpath(cur["path"]), cur.get("branch", ""), True)); cur = {}
            if not any(p == self.root for p, _, _ in got):
                got.insert(0, (self.root, "", True))
        self.trees = (got, self.now())
        return self.own(got, agents)

    def own(self, trees, agents):
        low = {a.lower(): a for a in agents}
        res = []
        for path, branch, is_git in trees:
            owner = ""
            if path != self.root:
                head = branch.split("/", 1)[0].lower() if "/" in branch else ""
                base = os.path.basename(path).lower()
                owner = low.get(head) or next((low[k] for k in sorted(low, key=len, reverse=True) if base.startswith(k + "-") or base == k), "")
            res.append((path, owner, is_git))
        return res

    # -- what changed --
    def candidates(self, folder, is_git, keep=shown):
        """{abs path: (mtime, size)} of the files that may have changed: git status in a repo, else a walk of the folder.
        keep: which paths (relative to the folder) count."""
        found = {}
        if is_git:
            out = git(folder, "status", "--porcelain=v1", "-z", "--untracked-files=all")
            if out is None:
                return None
            parts = out.decode("utf-8", "replace").split("\0")
            i = 0
            while i < len(parts):
                e = parts[i]; i += 1
                if len(e) < 4:
                    continue
                if e[0] in "RC":
                    i += 1   # the old name of a rename follows
                if "D" in e[:2]:
                    continue
                rel = e[3:]
                if not keep(rel):
                    continue
                p = os.path.join(folder, rel)
                try:
                    st = os.stat(p)
                except OSError:
                    continue
                found[p] = (st.st_mtime, st.st_size)
                if len(found) >= 2000:
                    break
            return found
        n = 0
        for cur, dirs, files in os.walk(folder):
            dirs[:] = [d for d in dirs if not d.startswith(".") and d not in SKIP_PARTS]
            for f in files:
                n += 1
                if n > WALK_MAX:
                    return found
                p = os.path.join(cur, f)
                if not keep(os.path.relpath(p, folder)):
                    continue
                try:
                    st = os.stat(p)
                except OSError:
                    continue
                found[p] = (st.st_mtime, st.st_size)
        return found

    def old_version(self, folder, p, is_git):
        """The version to compare a changed file with: the one seen last, else the committed one, else nothing (a new file)."""
        if p in self.text:
            return self.text[p], False
        if is_git:
            rel = os.path.relpath(p, folder).replace(os.sep, "/")
            out = git(folder, "show", f"HEAD:{rel}")
            if out is not None and b"\0" not in out[:8192]:
                return out.decode("utf-8", "replace").splitlines(), False
        return [], True

    def remember(self, p, lines):
        self.text.pop(p, None)
        self.text[p] = lines
        while len(self.text) > KEEP:
            self.text.pop(next(iter(self.text)))

    # -- who changed it --
    @staticmethod
    def guess(rel, working, screens, owned):
        """The agent that changed a file in the shared folder: its screen names the file, or it is the only one working."""
        base = rel.rsplit("/", 1)[-1]
        named = [a for a in working if rel in screens.get(a, "") or re.search(r"(?<![\w.-])" + re.escape(base) + r"(?![\w-])", screens.get(a, ""))]
        if len(named) == 1:
            return named[0]
        if named:
            return next((a for a in named if rel in screens.get(a, "")), named[0])
        free = [a for a in working if a not in owned]
        return free[0] if len(free) == 1 else ""

    # -- one pass --
    def scan(self, agents, panes):
        """{agent: payload} for the agents with a new change since the last scan. panes: the watcher's {agent: {"text", "state"}}."""
        working = [a for a in agents if (panes.get(a) or {}).get("state") in ("working", "approval")]
        screens = {a: (panes.get(a) or {}).get("text", "") for a in agents}
        trees = self.worktrees(agents)
        owned = {o for _, o, _ in trees if o}
        out = {}
        for folder, owner, is_git in trees:
            now = self.candidates(folder, is_git)
            if now is None:
                continue
            before = self.seen.get(folder)
            self.seen[folder] = now
            if before is None:   # first look at this folder: only record what is there
                continue
            changed = sorted((p for p, st in now.items() if before.get(p) != st), key=lambda p: now[p][0])
            for p in changed[-6:]:
                rel = os.path.relpath(p, self.root).replace(os.sep, "/")
                in_tree = os.path.relpath(p, folder).replace(os.sep, "/")
                who = owner or self.guess(in_tree, working, screens, owned)
                if not who:
                    continue
                lines = read_text(p)
                if lines is None:
                    continue
                old, new_file = self.old_version(folder, p, is_git)
                self.remember(p, lines)
                if new_file and p in before:   # an existing file seen for the first time: show it, mark nothing yet
                    first, marks, add, rem, new_file = 0, [], 0, 0, False
                else:
                    first, marks, add, rem = change(old, lines)
                if first is None:
                    continue
                payload = self.payload(who, rel, lines, first, marks, add, rem, new_file)
                out[who] = payload
        return out

    def payload(self, who, rel, lines, first, marks, add, rem, new_file):
        at = int(self.now() * 1000)
        files = self.files.setdefault(who, {})
        f = files.pop(rel, None) or {"path": rel, "add": 0, "del": 0, "new": new_file}
        f["add"] += add; f["del"] += rem; f["at"] = at
        files[rel] = f
        while len(files) > FILES_SHOWN:
            files.pop(next(iter(files)))
        start = max(0, min(first - 8, len(lines) - WINDOW))
        shown_lines = lines[start:start + WINDOW]
        p = {"file": rel, "at": at, "start": start + 1, "total": len(lines), "new": f["new"],
             "lines": [redact(l) for l in shown_lines],
             "marks": [m - start for m in marks if start <= m < start + WINDOW],
             "add": add, "del": rem,
             "files": [dict(x) for x in reversed(list(files.values()))]}
        self.last[who] = p
        return p

    def artifacts(self, agents, panes):
        """[{path, mtime, size, agent}] of the artifacts the team made or changed: with git, the new or changed ones
        (git status) from the last few days; without git, the ones changed since the first scan. agent: who made it,
        or '' when that is not clear. The server keeps one entry per path and asks for the bytes again on a change."""
        working = [a for a in agents if (panes.get(a) or {}).get("state") in ("working", "approval")]
        screens = {a: (panes.get(a) or {}).get("text", "") for a in agents}
        trees = self.worktrees(agents)
        owned = {o for _, o, _ in trees if o}
        seen = getattr(self, "art_seen", None)
        first = seen is None
        if first:
            seen = self.art_seen = {}
        now, out = self.now(), []
        for folder, owner, is_git in trees:
            found = self.candidates(folder, is_git, keep=artifact)
            if found is None:
                continue
            for p, (mtime, size) in found.items():
                if size > ARTIFACT_MAX or size == 0:
                    continue
                before = seen.get(p)
                seen[p] = (mtime, size)
                if before == (mtime, size) or (not is_git and (first or before is None and now - mtime > 60)):
                    continue   # unchanged, or (no git) there before the team started
                if is_git and now - mtime > ARTIFACT_DAYS * 86400:
                    continue
                rel = os.path.relpath(p, self.root).replace(os.sep, "/")
                if rel.startswith("../"):
                    continue
                who = owner or self.guess(os.path.relpath(p, folder).replace(os.sep, "/"), working, screens, owned)
                out.append({"path": rel, "mtime": int(mtime * 1000), "size": size, "agent": who})
        out.sort(key=lambda f: f["mtime"], reverse=True)
        return out[:20]

    def forget(self, agents):
        for a in list(self.last):
            if a not in agents:
                self.last.pop(a, None); self.files.pop(a, None)
