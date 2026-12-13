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
  let activePupilStyle = "half-lid";
  let lazyTimer = null;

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

  function pupilEyeSvg(iris, pupil, lidAngle, modeKey, isRight) {
    if (modeKey === "neon-wink" && !isRight) {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4l2.4 7.6L26 14l-7.6 2.4L16 24l-2.4-7.6L6 14l7.6-2.4L16 4z" fill="#BEF264"/>
        <rect x="6" y="29" width="28" height="4.5" rx="2.2" fill="${iris}"/>
      </svg>`;
    }
    if (modeKey === "dizzy") {
      return `<svg class="spin-tire" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="17" fill="#0F172A" stroke="${iris}" stroke-width="2.5"/>
        <path d="M20 20c0-3 3-5 5-3 3 3 0 8-5 8-6 0-10-5-10-11 0-7 6-12 13-12" fill="none" stroke="${pupil}" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    }
    if (modeKey === "heart-eyes") {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 34s-13-8.2-13-17.2C7 11.4 11.2 8 15.5 8c2.4 0 4.5 1.3 4.5 3.2C20 9.3 22.1 8 24.5 8 28.8 8 33 11.4 33 16.8 33 25.8 20 34 20 34z" fill="${iris}"/>
        <circle cx="14" cy="14" r="2.2" fill="#FFF" opacity="0.75"/>
      </svg>`;
    }
    if (modeKey === "shades") {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="10" width="36" height="19" rx="5" fill="#090D16" stroke="${iris}" stroke-width="2.5"/>
        <line x1="8" y1="25" x2="18" y2="13" stroke="#FFF" stroke-width="2.5" opacity="0.65"/>
      </svg>`;
    }
    if (modeKey === "dollar") {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="18" fill="#052E16" stroke="${iris}" stroke-width="2.2"/>
        <text x="20" y="27" text-anchor="middle" font-size="22" font-weight="900" fill="${iris}" font-family="Inter,sans-serif">$</text>
      </svg>`;
    }
    if (modeKey === "laser") {
      return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="13" width="36" height="14" rx="7" fill="${iris}"/>
        <rect x="8" y="17" width="24" height="6" rx="3" fill="#FFF" opacity="0.9"/>
      </svg>`;
    }
    const px = modeKey === "goofy" ? (isRight ? 27 : 13) : (isRight ? 16 : 24);
    const py = modeKey === "goofy" ? (isRight ? 15 : 26) : 22;
    const lid = lidAngle
      ? (isRight
          ? `<path d="M0 0h40v${15 - Math.abs(lidAngle)}L0 20z" fill="#05070D"/>`
          : `<path d="M0 0h40v20L0 ${15 - Math.abs(lidAngle)}z" fill="#05070D"/>`)
      : "";
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" fill="${iris}"/>
      <circle cx="${px}" cy="${py}" r="7.2" fill="${pupil}"/>
      <circle cx="${px - 2.5}" cy="${py - 4.5}" r="2.2" fill="#FFFFFF" opacity="0.88"/>
      ${lid}
    </svg>`;
  }

  function tireSvg(color) {
    return `<svg class="spin-tire" viewBox="0 0 44 44" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="22" r="19" fill="#0F172A" stroke="${color}" stroke-width="3.5" stroke-dasharray="6 3"/>
      <circle cx="22" cy="22" r="11" fill="none" stroke="#E2E8F0" stroke-width="2.2"/>
      <line x1="22" y1="9" x2="22" y2="35" stroke="${color}" stroke-width="2.2"/>
      <line x1="9" y1="22" x2="35" y2="22" stroke="${color}" stroke-width="2.2"/>
      <line x1="13" y1="13" x2="31" y2="31" stroke="#94A3B8" stroke-width="1.8"/>
      <line x1="31" y1="13" x2="13" y2="31" stroke="#94A3B8" stroke-width="1.8"/>
      <circle cx="22" cy="22" r="4" fill="#FEF5E1"/>
    </svg>`;
  }

  function controllerSvg(color) {
    return `<svg class="hero-controller" viewBox="0 0 112 74" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 16h60c12 0 22 10 22 24 0 13-7 22-16 22-6 0-10-4-14-10H34c-4 6-8 10-14 10-9 0-16-9-16-22 0-14 10-24 22-24z" fill="#0F172A" stroke="${color}" stroke-width="3"/>
      <path d="M28 28v16M20 36h16" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
      <circle cx="80" cy="29" r="3.5" fill="#FACC15"/>
      <circle cx="88" cy="36" r="3.5" fill="#4ADE80"/>
      <circle cx="80" cy="43" r="3.5" fill="#F43F5E"/>
      <circle cx="72" cy="36" r="3.5" fill="#38BDF8"/>
      <circle cx="46" cy="42" r="5" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
      <circle cx="66" cy="42" r="5" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/>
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
      "cyan-red": { i: irisColor || "#38BDF8", p: "#F43F5E", lL: 0, lR: 0 },
      "half-lid": { i: "#D8F3FF", p: "#FF3B1D", lL: 6, lR: -6 },
      "neon-wink": { i: "#4ADE80", p: "#14532D", lL: 0, lR: 0 },
      "royal-gold": { i: "#2563EB", p: "#F59E0B", lL: 6, lR: -6 },
      "dizzy": { i: irisColor || "#A855F7", p: "#22D3EE", lL: 0, lR: 0 },
      "heart-eyes": { i: "#FB7185", p: "#FFF", lL: 0, lR: 0 },
      "shades": { i: irisColor || "#22D3EE", p: "#FFF", lL: 0, lR: 0 },
      "dollar": { i: "#4ADE80", p: "#052E16", lL: 0, lR: 0 },
      "goofy": { i: "#FACC15", p: "#0F172A", lL: 0, lR: 0 },
      "laser": { i: "#EF4444", p: "#FFF", lL: 0, lR: 0 },
    }[styleKey] || { i: irisColor, p: "#F43F5E", lL: 0, lR: 0 };
    eyeL.innerHTML = pupilEyeSvg(cfg.i, cfg.p, cfg.lL, styleKey, false);
    eyeR.innerHTML = pupilEyeSvg(cfg.i, cfg.p, cfg.lR, styleKey, true);
    mouthBox.style.background = cfg.i;
  };

  window.setPupilStyle = function (styleKey) {
    activePupilStyle = styleKey;
    const m = MODES.find((x) => x.id === "robopupil");
    if (m) applyModeVisuals(m, activeColor, activeFont);
  };

  function applyModeFx(m, color) {
    if (lazyTimer) { clearInterval(lazyTimer); lazyTimer = null; }
    eyeL.classList.remove("svg-eye");
    eyeR.classList.remove("svg-eye");
    eyeL.style.width = ""; eyeR.style.width = "";
    eyeR.style.display = ""; mouthBox.style.display = "";
    if (!m.cokeEyes && !m.pupilEyes) { eyeL.innerHTML = ""; eyeR.innerHTML = ""; }
    const fx = document.getElementById("oledFxLayer");
    if (!fx) return;
    if (m.id === "happy") {
      mouthBox.style.width = "36px"; mouthBox.style.height = "10px";
      mouthBox.style.borderRadius = "0 0 99px 99px";
      fx.innerHTML = `<span class="happy-cheek left"></span><span class="happy-cheek right"></span><span class="sparkle-star" style="left:16%;top:22px;">✦</span><span class="sparkle-star" style="right:16%;top:26px;animation-delay:0.6s;">✦</span>`;
    } else if (m.id === "sports") {
      eyeL.style.transform = ""; eyeR.style.transform = "";
      eyeL.classList.add("svg-eye"); eyeR.classList.add("svg-eye");
      eyeL.innerHTML = tireSvg(color); eyeR.innerHTML = tireSvg(color);
      fx.innerHTML = `<span class="speed-line" style="top:24px;width:110px;"></span><span class="speed-line" style="top:64px;width:140px;animation-delay:0.25s;"></span><span class="speed-line" style="top:116px;width:95px;animation-delay:0.5s;"></span><div class="roam-tire">${tireSvg(color)}</div>`;
    } else if (m.id === "gaming") {
      eyeL.style.transform = ""; eyeR.style.transform = "";
      eyeR.style.display = "none"; mouthBox.style.display = "none";
      eyeL.classList.add("svg-eye");
      eyeL.style.width = "112px"; eyeL.style.height = "74px";
      eyeL.innerHTML = controllerSvg(color);
      fx.innerHTML = `<span class="game-hud-chip">LVL UP +100</span><span class="sparkle-star" style="left:12%;top:18px;">★</span><span class="sparkle-star" style="right:14%;bottom:24px;animation-delay:0.5s;">★</span>`;
    } else if (m.id === "lazy") {
      const poses = ["translateY(10px)", "translate(-10px, 9px)", "translate(10px, 9px)", "translateY(6px)"];
      let pi = 0;
      lazyTimer = setInterval(() => {
        if (activeModeId !== "lazy") { clearInterval(lazyTimer); lazyTimer = null; return; }
        eyesRow.style.transform = poses[pi++ % poses.length];
      }, 1500);
    } else if (m.id === "music") {
      const bars = Array.from({ length: 10 }, (_, i) => `<span class="eq-bar" style="animation-delay:${(i * 0.08).toFixed(2)}s;"></span>`).join("");
      fx.innerHTML = `<span class="music-note" style="left:12%;top:72px;">🎵</span><span class="music-note" style="left:32%;top:84px;animation-delay:0.6s;">♪</span><span class="music-note" style="right:28%;top:78px;animation-delay:1.1s;">🎵</span><span class="music-note" style="right:10%;top:88px;animation-delay:1.7s;">♫</span><span class="sparkle-star" style="left:20%;top:22px;">✦</span><span class="sparkle-star" style="right:18%;top:24px;animation-delay:0.7s;">✦</span><div class="eq-bars">${bars}</div>`;
    }
  }

  function applyModeVisuals(m, color, font) {
    if (typeof clearSpecialOledText === "function") clearSpecialOledText(true);
    const bezel = document.getElementById("oledBezel");
    if (bezel) bezel.style.backgroundColor = m.bg;
    if (typeof applyFace === "function") applyFace(m.face);
    applyCokeBottleEyes(Boolean(m.cokeEyes), color);
    applyPupilEyes(Boolean(m.pupilEyes), activePupilStyle, color);
    if (!m.cokeEyes && !m.pupilEyes && typeof applyCustomColor === "function") applyCustomColor(color, m.name);
    applyModeFx(m, color);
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
      [["cyan-red", "Cyan + Red"], ["half-lid", "Half-Lid Smug"], ["neon-wink", "Neon Wink"], ["royal-gold", "Blue + Gold"], ["dizzy", "Dizzy Spiral"], ["heart-eyes", "Heart Eyes"], ["shades", "Cool Shades"], ["dollar", "$ Rich $"], ["goofy", "Goofy Eyes"], ["laser", "Laser Visor"]].forEach(([k, lbl]) => {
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
