"""Talking to the TropaAI chat server: its key and one JSON request helper.

The watcher, the cloud agent bridge and the host helper all use this module, so the key is read in one place.
The key (~/.tropa/secret-<port>.key, made by `tropa start`) goes with every request as X-Tropa-Key.
Agents never get it, so they cannot act as the human or pose as these programs.
"""
import json
import os
import urllib.error
import urllib.parse
import urllib.request


def tropa_key(server):
    """The key of the server at this URL: $TROPA_SECRET, else ~/.tropa/secret-<port>.key ($TROPA_STATE moves ~/.tropa), else ''."""
    if os.environ.get("TROPA_SECRET"):
        return os.environ["TROPA_SECRET"].strip()
    port = urllib.parse.urlparse(server).port or 80
    base = os.environ.get("TROPA_STATE") or os.path.join(os.path.expanduser("~"), ".tropa")
    try:
        with open(os.path.join(base, "secret-%d.key" % port)) as f:
            return f.read().strip()
    except OSError:
        return ""


def headers(server, content_type="application/json"):
    return {"Content-Type": content_type, "X-Tropa-Key": tropa_key(server)}


def request(server, path, body=None, timeout=10, method=None):
    """Send JSON to <server>/api<path> (POST with a body, GET without) and return the decoded answer.
    An HTTP error raises RuntimeError with the server's own error message when it gives one."""
    req = urllib.request.Request(server + "/api" + path,
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers=headers(server),
                                 method=method or ("POST" if body is not None else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode() or "null")
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode()).get("error")
        except Exception:
            msg = None
        raise RuntimeError(msg or f"HTTP {e.code}") from None
