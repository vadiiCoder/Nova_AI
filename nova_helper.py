#!/usr/bin/env python3
"""
Nova Desktop Helper
-------------------
Lets the Nova web app open folders, create folders, open apps and close apps on THIS computer.
Listens only on 127.0.0.1 (your own PC). Uses only Python's built-in libraries.

Run:  python nova_helper.py   (keep this window open while you use Nova)
"""
import json
import os
import platform
import re
import shutil
import subprocess
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path

HOST, PORT = "127.0.0.1", 8765
ALLOWED_ORIGINS = ("http://localhost", "http://127.0.0.1")   # your own PC
ALLOWED_SUFFIXES = (".github.io",)                           # your Nova site on GitHub Pages
OS = platform.system()
HOME = Path.home()
KNOWN = {"downloads": "Downloads", "desktop": "Desktop", "documents": "Documents",
         "pictures": "Pictures", "music": "Music", "videos": "Videos"}


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def resolve(name):
    key = name.strip().lower()
    if key in KNOWN:
        return HOME / KNOWN[key]
    return Path(name.strip()).expanduser()


def open_path(p):
    if OS == "Windows":
        os.startfile(str(p))
    elif OS == "Darwin":
        subprocess.Popen(["open", str(p)])
    else:
        subprocess.Popen(["xdg-open", str(p)])


# ----- Finding apps on Windows: Start Menu shortcuts, PATH, then Windows' own launcher -----
START_DIRS = [
    Path(os.environ.get("APPDATA", "")) / "Microsoft" / "Windows" / "Start Menu" / "Programs",
    Path(os.environ.get("PROGRAMDATA", "")) / "Microsoft" / "Windows" / "Start Menu" / "Programs",
]


def find_shortcut(name):
    q = norm(name)
    best = None
    for d in START_DIRS:
        if not d.exists():
            continue
        for lnk in d.rglob("*.lnk"):
            stem = norm(lnk.stem)
            if q and (q == stem or q in stem):
                if best is None or len(stem) < len(norm(best.stem)):
                    best = lnk
    return best


def open_app(name):
    if OS == "Windows":
        lnk = find_shortcut(name)
        if lnk:
            os.startfile(str(lnk))
            return f"Opened {lnk.stem}"
        exe = shutil.which(name) or shutil.which(name + ".exe")
        if exe:
            subprocess.Popen([exe])
            return f"Opened {Path(exe).stem}"
        subprocess.Popen(f'start "" "{name}"', shell=True)
        return f"Trying to open {name}…"
    if OS == "Darwin":
        r = subprocess.run(["open", "-a", name], capture_output=True, text=True)
        return f"Opened {name}" if r.returncode == 0 else f"Couldn't find an app called {name}."
    exe = shutil.which(name)
    if exe:
        subprocess.Popen([exe])
        return f"Opened {name}"
    return f"Couldn't find an app called {name}."


def close_app(name):
    q = norm(name)
    if OS == "Windows":
        out = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True, text=True).stdout
        images = set()
        for line in out.splitlines():
            if line.startswith('"'):
                image = line.split('","')[0].strip('"')
                if q and q in norm(Path(image).stem):
                    images.add(image)
        if not images:
            return f"{name} doesn't seem to be running."
        for image in images:
            subprocess.run(["taskkill", "/IM", image, "/F"], capture_output=True)
        return "Closed " + ", ".join(sorted(images))
    if OS == "Darwin":
        r = subprocess.run(["osascript", "-e", f'quit app "{name}"'], capture_output=True, text=True)
        return f"Closed {name}" if r.returncode == 0 else f"Couldn't close {name}."
    r = subprocess.run(["pkill", "-f", name], capture_output=True, text=True)
    return f"Closed {name}" if r.returncode == 0 else f"Couldn't find {name} running."


class Handler(BaseHTTPRequestHandler):
    def _origin_ok(self):
        origin = self.headers.get("Origin", "")
        if not origin:
            return True
        host = origin.split("://", 1)[-1].split("/")[0].split(":")[0]
        return origin.startswith(ALLOWED_ORIGINS) or host.endswith(ALLOWED_SUFFIXES)

    def _cors(self):
        origin = self.headers.get("Origin", "")
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if not self._origin_ok():
            return self._json(403, {"message": "Origin not allowed"})
        if self.path == "/ping":
            return self._json(200, {"message": "Desktop helper is connected ✅"})
        self._json(404, {"message": "Not found"})

    def do_POST(self):
        if not self._origin_ok():
            return self._json(403, {"message": "Origin not allowed"})
        length = int(self.headers.get("Content-Length", 0) or 0)
        try:
            data = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self._json(400, {"message": "Bad request"})
        name = (data.get("name") or "").strip()
        try:
            if self.path == "/open-folder":
                p = resolve(name)
                if p.is_dir():
                    open_path(p)
                    msg = f"Opened folder {p}"
                else:
                    msg = f"Folder not found: {p}"
            elif self.path == "/create-folder":
                base = resolve(data.get("location") or "Desktop")
                p = base / name
                p.mkdir(parents=True, exist_ok=True)
                msg = f"Created folder {p}"
            elif self.path == "/open-app":
                msg = open_app(name)
            elif self.path == "/close-app":
                msg = close_app(name)
            else:
                msg = "Unknown action."
        except Exception as e:
            msg = f"Error: {e}"
        self._json(200, {"message": msg})

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print(f"Nova Desktop Helper running at http://{HOST}:{PORT}")
    print("Keep this window open while you use Nova. Press Ctrl+C to stop.")
    HTTPServer((HOST, PORT), Handler).serve_forever()
