#!/usr/bin/env python3
"""
Nova Desktop Helper
Lets the Nova web app open folders, create folders, open apps and close apps on THIS computer,
and fetch YouTube transcripts. Listens only on 127.0.0.1 (your PC). Built-in Python libraries only,
except the optional transcript tool (pip install youtube-transcript-api).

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
ALLOWED_ORIGINS = ("http://localhost", "http://127.0.0.1")
ALLOWED_SUFFIXES = (".github.io",)
OS = platform.system()
HOME = Path.home()
KNOWN = {"downloads": "Downloads", "desktop": "Desktop", "documents": "Documents",
         "pictures": "Pictures", "music": "Music", "videos": "Videos"}
_APPS = None  # cache of apps Windows knows about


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


def windows_apps():
    """Every app in the Start menu (classic programs AND Store apps like Calculator)."""
    global _APPS
    if _APPS is None:
        out = subprocess.run(
            ["powershell", "-NoProfile", "-Command", "Get-StartApps | ConvertTo-Json -Compress"],
            capture_output=True, text=True).stdout.strip()
        try:
            data = json.loads(out) if out else []
        except json.JSONDecodeError:
            data = []
        if isinstance(data, dict):
            data = [data]
        _APPS = [(a.get("Name", ""), a.get("AppID", "")) for a in data if a.get("Name")]
    return _APPS


def find_app(name):
    q = norm(name)
    best = None
    for app_name, app_id in windows_apps():
        n = norm(app_name)
        if not n:
            continue
        if q == n or q in n or (n in q and len(n) >= 4):
            if best is None or len(n) < len(norm(best[0])):
                best = (app_name, app_id)
    return best


def open_app(name):
    if OS == "Windows":
        found = find_app(name)
        if found:
            app_name, app_id = found
            if app_id.lower().endswith(".exe") or "\\" in app_id:
                os.startfile(app_id)
            else:
                subprocess.Popen(["explorer.exe", f"shell:AppsFolder\\{app_id}"])
            return f"Opened {app_name}"
        exe = shutil.which(name) or shutil.which(name + ".exe")
        if exe:
            subprocess.Popen([exe])
            return f"Opened {Path(exe).stem}"
        return f"I couldn't find an app called {name}. Say 'list apps' to see the names I know."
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


def get_transcript(video_id):
    try:
        from youtube_transcript_api import YouTubeTranscriptApi
    except ImportError:
        return None, ("Transcripts need one small tool. Open Command Prompt and run: "
                      "pip install youtube-transcript-api  (then restart nova_helper.py)")
    try:
        api = YouTubeTranscriptApi()
        if hasattr(api, "fetch"):
            text = " ".join(s.text for s in api.fetch(video_id))
        else:
            text = " ".join(s["text"] for s in YouTubeTranscriptApi.get_transcript(video_id))
        return text, f"Transcript ready ({len(text.split())} words)."
    except Exception as e:
        return None, f"No captions found for this video ({e.__class__.__name__}). Try another video."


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
        text = None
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
            elif self.path == "/list-apps":
                names = sorted({n for n, _ in windows_apps()}) if OS == "Windows" else []
                msg = ("Apps I can open: " + ", ".join(names[:120])) if names else "App list is only available on Windows."
            elif self.path == "/transcript":
                vid = data.get("id", "")
                if not re.fullmatch(r"[\w-]{11}", vid):
                    msg = "That isn't a valid YouTube video."
                else:
                    text, msg = get_transcript(vid)
            else:
                msg = "Unknown action."
        except Exception as e:
            msg = f"Error: {e}"
        self._json(200, {"message": msg, "text": text or ""})

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print(f"Nova Desktop Helper running at http://{HOST}:{PORT}")
    print("Keep this window open while you use Nova. Press Ctrl+C to stop.")
    HTTPServer((HOST, PORT), Handler).serve_forever()
