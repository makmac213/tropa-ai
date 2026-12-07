"""Connect the Claude Desktop app to a project room, so nobody has to edit its JSON config by hand.

Claude Desktop starts local (stdio) MCP servers from claude_desktop_config.json; TropaAI's server speaks HTTP, so the
entry runs the mcp-remote bridge with the Node.js this computer already has (the one tropa runs on):
  - Windows (TropaAI in WSL): Claude Desktop runs `wsl.exe`, which starts the bridge inside Linux. No Node on Windows.
  - macOS: the bridge runs with an absolute path to npx, since apps started from the Dock do not get your shell's PATH.
Each room gets its own entry, "tropa-<project>", next to whatever servers are already there (they are never touched).
The file is backed up before every change (claude_desktop_config.json.tropa-backup) and is not written if it is not valid JSON.
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.parse

PREFIX = "tropa-"
NAME_RE = re.compile(r"^[A-Za-z0-9._-]{1,40}$")
CONFIG = "claude_desktop_config.json"


def _slug(s):
    return re.sub(r"[^a-z0-9-]+", "-", str(s or "").lower()).strip("-")[:60]


def _win_env(name):
    """A Windows environment variable (APPDATA, LOCALAPPDATA) as a Linux path, from inside WSL."""
    if not shutil.which("cmd.exe"):
        return None
    try:   # cwd on a Windows drive: cmd.exe warns about (and ignores) a \\wsl$ working folder
        cwd = "/mnt/c" if os.path.isdir("/mnt/c") else None
        r = subprocess.run(["cmd.exe", "/d", "/c", f"echo %{name}%"], capture_output=True, text=True, timeout=15, cwd=cwd)
        win = r.stdout.strip().splitlines()[-1].strip() if r.stdout.strip() else ""
        if not win or win == f"%{name}%":
            return None
        p = subprocess.run(["wslpath", "-u", win], capture_output=True, text=True, timeout=10).stdout.strip()
        return p or None
    except (OSError, subprocess.SubprocessError, IndexError):
        return None


def platform():
    if sys.platform == "darwin":
        return "mac"
    if os.environ.get("WSL_DISTRO_NAME"):
        return "windows"
    return None


def config_dirs():
    """Claude Desktop's settings folders that exist on this computer, most specific first.
    The Microsoft Store (MSIX) version keeps its own copy under LocalAppData\\Packages\\Claude_*, which wins over AppData."""
    p = platform()
    if p == "mac":
        d = os.path.expanduser("~/Library/Application Support/Claude")
        return [d] if os.path.isdir(d) else []
    if p == "windows":
        out = []
        local = _win_env("LOCALAPPDATA")
        if local:
            out += [d for d in sorted(glob.glob(os.path.join(local, "Packages", "Claude_*", "LocalCache", "Roaming", "Claude"))) if os.path.isdir(d)]
        roaming = _win_env("APPDATA")
        if roaming and os.path.isdir(os.path.join(roaming, "Claude")):
            out.append(os.path.join(roaming, "Claude"))
        return out
    return []


def _targets():
    """The config files to change: every existing one (a Store install may have two), else a new one in the first folder."""
    dirs = config_dirs()
    have = [os.path.join(d, CONFIG) for d in dirs if os.path.isfile(os.path.join(d, CONFIG))]
    return have or [os.path.join(d, CONFIG) for d in dirs[:1]]


def _read(path):
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8-sig") as f:   # a file saved by Notepad may start with a BOM
        text = f.read()
    if not text.strip():
        return {}
    try:
        data = json.loads(text)
    except ValueError as e:
        raise ValueError(f"Claude Desktop's settings file is not valid JSON, so it was left alone ({e}). "
                         f"Fix or delete it, then try again: {shown(path)}") from None
    if not isinstance(data, dict) or not isinstance(data.get("mcpServers", {}), dict):
        raise ValueError(f"Claude Desktop's settings file has an unexpected shape, so it was left alone: {shown(path)}")
    return data


def _write(path, data):
    if os.path.exists(path):
        shutil.copyfile(path, path + ".tropa-backup")
    tmp = path + ".tropa-tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, path)


def shown(path):
    """The path the way you'd find it on your computer (C:\\Users\\… on Windows)."""
    if platform() == "windows":
        try:
            return subprocess.run(["wslpath", "-w", path], capture_output=True, text=True, timeout=10).stdout.strip() or path
        except (OSError, subprocess.SubprocessError):
            return path
    return path.replace(os.path.expanduser("~"), "~", 1)


def mcp_url(server, project, agent):
    q = urllib.parse.urlencode({"agent": agent, "project": project})
    return f"{server.rstrip('/')}/mcp?{q}"


def entry(server, project, agent):
    """The mcpServers entry for this room."""
    npx = shutil.which("npx")
    if not npx:
        raise ValueError("Node.js's npx was not found on this computer, and the Claude Desktop link needs it. Reinstall TropaAI (it adds Node.js), then try again.")
    node_bin = os.path.dirname(shutil.which("node") or npx)
    path = f"{node_bin}:/usr/local/bin:/usr/bin:/bin"
    url = mcp_url(server, project, agent)
    if platform() == "windows":
        args = ["--exec", "/usr/bin/env", f"PATH={path}", "npx", "-y", "mcp-remote", url]
        distro = os.environ.get("WSL_DISTRO_NAME")
        return {"command": "wsl.exe", "args": (["-d", distro] if distro else []) + args}
    return {"command": npx, "args": ["-y", "mcp-remote", url], "env": {"PATH": path}}


def _key(project):
    return PREFIX + _slug(project)


def status(project=None):
    """Is Claude Desktop here, and which rooms is it connected to?"""
    p = platform()
    res = {"ok": True, "platform": p or "", "installed": False, "connected": [], "files": []}
    if not p:
        res["note"] = "Claude Desktop runs on Windows and macOS. On this computer, connect another app with the address below."
        return res
    targets = _targets()
    res["installed"] = bool(targets)
    res["files"] = [shown(t) for t in targets]
    for t in targets:
        try:
            servers = _read(t).get("mcpServers", {})
        except (OSError, ValueError) as e:
            res["error"] = str(e)
            continue
        for k, v in servers.items():
            if not k.startswith(PREFIX):
                continue
            url = " ".join(str(a) for a in (v or {}).get("args", []))
            m = re.search(r"[?&]agent=([^&\s]+)", url)
            item = {"project": k[len(PREFIX):], "agent": urllib.parse.unquote(m.group(1)) if m else ""}
            if item not in res["connected"]:
                res["connected"].append(item)
    if project is not None:
        mine = [c for c in res["connected"] if c["project"] == _slug(project)]
        res["agent"] = mine[0]["agent"] if mine else ""
    return res


def connect(server, project, agent):
    if not platform():
        raise ValueError("Claude Desktop runs on Windows and macOS, not on this computer.")
    agent = str(agent or "").strip().lstrip("@")
    if not NAME_RE.match(agent):
        raise ValueError("Pick a name of letters, numbers, dots, dashes or underscores (up to 40), e.g. maria-desktop.")
    targets = _targets()
    if not targets:
        raise ValueError("Claude Desktop does not seem to be installed for this Windows user. Install it from claude.ai/download, open it once, then try again."
                         if platform() == "windows" else
                         "Claude Desktop does not seem to be installed. Install it from claude.ai/download, open it once, then try again.")
    e = entry(server, project, agent)
    datas = [_read(t) for t in targets]   # check every file before changing any
    for t, data in zip(targets, datas):
        data.setdefault("mcpServers", {})[_key(project)] = e
        _write(t, data)
    return {"ok": True, "agent": agent, "files": [shown(t) for t in targets], "entry": _key(project)}


def disconnect(project):
    removed = []
    for t in _targets():
        if not os.path.exists(t):
            continue
        data = _read(t)
        if _key(project) in data.get("mcpServers", {}):
            del data["mcpServers"][_key(project)]
            _write(t, data)
            removed.append(shown(t))
    return {"ok": True, "removed": bool(removed), "files": removed}
