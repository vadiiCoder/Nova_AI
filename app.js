const $ = (id) => document.getElementById(id);
const KEY_STORE = "nova_gemini_key", MODEL_STORE = "nova_gemini_model_v2";
const THEME_STORE = "nova_theme", NOTES_STORE = "nova_notes";

const SITES = {
  youtube: "https://www.youtube.com", google: "https://www.google.com",
  gmail: "https://mail.google.com", github: "https://github.com",
  spotify: "https://open.spotify.com", whatsapp: "https://web.whatsapp.com",
  chatgpt: "https://chatgpt.com", maps: "https://maps.google.com",
  wikipedia: "https://www.wikipedia.org"
};

let history = [{
  role: "system",
  content: "You are Nova, a friendly, concise voice assistant running in a web browser. Keep answers short (under 80 words) unless the user asks for detail. You cannot open files, folders or apps on the user's computer; say so if asked."
}];
let speakOn = localStorage.getItem("nova_speak") !== "off";
let tracks = [], current = -1;
const audio = new Audio();
audio.onended = () => playTrack(current + 1);

/* ---------- Theme ---------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem(THEME_STORE, t);
  $("themeBtn").textContent = t === "dark" ? "🌙" : "☀️";
}
applyTheme(localStorage.getItem(THEME_STORE) ||
  (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
$("themeBtn").onclick = () =>
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

/* ---------- Helpers ---------- */
function setStatus(s) { $("status").textContent = s; }

function addMsg(role, text) {
  document.querySelector(".welcome")?.remove();
  const el = document.createElement("div");
  el.className = "msg " + role;
  el.textContent = text;
  $("chat").appendChild(el);
  el.scrollIntoView({ behavior: "smooth", block: "end" });
  return el;
}

function typingBubble() {
  const el = addMsg("bot", "");
  el.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
  return el;
}

function speak(text) {
  if (!speakOn || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.05;
  speechSynthesis.speak(u);
}

$("speakToggle").textContent = speakOn ? "🔊" : "🔇";
$("speakToggle").onclick = () => {
  speakOn = !speakOn;
  localStorage.setItem("nova_speak", speakOn ? "on" : "off");
  $("speakToggle").textContent = speakOn ? "🔊" : "🔇";
  if (!speakOn) speechSynthesis.cancel();
};

/* ---------- Voice input ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
if (SR) {
  rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.onstart = () => { $("micBtn").classList.add("listening"); setStatus("Listening…"); };
  rec.onend = () => { $("micBtn").classList.remove("listening"); setStatus("Ready"); };
  rec.onresult = (e) => handleInput(e.results[0][0].transcript);
  rec.onerror = (e) => setStatus("Mic error: " + e.error);
} else {
  $("micBtn").disabled = true;
  $("micBtn").title = "Voice needs Chrome or Edge";
}
$("micBtn").onclick = () => {
  if (!rec) return;
  try { rec.start(); } catch { rec.stop(); }
};

/* ---------- Music ---------- */
function openModal(id = "modal") { $(id).classList.remove("hidden"); }
function closeModal(id = "modal") { $(id).classList.add("hidden"); }
$("musicBtn").onclick = () => openModal("musicModal");
$("closeMusic").onclick = () => closeModal("musicModal");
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

/* ---------- Notes ---------- */
const getNotes = () => JSON.parse(localStorage.getItem(NOTES_STORE) || "[]");

/* ---------- Local commands (no AI needed) ---------- */
function openWebsite(name) {
  const key = name.replace(/\s+(website|site|app|page|tab)$/, "").replace(/^the /, "");
  if (SITES[key]) { window.open(SITES[key], "_blank"); return "Opening " + key + "…"; }
  if (/\.[a-z]{2,}/i.test(key)) {
    window.open(key.startsWith("http") ? key : "https://" + key, "_blank");
    return "Opening " + key + "…";
  }
  return "I can open these websites: " + Object.keys(SITES).join(", ") +
         ", or any address like example.com.";
}

function localCommand(text) {
  const t = text.toLowerCase().trim();
  let m;

  if (/^(clear|reset)( the)? chat$/.test(t)) {
    $("chat").innerHTML = "";
    history = [history[0]];
    return "Chat cleared.";
  }
  if (/what('s| is) the time|^time$/.test(t))
    return "It's " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (/what('s| is) (the )?date|what day/.test(t))
    return "Today is " + new Date().toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  if ((m = t.match(/^(?:search|google)\s+(.+)/))) {
    window.open("https://www.google.com/search?q=" + encodeURIComponent(m[1]), "_blank");
    return "Searching Google for " + m[1];
  }
  if ((m = t.match(/^open\s+(.+)/))) {
    if (/folder|app\b|application/.test(m[1]))
      return "Sorry, a website can't open folders or desktop apps on your computer. I can open websites, play music you add, set timers and save notes. Say 'open YouTube' to try it.";
    return openWebsite(m[1].trim());
  }
  if (/(create|make|new) (a )?folder|(close|quit) (the )?\w+ app|close app/.test(t))
    return "Sorry, a website can't create folders or close apps on your computer. That needs the desktop version, which I can build next.";

  if (/^(play|start)( some)? music$/.test(t) || /^play\s+\S/.test(t)) {
    if (!tracks.length) { openModal("musicModal"); return "Add your songs in the 🎵 panel first."; }
    const q = t.replace(/^(play|start)( some)? ?(music)?\s*/, "").trim();
    const idx = q ? tracks.findIndex((x) => x.name.toLowerCase().includes(q)) : Math.max(current, 0);
    return playTrack(idx < 0 ? 0 : idx);
  }
  if (/^(stop|pause)( the)? (music|song)$/.test(t)) {
    audio.pause();
    return "Music stopped.";
  }
  if (/^next( song| track)?$/.test(t)) return playTrack(current + 1);

  if ((m = t.match(/^(?:set )?(?:a )?timer (?:for )?(\d+)\s*(second|sec|minute|min|hour)s?$/))) {
    const n = +m[1];
    const unit = m[2];
    const ms = n * (unit.startsWith("h") ? 3600000 : unit.startsWith("m") ? 60000 : 1000);
    setTimeout(() => {
      addMsg("bot", "⏰ Timer finished! (" + n + " " + unit + ")");
      speak("Your timer is finished");
    }, ms);
    return `Timer set for ${n} ${unit}${n > 1 ? "s" : ""}.`;
  }

  if ((m = text.match(/^(?:new |add )?note[:\s]+(.+)$/i))) {
    const notes = getNotes();
    notes.push({ text: m[1], at: new Date().toLocaleString() });
    localStorage.setItem(NOTES_STORE, JSON.stringify(notes));
    return "Note saved ✅";
  }
  if (/^(show|read|list) (my )?notes$/.test(t)) {
    const n = getNotes();
    return n.length ? n.map((x, i) => `${i + 1}. ${x.text}`).join("\n") : "You have no notes yet.";
  }
  return null;
}

/* ---------- AI (free Google Gemini API) ---------- */
async function askAI(text) {
  const key = localStorage.getItem(KEY_STORE);
  if (!key) {
    addMsg("bot", "Please add your free Gemini API key in Settings (⚙️). Get one at aistudio.google.com/apikey");
    openModal();
    return;
  }
  history.push({ role: "user", content: text });
  const dots = typingBubble();
  setStatus("Thinking…");
  try {
    const model = localStorage.getItem(MODEL_STORE) || "gemini-3.5-flash-lite";
    const contents = history.slice(1).slice(-20).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: history[0].content }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
        })
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || res.statusText);
    const reply = (data.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "").join("").trim();
    if (!reply) throw new Error("No reply received. Try again or pick another model in Settings.");
    history.push({ role: "assistant", content: reply });
    dots.remove();
    addMsg("bot", reply);
    speak(reply);
  } catch (err) {
    dots.remove();
    addMsg("bot", "⚠️ " + err.message);
  }
  setStatus("Ready");
}

/* ---------- Main handler ---------- */
function handleInput(raw) {
  const text = raw.trim();
  if (!text) return;
  addMsg("user", text);
  const local = localCommand(text);
  if (local !== null) {
    addMsg("bot", local);
    speak(local);
    return;
  }
  askAI(text);
}

$("composer").onsubmit = (e) => {
  e.preventDefault();
  const v = $("input").value;
  $("input").value = "";
  handleInput(v);
};
document.querySelectorAll(".chip").forEach((c) => (c.onclick = () => handleInput(c.dataset.q)));

/* ---------- Settings ---------- */
$("settingsBtn").onclick = () => {
  $("apiKey").value = localStorage.getItem(KEY_STORE) || "";
  $("model").value = localStorage.getItem(MODEL_STORE) || "gemini-3.5-flash-lite";
  openModal();
};
$("saveSettings").onclick = () => {
  localStorage.setItem(KEY_STORE, $("apiKey").value.trim());
  localStorage.setItem(MODEL_STORE, $("model").value);
  closeModal();
  addMsg("bot", "Settings saved ✅");
};
$("closeSettings").onclick = () => closeModal();
