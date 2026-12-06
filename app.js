/* ===================== Nova ===================== */
const $ = (id) => document.getElementById(id);
const LS = {
  geminiKey: "nova_gemini_key", model: "nova_gemini_model_v2", ytKey: "nova_yt_key",
  theme: "nova_theme", notes: "nova_notes", name: "nova_name", tasks: "nova_tasks",
  sessions: "nova_sessions", current: "nova_current", speak: "nova_speak_mode",
  focus: "nova_focus_settings"
};
const HELPER = "http://127.0.0.1:8765"; // Nova Desktop Helper on this PC
const YT_RE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/;
const SITES = {
  youtube: "https://www.youtube.com", google: "https://www.google.com",
  gmail: "https://mail.google.com", github: "https://github.com",
  spotify: "https://open.spotify.com", whatsapp: "https://web.whatsapp.com",
  chatgpt: "https://chatgpt.com", maps: "https://maps.google.com",
  wikipedia: "https://www.wikipedia.org"
};
const HELP_TEXT = [
  "Here's what I can do:",
  "• Chat about anything (needs your Gemini key)",
  "• Videos: paste a YouTube link, or say 'youtube lo-fi music'",
  "• Focus timer: 'start focus' (Pomodoro with music)",
  "• Chats: 'new chat' saves this one, 'chat history' shows saved chats, 'clear chat' deletes this one",
  "• Tasks: 'add task ...', 'show tasks', 'done task 1', 'delete task 1'",
  "• Notes: 'note buy milk', 'show notes'",
  "• Reminders: 'remind me in 10 minutes to stretch'",
  "• Math: 'what is 12*8' or 'calculate 25+17'",
  "• Fun: 'roll a dice', 'flip a coin', 'tell me a joke', 'random number 1 to 50'",
  "• Weather: 'weather' (asks for your location)",
  "• Websites: 'open YouTube', 'search best study apps'",
  "• Music: 🎵 to add songs, then 'play music', 'next', 'stop music'",
  "• Computer control (needs Desktop Helper): 'open folder Downloads', 'create folder Projects on desktop', 'open app Notepad', 'close app Spotify', 'check helper'",
  "• Stop talking: 'stop' or the red stop button"
].join("\n");

/* ---------- Icons (clean line icons) ---------- */
const ICONS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  volumeOff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/><polyline points="12 7 12 12 15 14"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  reset: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><polyline points="3 3 3 8 8 8"/>',
  skip: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
};
ICONS.settings = (() => {
  const pts = [], teeth = 8, cx = 12, cy = 12, ro = 9.5, ri = 7.5, step = (2 * Math.PI) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    [[ri, a - step * 0.3], [ro, a - step * 0.15], [ro, a + step * 0.15], [ri, a + step * 0.3]]
      .forEach(([r, t]) => pts.push((cx + r * Math.cos(t)).toFixed(2) + " " + (cy + r * Math.sin(t)).toFixed(2)));
  }
  return `<path d="M${pts.join(" L")} Z"/><circle cx="12" cy="12" r="3"/>`;
})();
ICONS.headphones = '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-7h3z"/><path d="M3 19a2 2 0 0 0 2 2h1v-7H3z"/>';
ICONS.paperclip = '<path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>';
ICONS.download = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>';
function icon(name) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

/* ---------- Avatar: "Nova", an original animated character ---------- */
const AVATAR_SVG = `
<svg class="avatar-svg" viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe4d6"/><stop offset="1" stop-color="#ffc9ad"/></linearGradient>
    <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b6bff"/><stop offset="1" stop-color="#3b1f8f"/></linearGradient>
    <linearGradient id="outfitG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="252" rx="54" ry="7" fill="rgba(0,0,0,.25)"/>
  <g class="body">
    <path class="hair-back" d="M52 92 Q44 178 60 206 L140 206 Q156 178 148 92 Z" fill="url(#hairG)"/>
    <g class="arm left"><rect x="50" y="146" width="20" height="66" rx="10" fill="url(#outfitG)"/></g>
    <g class="arm right"><rect x="130" y="146" width="20" height="66" rx="10" fill="url(#outfitG)"/></g>
    <rect x="72" y="200" width="22" height="44" rx="9" fill="#1e1b4b"/>
    <rect x="106" y="200" width="22" height="44" rx="9" fill="#1e1b4b"/>
    <path d="M70 140 Q100 128 130 140 L137 212 Q100 222 63 212 Z" fill="url(#outfitG)"/>
    <path d="M92 136 L100 150 L108 136" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <g class="head">
      <ellipse cx="100" cy="94" rx="50" ry="52" fill="url(#skinG)"/>
      <path d="M48 96 Q44 58 70 46 Q50 72 58 112 Z" fill="url(#hairG)"/>
      <path d="M152 96 Q156 58 130 46 Q150 72 142 112 Z" fill="url(#hairG)"/>
      <path d="M50 92 Q48 40 100 40 Q152 40 150 92 Q132 64 104 70 Q80 64 62 80 Q56 84 50 92 Z" fill="url(#hairG)"/>
      <path d="M92 44 Q96 60 88 66" fill="none" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <g class="eyes">
        <g class="eye"><ellipse cx="80" cy="100" rx="7.5" ry="10" fill="#1e1b4b"/><circle cx="83" cy="95" r="3" fill="#fff"/><circle cx="77" cy="104" r="1.4" fill="#fff" opacity=".8"/></g>
        <g class="eye"><ellipse cx="120" cy="100" rx="7.5" ry="10" fill="#1e1b4b"/><circle cx="123" cy="95" r="3" fill="#fff"/><circle cx="117" cy="104" r="1.4" fill="#fff" opacity=".8"/></g>
      </g>
      <ellipse cx="70" cy="116" rx="7" ry="4" fill="#fb7185" opacity=".45"/>
      <ellipse cx="130" cy="116" rx="7" ry="4" fill="#fb7185" opacity=".45"/>
      <ellipse class="mouth" cx="100" cy="123" rx="6" ry="2.6" fill="#be123c"/>
    </g>
    <text class="zz" x="146" y="44" font-size="20" font-weight="800" fill="#a5b4fc">z</text>
    <text class="zz" x="160" y="28" font-size="15" font-weight="800" fill="#a5b4fc">z</text>
  </g>
</svg>`;
function mountAvatars() {
  document.querySelectorAll(".avatar-slot").forEach((el) => (el.innerHTML = AVATAR_SVG));
}
const setState = (name, on = true) => document.body.classList.toggle(name, on);

// Avatar goes to sleep after 3 minutes of no activity; any touch or key wakes it.
let sleepTimer;
function wake() {
  setState("sleep", false);
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => setState("sleep", true), 3 * 60 * 1000);
}
["keydown", "pointerdown", "touchstart"].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));

// Occasionally wave, like an idle game character.
setInterval(() => {
  if (document.body.classList.contains("sleep")) return;
  document.querySelectorAll(".avatar-svg").forEach((s) => {
    s.classList.add("wave");
    setTimeout(() => s.classList.remove("wave"), 1400);
  });
}, 20000);

function happyFor(ms = 2500) {
  setState("happy", true);
  setTimeout(() => setState("happy", false), ms);
}

/* ---------- Status & speech ---------- */
function setStatus(s) { $("status").textContent = s; }
let statusTimer;
function flashStatus(msg) {
  setStatus(msg);
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => setStatus("Ready"), 2000);
}

// Speak modes: "voice" = only answer to my microphone (default), "all" = read everything, "off" = silent
let speakMode = localStorage.getItem(LS.speak) || "voice";
const SPEAK_LABEL = { voice: "Voice replies only", all: "Read all replies", off: "Voice off" };
function paintSpeakBtn() {
  $("speakBtn").innerHTML = icon(speakMode === "off" ? "volumeOff" : "volume");
  $("speakBtn").title = SPEAK_LABEL[speakMode] + " (tap to change)";
}
$("speakBtn").onclick = () => {
  speakMode = { voice: "all", all: "off", off: "voice" }[speakMode];
  localStorage.setItem(LS.speak, speakMode);
  paintSpeakBtn();
  flashStatus(SPEAK_LABEL[speakMode]);
  if (speakMode === "off") stopSpeaking();
};

// Keep spoken replies short so Nova doesn't read essays aloud.
function shortForSpeech(text) {
  const clean = text.replace(/https?:\S+/g, "").replace(/[*#•]/g, "").trim();
  if (clean.length <= 220) return clean;
  const cut = clean.slice(0, 220);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 60 ? cut.slice(0, end + 1) : cut;
}
function speak(text, fromVoice = false) {
  if (!("speechSynthesis" in window)) return;
  if (speakMode === "off" || (speakMode === "voice" && !fromVoice)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(shortForSpeech(text));
  u.rate = 1.05;
  u.onstart = () => { setState("talking", true); $("stopSpeakBtn").classList.remove("hidden"); };
  u.onend = u.onerror = () => { setState("talking", false); $("stopSpeakBtn").classList.add("hidden"); };
  speechSynthesis.speak(u);
}
function stopSpeaking() {
  stopReading();
  speechSynthesis.cancel();
  setState("talking", false);
  $("stopSpeakBtn").classList.add("hidden");
}
$("stopSpeakBtn").onclick = stopSpeaking;

/* ---------- Voice input ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
let lastFromVoice = false;
if (SR) {
  rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.onstart = () => { $("micBtn").classList.add("listening"); setState("listening", true); flashStatus("Listening…"); };
  rec.onend = () => { $("micBtn").classList.remove("listening"); setState("listening", false); };
  rec.onresult = (e) => handleInput(e.results[0][0].transcript, true);
  rec.onerror = (e) => flashStatus("Mic: " + e.error);
} else {
  $("micBtn").disabled = true;
  $("micBtn").title = "Voice needs Chrome or Edge";
}
$("micBtn").onclick = () => {
  if (!rec) return;
  try { rec.start(); } catch { rec.stop(); }
};

/* ---------- Chat (saved automatically) ---------- */
let chat = []; // the chat you are looking at (always starts empty)
let pending = JSON.parse(localStorage.getItem(LS.current) || "[]"); // unfinished chat from last visit // {role:'user'|'bot', text} or {role:'bot', video:{id,title}}
const saveCurrent = () => localStorage.setItem(LS.current, JSON.stringify(chat));
const scrollBottom = () => { const c = $("chat"); c.scrollTop = c.scrollHeight; };

function videoHTML(id, title) {
  const t = document.createElement("span");
  t.textContent = title ? title + " · " : "";
  return `<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` +
    `<div class="yt-foot">${t.outerHTML}<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Open on YouTube ↗</a></div>`;
}
function renderMsg(m) {
  const el = document.createElement("div");
  el.className = "msg " + (m.role === "user" ? "user" : "bot");
  if (m.video) { el.classList.add("video"); el.innerHTML = videoHTML(m.video.id, m.video.title); }
  else {
    el.textContent = m.text;
    if (m.role !== "user" && m.text && m.text.length > 20) {
      el.classList.add("has-speak");
      const b = document.createElement("button");
      b.className = "msg-speak";
      b.title = "Read aloud";
      b.innerHTML = icon("headphones");
      b.onclick = () => readAloud(m.text, "Reading reply");
      el.appendChild(b);
    }
  }
  $("msgs").appendChild(el);
  return el;
}
function renderAll() {
  $("msgs").innerHTML = "";
  chat.forEach(renderMsg);
  $("welcome").classList.toggle("hidden", chat.length > 0);
  paintResume();
  scrollBottom();
}
function paintResume() {
  const show = chat.length === 0 && pending.length > 0;
  $("resumeBox").classList.toggle("hidden", !show);
  if (show) {
    const first = pending.find((m) => m.role === "user" && m.text);
    $("resumeText").textContent = `Unfinished chat: "${first ? first.text.slice(0, 40) : "Chat"}" (${pending.length} messages)`;
  }
}
$("resumeContinue").onclick = () => { chat = pending; pending = []; saveCurrent(); renderAll(); };
$("resumeNew").onclick = () => { resolvePending(); renderAll(); flashStatus("New chat"); };
function addMsg(role, text) {
  chat.push({ role, text });
  saveCurrent();
  $("welcome").classList.add("hidden");
  const el = renderMsg({ role, text });
  scrollBottom();
  return el;
}
function addVideo(id, title = "") {
  chat.push({ role: "bot", video: { id, title } });
  saveCurrent();
  $("welcome").classList.add("hidden");
  renderMsg({ role: "bot", video: { id, title } });
  scrollBottom();
}
function typingBubble() {
  const el = document.createElement("div");
  el.className = "msg bot typing";
  el.innerHTML = "<span></span><span></span><span></span>";
  $("msgs").appendChild(el);
  scrollBottom();
  return el;
}

/* ---------- Chat history (new chat saves the old one) ---------- */
const getSessions = () => JSON.parse(localStorage.getItem(LS.sessions) || "[]");
const setSessions = (s) => localStorage.setItem(LS.sessions, JSON.stringify(s.slice(0, 50)));
function saveToHistory(msgs) {
  const real = msgs.filter((m) => m.text || m.video);
  if (!real.length) return false;
  const first = real.find((m) => m.role === "user" && m.text);
  const title = first ? first.text.slice(0, 48) : "Chat";
  setSessions([{ id: Date.now(), title, date: new Date().toLocaleString(), messages: real }, ...getSessions()]);
  return true;
}
function saveChatToHistory() { return saveToHistory(chat); }
// Moves an unfinished chat from the home screen into history (so nothing is lost).
function resolvePending() {
  if (pending.length) { saveToHistory(pending); pending = []; }
  localStorage.removeItem(LS.current);
}
function newChat() {
  const hadPending = pending.length > 0;
  resolvePending();
  const saved = saveChatToHistory() || hadPending;
  chat = [];
  saveCurrent();
  renderAll();
  return saved ? "✨ Saved your previous chat to history. Starting fresh!" : "✨ Started a new chat.";
}
function clearChat() {
  chat = [];
  saveCurrent();
  renderAll();
  return "🧹 Chat cleared (not saved).";
}
function openSession(id) {
  const s = getSessions().find((x) => x.id === id);
  if (!s) return;
  setSessions(getSessions().filter((x) => x.id !== id));
  resolvePending();
  if (chat.length) saveChatToHistory();
  chat = s.messages;
  saveCurrent();
  renderAll();
  closeModal("historyModal");
}
function deleteSession(id) {
  setSessions(getSessions().filter((x) => x.id !== id));
  renderHistory();
}
function renderHistory() {
  const list = $("historyList");
  list.innerHTML = "";
  const sessions = getSessions();
  if (!sessions.length) {
    list.innerHTML = '<div class="item"><span>No saved chats yet.</span></div>';
    return;
  }
  sessions.forEach((s) => {
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML = `<div style="min-width:0"><span class="t"></span><small></small></div><div class="actions"><button data-act="open" title="Open">${icon("check")}</button><button data-act="del" title="Delete">${icon("trash")}</button></div>`;
    row.querySelector(".t").textContent = s.title;
    row.querySelector("small").textContent = s.date;
    row.querySelector('[data-act="open"]').onclick = () => openSession(s.id);
    row.querySelector('[data-act="del"]').onclick = () => deleteSession(s.id);
    list.appendChild(row);
  });
}
$("newChatBtn").onclick = () => { flashStatus("New chat"); addMsg("bot", newChat()); };
$("historyBtn").onclick = () => { renderHistory(); openModal("historyModal"); };

/* ---------- Theme ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem(LS.theme, t);
  $("themeBtn").innerHTML = icon(t === "dark" ? "moon" : "sun");
}
applyTheme(localStorage.getItem(LS.theme) || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
$("themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

/* ---------- Modals ---------- */
function openModal(id) { $(id).classList.remove("hidden"); }
function closeModal(id) { $(id).classList.add("hidden"); if (id === "focusModal") stopFocusPlayer(); }
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => closeModal(b.dataset.close)));
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModal(m.id); }));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal").forEach((m) => { if (!m.classList.contains("hidden")) closeModal(m.id); });
    stopSpeaking();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("input").focus(); }
});

/* ---------- Settings ---------- */
$("settingsBtn").onclick = () => {
  $("apiKey").value = localStorage.getItem(LS.geminiKey) || "";
  $("ytKey").value = localStorage.getItem(LS.ytKey) || "";
  openModal("settingsModal");
};
$("saveSettings").onclick = () => {
  localStorage.setItem(LS.geminiKey, $("apiKey").value.trim());
  localStorage.setItem(LS.ytKey, $("ytKey").value.trim());
  closeModal("settingsModal");
  addMsg("bot", "Settings saved ✅");
};
$("checkHelperBtn").onclick = () => checkHelperStatus();

/* ---------- Music (your own songs) ---------- */
const audio = new Audio();
let tracks = [], current = -1;
audio.onended = () => playTrack(current + 1);
$("musicBtn").onclick = () => openModal("musicModal");
$("stopMusic").onclick = () => { audio.pause(); audio.currentTime = 0; };
$("musicFiles").onchange = (e) => {
  for (const f of e.target.files) tracks.push({ name: f.name, url: URL.createObjectURL(f) });
  renderPlaylist();
};
function renderPlaylist() {
  $("playlist").innerHTML = "";
  tracks.forEach((t, i) => {
    const li = document.createElement("li");
    li.textContent = t.name;
    if (i === current) li.classList.add("active");
    li.onclick = () => playTrack(i);
    $("playlist").appendChild(li);
  });
}
function playTrack(i) {
  if (!tracks.length) return "No music loaded yet. Tap 🎵 and add your songs first.";
  if (i < 0 || i >= tracks.length) i = 0;
  current = i;
  audio.src = tracks[i].url;
  audio.play();
  renderPlaylist();
  return "Playing " + tracks[i].name;
}

/* ---------- YouTube ---------- */
async function youtubeSearch(q) {
  const key = localStorage.getItem(LS.ytKey);
  if (!key) {
    addMsg("bot", "To search YouTube inside Nova, add a free YouTube Data API key in Settings (⚙️). You can also paste a YouTube link and I'll play it here.");
    openModal("settingsModal");
    return;
  }
  const dots = typingBubble();
  try {
    const url = "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=5&q=" +
      encodeURIComponent(q) + "&key=" + encodeURIComponent(key);
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || res.statusText);
    dots.remove();
    const box = addMsg("bot", `Results for "${q}". Tap one to play it here:`);
    const list = document.createElement("div");
    list.className = "yt-results";
    data.items.forEach((it) => {
      const btn = document.createElement("button");
      btn.className = "yt-item";
      const img = document.createElement("img");
      img.src = (it.snippet.thumbnails.medium || it.snippet.thumbnails.default).url;
      img.alt = "";
      const label = document.createElement("span");
      label.textContent = it.snippet.title;
      btn.append(img, label);
      btn.onclick = () => addVideo(it.id.videoId, it.snippet.title);
      list.appendChild(btn);
    });
    box.appendChild(list);
  } catch (err) {
    dots.remove();
    addMsg("bot", "⚠️ YouTube search failed: " + err.message);
  }
}
// Returns {id, title} from a link or a search (used by the focus player)
async function findVideo(q) {
  const link = q.match(YT_RE);
  if (link) return { id: link[1], title: "" };
  const key = localStorage.getItem(LS.ytKey);
  if (!key) throw new Error("Paste a YouTube link, or add a YouTube key in Settings to search.");
  const res = await fetch("https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=1&q=" +
    encodeURIComponent(q) + "&key=" + encodeURIComponent(key));
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || res.statusText);
  const it = data.items?.[0];
  if (!it) throw new Error("No video found for that search.");
  return { id: it.id.videoId, title: it.snippet.title };
}

/* ---------- Focus timer (Pomodoro) + focus music ---------- */
const RING_C = 2 * Math.PI * 52;
const getFocusCfg = () => JSON.parse(localStorage.getItem(LS.focus) || '{"focus":25,"break":5}');
const modeMinutes = (mode) => { const c = getFocusCfg(); return mode === "focus" ? c.focus : mode === "long" ? c.break * 3 : c.break; };
const pomo = { mode: "focus", left: getFocusCfg().focus * 60, running: false, endAt: 0, done: 0 };

function paintPomo() {
  const total = modeMinutes(pomo.mode) * 60 || 1;
  $("ringTime").textContent = String(Math.floor(pomo.left / 60)).padStart(2, "0") + ":" + String(pomo.left % 60).padStart(2, "0");
  $("ringMode").textContent = { focus: "Focus", short: "Short break", long: "Long break" }[pomo.mode];
  $("ringFg").style.strokeDasharray = RING_C;
  $("ringFg").style.strokeDashoffset = RING_C * (1 - Math.min(1, pomo.left / total));
  $("pomoStart").textContent = pomo.running ? "Pause" : "Start";
  $("pomoCount").textContent = "Sessions done: " + pomo.done;
  setState("focus", pomo.running && pomo.mode === "focus");
}
function pomoStart() {
  if (pomo.running) {
    pomo.left = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000));
    pomo.running = false;
  } else {
    if (pomo.left <= 0) pomo.left = modeMinutes(pomo.mode) * 60;
    pomo.endAt = Date.now() + pomo.left * 1000;
    pomo.running = true;
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
  }
  paintPomo();
}
function pomoNextMode() {
  if (pomo.mode === "focus") {
    pomo.done++;
    pomo.mode = pomo.done % 4 === 0 ? "long" : "short";
  } else {
    pomo.mode = "focus";
  }
  pomo.running = false;
  pomo.left = modeMinutes(pomo.mode) * 60;
  paintPomo();
}
function pomoFinished() {
  beep();
  const msg = pomo.mode === "focus"
    ? "Focus session done! Great work. Time for a break. 🎉"
    : "Break is over. Ready to focus?";
  pomoNextMode();
  addMsg("bot", msg);
  speak(msg, false);
  happyFor();
  if ("Notification" in window && Notification.permission === "granted") new Notification("Nova", { body: msg });
}
setInterval(() => {
  if (!pomo.running) return;
  pomo.left = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000));
  if (pomo.left <= 0) { pomo.running = false; pomoFinished(); }
  else paintPomo();
}, 500);

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; g.gain.value = 0.15;
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.18);
    });
  } catch {}
}
$("pomoStart").onclick = pomoStart;
$("pomoReset").onclick = () => { pomo.running = false; pomo.left = modeMinutes(pomo.mode) * 60; paintPomo(); };
$("pomoSkip").onclick = pomoNextMode;
$("focusMin").onchange = $("breakMin").onchange = () => {
  localStorage.setItem(LS.focus, JSON.stringify({ focus: +$("focusMin").value || 25, break: +$("breakMin").value || 5 }));
  if (!pomo.running) { pomo.left = modeMinutes(pomo.mode) * 60; paintPomo(); }
};
$("focusBtn").onclick = () => openFocus();

function openFocus() {
  const c = getFocusCfg();
  $("focusMin").value = c.focus;
  $("breakMin").value = c.break;
  paintPomo();
  openModal("focusModal");
}
function stopFocusPlayer() { $("focusPlayer").innerHTML = ""; }
async function playFocusMusic(q) {
  $("focusPlayer").innerHTML = "";
  try {
    const v = await findVideo(q);
    $("focusPlayer").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } catch (err) {
    addMsg("bot", "⚠️ " + err.message);
  }
}
$("focusPlay").onclick = () => {
  const q = $("focusQuery").value.trim();
  if (q) playFocusMusic(q);
};
$("focusQuery").addEventListener("keydown", (e) => { if (e.key === "Enter") $("focusPlay").click(); });

/* ---------- Tasks, notes, reminders ---------- */
const getTasks = () => JSON.parse(localStorage.getItem(LS.tasks) || "[]");
const setTasks = (t) => localStorage.setItem(LS.tasks, JSON.stringify(t));
const getNotes = () => JSON.parse(localStorage.getItem(LS.notes) || "[]");

function taskCommand(t, text) {
  let m;
  if ((m = text.match(/^add task\s+(.+)$/i))) {
    const list = getTasks();
    list.push({ t: m[1].trim(), done: false });
    setTasks(list);
    return `Added task ${list.length}: ${m[1].trim()}`;
  }
  if (/^(show|list) tasks$/.test(t)) {
    const list = getTasks();
    if (!list.length) return "You have no tasks. Say 'add task ...' to add one.";
    return list.map((x, i) => `${i + 1}. ${x.done ? "✅" : "⬜"} ${x.t}`).join("\n");
  }
  if ((m = t.match(/^(?:done|complete|finish) task\s+(\d+)$/))) {
    const list = getTasks();
    const i = +m[1] - 1;
    if (!list[i]) return "No task with that number.";
    list[i].done = true;
    setTasks(list);
    return `Nice! Marked "${list[i].t}" as done. 🎉`;
  }
  if ((m = t.match(/^(?:delete|remove) task\s+(\d+)$/))) {
    const list = getTasks();
    const i = +m[1] - 1;
    if (!list[i]) return "No task with that number.";
    const [gone] = list.splice(i, 1);
    setTasks(list);
    return `Deleted "${gone.t}".`;
  }
  return null;
}

function remind(minutesOrSeconds, unit, what) {
  const ms = minutesOrSeconds * (unit.startsWith("h") ? 3600000 : unit.startsWith("m") ? 60000 : 1000);
  setTimeout(() => {
    const msg = "⏰ Reminder: " + what;
    addMsg("bot", msg);
    speak(msg, false);
    if ("Notification" in window && Notification.permission === "granted") new Notification("Nova", { body: msg });
  }, ms);
}

/* ---------- Weather (free, no key) ---------- */
function getWeather() {
  if (!navigator.geolocation) return "Your browser can't share location, so I can't get the weather.";
  flashStatus("Getting location…");
  navigator.geolocation.getCurrentPosition(
    async (p) => {
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current_weather=true`);
        const d = await r.json();
        const w = d.current_weather;
        addMsg("bot", `🌤 Right now it's ${Math.round(w.temperature)}°C with wind at ${Math.round(w.windspeed)} km/h.`);
      } catch {
        addMsg("bot", "Couldn't get the weather right now. Check your internet connection.");
      }
    },
    () => addMsg("bot", "Please allow location access in your browser to get the weather.")
  );
  return "";
}

/* ---------- Desktop Helper (opens folders/apps on this PC) ---------- */
async function runHelper(action, payload = {}) {
  const dots = typingBubble();
  let msg;
  try {
    const res = action === "ping"
      ? await fetch(HELPER + "/ping")
      : await fetch(HELPER + "/" + action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
    msg = (await res.json()).message;
  } catch {
    msg = "The desktop helper isn't running on this PC. Start nova_helper.py (see the setup guide), then try again.";
  }
  dots.remove();
  addMsg("bot", msg);
  speak(msg, lastFromVoice);
}
async function checkHelperStatus() {
  try {
    const r = await fetch(HELPER + "/ping");
    const d = await r.json();
    $("helperStatus").textContent = "Desktop helper: " + d.message;
  } catch {
    $("helperStatus").textContent = "Desktop helper: not running. Start nova_helper.py on your PC.";
  }
}

document.addEventListener("click", (e) => { if (e.target.closest(".avatar-slot")) speak("Hi! I'm Nova. Ask me anything!", true); });

/* ---------- Local commands (instant, no AI needed) ---------- */
function openWebsite(name) {
  const key = name.replace(/\s+(website|site|app|page|tab)$/, "").replace(/^the /, "");
  if (SITES[key]) { window.open(SITES[key], "_blank"); return "Opening " + key + "…"; }
  if (/\.[a-z]{2,}/i.test(key)) {
    window.open(key.startsWith("http") ? key : "https://" + key, "_blank");
    return "Opening " + key + "…";
  }
  if (!key.includes(".")) { runHelper("open-app", { name: key }); return ""; }
  return "I can open these websites: " + Object.keys(SITES).join(", ") + ", or any address like example.com.";
}

function localCommand(text) {
  const t = text.toLowerCase().trim();
  let m;

  // Files, transcripts, quizzes, export
  if (/^(read|read it|read aloud|read this|read the file|read the text)$/.test(t)) {
    if (!lastFileText) return "Attach a file with 📎 first, or paste a YouTube link and type 'transcript'.";
    readAloud(lastFileText, "Reading file");
    return "";
  }
  if (/^summari[sz]e( it| this| the file| the text)?$/.test(t)) {
    if (!lastFileText) return "Attach a file with 📎 first.";
    askAI("Summarize the attached file.", false, "Summarize this in 5 short bullet points. Ignore the usual word limit.\n\n" + lastFileText.slice(0, 15000));
    return "";
  }
  if (/^(quiz me|make a quiz|quiz)( on (it|this|the file))?$/.test(t)) {
    if (!lastFileText) return "Attach a file with 📎 first.";
    askAI("Make a quiz.", false, "Create 5 multiple-choice quiz questions from this text. Put the answers at the end. Ignore the usual word limit.\n\n" + lastFileText.slice(0, 15000));
    return "";
  }
  if (/transcript|summari[sz]e (the )?video|video text|video summary|captions/.test(t)) {
    const link = text.match(YT_RE);
    const id = link ? link[1] : lastVideoId;
    if (!id) return "Paste a YouTube link first, then type 'transcript'.";
    getTranscript(id, /summari[sz]e/.test(t));
    return "";
  }
  if (/^(export|save|download) chat$/.test(t)) { exportChat(); return "Downloaded your chat as a .md file. 📄"; }
  if (/^(list|show) apps$/.test(t)) { runHelper("list-apps"); return ""; }

  // Speech control
  if (/^(stop|be quiet|stop talking|shut up|silence)$/.test(t)) {
    stopSpeaking();
    return "Okay, I'll be quiet. 🤐";
  }

  // Chats
  if (/^new chat$|^start (a )?new chat$/.test(t)) { addMsg("bot", newChat()); return ""; }
  if (/^(clear|reset)( the)? chat$/.test(t)) return clearChat();
  if (/^(chat history|history|show history|previous chats?)$/.test(t)) { renderHistory(); openModal("historyModal"); return ""; }

  // YouTube
  const yt = text.match(YT_RE);
  if (yt) {
    lastVideoId = yt[1];
    addVideo(yt[1]);
    return "Playing it here. Type 'transcript' to turn this video into text, or 'summarize video'.";
  }
  if ((m = t.match(/^(?:play|watch|search|find)?\s*(?:a )?(?:youtube|video)\s+(?:video\s+)?(?:of |for |about )?(.+)$/)) ||
      (m = t.match(/^play\s+(.+?)\s+(?:on )?youtube$/))) {
    youtubeSearch(m[1].trim());
    return "";
  }

  // Focus
  if (/^(start )?focus( mode| timer)?$|^pomodoro$|^start pomodoro$/.test(t)) {
    openFocus();
    if (!pomo.running) pomoStart();
    return "Focus time! I've started the timer. Stay with it. 💪";
  }
  if ((m = t.match(/^focus music\s+(.+)$/))) {
    openFocus();
    $("focusQuery").value = m[1];
    playFocusMusic(m[1]);
    return "";
  }

  // Tasks, reminders, notes
  const task = taskCommand(t, text);
  if (task !== null) return task;
  if ((m = t.match(/^remind me in (\d+)\s*(second|sec|minute|min|hour)s?\s+to\s+(.+)$/))) {
    remind(+m[1], m[2], m[3]);
    return `Okay, I'll remind you in ${m[1]} ${m[2]}${+m[1] > 1 ? "s" : ""} to ${m[3]}.`;
  }
  if ((m = t.match(/^(?:set )?(?:a )?timer (?:for )?(\d+)\s*(second|sec|minute|min|hour)s?$/))) {
    remind(+m[1], m[2], `Your ${m[1]} ${m[2]} timer is finished!`);
    return `Timer set for ${m[1]} ${m[2]}${+m[1] > 1 ? "s" : ""}.`;
  }
  if ((m = text.match(/^(?:new |add )?note[:\s]+(.+)$/i))) {
    const notes = getNotes();
    notes.push({ text: m[1], at: new Date().toLocaleString() });
    localStorage.setItem(LS.notes, JSON.stringify(notes));
    return "Note saved ✅";
  }
  if (/^(show|read|list) (my )?notes$/.test(t)) {
    const n = getNotes();
    return n.length ? n.map((x, i) => `${i + 1}. ${x.text}`).join("\n") : "You have no notes yet.";
  }

  // Computer control (needs the Desktop Helper running on this PC)
  if ((m = text.match(/^open\s+(?:the\s+)?folder\s+(.+)$/i))) { runHelper("open-folder", { name: m[1].trim() }); return ""; }
  if ((m = text.match(/^(?:create|make|new)\s+(?:a\s+)?folder\s+(?:called\s+|named\s+)?(.+?)(?:\s+(?:on|in)\s+(?:my\s+)?(desktop|documents|downloads))?$/i))) {
    runHelper("create-folder", { name: m[1].trim(), location: m[2] || "" });
    return "";
  }
  if ((m = text.match(/^open\s+(?:the\s+)?app\s+(.+)$/i))) { runHelper("open-app", { name: m[1].trim() }); return ""; }
  if ((m = text.match(/^(?:close|quit|kill)\s+(?:the\s+)?app\s+(.+)$/i)) || (m = text.match(/^(?:close|quit|kill)\s+(?:the\s+)?(.+?)\s+app$/i))) {
    runHelper("close-app", { name: m[1].trim() });
    return "";
  }
  if (/^(check|ping|test) helper$/.test(t)) { runHelper("ping"); return ""; }

  // Websites & search
  if ((m = t.match(/^(?:search|google)\s+(.+)/))) {
    window.open("https://www.google.com/search?q=" + encodeURIComponent(m[1]), "_blank");
    return "Searching Google for " + m[1];
  }
  if ((m = t.match(/^open\s+(.+)/))) {
    if (/folder|app\b|application/.test(m[1])) return "Try: 'open folder Downloads' or 'open app Notepad' (the desktop helper must be running).";
    return openWebsite(m[1].trim());
  }

  // Music
  if (/^(play|start)( some)? music$/.test(t) || /^play\s+\S/.test(t)) {
    if (!tracks.length) { openModal("musicModal"); return "Add your songs in the 🎵 panel first."; }
    const q = t.replace(/^(play|start)( some)? ?(music)?\s*/, "").trim();
    const idx = q ? tracks.findIndex((x) => x.name.toLowerCase().includes(q)) : Math.max(current, 0);
    return playTrack(idx < 0 ? 0 : idx);
  }
  if (/^(stop|pause)( the)? (music|song)$/.test(t)) { audio.pause(); return "Music stopped."; }
  if (/^next( song| track)?$/.test(t)) return playTrack(current + 1);

  // Time, weather, fun, math
  if (/what('s| is) the time|^time$/.test(t))
    return "It's " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (/what('s| is) (the )?date|what day/.test(t))
    return "Today is " + new Date().toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  if (/^(what's the |what is the |check the )?weather/.test(t)) return getWeather();

  if ((m = t.match(/^(?:calculate|calc|what is|what's)\s+([\d\s+\-*/().%^]+)$/)) && /[+\-*/%^]/.test(m[1])) {
    const expr = m[1].replace(/\^/g, "**");
    try {
      const v = Function('"use strict"; return (' + expr + ");")();
      return `${expr.trim()} = ${Number(v.toFixed ? +v.toFixed(10) : v)}`;
    } catch { return "I couldn't calculate that."; }
  }
  if (/^(roll )?(a )?dice$|^roll$/.test(t)) return "🎲 You rolled a " + (1 + Math.floor(Math.random() * 6)) + ".";
  if (/^(flip )?(a )?coin$|flip a coin/.test(t)) return "🪙 " + (Math.random() < 0.5 ? "Heads" : "Tails") + "!";
  if ((m = t.match(/^random(?: number)?(?: from (\d+) to (\d+))?$/))) {
    const lo = +(m[1] ?? 1), hi = +(m[2] ?? 100);
    return "🎯 Your random number: " + (lo + Math.floor(Math.random() * (hi - lo + 1)));
  }
  if (/^(tell me a )?joke$/.test(t)) {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
      "Why did the computer go to the doctor? It had a virus. 🦠",
      "I told my laptop a joke. It didn't laugh. It just crashed. 💻",
      "Why don't skeletons fight each other? They don't have the guts. 💀",
      "What do you call a sleeping bull? A bulldozer. 🐂"
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // Name
  if ((m = text.match(/^my name is\s+(.+)$/i))) {
    localStorage.setItem(LS.name, m[1].trim());
    return `Nice to meet you, ${m[1].trim()}! 😊`;
  }
  if (/^(what is|what's) my name\??$/.test(t)) {
    const n = localStorage.getItem(LS.name);
    return n ? `Your name is ${n}.` : "I don't know your name yet. Say 'my name is ...'.";
  }

  if (/^(help|commands|what can you do)\??$/.test(t)) return HELP_TEXT;
  return null;
}

/* ---------- AI (free Google Gemini API) ---------- */
async function askAI(text, fromVoice, override = null) {
  const key = localStorage.getItem(LS.geminiKey);
  if (!key) {
    addMsg("bot", "Add your free Gemini key in ⚙️ Settings first. Get one at aistudio.google.com/apikey");
    openModal("settingsModal");
    return;
  }
  const dots = typingBubble();
  setStatus("Thinking…");
  setState("thinking", true);
  try {
    const model = localStorage.getItem(LS.model) || "gemini-3.5-flash-lite";
    let contents = chat
      .filter((m) => m.text && (m.role === "user" || m.role === "bot"))
      .slice(-20)
      .map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] }));
    while (contents.length && contents[0].role !== "user") contents.shift();
    if (override) contents.push({ role: "user", parts: [{ text: override }] });

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are Nova, a friendly assistant in a web app. Keep replies under 60 words unless the user asks for detail. You cannot open files or apps on the user's computer; the user can ask for that with commands." }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || res.statusText);
    const reply = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!reply) throw new Error("No reply received. Try again.");
    dots.remove();
    addMsg("bot", reply);
    speak(reply, fromVoice);
    happyFor(1500);
  } catch (err) {
    dots.remove();
    addMsg("bot", "⚠️ " + err.message);
  }
  setState("thinking", false);
  setStatus("Ready");
}

/* ---------- Files, read-aloud, transcripts, export ---------- */
let lastFileText = "";
let lastVideoId = "";
const readState = { chunks: [], i: 0, paused: false, active: false };
const loaded = {};
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const MAMMOTH = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";

function loadScript(src) {
  if (!loaded[src]) {
    loaded[src] = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error("couldn't load a helper library. Check your internet."));
      document.head.appendChild(s);
    });
  }
  return loaded[src];
}

// Long text is split into short pieces, because browsers stop reading very long text.
function splitForSpeech(text) {
  const parts = [];
  (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) || []).forEach((s) => {
    s = s.trim();
    while (s.length > 200) {
      let cut = s.lastIndexOf(" ", 200);
      if (cut < 60) cut = 200;
      parts.push(s.slice(0, cut));
      s = s.slice(cut).trim();
    }
    if (s) parts.push(s);
  });
  return parts;
}
function readAloud(text, label = "Reading") {
  if (!("speechSynthesis" in window)) return flashStatus("Read-aloud isn't supported in this browser.");
  speechSynthesis.cancel();
  readState.chunks = splitForSpeech(text);
  readState.i = 0;
  readState.paused = false;
  readState.active = true;
  $("readLabel").textContent = label;
  $("readBar").classList.remove("hidden");
  paintReadPause();
  readNext();
}
function readNext() {
  if (!readState.active) return;
  if (readState.i >= readState.chunks.length) return stopReading();
  const u = new SpeechSynthesisUtterance(readState.chunks[readState.i]);
  u.rate = 1;
  u.onstart = () => setState("talking", true);
  u.onend = u.onerror = () => { readState.i++; readNext(); };
  speechSynthesis.speak(u);
}
function togglePauseReading() {
  if (!readState.active) return;
  if (readState.paused) speechSynthesis.resume(); else speechSynthesis.pause();
  readState.paused = !readState.paused;
  paintReadPause();
}
function stopReading() {
  readState.active = false;
  speechSynthesis.cancel();
  setState("talking", false);
  $("readBar").classList.add("hidden");
}
function paintReadPause() { $("readPause").innerHTML = icon(readState.paused ? "play" : "pause"); }
$("readPause").onclick = togglePauseReading;
$("readStop").onclick = stopReading;

async function extractText(f) {
  const name = f.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    await loadScript(PDFJS);
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
    let out = "";
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      out += content.items.map((i) => i.str).join(" ") + "\n";
    }
    return out;
  }
  if (name.endsWith(".docx")) {
    await loadScript(MAMMOTH);
    const r = await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() });
    return r.value;
  }
  return await f.text();
}
$("attachBtn").onclick = () => $("fileInput").click();
$("fileInput").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  wake();
  if (pending.length) resolvePending();
  addMsg("user", "📎 " + f.name);
  const dots = typingBubble();
  try {
    const text = await extractText(f);
    dots.remove();
    if (!text.trim()) return addMsg("bot", "I couldn't find any text in that file.");
    lastFileText = text;
    const words = text.split(/\s+/).filter(Boolean).length;
    addMsg("bot", `Got "${f.name}" (${words} words). What should I do?\n• Type "read it" to hear it\n• Type "summarize it"\n• Type "quiz me"`);
  } catch (err) {
    dots.remove();
    addMsg("bot", "⚠️ Couldn't read that file: " + err.message);
  }
};

async function getTranscript(id, summarize = false) {
  const dots = typingBubble();
  try {
    const r = await fetch(HELPER + "/transcript", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });
    const d = await r.json();
    dots.remove();
    if (!d.text) return addMsg("bot", d.message);
    lastFileText = d.text;
    const words = d.text.split(/\s+/).length;
    if (summarize) {
      addMsg("bot", `Transcript ready (${words} words). Summarizing…`);
      askAI("Summarize the video.", false, "Summarize this video transcript in 6 short bullet points. Ignore the usual word limit.\n\n" + d.text.slice(0, 15000));
    } else {
      addMsg("bot", `Transcript ready (${words} words). Type "read it", "summarize it", or "quiz me".`);
    }
  } catch {
    dots.remove();
    addMsg("bot", "Transcripts need the desktop helper. Start nova_helper.py, then try again.");
  }
}

function exportChat() {
  const lines = chat.filter((m) => m.text || m.video).map((m) =>
    m.video ? `[Video] https://www.youtube.com/watch?v=${m.video.id}`
            : `**${m.role === "user" ? "You" : "Nova"}:** ${m.text}`);
  const blob = new Blob([`# Nova chat\n\n${lines.join("\n\n")}\n`], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "nova-chat-" + Date.now() + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("exportBtn").onclick = () => { exportChat(); flashStatus("Chat exported"); };

/* ---------- Main input handler ---------- */
function handleInput(raw, fromVoice = false) {
  const text = raw.trim();
  if (!text) return;
  wake();
  if (pending.length) resolvePending(); // typing without choosing starts a new chat
  lastFromVoice = fromVoice;
  addMsg("user", text);
  const local = localCommand(text);
  if (local === "") return;
  if (local !== null) {
    addMsg("bot", local);
    speak(local, fromVoice);
    return;
  }
  askAI(text, fromVoice);
}

$("composer").onsubmit = (e) => {
  e.preventDefault();
  const v = $("input").value;
  $("input").value = "";
  handleInput(v, false);
};
document.querySelectorAll(".chip").forEach((c) => (c.onclick = () => handleInput(c.dataset.q, false)));

/* ---------- Startup ---------- */
function init() {
  document.querySelectorAll("[data-i]").forEach((el) => { el.innerHTML = icon(el.dataset.i); });
  $("micBtn").innerHTML = icon("mic");
  $("stopMusic").innerHTML = icon("stop") + " Stop";
  $("pomoStart").innerHTML = "Start";
  mountAvatars();
  $("attachBtn").innerHTML = icon("paperclip");
  paintSpeakBtn();
  renderAll();
  paintPomo();
  wake();
}
init();
