#!/usr/bin/env python3
"""
Nova Desktop Helper
-------------------
Lets the Nova web app open/create folders and open/close apps on THIS computer.
It only listens on 127.0.0.1 (your own PC) and uses only Python's built-in libraries.

Run:  python nova_helper.py      (Windows: double-click nova_helper.pyw or run in terminal)
Keep the window open while you use Nova. Press Ctrl+C to stop.
"""
import json
import os
import platform
import subprocess
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path

HOST, PORT = "127.0.0.1", 8765
# Websites allowed to talk to this helper. Add your own site address if it is different.
ALLOWED_ORIGINS = ("http://localhost", "http://127.0.0.1")   # your PC
ALLOWED_SUFFIXES = (".github.io",)  # sites hosted on GitHub Pages (your Nova site)
OS = platform.system()
HOME = Path.home()
KNOWN = {"downloads": "Downloads", "desktop": "Desktop", "documents": "Documents",
         "pictures": "Pictures", "music": "Music", "videos": "Videos"}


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


def open_app(name):
    if OS == "Windows":
        subprocess.Popen(f'start "" "{name}"', shell=True)
    elif OS == "Darwin":
        subprocess.Popen(["open", "-a", name])
    else:
        subprocess.Popen([name])


def close_app(name):
    if OS == "Windows":
        exe = name if name.lower().endswith(".exe") else name + ".exe"
        r = subprocess.run(["taskkill", "/IM", exe, "/F"], capture_output=True, text=True)
    elif OS == "Darwin":
        r = subprocess.run(["osascript", "-e", f'quit app "{name}"'], capture_output=True, text=True)
    else:
        r = subprocess.run(["pkill", "-f", name], capture_output=True, text=True)
    return r.returncode == 0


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
        data = json.loads(self.rfile.read(length) or b"{}")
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
                open_app(name)
                msg = f"Opening {name}…"
            elif self.path == "/close-app":
                ok = close_app(name)
                msg = f"Closed {name}" if ok else f"Couldn't find {name} running."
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
