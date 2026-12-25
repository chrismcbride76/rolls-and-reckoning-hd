// =====================================================================
//  ROLLS & RECKONING HD (v2) — 1080p Core Engine (global namespace G)
//  1920x1080 logical canvas, fixed 60Hz loop, Switch Pro Controller
//  (1P + 2P) + 360° analog + rumble + auto Android touch overlay +
//  keyboard, WebAudio chiptune/synth, HD sprites & dynamic glow.
// =====================================================================
(function () {
  const G = (window.G = {});
  const CFG = window.CONFIG;
  G.CONFIG = CFG;
  G.W = 1920; G.H = 1080;
  G.FONT = '"Press Start 2P", "Courier New", monospace';
  G.UI_FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

  const canvas = document.getElementById('game');
  canvas.width = G.W; canvas.height = G.H;
  const ctx = (G.ctx = canvas.getContext('2d'));
  ctx.imageSmoothingEnabled = false;
  G.canvas = canvas;

  function resize() {
    const s = Math.min(innerWidth / G.W, innerHeight / G.H);
    canvas.style.width = Math.floor(G.W * s) + 'px';
    canvas.style.height = Math.floor(G.H * s) + 'px';
    G.screenScale = s;
  }
  addEventListener('resize', resize); resize();

  // ------------------------------------------------------------ utils
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  G.aabb = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  G.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  G.rect = (x, y, w, h, color, c = G.ctx) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = G.clamp((n >> 16) + amt, 0, 255);
    const g = G.clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = G.clamp((n & 255) + amt, 0, 255);
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  G.shade = shade;

  // Dynamic HD radial glow / bloom helper
  G.glow = (c, x, y, r, color = '#ffd23f', alpha = 0.35) => {
    if (r <= 0 || alpha <= 0) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = alpha;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.restore();
  };

  G.text = (str, x, y, o = {}) => {
    const c = o.ctx || G.ctx;
    const size = o.size || 24;
    c.save();
    if (o.alpha != null) c.globalAlpha = o.alpha;
    c.font = (o.weight ? o.weight + ' ' : '') + `${size}px ${o.font || G.FONT}`;
    c.textAlign = o.align || 'left';
    c.textBaseline = o.baseline || 'top';
    if (o.shadow !== false) {
      c.fillStyle = o.shadowColor || 'rgba(0,0,0,0.78)';
      const d = Math.max(2, Math.round(size / 8));
      c.fillText(str, Math.round(x + d), Math.round(y + d));
    }
    c.fillStyle = o.color || '#fff';
    c.fillText(str, Math.round(x), Math.round(y));
    c.restore();
  };
  G.wrapText = (str, maxWidth, size, font) => {
    const c = G.ctx; c.save(); c.font = `${size}px ${font || G.FONT}`;
    const words = String(str).split(' '); const lines = []; let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    c.restore(); return lines;
  };
  G.measure = (str, size, font) => { const c = G.ctx; c.save(); c.font = `${size}px ${font || G.FONT}`; const w = c.measureText(str).width; c.restore(); return w; };

  // ------------------------------------------------------------ UNIFIED INPUT
  // Supports: Switch Pro Controller (auto-detected), Xbox/PS/Generic Gamepads (1P & 2P),
  // Android TV Remote (DPAD + Enter/Back), Android Phone Touch Overlay, and Keyboard.
  G.inputMode = 'keyboard'; // 'switch' | 'gamepad' | 'touch' | 'keyboard'
  G.connectedPads = 0;

  const KEYMAP1 = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    jump: ['Space', 'KeyZ'], action: ['KeyX', 'KeyJ'], dash: ['KeyC', 'KeyK', 'ShiftLeft', 'ShiftRight'],
    pause: ['Escape', 'KeyP'], confirm: ['Enter', 'Space', 'KeyZ'], back: ['Escape', 'Backspace'], mute: ['KeyM']
  };
  const KEYMAP2 = {
    left: ['KeyJ'], right: ['KeyL'], up: ['KeyI'], down: ['KeyK'],
    jump: ['KeyU', 'Numpad0'], action: ['KeyO', 'Numpad1'], dash: ['KeyP', 'Numpad2', 'ControlRight'],
    pause: [], confirm: ['NumpadEnter'], back: [], mute: []
  };

  const keys = {};
  let kbQueued = new Set(), kbPressed = new Set(), kbQueuedUp = new Set(), kbReleased = new Set();
  addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
    G.audio.init();
    if (!e.repeat) kbQueued.add(e.code);
    keys[e.code] = true;
    if (G.inputMode !== 'switch' && G.inputMode !== 'gamepad') G.inputMode = 'keyboard';
    hideTouchOverlay();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; kbQueuedUp.add(e.code); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  addEventListener('mousedown', () => G.audio.init());

  // Touch state (virtual analog stick + action buttons)
  const touchState = { ax: 0, ay: 0, down: {}, prev: {}, pressed: {}, released: {} };
  let touchOverlayEl = null;
  function showTouchOverlay() {
    if (touchOverlayEl && G.connectedPads === 0) touchOverlayEl.classList.add('visible');
  }
  function hideTouchOverlay() {
    if (touchOverlayEl) touchOverlayEl.classList.remove('visible');
  }

  function setupTouchControls() {
    touchOverlayEl = document.getElementById('touch-controls');
    if (!touchOverlayEl) return;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) { G.inputMode = 'touch'; showTouchOverlay(); }

    const vib = (ms = 14) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

    // Floating left-half thumbstick (snaps right under wherever the left thumb lands!)
    const leftZone = document.getElementById('touch-left-zone');
    const stickEl = document.getElementById('touch-stick');
    const stickKnob = document.getElementById('touch-knob');
    let stickId = null, stickCx = 0, stickCy = 0, stickR = 68;

    if (leftZone && stickEl) {
      leftZone.addEventListener('pointerdown', (e) => {
        e.preventDefault(); G.audio.init(); G.inputMode = 'touch'; showTouchOverlay();
        if (stickId !== null) return;
        stickId = e.pointerId; leftZone.setPointerCapture(e.pointerId);
        const zr = leftZone.getBoundingClientRect();
        stickCx = G.clamp(e.clientX, 82, zr.right - 78);
        stickCy = G.clamp(e.clientY, zr.top + 82, window.innerHeight - 82);
        stickEl.style.left = Math.round(stickCx - 78) + 'px';
        stickEl.style.top = Math.round(stickCy - zr.top - 78) + 'px';
        stickEl.style.bottom = 'auto';
        stickEl.classList.add('engaged');
        vib(10);
        updateStick(e.clientX, e.clientY);
      });
      leftZone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== stickId) return;
        e.preventDefault(); updateStick(e.clientX, e.clientY);
      });
      const endStick = (e) => {
        if (e.pointerId !== stickId) return;
        stickId = null; touchState.ax = 0; touchState.ay = 0;
        stickEl.classList.remove('engaged');
        if (stickKnob) stickKnob.style.transform = 'translate(0px, 0px)';
      };
      leftZone.addEventListener('pointerup', endStick);
      leftZone.addEventListener('pointercancel', endStick);
    }
    function updateStick(cx, cy) {
      let dx = cx - stickCx, dy = cy - stickCy;
      const d = Math.hypot(dx, dy);
      if (d > stickR) { dx = (dx / d) * stickR; dy = (dy / d) * stickR; }
      touchState.ax = Math.abs(dx / stickR) < 0.14 ? 0 : dx / stickR;
      touchState.ay = Math.abs(dy / stickR) < 0.14 ? 0 : dy / stickR;
      if (stickKnob) stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    // Stick vs Chunky D-Pad toggle
    const modeBtn = document.getElementById('btn-stickmode');
    let dpadMode = localStorage.getItem('rnr_hd_dpad') === '1';
    const applyDpad = () => {
      touchOverlayEl.classList.toggle('dpad-mode', dpadMode);
      if (modeBtn) modeBtn.textContent = dpadMode ? 'STICK' : 'PAD';
    };
    applyDpad();
    if (modeBtn) {
      modeBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation(); vib(16);
        dpadMode = !dpadMode; localStorage.setItem('rnr_hd_dpad', dpadMode ? '1' : '0');
        touchState.ax = 0; touchState.ay = 0;
        applyDpad();
      });
    }

    // Bind all touch buttons (action buttons + D-Pad buttons)
    touchOverlayEl.querySelectorAll('[data-act]').forEach((btn) => {
      const act = btn.getAttribute('data-act');
      const down = (e) => {
        e.preventDefault(); G.audio.init(); G.inputMode = 'touch'; showTouchOverlay();
        touchState.down[act] = true; btn.classList.add('active'); vib(14);
        if (act === 'jump') touchState.down.confirm = true;
      };
      const up = (e) => {
        e.preventDefault(); touchState.down[act] = false; btn.classList.remove('active');
        if (act === 'jump') touchState.down.confirm = false;
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('pointerleave', up);
    });
  }

  // Per-world smart touch layout updater
  G.setTouchLayout = (worldId) => {
    if (!touchOverlayEl) return;
    touchOverlayEl.classList.remove('mode-gd', 'mode-ski');
    const actBtn = document.getElementById('btn-act');
    const dashBtn = document.getElementById('btn-dash');
    const jumpBtn = document.getElementById('btn-jump');
    if (actBtn) actBtn.textContent = 'ACT';
    if (dashBtn) dashBtn.textContent = 'DASH';
    if (jumpBtn) jumpBtn.textContent = 'JUMP';
    if (worldId === 'dig') {
      if (actBtn) actBtn.textContent = 'DIG';
      if (dashBtn) dashBtn.textContent = 'HOOK';
    } else if (worldId === 'summit') {
      if (actBtn) actBtn.textContent = 'GRAB';
      if (dashBtn) dashBtn.textContent = 'DASH';
    } else if (worldId === 'depths') {
      if (actBtn) actBtn.textContent = 'NAIL';
      if (dashBtn) dashBtn.textContent = 'DASH';
    } else if (worldId === 'rollmadness') {
      touchOverlayEl.classList.add('mode-gd');
    } else if (worldId === 'showdown') {
      if (actBtn) actBtn.textContent = 'ITEM';
      if (dashBtn) dashBtn.textContent = 'BOOST';
    } else if (worldId === 'ski') {
      touchOverlayEl.classList.add('mode-ski');
      if (actBtn) actBtn.textContent = 'PIZZA';
    }
  };

  // Gamepad polling (supports 2 players; detects Nintendo Switch Pro Controller)
  const padStates = [
    { down: {}, prev: {}, pressed: {}, released: {}, ax: 0, ay: 0, isSwitch: false, id: '' },
    { down: {}, prev: {}, pressed: {}, released: {}, ax: 0, ay: 0, isSwitch: false, id: '' }
  ];
  const DEADZONE = 0.2;

  function isSwitchPad(pad) {
    const id = (pad.id || '').toLowerCase();
    return id.includes('nintendo') || id.includes('pro controller') || id.includes('057e') || id.includes('joy-con');
  }

  function pollGamepads() {
    const raw = navigator.getGamepads ? navigator.getGamepads() : [];
    const active = [];
    for (let i = 0; i < raw.length; i++) if (raw[i] && raw[i].connected) active.push(raw[i]);
    G.connectedPads = active.length;
    if (active.length > 0) hideTouchOverlay();

    for (let p = 0; p < 2; p++) {
      const st = padStates[p];
      const pad = active[p];
      st.prev = { ...st.down };
      st.down = {}; st.pressed = {}; st.released = {};
      st.ax = 0; st.ay = 0;

      if (pad) {
        st.isSwitch = isSwitchPad(pad);
        st.id = pad.id || '';
        const b = (i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.35));
        let ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
        const mag = Math.hypot(ax, ay);
        if (mag < DEADZONE) { ax = 0; ay = 0; }
        else {
          const norm = G.clamp((mag - DEADZONE) / (1 - DEADZONE), 0, 1);
          ax = (ax / mag) * norm; ay = (ay / mag) * norm;
        }
        // D-pad overrides or adds to analog
        if (b(14)) ax = -1;
        if (b(15)) ax = 1;
        if (b(12)) ay = -1;
        if (b(13)) ay = 1;
        st.ax = G.clamp(ax, -1, 1);
        st.ay = G.clamp(ay, -1, 1);

        st.down.left = st.ax < -0.35;
        st.down.right = st.ax > 0.35;
        st.down.up = st.ay < -0.35;
        st.down.down = st.ay > 0.35;

        // Nintendo Switch Pro standard layout:
        // buttons[0]=B(bottom), buttons[1]=A(right), buttons[2]=Y(left), buttons[3]=X(top)
        // buttons[4]=L, buttons[5]=R, buttons[6]=ZL, buttons[7]=ZR, buttons[8]=Minus, buttons[9]=Plus
        st.down.jump = b(0);
        st.down.action = b(2) || b(4) || b(6);
        st.down.dash = b(3) || b(5) || b(7);
        st.down.confirm = st.isSwitch ? (b(1) || b(0)) : (b(0) || b(1));
        st.down.back = st.isSwitch ? (b(0) || b(8)) : (b(1) || b(8));
        st.down.pause = b(9);

        const anyPressed = Object.values(st.down).some(Boolean) || mag > 0.35;
        if (anyPressed && p === 0) {
          G.audio.init();
          G.inputMode = st.isSwitch ? 'switch' : 'gamepad';
        }
      }

      for (const act of ['left', 'right', 'up', 'down', 'jump', 'action', 'dash', 'confirm', 'back', 'pause']) {
        st.pressed[act] = !!st.down[act] && !st.prev[act];
        st.released[act] = !st.down[act] && !!st.prev[act];
      }
    }

    // Touch edge detection (preserve D-Pad button holds when in dpad-mode)
    const dpadOn = touchOverlayEl && touchOverlayEl.classList.contains('dpad-mode');
    if (!dpadOn) {
      touchState.down.left = touchState.ax < -0.32;
      touchState.down.right = touchState.ax > 0.32;
      touchState.down.up = touchState.ay < -0.32;
      touchState.down.down = touchState.ay > 0.32;
    }
    for (const act of ['left', 'right', 'up', 'down', 'jump', 'action', 'dash', 'confirm', 'back', 'pause']) {
      touchState.pressed[act] = !!touchState.down[act] && !touchState.prev[act];
      touchState.released[act] = !touchState.down[act] && !!touchState.prev[act];
    }
    touchState.prev = { ...touchState.down };
  }

  G.rumble = (dur = 120, weak = 0.4, strong = 0.5, padIdx = 0) => {
    try {
      const raw = navigator.getGamepads ? navigator.getGamepads() : [];
      const active = [];
      for (let i = 0; i < raw.length; i++) if (raw[i] && raw[i].connected) active.push(raw[i]);
      const pad = active[padIdx];
      if (pad && pad.vibrationActuator && pad.vibrationActuator.playEffect) {
        pad.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: weak, strongMagnitude: strong });
      }
    } catch (e) {}
  };

  // Dynamic button label helper for HUD & intro screens
  const BTN_LABELS = {
    switch:   { move: 'L-Stick / D-Pad', jump: 'B', action: 'Y / ZL', dash: 'ZR / X', confirm: 'A', back: 'B', pause: '+' },
    gamepad:  { move: 'L-Stick / D-Pad', jump: 'A', action: 'X / LT', dash: 'RT / Y', confirm: 'A', back: 'B', pause: 'Start' },
    touch:    { move: 'Stick', jump: 'JUMP', action: 'ACT', dash: 'DASH', confirm: 'JUMP', back: 'BACK', pause: '||' },
    keyboard: { move: 'Arrows / WASD', jump: 'Space / Z', action: 'X / J', dash: 'C / Shift', confirm: 'Enter', back: 'Esc', pause: 'Esc' }
  };
  G.btn = (act) => (BTN_LABELS[G.inputMode] || BTN_LABELS.keyboard)[act] || act;

  function makeInputPort(padIdx, keymap, includeTouch) {
    return {
      down: (a) => (keymap[a] && keymap[a].some((k) => keys[k])) || !!padStates[padIdx].down[a] || (includeTouch && !!touchState.down[a]),
      pressed: (a) => (keymap[a] && keymap[a].some((k) => kbPressed.has(k))) || !!padStates[padIdx].pressed[a] || (includeTouch && !!touchState.pressed[a]),
      released: (a) => (keymap[a] && keymap[a].some((k) => kbReleased.has(k))) || !!padStates[padIdx].released[a] || (includeTouch && !!touchState.released[a]),
      keyDown: (code) => !!keys[code],
      keyPressed: (code) => kbPressed.has(code),
      // Digital -1..1
      axisX() { return (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0); },
      axisY() { return (this.down('down') ? 1 : 0) - (this.down('up') ? 1 : 0); },
      // True analog -1..1 (falls back to digital)
      analogX() {
        const px = padStates[padIdx].ax;
        if (Math.abs(px) > 0.05) return px;
        if (includeTouch && Math.abs(touchState.ax) > 0.05) return touchState.ax;
        return this.axisX();
      },
      analogY() {
        const py = padStates[padIdx].ay;
        if (Math.abs(py) > 0.05) return py;
        if (includeTouch && Math.abs(touchState.ay) > 0.05) return touchState.ay;
        return this.axisY();
      },
      consume: () => { kbPressed = new Set(); padStates[padIdx].pressed = {}; if (includeTouch) touchState.pressed = {}; }
    };
  }
  G.input = makeInputPort(0, KEYMAP1, true);
  G.input2 = makeInputPort(1, KEYMAP2, false);

  function beginTick() {
    kbPressed = kbQueued; kbQueued = new Set();
    kbReleased = kbQueuedUp; kbQueuedUp = new Set();
    pollGamepads();
  }
  function endTick() { kbPressed = new Set(); kbReleased = new Set(); }

  // ------------------------------------------------------------ AUDIO & MUSIC
  const A = (G.audio = { ctx: null, muted: localStorage.getItem('rnr_hd_muted') === '1' });
  A.init = () => {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    A.master = A.ctx.createGain(); A.master.gain.value = A.muted ? 0 : 0.55; A.master.connect(A.ctx.destination);
    A.sfxBus = A.ctx.createGain(); A.sfxBus.gain.value = 1; A.sfxBus.connect(A.master);
    A.musicBus = A.ctx.createGain(); A.musicBus.gain.value = 0.55; A.musicBus.connect(A.master);
    const len = A.ctx.sampleRate; const buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.noiseBuf = buf;
    if (G.music._pending) { const p = G.music._pending; G.music._pending = null; G.music.play(p, { restart: true }); }
  };
  A.setMuted = (m) => { A.muted = m; localStorage.setItem('rnr_hd_muted', m ? '1' : '0'); if (A.master) A.master.gain.value = m ? 0 : 0.55; };
  A.toggleMute = () => A.setMuted(!A.muted);
  A.tone = (o) => {
    if (!A.ctx) return;
    const t = (o.at != null ? o.at : A.ctx.currentTime) + (o.delay || 0);
    const dur = o.dur || 0.1; const vol = o.vol == null ? 0.15 : o.vol;
    const osc = A.ctx.createOscillator(); const g = A.ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(Math.max(1, o.f || 440), t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.bus === 'music' ? A.musicBus : A.sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
  };
  A.noise = (o) => {
    if (!A.ctx) return;
    const t = (o.at != null ? o.at : A.ctx.currentTime) + (o.delay || 0);
    const dur = o.dur || 0.1; const vol = o.vol == null ? 0.15 : o.vol;
    const src = A.ctx.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
    const filt = A.ctx.createBiquadFilter(); filt.type = o.filter || 'lowpass'; filt.frequency.setValueAtTime(o.f || 2000, t);
    if (o.f2) filt.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    const g = A.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(o.bus === 'music' ? A.musicBus : A.sfxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  };
  const arp = (freqs, step, o = {}) => freqs.forEach((f, i) => A.tone({ type: o.type || 'square', f, dur: o.dur || step * 1.5, vol: o.vol || 0.12, delay: i * step }));
  const SFX = {
    jump: () => A.tone({ type: 'square', f: 280, f2: 560, dur: 0.12, vol: 0.1 }),
    doublejump: () => A.tone({ type: 'square', f: 420, f2: 840, dur: 0.12, vol: 0.1 }),
    dash: () => { A.noise({ dur: 0.2, vol: 0.18, f: 2500, filter: 'highpass' }); A.tone({ type: 'sawtooth', f: 700, f2: 200, dur: 0.15, vol: 0.06 }); },
    roll: () => { A.tone({ type: 'square', f: 880, dur: 0.07, vol: 0.1 }); A.tone({ type: 'square', f: 1320, dur: 0.12, vol: 0.1, delay: 0.07 }); },
    golden: () => arp([660, 880, 1100, 1320, 1760], 0.07, { type: 'triangle', vol: 0.18 }),
    slash: () => A.noise({ dur: 0.09, vol: 0.22, f: 3000, filter: 'bandpass' }),
    hit: () => { A.tone({ type: 'square', f: 220, f2: 80, dur: 0.1, vol: 0.15 }); A.noise({ dur: 0.06, vol: 0.15, f: 1500 }); },
    hurt: () => A.tone({ type: 'sawtooth', f: 400, f2: 90, dur: 0.28, vol: 0.16 }),
    die: () => { A.tone({ type: 'square', f: 500, f2: 50, dur: 0.55, vol: 0.15 }); A.noise({ dur: 0.45, vol: 0.2, f: 900 }); },
    mine: () => { A.noise({ dur: 0.06, vol: 0.18, f: 1200, filter: 'bandpass' }); A.tone({ type: 'triangle', f: 160, dur: 0.05, vol: 0.12 }); },
    break: () => A.noise({ dur: 0.16, vol: 0.25, f: 1600, f2: 300 }),
    boost: () => A.noise({ dur: 0.25, vol: 0.12, f: 700, filter: 'bandpass' }),
    goal: () => { arp([523, 659, 784, 1047, 1319], 0.08, { vol: 0.14 }); A.noise({ dur: 0.8, vol: 0.12, f: 3000, filter: 'highpass' }); },
    select: () => A.tone({ type: 'square', f: 660, dur: 0.05, vol: 0.08 }),
    confirm: () => { A.tone({ type: 'square', f: 660, dur: 0.06, vol: 0.1 }); A.tone({ type: 'square', f: 990, dur: 0.12, vol: 0.1, delay: 0.06 }); },
    back: () => A.tone({ type: 'square', f: 440, f2: 330, dur: 0.1, vol: 0.08 }),
    checkpoint: () => arp([523, 659, 784, 1047], 0.08, { type: 'triangle', vol: 0.16 }),
    explode: () => { A.noise({ dur: 0.6, vol: 0.35, f: 700, f2: 100 }); A.tone({ type: 'sine', f: 120, f2: 30, dur: 0.5, vol: 0.25 }); },
    bounce: () => A.tone({ type: 'triangle', f: 200, f2: 500, dur: 0.1, vol: 0.14 }),
    land: () => A.noise({ dur: 0.05, vol: 0.08, f: 500 }),
    craft: () => arp([392, 523, 659, 784, 1047], 0.06, { type: 'triangle', vol: 0.15 }),
    meow: () => { A.tone({ type: 'triangle', f: 600, f2: 950, dur: 0.15, vol: 0.12 }); A.tone({ type: 'triangle', f: 950, f2: 500, dur: 0.25, vol: 0.12, delay: 0.14 }); },
    talk: () => A.tone({ type: 'square', f: G.rand(300, 480), dur: 0.035, vol: 0.04 }),
    pause: () => A.tone({ type: 'triangle', f: 440, dur: 0.08, vol: 0.1 }),
    heal: () => arp([440, 554, 659, 880], 0.05, { type: 'sine', vol: 0.15 }),
    piece: () => arp([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.09, { type: 'triangle', vol: 0.18 }),
    portal: () => A.tone({ type: 'sine', f: 200, f2: 1200, dur: 0.4, vol: 0.12 }),
    crumble: () => A.noise({ dur: 0.3, vol: 0.12, f: 800, f2: 200 }),
    spring: () => A.tone({ type: 'square', f: 150, f2: 900, dur: 0.18, vol: 0.12 }),
    whistle: () => { A.tone({ type: 'sine', f: 2200, dur: 0.15, vol: 0.12 }); A.tone({ type: 'sine', f: 2200, dur: 0.4, vol: 0.12, delay: 0.2 }); },
    boss: () => { A.tone({ type: 'sawtooth', f: 110, f2: 55, dur: 0.6, vol: 0.2 }); A.noise({ dur: 0.5, vol: 0.25, f: 500 }); },
    laser: () => { A.tone({ type: 'sawtooth', f: 900, f2: 180, dur: 0.22, vol: 0.14 }); A.noise({ dur: 0.18, vol: 0.14, f: 3000, filter: 'highpass' }); }
  };
  G.SFX = SFX;
  G.sfx = (name) => { if (SFX[name]) SFX[name](); };

  const NOTE_IDX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function noteFreq(tok) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(tok); if (!m) return null;
    let n = NOTE_IDX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const midi = (parseInt(m[3]) + 1) * 12 + n;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  G.noteFreq = noteFreq;
  const M = (G.music = { songs: {}, current: null, name: null, timer: null, startTime: 0, step: 0, nextTime: 0 });
  M.define = (name, song) => {
    const div = song.div || 2;
    const chans = song.channels.map((ch) => {
      const toks = ch.notes.trim().split(/\s+/);
      const ev = toks.map((t, i) => {
        if (t === '.' || t === '-') return null;
        let len = 1; while (toks[(i + len) % toks.length] === '-' && len < toks.length) len++;
        return { tok: t, len, f: ch.wave === 'noise' ? null : noteFreq(t) };
      });
      return { ...ch, toks, ev };
    });
    const maxLen = Math.max(...chans.map((c) => c.toks.length));
    M.songs[name] = { ...song, div, chans, maxLen, stepDur: 60 / song.bpm / div };
  };
  function schedStep(song, s, t) {
    for (const ch of song.chans) {
      const e = ch.ev[s % ch.toks.length]; if (!e) continue;
      const vol = ch.vol == null ? 0.06 : ch.vol;
      if (ch.wave === 'noise') {
        if (e.tok === 'k') A.tone({ type: 'sine', f: 160, f2: 40, dur: 0.16, vol: vol * 3, at: t, bus: 'music' });
        else if (e.tok === 's') A.noise({ dur: 0.12, vol: vol * 1.6, f: 1800, filter: 'bandpass', at: t, bus: 'music' });
        else if (e.tok === 'h') A.noise({ dur: 0.04, vol: vol * 0.8, f: 7000, filter: 'highpass', at: t, bus: 'music' });
      } else if (e.f) {
        A.tone({ type: ch.wave || 'square', f: e.f, dur: e.len * song.stepDur * 0.92, vol, at: t, bus: 'music', attack: 0.01 });
      }
    }
  }
  M.play = (name, o = {}) => {
    if (M.name === name && M.current && !o.restart) return;
    M.stop();
    if (!A.ctx) { M._pending = name; M.name = name; return; }
    const song = M.songs[name]; if (!song) return;
    M.current = song; M.name = name; M.step = 0;
    M.startTime = A.ctx.currentTime + 0.06; M.nextTime = M.startTime;
    M.timer = setInterval(() => {
      if (!M.current || !A.ctx) return;
      while (M.nextTime < A.ctx.currentTime + 0.15) {
        if (!song.loop && song.loop !== undefined && M.step >= song.maxLen) { M.stop(); return; }
        schedStep(song, M.step, M.nextTime);
        M.step++; M.nextTime += song.stepDur;
      }
    }, 25);
  };
  M.stop = () => { if (M.timer) clearInterval(M.timer); M.timer = null; M.current = null; M.name = null; M._pending = null; };
  M.time = () => (A.ctx && M.current ? A.ctx.currentTime - M.startTime : 0);

  // ------------------------------------------------------------ HD SPRITES (1080p scale)
  const spriteCache = {};
  G.makeSprite = (key, rows, palette) => {
    if (key && spriteCache[key]) return spriteCache[key];
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.' || ch === ' ' || !palette[ch]) continue; c.fillStyle = palette[ch]; c.fillRect(x, y, 1, 1); } });
    if (key) spriteCache[key] = cv; return cv;
  };
  G.drawSprite = (c, spr, x, y, scale = 4, flip = false) => {
    c.save(); c.imageSmoothingEnabled = false;
    const w = spr.width * scale, h = spr.height * scale;
    if (flip) { c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(spr, Math.round(-w / 2), Math.round(y - h), w, h); }
    else c.drawImage(spr, Math.round(x - w / 2), Math.round(y - h), w, h);
    c.restore();
  };

  // HD Ryan: default scale 4 => 48x88 px on 1080p canvas (hitbox ~32x78).
  // Supports o.shadowMode (for Badeline-style Shadow Ryan boss!).
  G.drawRyan = (c, x, y, o = {}) => {
    const s = o.scale || 4, f = o.facing || 1, st = o.state || 'idle', t = o.t || 0;
    const C = CFG.ryan.colors;
    const sh = !!o.shadowMode;
    const hair = o.hairColor || (sh ? '#a855f7' : C.hair);
    const hairD = o.hairDark || (sh ? '#581c87' : C.hairDark);
    const hairL = sh ? '#e879f9' : C.hairLight;
    const hood = sh ? '#2e1065' : C.hood, hoodL = sh ? '#5b21b6' : C.hoodLight, hoodD = sh ? '#1e0b42' : C.hoodDark;
    const skin = sh ? '#4c1d95' : C.skin, eye = sh ? '#ff2a55' : C.eye;
    c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
    let bob = 0, lb = 0, lf = 0, armDy = 0, armDx = 0, legLift = 0;
    if (st === 'run') {
      const ph = Math.floor(t * 13) % 4;
      lb = [-2, 0, 2, 0][ph]; lf = [2, 0, -2, 0][ph]; bob = ph % 2 ? -1 : 0; armDx = [1.5, 0, -1.5, 0][ph];
    } else if (st === 'jump') { lb = -1; lf = 1; legLift = 2; armDy = -3; }
    else if (st === 'fall') { lb = -1; lf = 1; armDy = -2; }
    else if (st === 'idle') { bob = Math.sin(t * 3.5) > 0.5 ? -0.4 : 0; }
    else if (st === 'crouch') { bob = 3; }
    else if (st === 'dash') { lb = -2; lf = 1; armDx = -2; }
    const P = (px, py, w, h, col) => {
      const rx = f > 0 ? px : 12 - px - w;
      c.fillStyle = o.flash ? '#ffffff' : col;
      c.fillRect(Math.round(x + (rx - 6) * s), Math.round(y + (py - 22) * s), Math.ceil(w * s), Math.ceil(h * s));
    };
    const B = bob;
    // subtle ground shadow when idle/run
    if (!o.noShadow && (st === 'idle' || st === 'run')) {
      c.fillStyle = 'rgba(0,0,0,0.28)';
      c.beginPath(); c.ellipse(x, y + 1, 5 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill();
    }
    // back arm
    if (st === 'climb') P(2, 6 + B, 2, 6, hoodD); else P(2 - armDx, 9 + B, 2, 6, hoodD);
    // legs & sneakers
    P(4 + lb, 16, 2, 5 - legLift, C.pantsDark); P(4 + lb, 20.5 - legLift, 3, 1.5, C.shoe); P(4 + lb, 21.5 - legLift, 3, 0.5, C.sole);
    P(6 + lf, 16, 2, 5 - legLift, C.pants); P(6 + lf, 20.5 - legLift, 3, 1.5, C.shoe); P(6 + lf, 21.5 - legLift, 3, 0.5, C.sole);
    P(4, 15 + Math.max(0, B - 1), 4, 2, C.pants);
    // R1 fleece torso with collar & half-zip
    P(3, 8 + B, 6, 8 - Math.max(0, B - 1), hood);
    P(4, 7.5 + B, 4, 1.5, hoodL);
    P(8, 9 + B, 1, 3.5, C.zip);
    P(4, 11 + B, 1, 1, hoodL); P(6, 13 + B, 1, 1, hoodL); P(4, 14 + B, 1, 1, hoodL); P(6, 10 + B, 1, 1, hoodL);
    // head
    P(5, 7 + B, 2, 1, skin);
    P(3, 2 + B, 6, 6, skin);
    P(8, 4 + B, 1, 2, eye);
    P(8, 6 + B, 1, 1, sh ? '#7e22ce' : '#c98f72');
    // hair with highlight
    P(3, 0 + B, 6, 2, hair); P(2, 1 + B, 8, 2, hair);
    P(4, 0.4 + B, 4, 0.8, hairL);
    P(2, 2 + B, 2, 6, hairD); P(3, 3 + B, 1, 3, hair);
    P(5, 2 + B, 5, 1, hair); P(8, 3 + B, 2, 1, hair); P(9, 2 + B, 1, 2, hairD);
    // front arm
    if (st === 'attack') { P(7, 10 + B, 5, 2, hoodL); P(12, 10 + B, 1, 2, skin); }
    else if (st === 'climb') { P(7, 5 + B, 2, 6, hoodL); P(7, 4 + B, 2, 1, skin); }
    else { P(7 + armDx, 9 + B + armDy, 2, 6, hoodL); P(7 + armDx, 15 + B + armDy, 2, 1, skin); }
    c.restore();
  };

  const CAT_ART = {
    aspen_sit: ['.....D..D.', '.....BDDB.', '.....BEBE.', '.....BBPB.', '....BBBB..', '...BBDBBB.', '..BBBLLBB.', '..BDBLLBB.', '..BBBLLBB.', 'B.BDBLLBB.', 'BBBBBBBBB.', '.LL.LL.LL.'],
    circe_sit: ['......D..D..', '......BDDB..', '......BEBE..', '......BBPB..', '....BBBBBB..', '...BBDBBBBB.', '..BBBBLLLBB.', '.BBDBBLLLBB.', '.BBBBBLLLBB.', 'B.BDBBLLLBB.', 'BBBBBBBBBBB.', '.LL..LL..LL.'],
    aspen_sleep: ['..........D.D.', '.........BBBB.', '....BBBBBBDBD.', '..BBDBBBBBBPB.', '.BBBBBDBBBBBB.', 'BBDBBBBBBBBBB.', '.LLLLLLLLLLL..'],
    circe_sleep: ['............D.D.', '...........BBBB.', '.....BBBBBBBDBD.', '...BBBDBBBBBBPB.', '.BBBBBBBBDBBBBBB', 'BBBDBBBBBBBBBBBB', 'BBBBBBBDBBBBBBB.', '.LLLLLLLLLLLLL..']
  };
  G.drawCat = (c, x, y, o = {}) => {
    const who = o.who || 'aspen', pose = o.pose || 'sit', s = o.scale || 4;
    const cc = CFG.cats[who];
    const pal = { B: cc.body, D: cc.dark, L: cc.light, E: cc.eye, P: cc.nose };
    const key = who + '_' + pose;
    if (pose === 'sit' && Math.floor((o.t || 0) * 1.3) % 5 === 0 && ((o.t || 0) * 1.3) % 1 < 0.15) {
      G.drawSprite(c, G.makeSprite(key + '_blink', CAT_ART[key].map((r) => r.replace(/E/g, 'D')), pal), x, y, s, (o.facing || 1) < 0);
    } else G.drawSprite(c, G.makeSprite(key, CAT_ART[key], pal), x, y, s, (o.facing || 1) < 0);
    if (pose === 'sleep') {
      const t = (o.t || 0) % 2.4;
      G.text('z', x + 6 * s + t * 10, y - 10 * s - t * 16, { size: 10 + Math.floor(s * 2), color: '#fff', alpha: Math.max(0, 1 - t / 2.4), shadow: false });
    }
  };

  G.drawPerson = (c, x, y, o = {}) => {
    const p = CFG.people[o.who] || CFG.people.dad; const s = o.scale || 4, f = o.facing || 1, t = o.t || 0;
    const H = p.height; const head = 7; const legs = Math.max(3, Math.round((H - head) * 0.42)); const torso = H - head - legs - 1;
    const top = 22 - H;
    const P = (px, py, w, h, col) => { const rx = f > 0 ? px : 12 - px - w; c.fillStyle = col; c.fillRect(Math.round(x + (rx - 6) * s), Math.round(y + (py - 22) * s), Math.ceil(w * s), Math.ceil(h * s)); };
    const jump = o.cheer ? Math.abs(Math.sin(t * 6)) * 3 : 0; const ty = top - jump;
    const hairD = shade(p.hair, -30);
    if (p.hairStyle === 'long') P(2, ty + 2, 8, head + 3, hairD);
    if (p.hairStyle === 'ponytail') { P(1, ty + 2, 2, 5, hairD); P(0, ty + 4, 2, 3, hairD); }
    const ly = ty + head + torso;
    P(4, ly, 2, legs, shade(p.pants, -15)); P(6, ly, 2, legs, p.pants); P(4, ly + legs, 2, 1, '#222'); P(6, ly + legs, 3, 1, '#222');
    P(3, ty + head, 6, torso, p.shirt); P(3, ty + head, 6, 1, shade(p.shirt, 20));
    const wave = o.wave || o.cheer;
    if (wave) { const up = Math.floor(t * 4) % 2; P(8, ty + head - (up ? 4 : 3), 2, 4, p.shirt); P(8, ty + head - (up ? 5 : 4), 2, 1, p.skin); }
    else { P(7, ty + head + 1, 2, torso - 1, shade(p.shirt, -10)); P(7, ty + head + torso, 2, 1, p.skin); }
    P(2, ty + head + 1, 2, torso - 1, shade(p.shirt, -25));
    P(3, ty + 1, 6, 6, p.skin);
    P(7, ty + 3, 1, 2, '#2b2b33'); P(7, ty + 5, 1, 1, '#c98f72');
    P(3, ty, 6, 2, p.hair); P(2, ty + 1, 2, p.hairStyle === 'short' ? 3 : 6, p.hair); P(4, ty + 1, 5, 1, p.hair);
    if (p.hairStyle !== 'short') P(8, ty + 1, 1, 2, p.hair);
    if (o.label) G.text(o.label === true ? p.name : o.label, x, y - H * s - 28, { size: 14, align: 'center', color: '#fff' });
  };

  const ROLL_ART = ['...LLLL...', '.LBBBBBBL.', 'LBBHHBBBBL', 'LBBBBHHBBL', 'BBBBBBBBBB', '.DBBBBBBD.', '..DDDDDD..'];
  G.drawRoll = (c, x, y, o = {}) => {
    const s = o.scale || 4; const t = o.t || 0; const bobY = Math.sin(t * 3) * 4;
    const pal = o.golden ? { B: '#ffd23f', L: '#fff3a6', H: '#ffffff', D: '#d39a00' } : { B: '#d99a4e', L: '#f0c27a', H: '#f7dca5', D: '#9c6a2c' };
    if (o.golden) G.glow(c, x, y + bobY, 14 * s, '#ffd23f', 0.38 + 0.18 * Math.sin(t * 5));
    G.drawSprite(c, G.makeSprite(o.golden ? 'roll_g' : 'roll', ROLL_ART, pal), x, y + bobY + 3.5 * s, s);
  };

  // Domino's-inspired Gift Card collectible (blue/red domino badge + gold shimmer)
  const GIFTCARD_ART = [
    '.WWWWWWWWWW.',
    'WBBBBBRRRRRW',
    'WBWBBBRRWRRW',
    'WBBBBBRRRRRW',
    'WBBWBBWRRWRW',
    'WBBBBBRRRRRW',
    '.WWWWWWWWWW.'
  ];
  G.drawGiftCard = (c, x, y, o = {}) => {
    const s = o.scale || 4; const t = o.t || 0; const bobY = Math.sin(t * 3.2) * 5;
    G.glow(c, x, y + bobY, 13 * s, '#38bdf8', 0.32 + 0.14 * Math.sin(t * 4));
    G.drawSprite(c, G.makeSprite('giftcard', GIFTCARD_ART, { W: '#f8fafc', B: '#006491', R: '#e31837' }), x, y + bobY + 3.5 * s, s);
  };

  // Hot Pizza Slice sprite
  const PIZZA_ART = [
    '.CCCCCCCC.',
    'CCYYYYYYCC',
    '.YPRYYRPY.',
    '..YYYYYY..',
    '..YRYYRY..',
    '...YYYY...',
    '...YPPY...',
    '....YY....'
  ];
  G.drawPizza = (c, x, y, o = {}) => {
    const s = o.scale || 4; const t = o.t || 0; const bobY = Math.sin(t * 3.5) * 4;
    G.glow(c, x, y + bobY, 12 * s, '#f97316', 0.3);
    G.drawSprite(c, G.makeSprite('pizza', PIZZA_ART, { C: '#c9883a', Y: '#ffd147', P: '#d92626', R: '#ef4444' }), x, y + bobY + 4 * s, s);
  };

  // Chocolate Ice Cream Cone sprite
  const ICECREAM_ART = [
    '....KK....',
    '..KCCCCK..',
    '.CCLLCCCC.',
    '.CCCCCCCC.',
    '..CWWWWC..',
    '..WDDWWW..',
    '...WWWW...',
    '...WDDW...',
    '....WW....',
    '....WW....'
  ];
  G.drawIceCream = (c, x, y, o = {}) => {
    const s = o.scale || 4; const t = o.t || 0; const bobY = Math.sin(t * 3.1) * 4;
    G.glow(c, x, y + bobY, 11 * s, '#c08457', 0.25);
    G.drawSprite(c, G.makeSprite('icecream', ICECREAM_ART, { K: '#e11d48', C: '#5c3317', L: '#7c4824', W: '#d9a05b', D: '#a87234' }), x, y + bobY + 5 * s, s);
  };

  // Cute Pixel Penguin sprite (bottom-center at x, y)
  const PENGUIN_ART = [
    '...BBBB...',
    '..BBBBBB..',
    '..BWBBWB..',
    '..BBOOBB..',
    '.BBBWWBBB.',
    'BBBWWWWBBB',
    'BBWWWWWWBB',
    'BBWWWWWWBB',
    '.BWWWWWWB.',
    '..BBBBBB..',
    '..OO..OO..'
  ];
  G.drawPenguin = (c, x, y, o = {}) => {
    const s = o.scale || 4, t = o.t || 0, f = o.facing || 1;
    const hop = o.cheer ? Math.abs(Math.sin(t * 6.5)) * 10 : Math.abs(Math.sin(t * 3)) * 2;
    G.drawSprite(c, G.makeSprite('penguin', PENGUIN_ART, { B: '#1e2436', W: '#f1f5f9', O: '#f97316' }), x, y - hop, s, f < 0);
  };

  // Reusable Milky Way + Orion Constellation night sky overlay (1920x1080)
  // o = { alpha: 1, showLines: true, ox: 1220, oy: 190, scale: 1 }
  G.drawSpaceSky = (c, t = 0, o = {}) => {
    const a = o.alpha == null ? 1 : o.alpha;
    if (a <= 0.01) return;
    c.save(); c.globalAlpha = a;
    // Soft diagonal Milky Way galaxy band
    c.save();
    c.translate(960, 260); c.rotate(-0.32);
    const mw = c.createLinearGradient(0, -170, 0, 170);
    mw.addColorStop(0, 'rgba(99,102,241,0)');
    mw.addColorStop(0.35, 'rgba(139,92,246,0.11)');
    mw.addColorStop(0.5, 'rgba(186,230,253,0.16)');
    mw.addColorStop(0.65, 'rgba(139,92,246,0.11)');
    mw.addColorStop(1, 'rgba(99,102,241,0)');
    c.fillStyle = mw; c.fillRect(-1200, -170, 2400, 340);
    for (let i = 0; i < 110; i++) {
      const mx = ((i * 197) % 2100) - 1050;
      const my = Math.sin(i * 2.3) * 95 + ((i * 37) % 60 - 30);
      c.fillStyle = i % 4 === 0 ? 'rgba(255,244,214,0.65)' : 'rgba(219,234,254,0.45)';
      c.fillRect(mx, my, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
    c.restore();

    // Orion Constellation (Betelgeuse, Bellatrix, 3-star Belt, Saiph, Rigel, Orion Nebula)
    const ox = o.ox != null ? o.ox : 1180, oy = o.oy != null ? o.oy : 240, sc = o.scale || 1;
    const stars = [
      { id: 'betel', x: -72, y: -92, r: 4.5, col: '#ffb38a' }, // Betelgeuse (red-orange giant)
      { id: 'bella', x: 58,  y: -76, r: 3.5, col: '#cfe8ff' }, // Bellatrix
      { id: 'alnit', x: -24, y: 2,   r: 3.5, col: '#e0f2fe' }, // Belt 1
      { id: 'alnil', x: 2,   y: -6,  r: 3.8, col: '#ffffff' }, // Belt 2
      { id: 'minta', x: 28,  y: -14, r: 3.4, col: '#e0f2fe' }, // Belt 3
      { id: 'saiph', x: -56, y: 102, r: 3.4, col: '#dbeafe' }, // Saiph
      { id: 'rigel', x: 74,  y: 88,  r: 4.6, col: '#93c5fd' }  // Rigel (blue supergiant)
    ];
    if (o.showLines !== false) {
      c.strokeStyle = 'rgba(186,230,253,0.18)'; c.lineWidth = 1.5;
      const links = [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]];
      c.beginPath();
      for (const [ia, ib] of links) {
        c.moveTo(ox + stars[ia].x * sc, oy + stars[ia].y * sc);
        c.lineTo(ox + stars[ib].x * sc, oy + stars[ib].y * sc);
      }
      c.stroke();
    }
    // Orion Nebula glow under the belt
    G.glow(c, ox + 6 * sc, oy + 36 * sc, 24 * sc, '#e879f9', 0.25);
    stars.forEach((st, idx) => {
      const sx = ox + st.x * sc, sy = oy + st.y * sc;
      const tw = 0.8 + 0.2 * Math.sin(t * 2.5 + idx * 1.3);
      G.glow(c, sx, sy, st.r * 5 * sc, st.col, 0.35 * tw);
      c.fillStyle = st.col;
      c.beginPath(); c.arc(sx, sy, st.r * sc * tw, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  };

  G.drawSpeech = (c, x, y, text, o = {}) => {
    const size = o.size || 18, maxW = o.maxWidth || 440, pad = 16;
    const lines = G.wrapText(text, maxW, size);
    const w = Math.max(...lines.map((l) => G.measure(l, size))) + pad * 2;
    const h = lines.length * (size + 10) + pad * 2 - 10;
    const bx = G.clamp(x - w / 2, 10, G.W - w - 10), by = y - h - 18;
    c.fillStyle = o.bg || '#ffffff'; c.fillRect(bx, by, w, h);
    c.fillStyle = o.border || '#1b1b24';
    c.fillRect(bx, by - 3, w, 3); c.fillRect(bx, by + h, w, 3); c.fillRect(bx - 3, by, 3, h); c.fillRect(bx + w, by, 3, h);
    c.fillStyle = o.bg || '#ffffff';
    c.beginPath(); c.moveTo(x - 10, by + h); c.lineTo(x + 10, by + h); c.lineTo(x, by + h + 15); c.fill();
    lines.forEach((l, i) => G.text(l, bx + pad, by + pad + i * (size + 10), { size, color: o.color || '#1b1b24', shadow: false, ctx: c }));
  };

  // ------------------------------------------------------------ PARTICLES
  G.Particles = class {
    constructor() { this.list = []; }
    emit(x, y, o = {}) {
      const n = o.count || 10;
      for (let i = 0; i < n; i++) {
        const a = o.angle != null ? o.angle + G.rand(-(o.spread || Math.PI * 2) / 2, (o.spread || Math.PI * 2) / 2) : G.rand(0, Math.PI * 2);
        const sp = G.rand(o.speedMin != null ? o.speedMin : (o.speed || 220) * 0.4, o.speed || 220);
        const life = (o.life || 0.6) * G.rand(0.7, 1.2);
        this.list.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life, max: life,
          color: Array.isArray(o.color) ? G.choice(o.color) : o.color || '#fff',
          size: o.size || 6, g: o.gravity || 0, drag: o.drag || 0, shrink: o.shrink !== false, glow: !!o.glow
        });
      }
    }
    update(dt) {
      for (const p of this.list) {
        p.vy += p.g * dt;
        if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      }
      this.list = this.list.filter((p) => p.life > 0);
    }
    draw(c, camX = 0, camY = 0) {
      for (const p of this.list) {
        const k = p.life / p.max;
        const sz = p.shrink ? Math.max(2, p.size * k) : p.size;
        const sx = p.x - camX, sy = p.y - camY;
        if (p.glow) G.glow(c, sx, sy, sz * 2.2, p.color, Math.min(0.45, k * 0.5));
        c.globalAlpha = Math.min(1, k * 1.5); c.fillStyle = p.color;
        c.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), Math.ceil(sz), Math.ceil(sz));
      }
      c.globalAlpha = 1;
    }
  };

  // ------------------------------------------------------------ DIFFICULTIES
  G.DIFFS = {
    supereasy: { id: 'supereasy', label: 'Super Easy', color: '#ff8ad8', kidMode: true,
                 checkpointDensity: 'high', hkMasks: 15, bossHpMult: 0.25, bossDamage: 1, enemyMult: 0.3,
                 celesteDashes: 3, celesteStamina: 4.0, gameSpeed: 0.72, gdSpeed: 0.65, gdPractice: true,
                 rlGoals: 1, rlAI: 0.12, rlTime: 300, skipAfter: 1, restartWorldOnDeath: false, terrariaNightMult: 0.2 },
    easy:      { id: 'easy', label: 'Easy', color: '#6fd36f', kidMode: false,
                 checkpointDensity: 'high', hkMasks: 9, bossHpMult: 0.55, bossDamage: 1, enemyMult: 0.6,
                 celesteDashes: 2, celesteStamina: 2.0, gameSpeed: 0.85, gdSpeed: 0.75, gdPractice: true,
                 rlGoals: 1, rlAI: 0.3, rlTime: 180, skipAfter: 3, restartWorldOnDeath: false, terrariaNightMult: 0.5 },
    normal:    { id: 'normal', label: 'Normal', color: '#5fb8e8', kidMode: false,
                 checkpointDensity: 'normal', hkMasks: 5, bossHpMult: 1, bossDamage: 1, enemyMult: 1,
                 celesteDashes: 1, celesteStamina: 1.0, gameSpeed: 1, gdSpeed: 1, gdPractice: false,
                 rlGoals: 3, rlAI: 0.6, rlTime: 180, skipAfter: null, restartWorldOnDeath: false, terrariaNightMult: 1 },
    hard:      { id: 'hard', label: 'Hard', color: '#f0a03c', kidMode: false,
                 checkpointDensity: 'low', hkMasks: 4, bossHpMult: 1.3, bossDamage: 1, enemyMult: 1.3,
                 celesteDashes: 1, celesteStamina: 0.85, gameSpeed: 1, gdSpeed: 1.15, gdPractice: false,
                 rlGoals: 3, rlAI: 0.85, rlTime: 180, skipAfter: null, restartWorldOnDeath: false, terrariaNightMult: 1.4 },
    steel:     { id: 'steel', label: 'Steel Soul', color: '#e84a5f', kidMode: false,
                 checkpointDensity: 'none', hkMasks: 3, bossHpMult: 1.6, bossDamage: 2, enemyMult: 1.6,
                 celesteDashes: 1, celesteStamina: 0.7, gameSpeed: 1, gdSpeed: 1.3, gdPractice: false,
                 rlGoals: 5, rlAI: 1.0, rlTime: 240, skipAfter: null, restartWorldOnDeath: true, terrariaNightMult: 1.8 }
  };
  G.diff = () => G.DIFFS[G.state.difficulty] || G.DIFFS.normal;

  // ------------------------------------------------------------ STATE & SAVE
  G.newState = (difficulty) => ({ difficulty: difficulty || 'normal', worldIndex: 0, rolls: 0, giftCards: 0, deaths: 0,
    golden: [false, false, false, false, false], elapsed: 0, beaten: false, worldStats: [] });
  G.state = G.newState('normal');
  G.world = { index: -1, rolls: 0, giftCards: 0, deaths: 0, golden: false, time: 0 };
  G.save = () => { try { localStorage.setItem('rnr_hd_save', JSON.stringify(G.state)); } catch (e) {} };
  G.loadSave = () => { try { const s = JSON.parse(localStorage.getItem('rnr_hd_save')); return s && s.difficulty ? s : null; } catch (e) { return null; } };
  G.clearSave = () => localStorage.removeItem('rnr_hd_save');

  G.addRoll = (n = 1) => { G.world.rolls += n; G.sfx('roll'); G.rumble(45, 0.2, 0.15); };
  G.addGiftCard = (msg) => { G.world.giftCards++; G.sfx('craft'); G.rumble(140, 0.35, 0.4); G.toast(msg || "DOMINO'S GIFT CARD!", 2.5, '#38bdf8'); };
  G.addGolden = () => { if (!G.world.golden) { G.world.golden = true; G.sfx('golden'); G.rumble(200, 0.5, 0.6); G.toast('GOLDEN ROLL!', 2.6, '#ffd23f'); } };
  G.checkpoint = (silent) => { if (!silent) { G.sfx('checkpoint'); G.toast('Checkpoint', 1.2); } };
  G.die = () => {
    G.world.deaths++; G.state.deaths++; G.sfx('die'); G.shake(12, 0.3); G.rumble(220, 0.6, 0.8);
    if (G.diff().restartWorldOnDeath) {
      G.toast('STEEL SOUL — the world resets', 2, '#e84a5f');
      setTimeout(() => G.flow.restartWorld(), 1100);
      return true;
    }
    const sk = G.diff().skipAfter;
    if (sk && G.world.deaths === sk) G.toast('Stuck? Press ' + G.btn('pause') + ' to skip this world', 3.5, '#6fd36f');
    return false;
  };
  G.completeWorld = () => G.flow.completeWorld();
  G.canSkip = () => { const d = G.diff(); if (d.kidMode) return true; const sk = d.skipAfter; return !!(sk && G.world.deaths >= sk); };

  // ---- HD 1080p Kid-Mode guidance overlay (bottom instruction pill + bouncing golden arrow)
  G.drawKidGuide = (c, text, targetX = null, targetY = null, camX = 0, camY = 0) => {
    if (!G.diff().kidMode) return;
    c.save();
    if (targetX != null && targetY != null) {
      const sx = targetX - camX;
      const sy = targetY - camY;
      const bounce = Math.sin(G.time * 7.5) * 12;
      const padX = 95, padTop = 120, padBot = 175;
      const onScreen = sx >= padX && sx <= G.W - padX && sy >= padTop && sy <= G.H - padBot;

      const drawArrow = (ax, ay, ang) => {
        c.save();
        c.translate(Math.round(ax), Math.round(ay));
        c.rotate(ang);
        G.glow(c, 0, 0, 56, '#ffd23f', 0.42);
        c.beginPath();
        c.moveTo(36, 0); c.lineTo(4, -28); c.lineTo(4, -12);
        c.lineTo(-32, -12); c.lineTo(-32, 12); c.lineTo(4, 12); c.lineTo(4, 28);
        c.closePath();
        c.fillStyle = '#ffd23f'; c.fill();
        c.lineWidth = 5; c.strokeStyle = '#1b1206'; c.stroke();
        c.fillStyle = '#fff9c4'; c.fillRect(-24, -5, 28, 8);
        c.restore();
      };

      if (onScreen) drawArrow(sx, sy - 64 + bounce, Math.PI / 2);
      else {
        const ex = G.clamp(sx, padX, G.W - padX);
        const ey = G.clamp(sy, padTop, G.H - padBot);
        const ang = Math.atan2(sy - ey, sx - ex);
        drawArrow(ex + Math.cos(ang) * bounce, ey + Math.sin(ang) * bounce, ang);
      }
    }
    if (text) {
      const size = 20, maxW = 1320;
      const lines = G.wrapText(text, maxW, size);
      const lineH = size + 14;
      const textW = Math.max(...lines.map((l) => G.measure(l, size)));
      const padX = 34, padY = 18;
      const pw = Math.min(maxW + padX * 2, textW + padX * 2);
      const ph = lines.length * lineH + padY * 2 - 10;
      const px = Math.round(G.W / 2 - pw / 2);
      const py = Math.round(G.H - ph - 36);
      const r = 20;
      c.beginPath();
      c.moveTo(px + r, py); c.lineTo(px + pw - r, py); c.quadraticCurveTo(px + pw, py, px + pw, py + r);
      c.lineTo(px + pw, py + ph - r); c.quadraticCurveTo(px + pw, py + ph, px + pw - r, py + ph);
      c.lineTo(px + r, py + ph); c.quadraticCurveTo(px, py + ph, px, py + ph - r);
      c.lineTo(px, py + r); c.quadraticCurveTo(px, py, px + r, py);
      c.closePath();
      c.fillStyle = 'rgba(10, 14, 34, 0.92)'; c.fill();
      c.lineWidth = 5; c.strokeStyle = '#ffd23f'; c.stroke();
      lines.forEach((l, i) => {
        G.text(l, G.W / 2, py + padY + i * lineH, { size, align: 'center', color: i === 0 ? '#ffe566' : '#ffffff', ctx: c });
      });
    }
    c.restore();
  };

  // ---- toasts / shake / fades / hitstop
  let toasts = [];
  G.toast = (text, dur = 2, color = '#ffffff') => { toasts.push({ text, t: dur, max: dur, color }); if (toasts.length > 3) toasts.shift(); };
  let shakeMag = 0, shakeT = 0, hitstopT = 0;
  G.shake = (mag = 8, dur = 0.2) => { shakeMag = Math.max(shakeMag, mag); shakeT = Math.max(shakeT, dur); };
  G.hitstop = (dur = 0.05) => { hitstopT = Math.max(hitstopT, dur); };
  let fade = null;
  G.fade = (fn, dur = 0.35, color = '#000') => { if (fade && fade.phase === 'out') return; fade = { phase: 'out', t: 0, dur, fn, color }; };
  G.isFading = () => !!(fade && fade.phase === 'out');

  G.drawHUD = (c = G.ctx) => {
    c.fillStyle = 'rgba(0,0,0,0.52)'; c.fillRect(16, 16, 370, 60);
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2; c.strokeRect(16, 16, 370, 60);
    G.drawRoll(c, 52, 46, { scale: 4 });
    G.text('x ' + (G.state.rolls + G.world.rolls), 88, 32, { size: 22, color: '#ffe9b0' });
    G.text('\u2620 ' + G.world.deaths, 240, 32, { size: 22, color: '#ffb0b0' });
    if (G.world.golden) G.drawRoll(c, 356, 46, { scale: 2.8, golden: true });
    const d = G.diff();
    G.text(d.label.toUpperCase(), G.W - 24, 24, { size: 16, color: d.color, align: 'right' });
    const modeTag = G.inputMode === 'switch' ? 'SWITCH PRO' : G.inputMode === 'gamepad' ? 'CONTROLLER' : G.inputMode === 'touch' ? 'TOUCH' : '';
    if (modeTag) G.text(modeTag, G.W - 24, 48, { size: 11, color: '#9aa4d4', align: 'right' });
  };

  // ------------------------------------------------------------ SCENES & LOOP
  G.scene = null; G.overlay = null;
  G.setScene = (s) => { if (G.scene && G.scene.exit) G.scene.exit(); G.scene = s; if (s && s.enter) s.enter(); };
  G.time = 0;

  function tick(dt) {
    beginTick();
    G.time += dt;
    if (G.input.pressed('mute')) { G.audio.toggleMute(); G.toast(G.audio.muted ? 'Sound OFF' : 'Sound ON', 1); }
    if (fade) {
      fade.t += dt;
      if (fade.phase === 'out' && fade.t >= fade.dur) { const fn = fade.fn; fade = { phase: 'in', t: 0, dur: fade.dur, color: fade.color }; G.overlay = null; if (fn) fn(); }
      else if (fade.phase === 'in' && fade.t >= fade.dur) fade = null;
    }
    const frozen = fade && fade.phase === 'out';
    if (!frozen) {
      if (hitstopT > 0) { hitstopT -= dt; }
      else if (G.overlay) G.overlay.update(dt);
      else if (G.scene) G.scene.update(dt);
    }
    for (const t of toasts) t.t -= dt; toasts = toasts.filter((t) => t.t > 0);
    if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) shakeMag = 0; }
    endTick();
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H);
    ctx.save();
    if (shakeT > 0) ctx.translate(Math.round(G.rand(-shakeMag, shakeMag)), Math.round(G.rand(-shakeMag, shakeMag)));
    if (G.scene) { try { G.scene.draw(ctx); } catch (e) { console.error(e); } }
    ctx.restore();
    ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    if (G.scene && G.scene.drawUI) G.scene.drawUI(ctx);
    if (G.overlay) G.overlay.draw(ctx);
    toasts.forEach((t, i) => {
      const a = Math.min(1, t.t * 3, (t.max - t.t) * 6);
      const w = G.measure(t.text, 24) + 52;
      ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(G.W / 2 - w / 2, 92 + i * 64, w, 52); ctx.globalAlpha = 1;
      G.text(t.text, G.W / 2, 106 + i * 64, { size: 24, align: 'center', color: t.color, alpha: a });
    });
    if (fade) {
      const k = fade.phase === 'out' ? fade.t / fade.dur : 1 - fade.t / fade.dur;
      ctx.globalAlpha = G.clamp(k, 0, 1); ctx.fillStyle = fade.color; ctx.fillRect(0, 0, G.W, G.H); ctx.globalAlpha = 1;
    }
  }
  const STEP = 1 / 60; let last = performance.now(), acc = 0;
  function frame(now) {
    let d = (now - last) / 1000; last = now; if (d > 0.25) d = 0.25; acc += d;
    let n = 0;
    while (acc >= STEP && n < 5) {
      try { tick(STEP); } catch (e) { console.error(e); }
      acc -= STEP; n++;
    }
    if (n >= 5) acc = 0;
    render();
    requestAnimationFrame(frame);
  }
  G.start = () => { setupTouchControls(); requestAnimationFrame(frame); };

  // ------------------------------------------------------------ REGISTRIES
  G.worlds = [];
  G.registerWorld = (def) => { G.worlds[def.index] = def; };
  G.cardCreate = null;
  G.registerCard = (createFn) => { G.cardCreate = createFn; };
  G.versus2PCreate = null;
  G.registerVersus2P = (createFn) => { G.versus2PCreate = createFn; };
})();
