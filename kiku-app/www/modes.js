(function () {
  const MODES = [
    {
      id: "cokebuddy", ico: "🥤", name: "CokeBuddy", sub: "Coke Bottle Eyes",
      face: "normal", cokeEyes: true, bg: "#070A10",
      colors: ["#ED4027", "#FF6B4A", "#FACC15", "#22D3EE", "#F472B6"],
      defaultText: "COKEBUDDY",
      desc: "Signature CokeBuddy theme with glowing Coke bottle eyes & fizz!"
    },
    {
      id: "happy", ico: "😊", name: "Happy Mode", sub: "Cheerful & Bright",
      face: "happy", cokeEyes: false, bg: "#070A10",
      colors: ["#4ADE80", "#FACC15", "#F472B6", "#22D3EE", "#FB923C"],
      defaultText: "YAY! GOOD VIBES",
      desc: "Upbeat happy eyes with bright pastel & neon color palettes."
    },
    {
      id: "sports", ico: "⚽", name: "Sports Mode", sub: "High Energy Pulse",
      face: "normal", cokeEyes: false, bg: "#09111E",
      colors: ["#F97316", "#22C55E", "#38BDF8", "#EF4444", "#FACC15"],
      defaultText: "GAME ON!",
      desc: "High-contrast sports HUD with bold fonts & energy pulse."
    },
    {
      id: "gaming", ico: "🎮", name: "Gaming Mode", sub: "Arcade & Combo",
      face: "angry", cokeEyes: false, bg: "#080714",
      colors: ["#22D3EE", "#F43F5E", "#A855F7", "#FACC15", "#4ADE80"],
      defaultText: "PLAYER 1 READY",
      desc: "Arcade RGB neon glow with D-Pad & retro chiptune vibes."
    },
    {
      id: "lazy", ico: "😴", name: "Lazy Mode", sub: "Bubble + Zzz",
      face: "sleep", cokeEyes: false, bg: "#070A14",
      colors: ["#818CF8", "#93C5FD", "#C084FC", "#94A3B8", "#67E8F9"],
      defaultText: "ZZZ... CHILL",
      desc: "Sleepy nose bubble + floating Zzz chill ambient mode."
    },
    {
      id: "music", ico: "🎵", name: "Music Mode", sub: "Spotify Beat Sync",
      face: "happy", cokeEyes: false, bg: "#06140E",
      colors: ["#22C55E", "#E879F9", "#38BDF8", "#FB7185", "#FACC15"],
      defaultText: "NOW PLAYING ♪",
      desc: "Music-reactive glow for Spotify Buddy & Hair Pin."
    },
    {
      id: "robopupil", ico: "👀", name: "RoboPupil", sub: "Video Buddy Pupils",
      face: "normal", cokeEyes: false, pupilEyes: true, bg: "#05070D",
      colors: ["#38BDF8", "#22C55E", "#2563EB", "#A5F3FC", "#F43F5E"],
      defaultText: "ROBO BUDDY",
      desc: "Video-inspired 2-layer iris + pupil eyes, half-lids & neon star wink!"
    },
  ];

  const FONTS = [
    { label: "Orbitron", val: "'Orbitron', monospace" },
    { label: "Chakra", val: "'Chakra Petch', sans-serif" },
    { label: "Mono", val: "monospace" },
    { label: "Rounded", val: "system-ui, sans-serif" },
  ];

  let activeModeId = localStorage.getItem("kiku_active_mode") || "cokebuddy";
  let activeColor = "#ED4027";
  let activeFont = FONTS[0].val;
  let activePupilStyle = "cyan-red";

  function cokeBottleSvg(color) {
    return `<svg viewBox="0 0 36 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="13" y="2" width="10" height="4" rx="1.5" fill="#FEF5E1"/>
      <path d="M14 6h8l2 8c2.5 4 4 8 4 14v17c0 3-2 5-5 5H13c-3 0-5-2-5-5V28c0-6 1.5-10 4-14l2-8z" fill="${color}" stroke="#FEF5E1" stroke-width="1.8"/>
      <rect x="9.5" y="25" width="17" height="8" rx="1.5" fill="#FEF5E1" opacity="0.92"/>
      <circle cx="15" cy="18" r="1.4" fill="#FEF5E1" opacity="0.85"/>
      <circle cx="20" cy="39" r="1.7" fill="#FEF5E1" opacity="0.8"/>
      <circle cx="14" cy="43" r="1.2" fill="#FEF5E1" opacity="0.7"/>
    </svg>`;
  }

  window.applyCokeBottleEyes = function (active, color = activeColor) {
    if (!eyeL || !eyeR) return;
    if (active) {
      eyeL.classList.add("coke-eye");
      eyeR.classList.add("coke-eye");
      eyeL.innerHTML = cokeBottleSvg(color);
      eyeR.innerHTML = cokeBottleSvg(color);
      mouthBox.style.background = color;
    } else {
      eyeL.classList.remove("coke-eye");
      eyeR.classList.remove("coke-eye");
      eyeL.innerHTML = "";
      eyeR.innerHTML = "";
    }
  };

  function pupilEyeSvg(iris, pupil, lidAngle, isStarWink) {
    if (isStarWink) {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4l2.4 7.6L26 14l-7.6 2.4L16 24l-2.4-7.6L6 14l7.6-2.4L16 4z" fill="#BEF264"/>
        <rect x="6" y="29" width="28" height="4.5" rx="2.2" fill="${iris}"/>
      </svg>`;
    }
    const lid = lidAngle
      ? `<path d="M0 0h40v18L0 ${18 + lidAngle}z" fill="#05070D"/>`
      : "";
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="17" fill="${iris}"/>
      <circle cx="20" cy="21" r="7.5" fill="${pupil}"/>
      <circle cx="16.5" cy="16.5" r="2.5" fill="#FFFFFF" opacity="0.85"/>
      ${lid}
    </svg>`;
  }

  window.applyPupilEyes = function (active, styleKey = activePupilStyle, irisColor = activeColor) {
    if (!eyeL || !eyeR) return;
    if (!active) {
      eyeL.classList.remove("pupil-eye");
      eyeR.classList.remove("pupil-eye");
      return;
    }
    eyeL.classList.remove("coke-eye");
    eyeR.classList.remove("coke-eye");
    eyeL.classList.add("pupil-eye");
    eyeR.classList.add("pupil-eye");
    const cfg = {
      "cyan-red": { i: irisColor || "#38BDF8", p: "#F43F5E", lL: 0, lR: 0, star: false },
      "half-lid": { i: irisColor || "#BAE6FD", p: "#FB7185", lL: 5, lR: -5, star: false },
      "neon-wink": { i: "#4ADE80", p: "#14532D", lL: 0, lR: 0, star: true },
      "royal-gold": { i: "#2563EB", p: "#F59E0B", lL: 6, lR: -6, star: false },
    }[styleKey] || { i: irisColor, p: "#F43F5E", lL: 0, lR: 0, star: false };
    eyeL.innerHTML = pupilEyeSvg(cfg.i, cfg.p, cfg.lL, cfg.star);
    eyeR.innerHTML = pupilEyeSvg(cfg.i, cfg.p, cfg.lR, false);
    mouthBox.style.background = cfg.i;
  };

  window.setPupilStyle = function (styleKey) {
    activePupilStyle = styleKey;
    const m = MODES.find((x) => x.id === "robopupil");
    if (m) applyModeVisuals(m, activeColor, activeFont);
  };

  function applyModeVisuals(m, color, font) {
    if (typeof clearSpecialOledText === "function") clearSpecialOledText(true);
    const bezel = document.getElementById("oledBezel");
    if (bezel) bezel.style.backgroundColor = m.bg;
    if (typeof applyFace === "function") applyFace(m.face);
    applyCokeBottleEyes(Boolean(m.cokeEyes), color);
    applyPupilEyes(Boolean(m.pupilEyes), activePupilStyle, color);
    if (!m.cokeEyes && !m.pupilEyes && typeof applyCustomColor === "function") applyCustomColor(color, m.name);
    const tag = document.getElementById("oledCustomTag");
    if (tag) { tag.textContent = m.defaultText; tag.style.color = color; tag.style.fontFamily = font; }
    const spec = document.getElementById("oledSpecialText");
    if (spec) spec.style.fontFamily = font;
    if (typeof metaBuddy !== "undefined") metaBuddy.textContent = `Mode: ${m.name} · ${color}`;
    if (typeof sendCmd === "function") sendCmd({ cmd: "mode", mode: m.id, color, font, cokeEyes: Boolean(m.cokeEyes) });
  }

  window.setModeColor = function (hex) {
    activeColor = hex;
    const m = MODES.find((x) => x.id === activeModeId) || MODES[0];
    applyModeVisuals(m, activeColor, activeFont);
    renderModeDetail(m);
  };

  window.setModeFont = function (fontVal) {
    activeFont = fontVal;
    const m = MODES.find((x) => x.id === activeModeId) || MODES[0];
    applyModeVisuals(m, activeColor, activeFont);
    renderModeDetail(m);
  };

  window.applyModeCustomText = function () {
    const inp = document.getElementById("modeCustomTextInp");
    const txt = (inp ? inp.value : "").trim();
    if (!txt || typeof showSpecialOledText !== "function") return;
    const spec = document.getElementById("oledSpecialText");
    if (spec) spec.style.fontFamily = activeFont;
    document.getElementById("specialOledInput").value = txt;
    const colSel = document.getElementById("specialOledColor");
    if (colSel) {
      if (![...colSel.options].some((o) => o.value === activeColor)) {
        const opt = document.createElement("option");
        opt.value = activeColor; opt.textContent = activeColor;
        colSel.appendChild(opt);
      }
      colSel.value = activeColor;
    }
    showSpecialOledText(txt);
  };

  window.openModePage = function (modeId) {
    const m = MODES.find((x) => x.id === modeId) || MODES[0];
    activeModeId = m.id;
    activeColor = m.colors[0];
    localStorage.setItem("kiku_active_mode", m.id);
    applyModeVisuals(m, activeColor, activeFont);
    renderModeGrid();
    renderModeDetail(m);
    const gv = document.getElementById("modeGridView");
    const dv = document.getElementById("modeDetailView");
    if (gv) gv.style.display = "none";
    if (dv) dv.style.display = "block";
    const bk = document.getElementById("topBackBtn");
    if (bk) bk.style.display = "inline-flex";
    if (typeof log === "function") log(`Opened ${m.name} page`);
  };

  window.closeModePage = function () {
    const gv = document.getElementById("modeGridView");
    const dv = document.getElementById("modeDetailView");
    if (dv) dv.style.display = "none";
    if (gv) gv.style.display = "grid";
    const bk = document.getElementById("topBackBtn");
    if (bk && typeof tabHistory !== "undefined" && tabHistory.length <= 1) bk.style.display = "none";
  };

  function renderModeDetail(m) {
    const dv = document.getElementById("modeDetailView");
    if (!dv) return;
    dv.innerHTML = "";
    const top = document.createElement("div");
    top.className = "row";
    top.style.marginBottom = "8px";
    top.innerHTML = `<button type="button" class="btn" style="min-height:32px;padding:6px 12px;font-size:11px;" onclick="closeModePage()">Back</button><strong>${m.ico} ${m.name}</strong>`;
    dv.appendChild(top);
    const desc = document.createElement("div");
    desc.className = "card-sub";
    desc.style.marginBottom = "10px";
    desc.textContent = m.desc;
    dv.appendChild(desc);
    const sw = document.createElement("div");
    sw.className = "swatch-row";
    sw.style.marginBottom = "10px";
    m.colors.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "swatch-btn" + (c === activeColor ? " active" : "");
      b.style.background = c;
      b.onclick = () => window.setModeColor(c);
      sw.appendChild(b);
    });
    dv.appendChild(sw);
    const fns = document.createElement("div");
    fns.className = "grid-2";
    fns.style.marginBottom = "10px";
    FONTS.forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn" + (f.val === activeFont ? " selected" : "");
      b.style.minHeight = "34px";
      b.style.fontSize = "11px";
      b.style.fontFamily = f.val;
      b.textContent = f.label;
      b.onclick = () => window.setModeFont(f.val);
      fns.appendChild(b);
    });
    dv.appendChild(fns);
    const tx = document.createElement("div");
    tx.className = "row";
    tx.style.gap = "6px";
    tx.innerHTML = `<input id="modeCustomTextInp" class="field" maxlength="28" value="${m.defaultText}" style="flex:1;" /><button type="button" class="btn btn-primary" style="min-height:36px;" onclick="applyModeCustomText()">Show</button>`;
    dv.appendChild(tx);
    if (m.pupilEyes) {
      const ps = document.createElement("div");
      ps.className = "grid-2";
      ps.style.marginTop = "10px";
      [["cyan-red", "Cyan + Red Pupil"], ["half-lid", "Half-Lid Smug"], ["neon-wink", "Neon Star Wink ✦"], ["royal-gold", "Blue + Gold Lid"]].forEach(([k, lbl]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn" + (k === activePupilStyle ? " selected" : "");
        b.style.minHeight = "34px"; b.style.fontSize = "11px";
        b.textContent = lbl;
        b.onclick = () => { window.setPupilStyle(k); renderModeDetail(m); };
        ps.appendChild(b);
      });
      dv.appendChild(ps);
    }
  }

  function renderModeGrid() {
    const gv = document.getElementById("modeGridView");
    if (!gv) return;
    gv.innerHTML = MODES.map((m) => `<button type="button" class="mode-card ${m.id === activeModeId ? "active" : ""}" onclick="openModePage('${m.id}')"><span class="mode-ico">${m.ico}</span><span class="mode-name">${m.name}</span><span class="mode-sub">${m.sub}</span></button>`).join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderModeGrid();
    const m = MODES.find((x) => x.id === activeModeId) || MODES[0];
    if (m && m.cokeEyes) {
      activeColor = m.colors[0];
      applyModeVisuals(m, activeColor, activeFont);
    }
  });
})();
