const NUS_SERVICE = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const NUS_RX = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const BAT_SERVICE = "0000180f-0000-1000-8000-00805f9b34fb";
const BAT_CHAR = "00002a19-0000-1000-8000-00805f9b34fb";

let mode = "off";
let bleDevice = null;
let rxChar = null;
let audioCtx = null;
let masterVol = 0.75;
let curBuddy = "Neo";
let curThemeLabel = "Dual OLED";
let curFace = "normal";

const statusDot = document.getElementById("statusDot");
const statusLabel = document.getElementById("statusLabel");
const metaBuddy = document.getElementById("metaBuddy");
const metaBat = document.getElementById("metaBat");
const consoleBox = document.getElementById("consoleBox");

function log(msg) {
  const t = new Date().toLocaleTimeString([], { hour12: false });
  const line = document.createElement("div");
  line.textContent = `[${t}] ${msg}`;
  consoleBox.appendChild(line);
  consoleBox.scrollTop = consoleBox.scrollHeight;
}

function setConn(m, label) {
  mode = m;
  statusDot.className = "dot" + (m === "ble" || m === "wifi" ? " ok" : m === "sim" ? " sim" : "");
  statusLabel.textContent = label;
}

async function sendCmd(payload) {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload);
  if (mode === "sim") { log(`[SIM TX] ${text}`); return; }
  if (mode === "ble" && rxChar && bleDevice?.gatt?.connected) {
    await rxChar.writeValue(new TextEncoder().encode(text));
    log(`[BLE TX] ${text}`);
    return;
  }
  if (mode === "wifi") {
    const base = document.getElementById("wifiIp").value.replace(/\/$/, "");
    try {
      await fetch(`${base}/cmd`, { method: "POST", headers: { "Content-Type": "application/json" }, body: text });
      log(`[WIFI TX] ${text}`);
    } catch (err) {
      log(`[WIFI ERR] ${err.message}`);
    }
    return;
  }
  log(`Not connected. Turn on Demo Sim, BLE, or WiFi to send: ${text}`);
}

const tabHistory = ["home"];
function switchAppTab(tabName, pushHist = true) {
  const cur = tabHistory[tabHistory.length - 1];
  if (pushHist && tabName !== cur) tabHistory.push(tabName);
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-page").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
  const bk = document.getElementById("topBackBtn");
  if (bk) bk.style.display = tabHistory.length > 1 ? "inline-flex" : "none";
}

window.goAppBack = function () {
  const dv = document.getElementById("modeDetailView");
  if (tabHistory[tabHistory.length - 1] === "home" && dv && dv.style.display === "block" && typeof closeModePage === "function") {
    closeModePage();
    return;
  }
  if (tabHistory.length > 1) {
    tabHistory.pop();
    switchAppTab(tabHistory[tabHistory.length - 1], false);
  }
};

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchAppTab(btn.dataset.tab, true));
});

document.getElementById("bleBtn").addEventListener("click", async () => {
  if (!navigator.bluetooth) {
    document.getElementById("simToggle").checked = true;
    setConn("sim", "Demo Sim");
    metaBat.textContent = "BAT 92%";
    log("Web Bluetooth unavailable here — switched to Demo Sim.");
    return;
  }
  try {
    log("Scanning for CokeBuddy / SmartKeychain devices...");
    bleDevice = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: "SmartKeychain" }, { namePrefix: "CokeBuddy" }, { services: [NUS_SERVICE] }],
      optionalServices: [NUS_SERVICE, BAT_SERVICE],
    });
    bleDevice.addEventListener("gattserverdisconnected", () => { setConn("off", "Disconnected"); log("BLE disconnected."); });
    const server = await bleDevice.gatt.connect();
    const svc = await server.getPrimaryService(NUS_SERVICE);
    rxChar = await svc.getCharacteristic(NUS_RX);
    try {
      const bSvc = await server.getPrimaryService(BAT_SERVICE);
      const bChar = await bSvc.getCharacteristic(BAT_CHAR);
      metaBat.textContent = `BAT ${(await bChar.readValue()).getUint8(0)}%`;
    } catch {}
    document.getElementById("simToggle").checked = false;
    setConn("ble", `BLE: ${bleDevice.name}`);
    log("Connected via Bluetooth LE!");
  } catch (e) {
    log(`BLE Error: ${e.message}`);
  }
});

document.getElementById("wifiBtn").addEventListener("click", () => {
  const base = document.getElementById("wifiIp").value.replace(/\/$/, "");
  document.getElementById("simToggle").checked = false;
  setConn("wifi", "WiFi Mode");
  log(`WiFi target set to ${base}/cmd`);
  sendCmd({ cmd: "ping", value: true });
});

document.getElementById("simToggle").addEventListener("change", (e) => {
  if (e.target.checked) { setConn("sim", "Demo Sim"); metaBat.textContent = "BAT 92%"; log("Demo Simulation Mode ON."); }
  else { setConn("off", "Disconnected"); }
});

const THEMES = {
  "dual-cyan": { bg: "linear-gradient(180deg,#FACC15 28%,#22D3EE 32%)", m: "#22D3EE", g: "0 0 14px rgba(34,211,238,0.65)" },
  vermilion: { bg: "#ED4027", m: "#F8FAFC", g: "0 0 14px rgba(237,64,39,0.75)" },
  cyber: { bg: "#22C55E", m: "#4ADE80", g: "0 0 14px rgba(34,197,94,0.75)" },
  amber: { bg: "#FBBF24", m: "#F59E0B", g: "0 0 14px rgba(251,191,36,0.7)" },
  "mochi-pastel": { bg: "linear-gradient(180deg,#F9A8D4 0%,#67E8F9 100%)", m: "#F9A8D4", g: "0 0 14px rgba(249,168,212,0.75)" },
  "gaming-arcade": { bg: "linear-gradient(180deg,#F43F5E 0%,#22D3EE 100%)", m: "#FACC15", g: "0 0 14px rgba(244,63,94,0.75)" },
  "headphone-pulse": { bg: "linear-gradient(180deg,#38BDF8 0%,#818CF8 100%)", m: "#A855F7", g: "0 0 14px rgba(129,140,248,0.75)" },
  violet: { bg: "linear-gradient(180deg,#C084FC 0%,#38BDF8 100%)", m: "#C084FC", g: "0 0 14px rgba(192,132,252,0.75)" },
  ivory: { bg: "#F8FAFC", m: "#E2E8F0", g: "0 0 12px rgba(248,250,252,0.55)" },
};

const eyeL = document.getElementById("eyeL");
const eyeR = document.getElementById("eyeR");
const mouthBox = document.getElementById("mouthBox");
const eyesRow = document.getElementById("eyesRow");

function applyTheme(key, label) {
  if (typeof applyCokeBottleEyes === "function") applyCokeBottleEyes(false);
  if (typeof applyPupilEyes === "function") applyPupilEyes(false);
  eyeL.classList.remove("svg-eye"); eyeR.classList.remove("svg-eye");
  eyeL.style.width = ""; eyeR.style.width = "";
  eyeR.style.display = ""; mouthBox.style.display = "";
  const bezel = document.getElementById("oledBezel");
  if (bezel) bezel.style.backgroundColor = "#070A10";
  const t = THEMES[key] || THEMES["dual-cyan"];
  eyeL.style.background = t.bg; eyeR.style.background = t.bg;
  eyeL.style.boxShadow = t.g; eyeR.style.boxShadow = t.g;
  mouthBox.style.background = t.m;
  curThemeLabel = label || key;
  metaBuddy.textContent = `Profile: ${curBuddy} · ${curThemeLabel}`;
}

function applyFace(face) {
  curFace = face;
  eyeL.style.transform = ""; eyeR.style.transform = "";
  eyeL.style.height = "34px"; eyeR.style.height = "34px";
  eyeL.style.borderRadius = "9px"; eyeR.style.borderRadius = "9px";
  mouthBox.style.width = "28px"; mouthBox.style.height = "5px";
  if (face === "happy") {
    eyeL.style.height = "16px"; eyeR.style.height = "16px";
    eyeL.style.borderRadius = "99px 99px 4px 4px"; eyeR.style.borderRadius = "99px 99px 4px 4px";
  } else if (face === "sad") {
    eyeL.style.transform = "rotate(-12deg)"; eyeR.style.transform = "rotate(12deg)";
    eyeL.style.height = "22px"; eyeR.style.height = "22px";
  } else if (face === "angry") {
    eyeL.style.transform = "rotate(14deg)"; eyeR.style.transform = "rotate(-14deg)";
    eyeL.style.height = "22px"; eyeR.style.height = "22px";
  } else if (face === "sleep") {
    eyeL.style.height = "5px"; eyeR.style.height = "5px";
    mouthBox.style.width = "10px"; mouthBox.style.height = "10px";
  }
  const fxLayer = document.getElementById("oledFxLayer");
  if (fxLayer) {
    if (face === "sad") {
      fxLayer.innerHTML = `<span class="tear-drop left"></span><span class="tear-drop right"></span><span class="tear-drop left2"></span><span class="tear-drop right2"></span>`;
    } else if (face === "sleep") {
      fxLayer.innerHTML = `<span class="sleep-bubble"></span><span class="sleep-z z1">z</span><span class="sleep-z z2">z</span><span class="sleep-z z3">Z</span>`;
    } else {
      fxLayer.innerHTML = "";
    }
  }
}

document.querySelectorAll(".buddy-btn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".buddy-btn").forEach((x) => x.classList.remove("selected"));
  b.classList.add("selected");
  curBuddy = b.textContent.trim();
  applyTheme(b.dataset.theme, b.dataset.theme);
  sendCmd({ cmd: "buddy", value: b.dataset.buddy });
}));

document.querySelectorAll(".theme-btn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".theme-btn").forEach((x) => x.classList.remove("selected"));
  b.classList.add("selected");
  applyTheme(b.dataset.theme, b.textContent.trim());
  sendCmd({ cmd: "theme", value: b.dataset.theme });
}));

document.querySelectorAll(".face-btn").forEach((b) => b.addEventListener("click", () => {
  if (typeof clearSpecialOledText === "function") clearSpecialOledText(true);
  document.querySelectorAll(".face-btn").forEach((x) => x.classList.remove("selected"));
  b.classList.add("selected");
  applyFace(b.dataset.face);
  sendCmd({ cmd: "face", value: b.dataset.face });
}));

function triggerAutoBlink() {
  if (curFace === "sleep") return;
  if (alertBanner && alertBanner.classList.contains("show")) return;
  eyeL.classList.add("is-blink");
  eyeR.classList.add("is-blink");
  setTimeout(() => {
    eyeL.classList.remove("is-blink");
    eyeR.classList.remove("is-blink");
  }, 130);
}

setInterval(() => {
  triggerAutoBlink();
  if (Math.random() < 0.25) {
    setTimeout(triggerAutoBlink, 240);
  }
}, 2900);

document.querySelectorAll(".anim-btn").forEach((b) => b.addEventListener("click", () => {
  const a = b.dataset.anim;
  document.querySelectorAll(".anim-btn").forEach((x) => x.classList.remove("selected"));
  b.classList.add("selected");
  setTimeout(() => b.classList.remove("selected"), 850);

  if (curFace === "sleep") {
    eyeL.style.height = "34px";
    eyeR.style.height = "34px";
    eyeL.style.borderRadius = "9px";
    eyeR.style.borderRadius = "9px";
  }

  if (a === "blink") {
    setTimeout(() => {
      eyeL.classList.add("is-blink");
      eyeR.classList.add("is-blink");
      setTimeout(() => {
        eyeL.classList.remove("is-blink");
        eyeR.classList.remove("is-blink");
        applyFace(curFace);
      }, 180);
    }, curFace === "sleep" ? 120 : 0);
  } else if (a === "look-left") {
    eyesRow.style.transform = "translateX(-18px)";
    setTimeout(() => { eyesRow.style.transform = ""; applyFace(curFace); }, 800);
  } else if (a === "look-right") {
    eyesRow.style.transform = "translateX(18px)";
    setTimeout(() => { eyesRow.style.transform = ""; applyFace(curFace); }, 800);
  } else if (a === "confused") {
    eyeL.style.transform = "scale(1.2) translateY(-5px)";
    eyeR.style.transform = "scale(0.75) translateY(5px)";
    setTimeout(() => applyFace(curFace), 900);
  }
  sendCmd({ cmd: "anim", value: a });
}));

document.getElementById("brightSlider").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  document.getElementById("brightVal").textContent = `${v}%`;
  document.getElementById("oledBezel").style.opacity = Math.max(0.28, v / 100);
  sendCmd({ cmd: "brightness", value: v });
});
document.getElementById("volSlider").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  masterVol = v / 100;
  document.getElementById("volVal").textContent = `${v}%`;
  sendCmd({ cmd: "volume", value: v });
});
document.getElementById("aodToggle").addEventListener("change", (e) => sendCmd({ cmd: "aod", value: e.target.checked }));
document.getElementById("findBtn").addEventListener("click", () => { playTone("cyber_beep", "Find My CokeBuddy"); sendCmd({ cmd: "beep", value: true }); });

document.getElementById("gifInput").addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const overlay = document.getElementById("gifOverlay");
  overlay.src = URL.createObjectURL(f);
  overlay.style.display = "block";
  log(`Loaded custom GIF preview: ${f.name}`);
  sendCmd({ cmd: "anim", value: "custom_gif" });
});
window.clearGif = function () {
  const overlay = document.getElementById("gifOverlay");
  overlay.style.display = "none";
  overlay.src = "";
};

document.getElementById("customAudioInput").addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const player = document.getElementById("customAudioPlayer");
  player.src = URL.createObjectURL(f);
  player.style.display = "block";
  player.volume = masterVol;
  log(`Custom ringtone ready: ${f.name}`);
});

function playNotes(seq) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  let t = audioCtx.currentTime;
  seq.forEach(([freq, dur, type = "sine", slideTo = null]) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(Math.max(0.01, masterVol * 0.25), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur);
    t += dur + 0.03;
  });
}

const TONES = {
  classic_ring: [[880,0.12,"square"],[660,0.12,"square"],[880,0.12,"square"],[660,0.16,"square"]],
  retro_arcade: [[523,0.08,"square"],[659,0.08,"square"],[784,0.08,"square"],[1046,0.18,"square"]],
  police_siren: [[600,0.22,"sawtooth",1200],[1200,0.22,"sawtooth",600],[600,0.22,"sawtooth",1200]],
  victory: [[523,0.1,"triangle"],[659,0.1,"triangle"],[784,0.1,"triangle"],[1046,0.32,"triangle"]],
  chime: [[784,0.12,"sine"],[1046,0.22,"sine"]],
  bubble_pop: [[260,0.09,"sine",720]],
  cyber_beep: [[1200,0.07,"square"],[1600,0.1,"square"]],
  pulse: [[620,0.09,"sine"],[620,0.09,"sine"]],
  quack: [[420,0.1,"sawtooth",240],[380,0.14,"sawtooth",210]],
  boing: [[160,0.28,"sine",680],[680,0.18,"sine",280]],
  laser: [[1400,0.18,"sawtooth",180]],
  uhoh: [[440,0.14,"triangle",340],[320,0.26,"triangle",180]],
};

window.playTone = function (key, label) {
  playNotes(TONES[key] || TONES.chime);
  log(`Sound played: ${label} (${key})`);
  sendCmd({ cmd: "sound", value: key });
};

function showAlert(title, msg) {
  const b = document.getElementById("alertBanner");
  document.getElementById("alertTitle").textContent = title;
  document.getElementById("alertMsg").textContent = msg;
  b.classList.add("show");
  setTimeout(() => b.classList.remove("show"), 3200);
}

window.triggerAlert = function (msg, tone) {
  playTone(tone, msg);
  showAlert(msg.startsWith("CALL:") ? "INCOMING CALL" : "WHATSAPP ALERT", msg);
  sendCmd(msg.startsWith("CALL:") ? msg : { cmd: "notify", value: msg });
};

window.sendCustomAlert = function () {
  const v = document.getElementById("alertInput").value.trim();
  if (!v) return;
  const isCall = v.toUpperCase().startsWith("CALL:");
  if (typeof showSmartwatchAlert === "function") {
    const clean = v.replace(/^(CALL:|WHATSAPP:|WA:)\s*/i, "");
    showSmartwatchAlert(isCall ? "call" : "whatsapp", isCall ? clean : "WhatsApp", isCall ? "Incoming Mobile Call..." : clean, isCall ? "classic_ring" : "whatsapp_ping");
  } else {
    triggerAlert(v, isCall ? "classic_ring" : "bubble_pop");
  }
  document.getElementById("alertInput").value = "";
};

// Local Admin Store (Add / Delete Custom Themes, Ringtones & Activities)
function loadList(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
function saveList(key, list) { localStorage.setItem(key, JSON.stringify(list)); }

let customThemes = loadList("kiku_themes", [{ name: "Sakura Glow", color: "#F472B6" }, { name: "Acid Lime", color: "#84CC16" }]);
let customSounds = loadList("kiku_sounds", [{ name: "Boss Quack", tone: "quack" }, { name: "Arcade Win", tone: "victory" }]);
let customActivities = loadList("kiku_activities", [
  { name: "Drink Water", tone: "bubble_pop" },
  { name: "Study Focus", tone: "chime" },
  { name: "Game On", tone: "retro_arcade" },
  { name: "Gym Mode", tone: "cyber_beep" },
]);

function renderAdminLists() {
  const tBox = document.getElementById("customThemesList");
  const sBox = document.getElementById("customSoundsList");
  const aBox = document.getElementById("customActivitiesList");

  if (tBox) {
    tBox.innerHTML = customThemes.map((t, i) => `
      <div class="item-row">
        <button type="button" onclick="applyCustomColor('${t.color}','${t.name}')" style="background:none;border:0;display:flex;align-items:center;gap:8px;font:inherit;cursor:pointer;">
          <span style="width:14px;height:14px;border-radius:50%;background:${t.color};display:inline-block;border:1px solid #141414;"></span>
          ${t.name}
        </button>
        <button type="button" class="btn-del" onclick="delCustomTheme(${i})">Delete</button>
      </div>`).join("");
  }
  if (sBox) {
    sBox.innerHTML = customSounds.map((s, i) => `
      <div class="item-row">
        <button type="button" onclick="playTone('${s.tone}','${s.name}')" style="background:none;border:0;font:inherit;cursor:pointer;">Play: ${s.name}</button>
        <button type="button" class="btn-del" onclick="delCustomSound(${i})">Delete</button>
      </div>`).join("");
  }
  if (aBox) {
    aBox.innerHTML = customActivities.map((a, i) => `
      <div class="item-row">
        <button type="button" onclick="runActivity('${a.name}','${a.tone}')" style="background:none;border:0;font:inherit;cursor:pointer;">Run: ${a.name}</button>
        <button type="button" class="btn-del" onclick="delCustomActivity(${i})">Delete</button>
      </div>`).join("");
  }
}

window.applyCustomColor = function (hex, name) {
  eyeL.style.background = hex; eyeR.style.background = hex;
  eyeL.style.boxShadow = `0 0 14px ${hex}`; eyeR.style.boxShadow = `0 0 14px ${hex}`;
  mouthBox.style.background = hex;
  metaBuddy.textContent = `Profile: ${curBuddy} · ${name}`;
  sendCmd({ cmd: "theme_color", value: hex, label: name });
};

window.addCustomTheme = function () {
  const name = document.getElementById("newThemeName").value.trim();
  const color = document.getElementById("newThemeColor").value;
  if (!name) return;
  customThemes.push({ name, color });
  saveList("kiku_themes", customThemes);
  document.getElementById("newThemeName").value = "";
  renderAdminLists();
  log(`Added custom theme: ${name} (${color})`);
};
window.delCustomTheme = function (i) { customThemes.splice(i, 1); saveList("kiku_themes", customThemes); renderAdminLists(); };

window.addCustomSound = function () {
  const name = document.getElementById("newSoundName").value.trim();
  const tone = document.getElementById("newSoundTone").value;
  if (!name) return;
  customSounds.push({ name, tone });
  saveList("kiku_sounds", customSounds);
  document.getElementById("newSoundName").value = "";
  renderAdminLists();
  log(`Added custom ringtone: ${name} (${tone})`);
};
window.delCustomSound = function (i) { customSounds.splice(i, 1); saveList("kiku_sounds", customSounds); renderAdminLists(); };

window.addCustomActivity = function () {
  const name = document.getElementById("newActName").value.trim();
  const tone = document.getElementById("newActTone").value;
  if (!name) return;
  customActivities.push({ name, tone });
  saveList("kiku_activities", customActivities);
  document.getElementById("newActName").value = "";
  renderAdminLists();
  log(`Added activity: ${name}`);
};
window.delCustomActivity = function (i) { customActivities.splice(i, 1); saveList("kiku_activities", customActivities); renderAdminLists(); };

window.runActivity = function (name, tone) {
  playTone(tone, name);
  showAlert("ACTIVITY", name);
  sendCmd({ cmd: "activity", value: name });
};

window.syncFromAdmin = async function () {
  const base = document.getElementById("apiBaseUrl").value.replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/api/app-config/`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    (data.sounds || []).forEach((s) => {
      if (!customSounds.some((x) => x.name === s.name)) customSounds.push({ name: s.name, tone: s.synth_tone || "chime" });
    });
    (data.animations || []).forEach((a) => {
      if (!customThemes.some((x) => x.name === a.name)) customThemes.push({ name: a.name, color: a.preview_color || "#22D3EE" });
    });
    (data.notifications || []).forEach((n) => {
      if (!customActivities.some((x) => x.name === n.title)) customActivities.push({ name: n.title, tone: "bubble_pop" });
    });
    saveList("kiku_sounds", customSounds);
    saveList("kiku_themes", customThemes);
    saveList("kiku_activities", customActivities);
    renderAdminLists();
    log(`Synced from ${base}/api/app-config/ (${(data.sounds||[]).length} sounds, ${(data.animations||[]).length} anims, ${(data.notifications||[]).length} alerts)`);
    showAlert("ADMIN SYNC", "Synced latest themes, sounds & alerts!");
  } catch (err) {
    log(`[SYNC ERR] ${err.message}`);
    showAlert("SYNC FAILED", "Start Django server or check URL");
  }
};

renderAdminLists();

const KIKU_RELEASE_API = "https://api.github.com/repos/kxbir-git/KiKu/releases/latest";
const KIKU_APK_URL = "https://github.com/kxbir-git/KiKu/releases/latest/download/CokeBuddy.apk";

window.checkAppUpdate = async function (manual = false) {
  const verEl = document.getElementById("appVersionText");
  const statusEl = document.getElementById("updateStatusText");
  const dlBtn = document.getElementById("downloadUpdateBtn");
  const banner = document.getElementById("updateBanner");
  const bannerText = document.getElementById("updateBannerText");

  let localBuild = 1;
  try {
    const vRes = await fetch("version.json", { cache: "no-store" });
    if (vRes.ok) {
      const vData = await vRes.json();
      localBuild = Number(vData.build || 1);
      if (verEl) verEl.textContent = `v${vData.version || "1.0.0"} (#${localBuild})`;
    }
  } catch (_) {}

  if (!manual && (location.hostname === "127.0.0.1" || location.hostname === "localhost") && !window.Capacitor?.isNativePlatform?.()) {
    return;
  }
  if (manual && statusEl) statusEl.textContent = "Checking GitHub for new APK...";

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    const res = await fetch(KIKU_RELEASE_API, { signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rel = await res.json();
    const match = String(rel.body || "").match(/Build #(\d+)/i);
    const remoteBuild = match ? Number(match[1]) : 0;

    if (remoteBuild > localBuild) {
      if (banner) banner.style.display = "flex";
      if (bannerText) bannerText.textContent = `New Update Ready (Build #${remoteBuild})`;
      if (statusEl) statusEl.textContent = `Update available: Build #${remoteBuild} (current #${localBuild}).`;
      if (dlBtn) { dlBtn.href = KIKU_APK_URL; dlBtn.style.display = "inline-block"; }
      log(`Update available: Build #${remoteBuild}`);
    } else if (manual && statusEl) {
      statusEl.textContent = `You are on the latest version (Build #${localBuild}).`;
    }
  } catch (_) {
    if (manual && statusEl) statusEl.textContent = "Offline — connect to internet to check updates.";
  }
};

setTimeout(() => checkAppUpdate(false), 2000);

window.showSpecialOledText = function (preset) {
  const input = document.getElementById("specialOledInput");
  const colorEl = document.getElementById("specialOledColor");
  const effectEl = document.getElementById("specialOledEffect");
  const textBox = document.getElementById("oledSpecialText");
  if (!textBox) return;

  const text = (typeof preset === "string" ? preset : (input ? input.value : "")).trim();
  if (!text) return;
  if (input && typeof preset === "string") input.value = preset;

  const color = colorEl ? colorEl.value : "#22D3EE";
  const effect = effectEl ? effectEl.value : "static";

  eyesRow.style.display = "none";
  mouthBox.style.display = "none";
  textBox.textContent = text;
  textBox.style.color = color;
  textBox.style.textShadow = `0 0 14px ${color}`;
  textBox.className = "oled-special-text show" + (effect === "pulse" ? " pulse" : effect === "scroll" ? " scroll" : "");

  localStorage.setItem("kiku_special_text", JSON.stringify({ text, color, effect }));
  metaBuddy.textContent = `OLED Text · ${text}`;
  log(`OLED Special Text -> "${text}" (${effect})`);
  sendCmd({ cmd: "oled_text", text, color, effect });
};

window.clearSpecialOledText = function (silent = false) {
  const textBox = document.getElementById("oledSpecialText");
  if (textBox) {
    textBox.className = "oled-special-text";
    textBox.textContent = "";
  }
  eyesRow.style.display = "";
  mouthBox.style.display = "";
  if (!silent) {
    metaBuddy.textContent = `Profile: ${curBuddy} · ${curThemeLabel}`;
    sendCmd({ cmd: "oled_text", text: "" });
    log("OLED restored to animated eyes.");
  }
};

window.setPowerProfile = function (profile, days, btn) {
  document.querySelectorAll(".power-btn").forEach((b) => b.classList.remove("selected"));
  if (btn) btn.classList.add("selected");
  localStorage.setItem("kiku_power_profile", profile);
  if (metaBat) metaBat.textContent = `550mAh · ~${days}d (${profile.toUpperCase()})`;
  log(`Power Profile -> ${profile.toUpperCase()} (~${days} days on 550mAh)`);
  sendCmd({ cmd: "power_profile", value: profile, days });
};

window.saveMotionCalib = function () {
  const tap = Number(document.getElementById("tapSens")?.value || 65);
  const tilt = Number(document.getElementById("tiltSens")?.value || 45);
  const shake = Number(document.getElementById("shakeSens")?.value || 80);
  localStorage.setItem("kiku_motion_calib", JSON.stringify({ tap, tilt, shake }));
  log(`Saved Motion Calibration: Tap ${tap}%, Tilt ${tilt}%, Shake ${shake}%`);
  showAlert("MOTION CALIB", `Tap ${tap}% · Tilt ${tilt}% · Shake ${shake}%`);
  sendCmd({ cmd: "motion_calib", tap, tilt, shake });
};
