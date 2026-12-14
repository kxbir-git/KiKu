(function () {
  const PRODUCT_ENVS = [
    {
      id: "neo", name: "CokeBuddy", short: "CokeBuddy", blePrefix: "SmartKeychain",
      theme: "dual-cyan", themeLabel: "Dual OLED", face: "normal", badge: "ESP32-C3 · Keychain",
      desc: "Flagship smart OLED keychain with tactile switch, punch/motion reaction & BLE alerts.",
      controls: [
        { label: "Tactile Click", cmd: "click", val: "single", tone: "cyber_beep", alert: "CLICK OK" },
        { label: "Happy Wink", cmd: "face", val: "happy", tone: "bubble_pop", alert: "CokeBuddy HAPPY" },
        { label: "Punch Test (Angry)", cmd: "motion", val: "punch", tone: "uhoh", alert: "OUCH! ANGRY" },
        { label: "Find My CokeBuddy", cmd: "beep", val: true, tone: "classic_ring", alert: "BEEP SENT" },
      ],
    },
    {
      id: "desk-buddy", name: "Desk Buddy", short: "Desk Buddy", blePrefix: "CokeBuddy-DeskBuddy",
      theme: "amber", themeLabel: "Amber Desk", face: "normal", badge: "Desk Stand · Pomodoro",
      desc: "Desktop OLED companion with 25m focus timer, desk clock, posture & water reminders.",
      controls: [
        { label: "Start 25m Focus", cmd: "desk_focus", val: 25, tone: "chime", alert: "FOCUS 25:00" },
        { label: "Desk Clock Mode", cmd: "desk_clock", val: true, tone: "pulse", alert: "CLOCK MODE" },
        { label: "Drink Water Alert", cmd: "notify", val: "Drink Water", tone: "bubble_pop", alert: "HYDRATE!" },
        { label: "Chill / Break", cmd: "face", val: "sleep", tone: "chime", alert: "BREAK TIME" },
      ],
    },
    {
      id: "mochi", name: "Mochi Keychain", short: "Mochi Keychain", blePrefix: "CokeBuddy-Mochi",
      theme: "mochi-pastel", themeLabel: "Mochi Pastel", face: "happy", badge: "Kawaii Curve · Pastel",
      desc: "Soft-curve pastel OLED buddy with kawaii blush eyes & gentle mochi chimes.",
      controls: [
        { label: "Sakura Blush", cmd: "theme_color", val: "#F472B6", tone: "bubble_pop", alert: "SAKURA GLOW" },
        { label: "Matcha Mint", cmd: "theme_color", val: "#6EE7B7", tone: "chime", alert: "MATCHA GLOW" },
        { label: "Taro Lavender", cmd: "theme_color", val: "#C084FC", tone: "bubble_pop", alert: "TARO GLOW" },
        { label: "Mochi Hug", cmd: "face", val: "happy", tone: "victory", alert: "MOCHI ♥ YOU" },
      ],
    },
    {
      id: "gaming", name: "Gaming Keychain", short: "Gaming Keychain", blePrefix: "CokeBuddy-Gaming",
      theme: "gaming-arcade", themeLabel: "Arcade RGB", face: "normal", badge: "D-Pad + A/B · Arcade",
      desc: "Retro handheld OLED buddy with D-Pad, A/B triggers, chiptune SFX & combo mode.",
      controls: [
        { label: "A Button (Fire)", cmd: "gamepad", val: "A", tone: "laser", alert: "BUTTON A!" },
        { label: "B Button (Jump)", cmd: "gamepad", val: "B", tone: "boing", alert: "BUTTON B!" },
        { label: "Combo +100", cmd: "combo", val: 100, tone: "retro_arcade", alert: "COMBO +100" },
        { label: "Boss Mode", cmd: "face", val: "angry", tone: "police_siren", alert: "BOSS FIGHT" },
      ],
    },
    {
      id: "clip-headphones", name: "Clip Headphones Buddy", short: "Clip Headphones", blePrefix: "CokeBuddy-ClipBuddy",
      theme: "headphone-pulse", themeLabel: "Pulse EQ", face: "normal", badge: "Spring Clip · Audio EQ",
      desc: "Clips onto headphones or desk edge with EQ pulse eyes & gentle call/message alerts.",
      controls: [
        { label: "Audio EQ Pulse", cmd: "eq_pulse", val: true, tone: "pulse", alert: "EQ PULSE ON" },
        { label: "Gentle Call Ping", cmd: "notify", val: "CALL: Incoming", tone: "chime", alert: "CALL ALERT" },
        { label: "Bass Boost Glow", cmd: "theme_color", val: "#38BDF8", tone: "cyber_beep", alert: "BASS SYNC" },
        { label: "Quiet / DND", cmd: "face", val: "sleep", tone: "pulse", alert: "DND MODE" },
      ],
    },
    {
      id: "spotify", name: "Spotify Buddy", short: "Spotify", blePrefix: "CokeBuddy-Spotify",
      theme: "cyber", themeLabel: "Spotify Green", face: "happy", badge: "Now Playing · Beat Sync",
      desc: "Live Spotify track display on OLED, beat-reactive eyes & instant Play/Pause/Skip control.",
      hasMusicControls: true,
      controls: [
        { label: "Play / Pause", cmd: "spotify", val: "play_pause", tone: "bubble_pop", alert: "SPOTIFY PLAY/PAUSE" },
        { label: "Next Track", cmd: "spotify", val: "next", tone: "cyber_beep", alert: "NEXT TRACK" },
        { label: "Prev Track", cmd: "spotify", val: "prev", tone: "cyber_beep", alert: "PREV TRACK" },
        { label: "Beat Sync Eyes", cmd: "spotify", val: "beat_sync", tone: "pulse", alert: "BEAT SYNC ON" },
      ],
    },
    {
      id: "spotify-hairpin", name: "Spotify Girls Hair Pin", short: "Spotify Hair Pin", blePrefix: "CokeBuddy-HairPin",
      theme: "mochi-pastel", themeLabel: "Rose Sparkle", face: "happy", badge: "Smart Hairpin · Music LED",
      desc: "Wearable smart music hairpin — tap pin to play/skip Spotify & glow in pastel beat sync.",
      hasMusicControls: true,
      controls: [
        { label: "Rose Pink Glow", cmd: "hairpin_glow", val: "#FB7185", tone: "chime", alert: "ROSE SPARKLE" },
        { label: "Lavender Glow", cmd: "hairpin_glow", val: "#C084FC", tone: "bubble_pop", alert: "LAVENDER GLOW" },
        { label: "Tap Pin: Next Song", cmd: "spotify", val: "next", tone: "chime", alert: "HAIRPIN SKIP" },
        { label: "Beat Shimmer", cmd: "hairpin_shimmer", val: true, tone: "victory", alert: "SHIMMER ON" },
      ],
    },
  ];

  let activeEnvId = localStorage.getItem("kiku_active_env") || "neo";

  function saveEnvState(id, patch) {
    try {
      const all = JSON.parse(localStorage.getItem("kiku_env_states") || "{}");
      all[id] = Object.assign({}, all[id] || {}, patch);
      localStorage.setItem("kiku_env_states", JSON.stringify(all));
    } catch (_) {}
  }

  function getEnvState(id) {
    try { return JSON.parse(localStorage.getItem("kiku_env_states") || "{}")[id] || {}; }
    catch (_) { return {}; }
  }

  window.runEnvAction = function (envId, idx) {
    const env = PRODUCT_ENVS.find((p) => p.id === envId);
    const act = env && env.controls[idx];
    if (!act) return;
    if (act.cmd === "face" && typeof applyFace === "function") applyFace(act.val);
    if ((act.cmd === "theme_color" || act.cmd === "hairpin_glow") && typeof applyCustomColor === "function") {
      applyCustomColor(act.val, act.label);
    }
    if (act.cmd === "motion" && typeof triggerMotion === "function") { triggerMotion(act.val); return; }
    if (typeof playTone === "function") playTone(act.tone, `${env.short}: ${act.label}`);
    if (typeof showAlert === "function") showAlert(env.short.toUpperCase(), act.alert);
    if (typeof sendCmd === "function") sendCmd({ cmd: act.cmd, product: env.id, value: act.val });
  };

  window.sendSpotifyTrack = function (envId) {
    const input = document.getElementById("spotifyTrackInput");
    const track = (input ? input.value.trim() : "") || "Starboy - The Weeknd";
    saveEnvState(envId, { track });
    if (typeof showAlert === "function") showAlert("NOW PLAYING", track);
    if (typeof playTone === "function") playTone("chime", track);
    if (typeof sendCmd === "function") sendCmd({ cmd: "spotify_track", product: envId, track });
    const tag = document.getElementById("oledCustomTag");
    if (tag) { tag.textContent = "♪ " + track; tag.style.display = "block"; }
  };

  window.selectProductEnv = function (envId) {
    const env = PRODUCT_ENVS.find((p) => p.id === envId) || PRODUCT_ENVS[0];
    activeEnvId = env.id;
    localStorage.setItem("kiku_active_env", env.id);
    if (typeof curBuddy !== "undefined") curBuddy = env.name;
    if (typeof applyTheme === "function") applyTheme(env.theme, env.themeLabel);
    if (typeof applyFace === "function") applyFace(env.face);
    document.querySelectorAll(".buddy-btn").forEach((b) => b.classList.toggle("selected", b.dataset.buddy === env.id));
    if (typeof sendCmd === "function") sendCmd({ cmd: "product_env", product: env.id, ble: env.blePrefix });
    if (typeof log === "function") log(`Environment -> ${env.name} (${env.blePrefix})`);
    renderProductEnvs();
  };

  function renderProductEnvs() {
    const grid = document.getElementById("productEnvGrid");
    const panel = document.getElementById("productEnvPanel");
    if (!grid || !panel) return;
    grid.innerHTML = PRODUCT_ENVS.map((p) =>
      `<button type="button" class="btn ${p.id === activeEnvId ? "selected" : ""}" style="padding:9px 8px;font-size:11px;" onclick="selectProductEnv('${p.id}')">${p.short}</button>`
    ).join("");
    const env = PRODUCT_ENVS.find((p) => p.id === activeEnvId) || PRODUCT_ENVS[0];
    const saved = getEnvState(env.id);
    const musicHtml = env.hasMusicControls
      ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);display:flex;gap:6px;">
           <input id="spotifyTrackInput" class="field" value="${(saved.track || "Blinding Lights - The Weeknd").replace(/"/g, "&quot;")}" placeholder="Song / Artist Name" style="flex:1;" />
           <button type="button" class="btn btn-primary" style="padding:8px 12px;font-size:11px;white-space:nowrap;" onclick="sendSpotifyTrack('${env.id}')">Sync</button>
         </div>`
      : "";
    panel.innerHTML = `
      <div class="row" style="margin-bottom:4px;"><strong style="font-size:13px;">${env.name}</strong><span style="font-size:10px;font-family:monospace;color:var(--red);">${env.badge}</span></div>
      <div class="card-sub" style="margin-bottom:8px;">${env.desc} · BLE: <code>${env.blePrefix}</code></div>
      <div class="grid-2">${env.controls.map((c, i) => `<button type="button" class="btn ${i === 0 ? "btn-primary" : ""}" style="font-size:11px;padding:9px 8px;" onclick="runEnvAction('${env.id}', ${i})">${c.label}</button>`).join("")}</div>
      ${musicHtml}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderProductEnvs();
    const env = PRODUCT_ENVS.find((p) => p.id === activeEnvId);
    if (env && typeof applyTheme === "function") {
      if (typeof curBuddy !== "undefined") curBuddy = env.name;
      applyTheme(env.theme, env.themeLabel);
    }
  });
})();
