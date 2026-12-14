// CokeBuddy Studio Pack: 54 OLED GIF/Video Animations + Extra Ringtones + Custom UI Builder + Smartwatch Alerts

const GIF_ANIMATIONS = [
  { key: "kiku-wake", name: "CokeBuddy Wake", cat: "Moods", color: "#22D3EE", fx: "anim-float", face: "normal", tag: "HI!!" },
  { key: "double-blink", name: "Double Blink", cat: "Moods", color: "#38BDF8", fx: "anim-float", face: "normal", tag: "BLINK" },
  { key: "happy-bounce", name: "Happy Bounce", cat: "Moods", color: "#4ADE80", fx: "anim-beat", face: "happy", tag: "YAY!" },
  { key: "sleepy-zzz", name: "Sleepy Zzz", cat: "Moods", color: "#818CF8", fx: "anim-float", face: "sleep", tag: "ZZZ..." },
  { key: "shy-blush", name: "Shy Blush", cat: "Moods", color: "#F472B6", fx: "anim-float", face: "happy", tag: "UWU" },
  { key: "angry-storm", name: "Angry Storm", cat: "Moods", color: "#EF4444", fx: "anim-shake", face: "angry", tag: "GRRR" },
  { key: "sad-rain", name: "Sad Rain", cat: "Moods", color: "#60A5FA", fx: "anim-float", face: "sad", tag: "aww.." },
  { key: "curious-tilt", name: "Curious Tilt", cat: "Moods", color: "#FACC15", fx: "anim-shake", face: "normal", tag: "HMMM?" },
  { key: "wink-spark", name: "Wink Spark", cat: "Moods", color: "#34D399", fx: "anim-beat", face: "happy", tag: ";)" },
  { key: "mochi-squish", name: "Mochi Squish", cat: "Cute", color: "#F9A8D4", fx: "anim-beat", face: "happy", tag: "MOCHI" },
  { key: "sakura-drift", name: "Sakura Drift", cat: "Cute", color: "#FBCFE8", fx: "anim-float", face: "happy", tag: "SAKURA" },
  { key: "heart-pulse", name: "Heart Pulse", cat: "Cute", color: "#FB7185", fx: "anim-beat", face: "happy", tag: "LOVE" },
  { key: "cat-ears", name: "Cat Ears", cat: "Cute", color: "#F472B6", fx: "anim-float", face: "happy", tag: "MEOW" },
  { key: "boba-sip", name: "Boba Sip", cat: "Cute", color: "#D6D3D1", fx: "anim-float", face: "normal", tag: "BOBA" },
  { key: "cloud-nap", name: "Cloud Nap", cat: "Cute", color: "#BAE6FD", fx: "anim-float", face: "sleep", tag: "NAP" },
  { key: "star-eyes", name: "Star Eyes", cat: "Cute", color: "#FDE047", fx: "anim-beat", face: "happy", tag: "STAR!" },
  { key: "peach-pop", name: "Peach Pop", cat: "Cute", color: "#FDBA74", fx: "anim-beat", face: "happy", tag: "PEACH" },
  { key: "kawaii-hop", name: "Kawaii Hop", cat: "Cute", color: "#C4B5FD", fx: "anim-float", face: "happy", tag: "HOP!" },
  { key: "arcade-boot", name: "Arcade Boot", cat: "Gaming", color: "#22D3EE", fx: "anim-shake", face: "normal", tag: "PRESS A" },
  { key: "pixel-invader", name: "Pixel Invader", cat: "Gaming", color: "#4ADE80", fx: "anim-shake", face: "angry", tag: "PEW!" },
  { key: "coin-spin", name: "Coin Spin", cat: "Gaming", color: "#FACC15", fx: "anim-beat", face: "happy", tag: "+100" },
  { key: "level-up", name: "Level Up", cat: "Gaming", color: "#A3E635", fx: "anim-beat", face: "happy", tag: "LVL UP" },
  { key: "boss-alert", name: "Boss Alert", cat: "Gaming", color: "#F43F5E", fx: "anim-shake", face: "angry", tag: "BOSS!" },
  { key: "hp-full", name: "HP Full", cat: "Gaming", color: "#10B981", fx: "anim-float", face: "normal", tag: "HP 100%" },
  { key: "game-over", name: "Game Over", cat: "Gaming", color: "#FB7185", fx: "anim-float", face: "sad", tag: "RETRY?" },
  { key: "combo-hit", name: "Combo Hit", cat: "Gaming", color: "#FB923C", fx: "anim-shake", face: "angry", tag: "10x!" },
  { key: "trophy-glow", name: "Trophy Glow", cat: "Gaming", color: "#FDE047", fx: "anim-beat", face: "happy", tag: "GG WP" },
  { key: "eq-bass", name: "EQ Bass", cat: "Audio", color: "#38BDF8", fx: "anim-beat", face: "normal", tag: "BASS" },
  { key: "dj-wave", name: "DJ Wave", cat: "Audio", color: "#818CF8", fx: "anim-float", face: "happy", tag: "MIX" },
  { key: "neon-beat", name: "Neon Beat", cat: "Audio", color: "#E879F9", fx: "anim-beat", face: "normal", tag: "BEAT" },
  { key: "vinyl-spin", name: "Vinyl Spin", cat: "Audio", color: "#94A3B8", fx: "anim-float", face: "normal", tag: "LO-FI" },
  { key: "pod-pulse", name: "Headphone Pulse", cat: "Audio", color: "#60A5FA", fx: "anim-beat", face: "happy", tag: "PULSE" },
  { key: "sub-drop", name: "Sub Drop", cat: "Audio", color: "#A855F7", fx: "anim-shake", face: "angry", tag: "DROP!" },
  { key: "synth-wave", name: "Synth Wave", cat: "Audio", color: "#F472B6", fx: "anim-float", face: "normal", tag: "SYNTH" },
  { key: "mute-zen", name: "Mute Zen", cat: "Audio", color: "#CBD5E1", fx: "anim-float", face: "sleep", tag: "QUIET" },
  { key: "mic-live", name: "Mic Live", cat: "Audio", color: "#EF4444", fx: "anim-beat", face: "normal", tag: "ON AIR" },
  { key: "matrix-rain", name: "Matrix Rain", cat: "Cyber", color: "#22C55E", fx: "anim-float", face: "normal", tag: "0101" },
  { key: "cyber-scan", name: "Cyber Scan", cat: "Cyber", color: "#06B6D4", fx: "anim-shake", face: "normal", tag: "SCAN" },
  { key: "glitch-eye", name: "Glitch Eye", cat: "Cyber", color: "#C084FC", fx: "anim-shake", face: "angry", tag: "ERR404" },
  { key: "radar-ping", name: "Radar Ping", cat: "Cyber", color: "#10B981", fx: "anim-beat", face: "normal", tag: "PING" },
  { key: "warp-drive", name: "Warp Drive", cat: "Cyber", color: "#38BDF8", fx: "anim-shake", face: "happy", tag: "WARP" },
  { key: "ai-think", name: "AI Think", cat: "Cyber", color: "#818CF8", fx: "anim-float", face: "normal", tag: "AI..." },
  { key: "laser-grid", name: "Laser Grid", cat: "Cyber", color: "#F43F5E", fx: "anim-shake", face: "angry", tag: "GRID" },
  { key: "neon-skull", name: "Neon Skull", cat: "Cyber", color: "#E879F9", fx: "anim-beat", face: "angry", tag: "CYBER" },
  { key: "boot-bios", name: "BIOS Boot", cat: "Cyber", color: "#FACC15", fx: "anim-float", face: "normal", tag: "BOOT" },
  { key: "coffee-time", name: "Coffee Time", cat: "Fun", color: "#D97706", fx: "anim-float", face: "happy", tag: "CHAI" },
  { key: "water-drop", name: "Water Drop", cat: "Fun", color: "#38BDF8", fx: "anim-float", face: "happy", tag: "DRINK" },
  { key: "rocket-go", name: "Rocket Go", cat: "Fun", color: "#FB923C", fx: "anim-shake", face: "happy", tag: "LAUNCH" },
  { key: "party-pop", name: "Party Pop", cat: "Fun", color: "#FACC15", fx: "anim-beat", face: "happy", tag: "PARTY" },
  { key: "ghost-boo", name: "Ghost Boo", cat: "Fun", color: "#E2E8F0", fx: "anim-float", face: "normal", tag: "BOO!" },
  { key: "thunder-zap", name: "Thunder Zap", cat: "Fun", color: "#FDE047", fx: "anim-shake", face: "angry", tag: "ZAP!" },
  { key: "sun-rise", name: "Sun Rise", cat: "Fun", color: "#FDBA74", fx: "anim-float", face: "happy", tag: "GM!" },
  { key: "moon-glow", name: "Moon Glow", cat: "Fun", color: "#93C5FD", fx: "anim-float", face: "sleep", tag: "GN!" },
  { key: "fire-hype", name: "Fire Hype", cat: "Fun", color: "#F97316", fx: "anim-beat", face: "angry", tag: "LIT!" },
  { key: "coke-fizz", name: "CokeBottle Fizz", cat: "Moods", color: "#ED4027", fx: "anim-beat", face: "normal", tag: "COKE" },
  { key: "robo-half", name: "RoboPupil Lid", cat: "Moods", color: "#38BDF8", fx: "anim-float", face: "normal", tag: "ROBO" },
  { key: "drift-wheel", name: "Sports Wheel", cat: "Fun", color: "#F97316", fx: "anim-shake", face: "normal", tag: "TURBO" },
  { key: "pad-rgb", name: "Game Controller", cat: "Gaming", color: "#22D3EE", fx: "anim-beat", face: "normal", tag: "PAD" },
  { key: "shake-shock", name: "Shake Surprise", cat: "Moods", color: "#FACC15", fx: "anim-shake", face: "angry", tag: "WHOA!" },
  { key: "tilt-left", name: "Tilt Left", cat: "Moods", color: "#38BDF8", fx: "anim-float", face: "normal", tag: "LEFT" },
  { key: "tilt-right", name: "Tilt Right", cat: "Moods", color: "#38BDF8", fx: "anim-float", face: "normal", tag: "RIGHT" },
  { key: "usbc-charge", name: "USB-C Charge", cat: "Cyber", color: "#4ADE80", fx: "anim-beat", face: "happy", tag: "550mAh" },
  { key: "eco-idle", name: "Eco 7d Idle", cat: "Cyber", color: "#10B981", fx: "anim-float", face: "sleep", tag: "ECO 7D" },
  { key: "countdown", name: "Countdown 321", cat: "Gaming", color: "#FACC15", fx: "anim-beat", face: "normal", tag: "3..2..1" },
  { key: "heartbeat-rx", name: "Heartbeat Pulse", cat: "Cute", color: "#FB7185", fx: "anim-beat", face: "happy", tag: "BPM" },
  { key: "dizzy-spin", name: "Dizzy Spiral", cat: "Fun", color: "#A855F7", fx: "anim-shake", face: "normal", tag: "DIZZY" },
  { key: "laser-visor", name: "Laser Visor", cat: "Cyber", color: "#EF4444", fx: "anim-beat", face: "angry", tag: "LASER" },
  { key: "dollar-rich", name: "Dollar Rich", cat: "Fun", color: "#22C55E", fx: "anim-beat", face: "happy", tag: "$$$" },
  { key: "cool-shades", name: "Cool Shades", cat: "Cute", color: "#22D3EE", fx: "anim-float", face: "happy", tag: "COOL" },
];

if (typeof TONES === "object") {
  Object.assign(TONES, {
    doorbell: [[659, 0.25, "sine"], [523, 0.4, "sine"]],
    whatsapp_ping: [[880, 0.08, "sine"], [1320, 0.14, "sine"]],
    iphone_tri: [[784, 0.1, "triangle"], [988, 0.1, "triangle"], [1175, 0.18, "triangle"]],
    mario_coin: [[988, 0.07, "square"], [1319, 0.26, "square"]],
    cat_meow: [[520, 0.14, "triangle", 760], [760, 0.18, "triangle", 480]],
    robot_talk: [[320, 0.06, "square"], [640, 0.06, "square"], [480, 0.06, "square"], [920, 0.09, "square"]],
    horn_honk: [[280, 0.12, "sawtooth"], [280, 0.18, "sawtooth"]],
    magic_spark: [[660, 0.08, "sine"], [880, 0.08, "sine"], [1320, 0.08, "sine"], [1760, 0.2, "sine"]],
  });
}

window.renderGifLibrary = function (cat = "All", btnEl = null) {
  if (btnEl) {
    document.querySelectorAll(".gif-cat-btn").forEach((b) => b.classList.remove("selected"));
    btnEl.classList.add("selected");
  }
  const grid = document.getElementById("gifLibraryGrid");
  if (!grid) return;
  const items = cat === "All" ? GIF_ANIMATIONS : GIF_ANIMATIONS.filter((g) => g.cat === cat);
  const countEl = document.getElementById("gifCountLabel");
  if (countEl) countEl.textContent = `${items.length} / ${GIF_ANIMATIONS.length}`;
  grid.innerHTML = items.map((g) => `
    <button type="button" class="gif-tile" data-key="${g.key}" onclick="playGifAnim('${g.key}', this)">
      <span class="dot-swatch" style="background:${g.color};color:#070A10;">●</span>
      <span>${g.name}</span>
    </button>
  `).join("");
};

window.playGifAnim = function (key, btn) {
  if (typeof clearSpecialOledText === "function") clearSpecialOledText(true);
  const g = GIF_ANIMATIONS.find((x) => x.key === key);
  if (!g) return;
  document.querySelectorAll(".gif-tile").forEach((t) => t.classList.remove("active"));
  if (btn) btn.classList.add("active");
  applyFace(g.face);
  eyeL.style.background = g.color; eyeR.style.background = g.color;
  eyeL.style.boxShadow = `0 0 16px ${g.color}`; eyeR.style.boxShadow = `0 0 16px ${g.color}`;
  mouthBox.style.background = g.color;
  eyesRow.className = `eyes-row ${g.fx}`;
  const tagEl = document.getElementById("oledCustomTag");
  if (tagEl) { tagEl.textContent = g.tag; tagEl.style.color = g.color; }
  metaBuddy.textContent = `GIF: ${g.name} (${g.cat})`;
  log(`Playing OLED GIF: ${g.name} [${g.key}]`);
  sendCmd({ cmd: "anim", value: g.key, color: g.color, text: g.tag });
};

let savedCustomUIs = loadList("kiku_user_custom_uis", []);

window.previewAndSaveCustomUI = function (shouldSave = false) {
  if (typeof clearSpecialOledText === "function") clearSpecialOledText(true);
  const name = (document.getElementById("cuiName")?.value || "My CokeBuddy UI").trim();
  const eyeColor = document.getElementById("cuiEyeColor")?.value || "#22D3EE";
  const bgColor = document.getElementById("cuiBgColor")?.value || "#070A10";
  const contrast = Number(document.getElementById("cuiContrast")?.value || 1.6);
  const shape = document.getElementById("cuiEyeShape")?.value || "round";
  const size = Number(document.getElementById("cuiEyeSize")?.value || 32);
  const mouth = document.getElementById("cuiMouth")?.value || "line";
  const tag = (document.getElementById("cuiTag")?.value || "").trim().toUpperCase();

  const bezel = document.getElementById("oledBezel");
  if (bezel) bezel.style.backgroundColor = bgColor;

  const rad = shape === "circle" ? "50%" : shape === "block" ? "3px" : shape === "arch" ? "99px 99px 4px 4px" : "10px";
  const h = shape === "line" ? 7 : shape === "arch" ? Math.round(size * 0.55) : size;
  const glowPx = Math.round(12 * contrast);
  eyeL.style.width = `${size}px`; eyeR.style.width = `${size}px`;
  eyeL.style.height = `${h}px`; eyeR.style.height = `${h}px`;
  eyeL.style.borderRadius = rad; eyeR.style.borderRadius = rad;
  eyeL.style.background = eyeColor; eyeR.style.background = eyeColor;
  eyeL.style.boxShadow = `0 0 ${glowPx}px ${eyeColor}`; eyeR.style.boxShadow = `0 0 ${glowPx}px ${eyeColor}`;
  mouthBox.style.background = eyeColor;
  mouthBox.style.display = mouth === "none" ? "none" : "block";
  mouthBox.style.width = mouth === "o" ? "12px" : mouth === "smile" ? "34px" : "24px";
  mouthBox.style.height = mouth === "o" ? "12px" : mouth === "smile" ? "8px" : "5px";
  mouthBox.style.borderRadius = mouth === "smile" ? "0 0 99px 99px" : "99px";
  eyesRow.className = "eyes-row anim-float";

  const tagEl = document.getElementById("oledCustomTag");
  if (tagEl) { tagEl.textContent = tag; tagEl.style.color = eyeColor; }

  sendCmd({ cmd: "custom_ui", name, eyeColor, bgColor, contrast, shape, size, mouth, tag });
  if (shouldSave) {
    savedCustomUIs.unshift({ name, eyeColor, bgColor, contrast, shape, size, mouth, tag });
    saveList("kiku_user_custom_uis", savedCustomUIs);
    renderSavedUIs();
    log(`Saved Custom UI: ${name}`);
    showSmartwatchAlert("whatsapp", "CUSTOM UI SAVED", `${name} applied to CokeBuddy!`, "magic_spark");
  }
};

window.renderSavedUIs = function () {
  const box = document.getElementById("savedCustomUIsList");
  if (!box) return;
  box.innerHTML = savedCustomUIs.map((u, i) => `
    <div class="item-row">
      <button type="button" onclick="applySavedUI(${i})" style="background:none;border:0;display:flex;align-items:center;gap:8px;font:inherit;cursor:pointer;">
        <span style="width:14px;height:14px;border-radius:4px;background:${u.eyeColor};display:inline-block;border:1px solid #141414;"></span>
        ${u.name} ${u.tag ? `(${u.tag})` : ""}
      </button>
      <button type="button" class="btn-del" onclick="deleteSavedUI(${i})">Delete</button>
    </div>
  `).join("") || `<div class="card-sub">No saved custom UIs yet. Design one above!</div>`;
};

window.applySavedUI = function (i) {
  const u = savedCustomUIs[i];
  if (!u) return;
  document.getElementById("cuiName").value = u.name;
  document.getElementById("cuiEyeColor").value = u.eyeColor;
  if (document.getElementById("cuiBgColor")) document.getElementById("cuiBgColor").value = u.bgColor || "#070A10";
  if (document.getElementById("cuiContrast")) document.getElementById("cuiContrast").value = u.contrast || 1.6;
  document.getElementById("cuiEyeShape").value = u.shape;
  document.getElementById("cuiEyeSize").value = u.size;
  document.getElementById("cuiMouth").value = u.mouth;
  document.getElementById("cuiTag").value = u.tag || "";
  previewAndSaveCustomUI(false);
};
window.deleteSavedUI = function (i) { savedCustomUIs.splice(i, 1); saveList("kiku_user_custom_uis", savedCustomUIs); renderSavedUIs(); };

const PHONE_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.86.3 1.7.54 2.5a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.58-1.11a2 2 0 0 1 2.11-.45c.8.24 1.64.42 2.5.54A2 2 0 0 1 22 16.92z"/></svg>`;
const WA_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12.04 2a9.94 9.94 0 0 0-8.49 15.13L2 22l5.02-1.49A9.94 9.94 0 1 0 12.04 2zm5.82 14.08c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.55c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.17.08.15.13.32.03.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.48.22.55.34.08.12.08.7-.16 1.38z"/></svg>`;

let swAlertTimer = null;
window.showSmartwatchAlert = function (type, sender, message, tone) {
  const banner = document.getElementById("alertBanner");
  if (!banner) return;
  const isCall = type === "call";
  const isWa = type === "whatsapp";
  banner.innerHTML = `
    <div class="oled-alert-card">
      <div class="oled-icon-badge ${isCall ? "call" : "whatsapp"}">${isCall ? PHONE_SVG : WA_SVG}</div>
      <div class="oled-alert-body">
        <div class="oled-alert-app" style="color:${isCall ? "#4ADE80" : "#25D366"};">${isCall ? "INCOMING CALL · RINGING" : isWa ? "WHATSAPP · NOW" : "MESSAGE · NOW"}</div>
        <div class="oled-alert-sender">${sender}</div>
        <div class="oled-alert-text">${message}</div>
      </div>
    </div>
  `;
  banner.classList.add("show");
  playTone(tone || (isCall ? "classic_ring" : "whatsapp_ping"), sender);
  sendCmd(isCall ? `CALL: ${sender}` : { cmd: "notify", app: type, sender, value: message });
  clearTimeout(swAlertTimer);
  swAlertTimer = setTimeout(() => banner.classList.remove("show"), isCall ? 4800 : 4200);
};

renderGifLibrary("All");
renderSavedUIs();

// Keychain Touch / Swipe / Push / Punch Response (Instant Angry Emoji on Push/Punch)
let motionTimer = null;
window.triggerMotion = function (action) {
  const act = String(action).toLowerCase();
  clearTimeout(motionTimer);

  if (act === "punch" || act === "push" || act === "shake") {
    applyFace("angry");
    eyeL.style.background = "#EF4444"; eyeR.style.background = "#EF4444";
    eyeL.style.boxShadow = "0 0 18px #EF4444"; eyeR.style.boxShadow = "0 0 18px #EF4444";
    mouthBox.style.background = "#EF4444";
    eyesRow.className = "eyes-row anim-shake";
    const tagEl = document.getElementById("oledCustomTag");
    if (tagEl) { tagEl.textContent = act === "punch" ? "OUCH! GRRR!" : "HEY! GRRR!"; tagEl.style.color = "#EF4444"; }
    playTone("horn_honk", `Angry (${act})`);
    log(`Motion Response: ${act.toUpperCase()} -> ANGRY EMOJI`);
    sendCmd({ cmd: "motion", value: act });
    motionTimer = setTimeout(() => {
      eyesRow.className = "eyes-row";
      applyFace("normal");
      applyTheme("dual-cyan", "Dual OLED");
      if (tagEl) tagEl.textContent = "";
    }, 2600);
    return;
  }

  const shifts = {
    left: "translateX(-22px)",
    right: "translateX(22px)",
    top: "translateY(-16px)",
    bottom: "translateY(16px)",
  };
  eyesRow.style.transform = shifts[act] || "";
  const tagEl = document.getElementById("oledCustomTag");
  if (tagEl) { tagEl.textContent = act.toUpperCase(); tagEl.style.color = "#22D3EE"; }
  playTone("bubble_pop", `Look ${act}`);
  log(`Motion Response: ${act.toUpperCase()}`);
  sendCmd({ cmd: "motion", value: act });
  motionTimer = setTimeout(() => {
    eyesRow.style.transform = "";
    if (tagEl) tagEl.textContent = "";
  }, 900);
};

// Direct swipe/tap on the OLED preview bezel
(function bindOledGestures() {
  const bezel = document.getElementById("oledBezel");
  if (!bezel) return;
  let sx = 0, sy = 0;
  bezel.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  bezel.addEventListener("pointerup", (e) => {
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
      triggerMotion("punch");
    } else if (Math.abs(dx) > Math.abs(dy)) {
      triggerMotion(dx > 0 ? "right" : "left");
    } else {
      triggerMotion(dy > 0 ? "bottom" : "top");
    }
  });
})();
