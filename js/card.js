// =====================================================================
//  ROLLS & RECKONING HD (v2) — 1080p HD Finale Christmas Card
//  Cinematic 5-piece assembly -> Closed Card Front -> 3D Fold-Open ->
//  Two-Page Illustrated Letter -> Optional Polaroid Slideshow ->
//  Family & Stats Fireworks Finale
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const CFG = G.CONFIG;
  const I = G.input;

  // ------------------------------------------------------------ MUSIC: "O Christmas Tree" (3-voice gentle chiptune)
  G.music.define('card_carol', {
    bpm: 84,
    div: 4, // 16th-note resolution: 12 steps per 3/4 bar, 16 bars = 192 steps
    channels: [
      {
        // Voice 1: Gentle warm music-box / flute melody (C major)
        wave: 'triangle',
        vol: 0.085,
        notes: [
          // Bar 1 (pickup)
          '. . . . . . . . G4 - - -',
          // Bar 2-4 (O Christmas tree, O Christmas tree, How lovely are thy branches)
          'C5 - - C5 C5 - - - D5 - - -',
          'E5 - - E5 E5 - - - . . E5 -',
          'D5 - E5 - F5 - - - B4 - - -',
          'D5 - - - C5 - - - G4 - - -',
          // Bar 5-8 (repeat A)
          'C5 - - C5 C5 - - - D5 - - -',
          'E5 - - E5 E5 - - - . . E5 -',
          'D5 - E5 - F5 - - - B4 - - -',
          'D5 - - - C5 - - - . . . .',
          // Bar 9-12 (B: Not only green when summer's here, but also when it's cold and drear)
          'G5 - G5 - E5 - A5 - G5 - G5 -',
          'F5 - - - F5 - - - . . F5 -',
          'F5 - D5 - G5 - F5 - F5 - E5 -',
          'E5 - - - . . . . G4 - - -',
          // Bar 13-16 (final A)
          'C5 - - C5 C5 - - - D5 - - -',
          'E5 - - E5 E5 - - - . . E5 -',
          'D5 - E5 - F5 - - - B4 - - -',
          'D5 - - - C5 - - - . . . .'
        ].join(' ')
      },
      {
        // Voice 2: Soft twinkling harp/bell harmony
        wave: 'sine',
        vol: 0.042,
        notes: [
          '. . . . . . . . . . . .',
          '. . E4 - G4 - . . G4 - B4 -',
          '. . G4 - C5 - . . G4 - C5 -',
          '. . A4 - C5 - . . G4 - D5 -',
          '. . G4 - B4 - . . E4 - G4 -',
          '. . E4 - G4 - . . G4 - B4 -',
          '. . G4 - C5 - . . G4 - C5 -',
          '. . A4 - C5 - . . G4 - D5 -',
          '. . G4 - B4 - . . E4 - G4 -',
          '. . E4 - C5 - . . E4 - C5 -',
          '. . A4 - C5 - . . A4 - C5 -',
          '. . G4 - B4 - . . G4 - B4 -',
          '. . G4 - C5 - . . E4 - G4 -',
          '. . E4 - G4 - . . G4 - B4 -',
          '. . G4 - C5 - . . G4 - C5 -',
          '. . A4 - C5 - . . G4 - D5 -',
          '. . G4 - B4 - . . E4 - G4 -'
        ].join(' ')
      },
      {
        // Voice 3: Warm gentle waltz bass
        wave: 'triangle',
        vol: 0.055,
        notes: [
          '. . . . . . . . . . . .',
          'C3 - - - - - - - G2 - - -',
          'C3 - - - - - - - C3 - - -',
          'F2 - - - - - - - G2 - - -',
          'G2 - - - C3 - - - . . . .',
          'C3 - - - - - - - G2 - - -',
          'C3 - - - - - - - C3 - - -',
          'F2 - - - - - - - G2 - - -',
          'G2 - - - C3 - - - . . . .',
          'C3 - - - - - - - A2 - - -',
          'D3 - - - - - - - D3 - - -',
          'G2 - - - - - - - G2 - - -',
          'C3 - - - - - - - . . . .',
          'C3 - - - - - - - G2 - - -',
          'C3 - - - - - - - C3 - - -',
          'F2 - - - - - - - G2 - - -',
          'G2 - - - C3 - - - . . . .'
        ].join(' ')
      }
    ]
  });

  // ------------------------------------------------------------ HELPERS
  function easeOutCubic(x) { return 1 - Math.pow(1 - G.clamp(x, 0, 1), 3); }
  function easeInOutCubic(x) {
    x = G.clamp(x, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function roundRectPath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function wrapSerif(c, text, maxW, fontStr) {
    c.save();
    c.font = fontStr;
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    c.restore();
    return lines;
  }

  // Soft chime for assembly snaps & typewriter
  function playSnapChime(idx) {
    const freqs = [523.25, 659.25, 783.99, 987.77, 1046.5];
    const f = freqs[idx % freqs.length];
    G.audio.tone({ type: 'triangle', f, dur: 0.35, vol: 0.14 });
    G.audio.tone({ type: 'sine', f: f * 2, dur: 0.25, vol: 0.06, delay: 0.03 });
  }
  function playSealFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      G.audio.tone({ type: 'triangle', f, dur: 0.45, vol: 0.12, delay: i * 0.055 });
    });
  }
  function playTypeChime() {
    const notes = [523.25, 587.33, 659.25, 783.99, 880];
    G.audio.tone({ type: 'sine', f: G.choice(notes), dur: 0.045, vol: 0.025, attack: 0.004 });
  }
  function playPageOpen() {
    G.audio.noise({ dur: 0.32, vol: 0.06, f: 1400, f2: 500, filter: 'bandpass' });
    G.audio.tone({ type: 'triangle', f: 392, f2: 784, dur: 0.3, vol: 0.08 });
  }

  // ------------------------------------------------------------ CACHED WINTER NIGHT BACKDROP
  let cachedBg = null;
  function getWinterBg() {
    if (cachedBg) return cachedBg;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');

    // Deep starry night gradient
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#05081d');
    sky.addColorStop(0.45, '#0f173c');
    sky.addColorStop(0.78, '#1f285e');
    sky.addColorStop(1, '#2a3268');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    // Distant snowy mountains
    c.fillStyle = '#121942';
    c.beginPath();
    c.moveTo(0, 860);
    c.lineTo(220, 640); c.lineTo(440, 770); c.lineTo(740, 560);
    c.lineTo(1060, 750); c.lineTo(1400, 590); c.lineTo(1720, 740);
    c.lineTo(1920, 620); c.lineTo(1920, 900); c.lineTo(0, 900);
    c.closePath();
    c.fill();

    // Closer rolling snow hills
    c.fillStyle = '#1c2658';
    c.beginPath();
    c.moveTo(0, 890);
    c.quadraticCurveTo(420, 770, 920, 860);
    c.quadraticCurveTo(1440, 760, 1920, 865);
    c.lineTo(1920, 1080); c.lineTo(0, 1080);
    c.closePath();
    c.fill();

    // Foreground snowy hills
    const snowG = c.createLinearGradient(0, 825, 0, H);
    snowG.addColorStop(0, '#dce8ff');
    snowG.addColorStop(0.35, '#c5d6f7');
    snowG.addColorStop(1, '#9fb6e6');
    c.fillStyle = snowG;
    c.beginPath();
    c.moveTo(0, 865);
    c.quadraticCurveTo(480, 815, 960, 855);
    c.quadraticCurveTo(1440, 895, 1920, 845);
    c.lineTo(1920, H); c.lineTo(0, H);
    c.closePath();
    c.fill();

    // Warm cozy cottages in the background hills (left & right)
    function drawCottage(cx, cy, s) {
      // Chimney
      c.fillStyle = '#472c26';
      c.fillRect(cx + 22 * s, cy - 36 * s, 9 * s, 20 * s);
      // House body
      c.fillStyle = '#5c3a2e';
      c.fillRect(cx - 28 * s, cy - 16 * s, 56 * s, 32 * s);
      // Snow-covered roof
      c.fillStyle = '#e8f1ff';
      c.beginPath();
      c.moveTo(cx - 36 * s, cy - 14 * s);
      c.lineTo(cx, cy - 40 * s);
      c.lineTo(cx + 36 * s, cy - 14 * s);
      c.closePath();
      c.fill();
      c.fillStyle = '#7c2d2d';
      c.beginPath();
      c.moveTo(cx - 32 * s, cy - 14 * s);
      c.lineTo(cx, cy - 34 * s);
      c.lineTo(cx + 32 * s, cy - 14 * s);
      c.closePath();
      c.fill();
      // Door
      c.fillStyle = '#3a2219';
      c.fillRect(cx - 5 * s, cy - 2 * s, 10 * s, 18 * s);
      // Warm lit windows (glow drawn dynamically)
      c.fillStyle = '#ffe082';
      c.fillRect(cx - 21 * s, cy - 8 * s, 11 * s, 11 * s);
      c.fillRect(cx + 10 * s, cy - 8 * s, 11 * s, 11 * s);
      c.fillStyle = '#6b4226';
      c.fillRect(cx - 16 * s, cy - 8 * s, 1.5 * s, 11 * s);
      c.fillRect(cx - 21 * s, cy - 3 * s, 11 * s, 1.5 * s);
      c.fillRect(cx + 15 * s, cy - 8 * s, 1.5 * s, 11 * s);
      c.fillRect(cx + 10 * s, cy - 3 * s, 11 * s, 1.5 * s);
    }

    drawCottage(295, 838, 1.85);
    drawCottage(1655, 840, 1.85);
    drawCottage(1815, 832, 1.3);

    // Distant pine silhouettes
    const pines = [[120, 855, 1.1], [230, 848, 0.9], [520, 845, 0.85], [1420, 860, 0.9], [1500, 852, 0.75]];
    pines.forEach(([px, py, ps]) => {
      c.fillStyle = '#153a2e';
      for (let k = 0; k < 4; k++) {
        const tw = (26 - k * 5) * ps, th = 22 * ps;
        c.beginPath();
        c.moveTo(px - tw, py - k * 15 * ps);
        c.lineTo(px, py - k * 15 * ps - th);
        c.lineTo(px + tw, py - k * 15 * ps);
        c.closePath();
        c.fill();
      }
    });

    cachedBg = cv;
    return cv;
  }

  // Reusable twinkling Christmas tree
  function drawChristmasTree(c, cx, baseY, scale, t, seed = 0) {
    const s = scale;
    // Trunk
    c.fillStyle = '#5a3820';
    c.fillRect(cx - 8 * s, baseY - 14 * s, 16 * s, 16 * s);
    // 5 layered boughs
    for (let i = 0; i < 5; i++) {
      const w = (46 - i * 7.5) * s;
      const h = 24 * s;
      const ty = baseY - 12 * s - i * 16 * s;
      c.fillStyle = i % 2 === 0 ? '#185a32' : '#1f6e3d';
      c.beginPath();
      c.moveTo(cx - w, ty);
      c.lineTo(cx, ty - h);
      c.lineTo(cx + w, ty);
      c.closePath();
      c.fill();
      // Subtle snow tips on boughs
      c.fillStyle = 'rgba(230,242,255,0.28)';
      c.fillRect(cx - w + 4 * s, ty - 2 * s, 8 * s, 2.5 * s);
      c.fillRect(cx + w - 12 * s, ty - 2 * s, 8 * s, 2.5 * s);
    }
    // Star on top
    const starY = baseY - 102 * s;
    const starPulse = 0.4 + 0.18 * Math.sin(t * 3.5 + seed);
    G.glow(c, cx, starY, 26 * s, '#ffe066', starPulse);
    c.fillStyle = '#fff199';
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const ang = -Math.PI / 2 + (k * Math.PI) / 5;
      const rad = (k % 2 === 0 ? 9 : 4) * s;
      const px = cx + Math.cos(ang) * rad, py = starY + Math.sin(ang) * rad;
      if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();

    // Twinkling ornaments / lights
    const lights = [
      [-18, -22, '#ef4444'], [14, -20, '#38bdf8'], [0, -32, '#ffd23f'],
      [-22, -38, '#a855f7'], [18, -42, '#ef4444'], [-10, -54, '#38bdf8'],
      [12, -58, '#ffd23f'], [-4, -72, '#ef4444'], [7, -76, '#34d399'],
      [-14, -18, '#ffd23f'], [26, -18, '#34d399']
    ];
    lights.forEach(([lx, ly, col], idx) => {
      const x = cx + lx * s, y = baseY + ly * s;
      const lit = Math.sin(t * 3.2 + idx * 1.4 + seed) > -0.15;
      if (lit) G.glow(c, x, y, 10 * s, col, 0.42);
      c.fillStyle = lit ? col : '#94a3b8';
      c.beginPath();
      c.arc(x, y, 2.6 * s, 0, Math.PI * 2);
      c.fill();
    });
  }

  // Holly leaf & berry accent
  function drawHolly(c, cx, cy, scale = 1) {
    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);
    // Left & right leaves
    [-1, 1].forEach((dir) => {
      c.save();
      c.scale(dir, 1);
      c.fillStyle = '#14532d';
      c.beginPath();
      c.moveTo(4, 0);
      c.quadraticCurveTo(22, -16, 44, -6);
      c.quadraticCurveTo(34, 4, 46, 10);
      c.quadraticCurveTo(22, 16, 4, 2);
      c.closePath();
      c.fill();
      c.strokeStyle = '#22c55e';
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(6, 0); c.lineTo(36, 1); c.stroke();
      c.restore();
    });
    // 3 red berries
    [[-6, 3], [6, 3], [0, -4]].forEach(([bx, by]) => {
      c.fillStyle = '#dc2626';
      c.beginPath(); c.arc(bx, by, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fca5a5';
      c.beginPath(); c.arc(bx - 2, by - 2, 2, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }

  // ------------------------------------------------------------ MAIN CARD SCENE
  function CardScene() {
    let stage = 'assemble'; // 'assemble' | 'closed' | 'opening' | 'reading' | 'photos' | 'final'
    let t = 0;
    let stageT = 0;

    // 3-layer parallax snow
    const snow = Array.from({ length: 210 }, (_, i) => {
      const layer = i < 90 ? 0 : i < 165 ? 1 : 2;
      return {
        x: G.rand(0, W),
        y: G.rand(0, H),
        s: layer === 0 ? G.rand(2, 3.2) : layer === 1 ? G.rand(3.5, 5.2) : G.rand(5.5, 7.5),
        v: layer === 0 ? G.rand(25, 48) : layer === 1 ? G.rand(55, 95) : G.rand(105, 155),
        drift: layer === 0 ? 10 : layer === 1 ? 22 : 34,
        w: G.rand(0, Math.PI * 2),
        a: layer === 0 ? 0.45 : layer === 1 ? 0.72 : 0.92
      };
    });

    // Chimney smoke puffs
    const smoke = [];
    const parts = new G.Particles();

    // Closed card geometry (1080p big-screen proportions)
    const CARD_W = 660, CARD_H = 840;
    const CARD_X = (W - CARD_W) / 2;
    const CARD_Y = 82;

    // 5 card pieces flying in along curved arcs
    const pieceW = CARD_W / 5;
    const pieces = [0, 1, 2, 3, 4].map((idx) => {
      const tx = CARD_X + idx * pieceW + pieceW / 2;
      const ty = CARD_Y + CARD_H / 2;
      const starts = [
        [-220, 180],
        [420, -260],
        [960, -320],
        [1620, -240],
        [W + 220, 260]
      ];
      const ctrls = [
        [240, 860],
        [620, 120],
        [960, 240],
        [1360, 140],
        [1660, 840]
      ];
      return {
        idx,
        sx: starts[idx][0], sy: starts[idx][1],
        cx: ctrls[idx][0], cy: ctrls[idx][1],
        tx, ty,
        x: starts[idx][0], y: starts[idx][1],
        rot: G.rand(-2.2, 2.2),
        delay: 0.2 + idx * 0.34,
        dur: 0.85,
        snapped: false
      };
    });
    let flashAlpha = 0;
    let sealDone = false;

    // Reading (letter) state
    const cardCfg = CFG.card || {};
    const heading = cardCfg.heading || ('Merry Christmas, ' + CFG.playerName + '!');
    const paragraphs = Array.isArray(cardCfg.paragraphs) && cardCfg.paragraphs.length
      ? cardCfg.paragraphs
      : ['Merry Christmas!'];
    const signoff = cardCfg.signoff || ('Love, ' + CFG.from);

    let paraIdx = 0;
    let charPos = 0;
    let allRevealed = false;
    let typeChimeAcc = 0;
    let scrollY = 0;
    let maxScrollY = 0;

    // Preload optional Polaroid photos
    const loadedPhotos = [];
    const photoUrls = Array.isArray(cardCfg.photos) ? cardCfg.photos : [];
    photoUrls.forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          loadedPhotos.push({ img, src, tilt: G.rand(-0.065, 0.065) });
        }
      };
      img.onerror = () => {}; // gracefully skip broken/missing paths
      img.src = src;
    });
    let photoIdx = 0;
    let prevPhotoIdx = -1;
    let photoTimer = 0;
    let crossfade = 1;
    const PHOTO_HOLD = 4.0;
    const PHOTO_FADE = 0.75;

    // Final screen state
    const finalItems = ['Read the card again', '2P Rocket League', 'Back to title'];
    let finalSel = 0;
    let fwTimer = 0.4;
    const rockets = [];

    function resetToClosed() {
      stage = 'closed';
      stageT = 0;
      paraIdx = 0;
      charPos = 0;
      allRevealed = false;
      scrollY = 0;
      photoIdx = 0;
      prevPhotoIdx = -1;
      photoTimer = 0;
      crossfade = 1;
    }

    function launchFirework(x, targetY) {
      const palette = [
        ['#ffd23f', '#fff3a6', '#f97316'],
        ['#38bdf8', '#bae6fd', '#818cf8'],
        ['#fb7185', '#fda4af', '#ffe066'],
        ['#34d399', '#a7f3d0', '#38bdf8'],
        ['#e879f9', '#f5d0fe', '#ffd23f']
      ];
      rockets.push({
        x: x != null ? x : G.rand(240, W - 240),
        y: 840,
        vx: G.rand(-45, 45),
        vy: G.rand(-640, -500),
        targetY: targetY != null ? targetY : G.rand(130, 390),
        cols: G.choice(palette)
      });
    }

    // -------------------------------------------------------- DRAW HELPERS
    function drawNightBackdrop(c, showSideTrees = true) {
      c.drawImage(getWinterBg(), 0, 0);
      G.drawSpaceSky(c, t, { ox: 1320, oy: 205, scale: 1.12, alpha: 0.95 });

      // Twinkling background stars
      for (let i = 0; i < 75; i++) {
        const sx = (i * 257 + 31) % W;
        const sy = (i * 109 + 17) % 520;
        const tw = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.7);
        c.fillStyle = `rgba(255,252,235,${tw.toFixed(2)})`;
        const sz = i % 4 === 0 ? 3 : 2;
        c.fillRect(sx, sy, sz, sz);
      }

      // Warm flickering cottage window glows
      const fl1 = 0.28 + 0.06 * Math.sin(t * 5.2);
      const fl2 = 0.25 + 0.05 * Math.sin(t * 4.3 + 2);
      G.glow(c, 295, 832, 105, '#ffb74d', fl1);
      G.glow(c, 1655, 834, 100, '#ffb74d', fl2);
      G.glow(c, 1815, 826, 70, '#ffb74d', fl1 * 0.85);

      // Chimney smoke
      for (const sm of smoke) {
        c.fillStyle = `rgba(220,232,255,${(sm.a * 0.35).toFixed(2)})`;
        c.beginPath();
        c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        c.fill();
      }

      // Side twinkling Christmas trees
      if (showSideTrees) {
        drawChristmasTree(c, 190, 915, 3.1, t, 1);
        drawChristmasTree(c, 1730, 910, 2.7, t, 4);
      }
    }

    function drawParallaxSnow(c) {
      c.fillStyle = '#ffffff';
      for (const f of snow) {
        c.globalAlpha = f.a;
        c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s));
      }
      c.globalAlpha = 1;
    }

    // Draw the crimson card front centered in local rect (x, y, w, h)
    function drawCardFront(c, x, y, w, h) {
      c.save();
      // Drop shadow
      c.fillStyle = 'rgba(0,0,0,0.48)';
      roundRectPath(c, x + 14, y + 18, w, h, 18);
      c.fill();

      // Deep crimson velvet gradient
      const bg = c.createLinearGradient(x, y, x + w, y + h);
      bg.addColorStop(0, '#9e1925');
      bg.addColorStop(0.5, '#b81d2a');
      bg.addColorStop(1, '#6f0f19');
      c.fillStyle = bg;
      roundRectPath(c, x, y, w, h, 16);
      c.fill();

      // Subtle warm sheen
      const sheen = c.createRadialGradient(x + w * 0.3, y + h * 0.22, 10, x + w * 0.5, y + h * 0.5, w * 0.85);
      sheen.addColorStop(0, 'rgba(255,220,160,0.12)');
      sheen.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sheen;
      roundRectPath(c, x, y, w, h, 16);
      c.fill();

      // Double gold filigree borders
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 4;
      roundRectPath(c, x + 18, y + 18, w - 36, h - 36, 10);
      c.stroke();

      c.strokeStyle = 'rgba(255,210,63,0.65)';
      c.lineWidth = 2;
      roundRectPath(c, x + 30, y + 30, w - 60, h - 60, 6);
      c.stroke();

      // Corner filigree ornaments
      const corners = [
        [x + 30, y + 30, 1, 1],
        [x + w - 30, y + 30, -1, 1],
        [x + 30, y + h - 30, 1, -1],
        [x + w - 30, y + h - 30, -1, -1]
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        c.fillStyle = '#ffd23f';
        c.beginPath();
        c.moveTo(cx + dx * 14, cy);
        c.lineTo(cx + dx * 22, cy + dy * 8);
        c.lineTo(cx + dx * 14, cy + dy * 16);
        c.lineTo(cx + dx * 6, cy + dy * 8);
        c.closePath();
        c.fill();
      });

      // Holly accent at top center
      drawHolly(c, x + w / 2, y + 72, 1.35);

      // Framed winter pixel-art vignette
      const vx = x + 68, vy = y + 124, vw = w - 136, vh = 340;
      c.save();
      roundRectPath(c, vx, vy, vw, vh, 10);
      c.clip();

      // Vignette sky
      const vSky = c.createLinearGradient(vx, vy, vx, vy + vh);
      vSky.addColorStop(0, '#090f2e');
      vSky.addColorStop(0.65, '#1d2a62');
      vSky.addColorStop(1, '#2b3c7e');
      c.fillStyle = vSky;
      c.fillRect(vx, vy, vw, vh);

      // Mini stars in vignette
      for (let i = 0; i < 24; i++) {
        const sx = vx + ((i * 83 + 19) % vw);
        const sy = vy + ((i * 47 + 11) % (vh * 0.6));
        c.fillStyle = Math.sin(t * 2.5 + i) > 0 ? '#fff9d6' : '#94a3b8';
        c.fillRect(sx, sy, 2, 2);
      }
      // Vignette moon
      G.glow(c, vx + vw - 65, vy + 55, 55, '#fff7cc', 0.35);
      c.fillStyle = '#fffbe0';
      c.beginPath(); c.arc(vx + vw - 65, vy + 55, 22, 0, Math.PI * 2); c.fill();

      // Vignette snow hill
      c.fillStyle = '#dce8ff';
      c.beginPath();
      c.moveTo(vx, vy + vh - 68);
      c.quadraticCurveTo(vx + vw / 2, vy + vh - 96, vx + vw, vy + vh - 64);
      c.lineTo(vx + vw, vy + vh);
      c.lineTo(vx, vy + vh);
      c.closePath();
      c.fill();

      // Tree + Ryan + Circe & Aspen + cute Penguin
      const groundY = vy + vh - 42;
      drawChristmasTree(c, vx + 115, groundY + 4, 2.05, t, 7);
      G.drawCat(c, vx + 225, groundY + 6, { who: 'circe', pose: 'sit', scale: 3.6, t });
      G.drawRyan(c, vx + 305, groundY + 6, { scale: 4.1, state: 'idle', facing: -1, t });
      G.drawCat(c, vx + 382, groundY + 6, { who: 'aspen', pose: 'sit', scale: 3.6, facing: -1, t: t + 1.2 });
      G.drawPenguin(c, vx + 455, groundY + 6, { scale: 3.6, facing: -1, t });

      // Mini snow inside vignette
      c.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 22; i++) {
        const fx = vx + ((i * 71 + t * 18) % vw);
        const fy = vy + ((i * 53 + t * 36) % vh);
        c.fillRect(fx, fy, 3, 3);
      }
      c.restore();

      // Gold frame around vignette
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 4;
      roundRectPath(c, vx, vy, vw, vh, 10);
      c.stroke();

      // "To: Ryan" / "From: Dad"
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.font = 'bold 54px Georgia, "Times New Roman", serif';
      c.fillText('To: ' + CFG.playerName, x + w / 2 + 2, vy + vh + 58);
      c.fillStyle = '#fff5d6';
      c.fillText('To: ' + CFG.playerName, x + w / 2, vy + vh + 56);

      // Decorative gold line
      c.strokeStyle = 'rgba(255,210,63,0.6)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + w / 2 - 120, vy + vh + 132);
      c.lineTo(x + w / 2 + 120, vy + vh + 132);
      c.stroke();

      c.fillStyle = 'rgba(0,0,0,0.4)';
      c.font = 'italic 36px Georgia, "Times New Roman", serif';
      c.fillText('From: ' + CFG.from, x + w / 2 + 2, vy + vh + 154);
      c.fillStyle = '#ffd23f';
      c.fillText('From: ' + CFG.from, x + w / 2, vy + vh + 152);

      // Small gold star emblem at bottom
      G.text('\u2726  MERRY CHRISTMAS  \u2726', x + w / 2, y + h - 78, {
        size: 16,
        align: 'center',
        color: 'rgba(255,230,150,0.85)',
        shadow: false,
        font: 'Georgia, serif'
      });

      c.restore();
    }

    // Draw a crisp pill prompt at bottom center
    function drawPromptPill(c, label, y = 966) {
      const pulse = 0.82 + 0.18 * Math.sin(t * 3.5);
      const fontSize = 20;
      const tw = G.measure(label, fontSize);
      const pw = tw + 64, ph = 54;
      const px = W / 2 - pw / 2, py = y - ph / 2;
      c.save();
      c.globalAlpha = pulse;
      c.fillStyle = 'rgba(12, 16, 42, 0.82)';
      roundRectPath(c, px, py, pw, ph, 27);
      c.fill();
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 3;
      roundRectPath(c, px, py, pw, ph, 27);
      c.stroke();
      G.text(label, W / 2, y - fontSize / 2 - 1, { size: fontSize, align: 'center', color: '#ffe885' });
      c.restore();
    }

    // Draw Left Cream Page content inside (x, y, w, h)
    function drawLeftPage(c, x, y, w, h) {
      // Cream paper gradient
      const pg = c.createLinearGradient(x, y, x + w, y);
      pg.addColorStop(0, '#faf2dd');
      pg.addColorStop(0.88, '#fdf7e8');
      pg.addColorStop(1, '#e7d8b5'); // subtle spine fold shadow
      c.fillStyle = pg;
      c.fillRect(x, y, w, h);

      // Gold inner border
      c.strokeStyle = 'rgba(184, 134, 43, 0.5)';
      c.lineWidth = 2;
      c.strokeRect(x + 22, y + 22, w - 44, h - 44);

      // Cozy winter illustration frame
      const ix = x + 52, iy = y + 54, iw = w - 104, ih = 590;
      c.save();
      roundRectPath(c, ix, iy, iw, ih, 12);
      c.clip();

      // Cozy indoor-winter room wall + glowing fireplace/night window
      const wall = c.createLinearGradient(ix, iy, ix, iy + ih);
      wall.addColorStop(0, '#1b1734');
      wall.addColorStop(0.65, '#2c2246');
      wall.addColorStop(1, '#3b2820');
      c.fillStyle = wall;
      c.fillRect(ix, iy, iw, ih);

      // Night window with stars & falling snow
      const wx = ix + iw - 235, wy = iy + 42, ww = 190, wh = 165;
      c.fillStyle = '#090e2b';
      c.fillRect(wx, wy, ww, wh);
      G.glow(c, wx + 145, wy + 40, 42, '#fff7cc', 0.35);
      c.fillStyle = '#fffbe0';
      c.beginPath(); c.arc(wx + 145, wy + 40, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff';
      for (let i = 0; i < 16; i++) {
        c.fillRect(wx + ((i * 37 + t * 14) % ww), wy + ((i * 29 + t * 32) % wh), 3, 3);
      }
      // Window muntins & frame
      c.strokeStyle = '#6b4a34';
      c.lineWidth = 8;
      c.strokeRect(wx, wy, ww, wh);
      c.fillStyle = '#6b4a34';
      c.fillRect(wx + ww / 2 - 3, wy, 6, wh);
      c.fillRect(wx, wy + wh / 2 - 3, ww, 6);

      // Warm wooden floor & festive rug
      const floorY = iy + ih - 148;
      c.fillStyle = '#4a3122';
      c.fillRect(ix, floorY, iw, 148);
      c.fillStyle = '#5c3d2a';
      for (let fy = floorY + 24; fy < iy + ih; fy += 28) c.fillRect(ix, fy, iw, 2);

      // Cozy crimson rug under the tree
      c.fillStyle = '#8b1e2b';
      c.beginPath();
      c.ellipse(ix + iw / 2, floorY + 78, iw * 0.43, 52, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#d4a348';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(ix + iw / 2, floorY + 78, iw * 0.39, 44, 0, 0, Math.PI * 2);
      c.stroke();

      // Big cozy twinkling Christmas tree
      G.glow(c, ix + 245, floorY - 120, 220, '#ffd23f', 0.14);
      drawChristmasTree(c, ix + 245, floorY + 34, 3.65, t, 2);

      // Presents & treats under the tree!
      // Wrapped gifts
      c.fillStyle = '#2563eb'; c.fillRect(ix + 110, floorY + 12, 46, 38);
      c.fillStyle = '#ffd23f'; c.fillRect(ix + 129, floorY + 12, 8, 38); c.fillRect(ix + 110, floorY + 27, 46, 8);
      c.fillStyle = '#dc2626'; c.fillRect(ix + 166, floorY + 20, 38, 30);
      c.fillStyle = '#f8fafc'; c.fillRect(ix + 182, floorY + 20, 6, 30); c.fillRect(ix + 166, floorY + 32, 38, 6);

      // Sleeping Circe & Sitting Aspen
      G.drawCat(c, ix + 150, floorY + 98, { who: 'circe', pose: 'sleep', scale: 5.2, t });
      G.drawCat(c, ix + 455, floorY + 62, { who: 'aspen', pose: 'sit', scale: 5.2, facing: -1, t: t + 0.9 });

      // Cute Penguin buddy
      G.drawPenguin(c, ix + 575, floorY + 84, { scale: 5.0, facing: -1, t });

      // Bread rolls (regular + golden roll!), Domino's Pizza, and Chocolate Ice Cream!
      G.drawRoll(c, ix + 280, floorY + 76, { scale: 4.0, t });
      G.drawRoll(c, ix + 332, floorY + 90, { scale: 4.2, golden: true, t: t + 0.8 });
      G.drawPizza(c, ix + 395, floorY + 86, { scale: 4.5, t: t + 1.4 });
      G.drawIceCream(c, ix + 498, floorY + 92, { scale: 4.2, t: t + 2.1 });

      c.restore();

      // Gold frame around left illustration
      c.strokeStyle = '#c89b3c';
      c.lineWidth = 4;
      roundRectPath(c, ix, iy, iw, ih, 12);
      c.stroke();

      // Decorative divider + caption
      drawHolly(c, x + w / 2, iy + ih + 46, 0.95);
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillStyle = '#7c1824';
      c.font = 'italic bold 34px Georgia, "Times New Roman", serif';
      c.fillText('All five worlds conquered.', x + w / 2, iy + ih + 78);

      c.fillStyle = '#8a6b38';
      c.font = '18px Georgia, "Times New Roman", serif';
      c.fillText('\u2605   5 / 5 Christmas Card Pieces Reunited   \u2605', x + w / 2, iy + ih + 132);
      c.restore();
    }

    // Draw Right Cream Page (Letter with typewriter + scrolling support)
    function drawRightPage(c, x, y, w, h) {
      // Cream paper gradient
      const pg = c.createLinearGradient(x, y, x + w, y);
      pg.addColorStop(0, '#e7d8b5'); // subtle spine fold shadow
      pg.addColorStop(0.12, '#fdf7e8');
      pg.addColorStop(1, '#faf2dd');
      c.fillStyle = pg;
      c.fillRect(x, y, w, h);

      // Gold inner border
      c.strokeStyle = 'rgba(184, 134, 43, 0.5)';
      c.lineWidth = 2;
      c.strokeRect(x + 22, y + 22, w - 44, h - 44);

      // Heading in bold crimson Georgia serif
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillStyle = '#991b26';
      c.font = 'bold 46px Georgia, "Times New Roman", serif';
      c.fillText(heading, x + w / 2, y + 52);

      // Subtle gold underline flourish
      c.strokeStyle = '#c89b3c';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 110, y + 114);
      c.lineTo(x + w - 110, y + 114);
      c.stroke();
      c.restore();

      // Body text area (clipped so custom longer letters scroll cleanly)
      const padX = 56;
      const bodyX = x + padX;
      const bodyY = y + 136;
      const bodyW = w - padX * 2;
      const bodyH = h - 180;

      const bodyFont = '28px Georgia, "Times New Roman", serif';
      const lineH = 38;
      const paraGap = 18;
      const signFont = 'italic 54px "Brush Script MT", "Segoe Script", "Apple Chancery", Georgia, serif';

      // Lay out all currently visible text (and compute total height for scroll bounds)
      const blocks = [];
      let totalH = 0;
      for (let i = 0; i < paragraphs.length; i++) {
        let visibleText = '';
        if (allRevealed || i < paraIdx) visibleText = paragraphs[i];
        else if (i === paraIdx) visibleText = paragraphs[i].slice(0, Math.floor(charPos));
        else continue;

        const lines = wrapSerif(c, visibleText, bodyW, bodyFont);
        blocks.push({ lines, y: totalH });
        totalH += Math.max(1, lines.length) * lineH + paraGap;
      }

      const showSignoff = allRevealed;
      const signY = totalH + 10;
      if (showSignoff) totalH += 74;

      maxScrollY = Math.max(0, totalH - bodyH);
      scrollY = G.clamp(scrollY, 0, maxScrollY);

      c.save();
      c.beginPath();
      c.rect(bodyX - 8, bodyY - 4, bodyW + 16, bodyH + 8);
      c.clip();

      c.textAlign = 'left';
      c.textBaseline = 'top';
      c.font = bodyFont;
      c.fillStyle = '#2d2118';

      blocks.forEach((b) => {
        b.lines.forEach((line, li) => {
          c.fillText(line, bodyX, bodyY + b.y + li * lineH - scrollY);
        });
      });

      if (showSignoff) {
        c.fillStyle = '#8f1924';
        c.font = signFont;
        c.textAlign = 'right';
        c.fillText(signoff, bodyX + bodyW - 10, bodyY + signY - scrollY);
      }
      c.restore();

      // Scroll indicator if letter is longer than one page
      if (maxScrollY > 4) {
        const barH = Math.max(40, (bodyH / (bodyH + maxScrollY)) * bodyH);
        const barY = bodyY + (scrollY / maxScrollY) * (bodyH - barH);
        c.fillStyle = 'rgba(153, 27, 38, 0.25)';
        roundRectPath(c, x + w - 36, barY, 6, barH, 3);
        c.fill();
      }
    }

    // Draw the open two-page spread
    function drawOpenSpread(c, sx, sy, sw, sh) {
      const halfW = sw / 2;
      // Outer drop shadow
      c.fillStyle = 'rgba(0,0,0,0.52)';
      roundRectPath(c, sx + 14, sy + 18, sw, sh, 16);
      c.fill();
      // Crimson hardcover rim
      c.fillStyle = '#8b1622';
      roundRectPath(c, sx - 12, sy - 12, sw + 24, sh + 24, 18);
      c.fill();
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 3;
      roundRectPath(c, sx - 12, sy - 12, sw + 24, sh + 24, 18);
      c.stroke();

      drawLeftPage(c, sx, sy, halfW, sh);
      drawRightPage(c, sx + halfW, sy, halfW, sh);

      // Center crease line
      c.fillStyle = 'rgba(80, 50, 20, 0.35)';
      c.fillRect(sx + halfW - 2, sy, 4, sh);
    }

    // Draw a single Polaroid photo
    function drawPolaroid(c, photoObj, alpha, indexLabel) {
      if (!photoObj || alpha <= 0.01) return;
      const img = photoObj.img;
      const maxImgW = 920, maxImgH = 620;
      const aspect = img.naturalWidth / img.naturalHeight;
      let iw = maxImgW, ih = iw / aspect;
      if (ih > maxImgH) { ih = maxImgH; iw = ih * aspect; }
      const padSide = 36, padTop = 36, padBot = 104;
      const fw = iw + padSide * 2, fh = ih + padTop + padBot;

      c.save();
      c.globalAlpha = alpha;
      c.translate(W / 2, H / 2 - 22);
      c.rotate(photoObj.tilt);

      // Soft drop shadow
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.fillRect(-fw / 2 + 16, -fh / 2 + 20, fw, fh);

      // Polaroid paper frame
      c.fillStyle = '#faf8f2';
      c.fillRect(-fw / 2, -fh / 2, fw, fh);

      // Photo image (smooth scaling for real photographs)
      c.imageSmoothingEnabled = true;
      c.drawImage(img, -iw / 2, -fh / 2 + padTop, iw, ih);
      c.imageSmoothingEnabled = false;

      // Subtle photo border
      c.strokeStyle = 'rgba(0,0,0,0.12)';
      c.lineWidth = 2;
      c.strokeRect(-iw / 2, -fh / 2 + padTop, iw, ih);

      // Caption on Polaroid bottom
      c.fillStyle = '#4a3a2c';
      c.font = 'italic 30px Georgia, "Times New Roman", serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('Christmas Memories  \u2022  ' + indexLabel, 0, fh / 2 - padBot / 2);

      c.restore();
    }

    // -------------------------------------------------------- UPDATE
    return {
      enter() {
        G.music.play('card_carol');
      },

      update(dt) {
        t += dt;
        stageT += dt;
        parts.update(dt);
        if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - dt * 2.2);

        // Update parallax snow
        for (const f of snow) {
          f.y += f.v * dt;
          f.x += Math.sin(t * 0.9 + f.w) * f.drift * dt;
          if (f.y > H + 10) { f.y = -10; f.x = G.rand(0, W); }
          if (f.x < -10) f.x = W + 10;
          if (f.x > W + 10) f.x = -10;
        }

        // Cottage chimney smoke
        if (Math.random() < 0.08) {
          smoke.push({ x: 344, y: 772, vx: G.rand(8, 18), vy: G.rand(-24, -14), r: G.rand(5, 9), a: 0.7 });
        }
        if (Math.random() < 0.06) {
          smoke.push({ x: 1704, y: 775, vx: G.rand(6, 15), vy: G.rand(-22, -12), r: G.rand(4, 8), a: 0.6 });
        }
        for (const sm of smoke) {
          sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += dt * 7; sm.a -= dt * 0.22;
        }
        for (let i = smoke.length - 1; i >= 0; i--) if (smoke[i].a <= 0) smoke.splice(i, 1);

        // ---- STAGE 1A: ASSEMBLE ----
        if (stage === 'assemble') {
          let snappedCount = 0;
          for (const pc of pieces) {
            const p = G.clamp((stageT - pc.delay) / pc.dur, 0, 1);
            if (p <= 0) continue;
            const e = easeOutCubic(p);
            // Quadratic Bezier arc
            const inv = 1 - e;
            pc.x = inv * inv * pc.sx + 2 * inv * e * pc.cx + e * e * pc.tx;
            pc.y = inv * inv * pc.sy + 2 * inv * e * pc.cy + e * e * pc.ty;
            pc.rot = (1 - e) * (pc.idx % 2 === 0 ? -1.4 : 1.4);

            if (p < 1 && Math.random() < 0.65) {
              parts.emit(pc.x, pc.y, {
                count: 2, color: ['#ffd23f', '#fff3a6', '#f59e0b'],
                speed: 70, life: 0.45, size: 7, glow: true
              });
            }
            if (p >= 1) {
              snappedCount++;
              if (!pc.snapped) {
                pc.snapped = true;
                playSnapChime(pc.idx);
                G.rumble(70, 0.25, 0.35);
                G.shake(4, 0.12);
                flashAlpha = 0.35;
                parts.emit(pc.tx, pc.ty, {
                  count: 22, color: ['#ffd23f', '#ffffff', '#fb7185'],
                  speed: 260, life: 0.7, size: 8, gravity: 180, glow: true
                });
              }
            }
          }

          if (snappedCount === 5 && !sealDone) {
            sealDone = true;
            playSealFanfare();
            G.rumble(160, 0.4, 0.5);
            flashAlpha = 0.72;
            parts.emit(W / 2, CARD_Y + CARD_H / 2, {
              count: 75, color: ['#ffd23f', '#fff9d6', '#fb7185', '#38bdf8'],
              speed: 440, life: 1.15, size: 10, gravity: 200, glow: true
            });
          }

          if ((sealDone && stageT > 3.15) || (stageT > 0.45 && I.pressed('confirm'))) {
            stage = 'closed';
            stageT = 0;
          }
          return;
        }

        // ---- STAGE 1B: CLOSED CARD FRONT ----
        if (stage === 'closed') {
          if (Math.random() < 0.08) {
            parts.emit(G.rand(CARD_X, CARD_X + CARD_W), G.rand(CARD_Y, CARD_Y + CARD_H), {
              count: 1, color: '#ffd23f', speed: 24, life: 1.1, size: 6, glow: true
            });
          }
          if (stageT > 0.2 && I.pressed('confirm')) {
            playPageOpen();
            G.rumble(80, 0.2, 0.25);
            stage = 'opening';
            stageT = 0;
          }
          return;
        }

        // ---- STAGE 2: CARD OPEN ANIMATION (1.05s) ----
        if (stage === 'opening') {
          if (Math.random() < 0.3) {
            parts.emit(W / 2, G.rand(140, 900), {
              count: 2, color: ['#ffd23f', '#fff3a6'], speed: 120, life: 0.7, size: 7, glow: true
            });
          }
          if (stageT >= 1.05) {
            stage = 'reading';
            stageT = 0;
            paraIdx = 0;
            charPos = 0;
            allRevealed = false;
            scrollY = 0;
          }
          return;
        }

        // ---- STAGE 3: READING INSIDE THE CARD ----
        if (stage === 'reading') {
          if (!allRevealed) {
            const curStr = paragraphs[paraIdx];
            const prevChars = Math.floor(charPos);
            charPos += dt * 42;
            const nowChars = Math.floor(charPos);
            if (nowChars > prevChars) {
              typeChimeAcc += (nowChars - prevChars);
              if (typeChimeAcc >= 4) {
                typeChimeAcc = 0;
                playTypeChime();
              }
            }
            if (charPos >= curStr.length) {
              paraIdx++;
              charPos = 0;
              if (paraIdx >= paragraphs.length) {
                allRevealed = true;
              }
            }
          }

          // Smooth scroll for custom longer letters
          const ay = I.analogY();
          if (Math.abs(ay) > 0.15 && maxScrollY > 0) {
            scrollY = G.clamp(scrollY + ay * 320 * dt, 0, maxScrollY);
          }

          if (I.pressed('confirm')) {
            if (!allRevealed) {
              allRevealed = true;
              paraIdx = paragraphs.length;
              G.sfx('select');
            } else {
              G.sfx('confirm');
              if (loadedPhotos.length > 0) {
                stage = 'photos';
                stageT = 0;
                photoIdx = 0;
                prevPhotoIdx = -1;
                photoTimer = 0;
                crossfade = 1;
              } else {
                stage = 'final';
                stageT = 0;
                fwTimer = 0.25;
                launchFirework(420, 230);
                launchFirework(1500, 210);
              }
            }
          }
          return;
        }

        // ---- STAGE 4: OPTIONAL POLAROID PHOTO SLIDESHOW ----
        if (stage === 'photos') {
          photoTimer += dt;
          if (crossfade < 1) crossfade = Math.min(1, crossfade + dt / PHOTO_FADE);

          const advancePhoto = () => {
            if (photoIdx + 1 < loadedPhotos.length) {
              prevPhotoIdx = photoIdx;
              photoIdx++;
              photoTimer = 0;
              crossfade = 0;
              G.sfx('select');
            } else {
              G.sfx('confirm');
              stage = 'final';
              stageT = 0;
              fwTimer = 0.25;
              launchFirework(420, 230);
              launchFirework(1500, 210);
            }
          };

          if (photoTimer >= PHOTO_HOLD) advancePhoto();
          if (I.pressed('confirm') || I.pressed('right')) advancePhoto();
          if (I.pressed('left') && photoIdx > 0) {
            prevPhotoIdx = photoIdx;
            photoIdx--;
            photoTimer = 0;
            crossfade = 0;
            G.sfx('select');
          }
          return;
        }

        // ---- STAGE 5: FINAL FAMILY & STATS SCREEN ----
        if (stage === 'final') {
          fwTimer -= dt;
          if (fwTimer <= 0) {
            fwTimer = G.rand(0.75, 1.55);
            launchFirework();
          }
          for (let i = rockets.length - 1; i >= 0; i--) {
            const rk = rockets[i];
            rk.x += rk.vx * dt;
            rk.y += rk.vy * dt;
            rk.vy += 260 * dt;
            if (Math.random() < 0.7) {
              parts.emit(rk.x, rk.y, { count: 1, color: '#fff3a6', speed: 30, life: 0.35, size: 5, glow: true });
            }
            if (rk.y <= rk.targetY || rk.vy >= -40) {
              parts.emit(rk.x, rk.y, {
                count: 42, color: rk.cols, speed: 300, speedMin: 70,
                life: 1.25, size: 8, gravity: 150, drag: 1.4, glow: true
              });
              rockets.splice(i, 1);
            }
          }

          if (I.pressed('left') || I.pressed('up')) {
            finalSel = (finalSel + finalItems.length - 1) % finalItems.length;
            G.sfx('select');
          }
          if (I.pressed('right') || I.pressed('down')) {
            finalSel = (finalSel + 1) % finalItems.length;
            G.sfx('select');
          }
          if (I.pressed('confirm')) {
            G.sfx('confirm');
            if (finalSel === 0) {
              G.fade(() => resetToClosed(), 0.35);
            } else if (finalSel === 1) {
              G.fade(() => G.flow.startVersus2P());
            } else {
              G.fade(() => G.flow.toTitle());
            }
          }
        }
      },

      // -------------------------------------------------------- DRAW
      draw(c) {
        const showSideTrees = stage !== 'final';
        drawNightBackdrop(c, showSideTrees);

        // ---- STAGE 1A: ASSEMBLE ----
        if (stage === 'assemble') {
          // Subtle golden target silhouette
          c.save();
          c.strokeStyle = 'rgba(255, 210, 63, 0.22)';
          c.lineWidth = 3;
          c.setLineDash([12, 10]);
          roundRectPath(c, CARD_X, CARD_Y, CARD_W, CARD_H, 16);
          c.stroke();
          c.restore();

          // Render flying / snapped crimson card pieces
          for (const pc of pieces) {
            if (stageT < pc.delay) continue;
            c.save();
            c.translate(pc.x, pc.y);
            c.rotate(pc.rot);
            G.glow(c, 0, 0, 95, '#ffd23f', pc.snapped ? 0.16 : 0.42);
            c.fillStyle = '#a81926';
            c.fillRect(-pieceW / 2 + 1, -CARD_H / 2, pieceW - 2, CARD_H);
            // Gold top/bottom trim on each piece
            c.fillStyle = '#ffd23f';
            c.fillRect(-pieceW / 2 + 1, -CARD_H / 2 + 18, pieceW - 2, 5);
            c.fillRect(-pieceW / 2 + 1, CARD_H / 2 - 23, pieceW - 2, 5);
            // Gold ribbon stripe
            c.fillStyle = 'rgba(255,210,63,0.45)';
            c.fillRect(-pieceW / 2 + 1, -18, pieceW - 2, 36);
            c.restore();
          }

          if (sealDone) {
            drawCardFront(c, CARD_X, CARD_Y, CARD_W, CARD_H);
          }

          drawParallaxSnow(c);
          parts.draw(c);

          if (flashAlpha > 0) {
            c.fillStyle = `rgba(255, 245, 200, ${flashAlpha.toFixed(2)})`;
            c.fillRect(0, 0, W, H);
          }
          return;
        }

        // ---- STAGE 1B: CLOSED CARD FRONT ----
        if (stage === 'closed') {
          const floatY = Math.sin(t * 1.8) * 6;
          G.glow(c, W / 2, CARD_Y + CARD_H / 2 + floatY, 460, '#ffd23f', 0.14);
          drawCardFront(c, CARD_X, CARD_Y + floatY, CARD_W, CARD_H);
          drawParallaxSnow(c);
          parts.draw(c);
          drawPromptPill(c, 'Press ' + G.btn('confirm') + ' to open', 984);
          return;
        }

        // ---- STAGE 2: CARD OPEN ANIMATION (1.05s) ----
        if (stage === 'opening') {
          const p = easeInOutCubic(stageT / 1.05);
          const spreadW = 1580, spreadH = 860;
          const halfW = spreadW / 2;
          const spreadX = (W - spreadW) / 2;
          const spreadY = 76;

          // Interpolate card position from centered single cover -> wide two-page spread
          const spineX = G.lerp(CARD_X, W / 2, p);
          const curH = G.lerp(CARD_H, spreadH, p);
          const curY = G.lerp(CARD_Y, spreadY, p);
          const curHalfW = G.lerp(CARD_W, halfW, p);

          // Underlying right cream page (always visible behind the opening cover)
          c.save();
          c.fillStyle = 'rgba(0,0,0,0.46)';
          roundRectPath(c, spineX + 10, curY + 14, curHalfW + 12, curH + 12, 14);
          c.fill();
          c.fillStyle = '#8b1622';
          roundRectPath(c, spineX - 6, curY - 10, curHalfW + 18, curH + 20, 16);
          c.fill();
          drawRightPage(c, spineX, curY, curHalfW, curH);
          c.restore();

          // Flipping cover / left page leaf
          const cosA = Math.cos(p * Math.PI); // 1 -> 0 -> -1
          c.save();
          c.translate(spineX, curY);
          if (cosA >= 0) {
            // Front crimson cover folding toward the spine
            c.scale(Math.max(0.002, cosA), 1);
            drawCardFront(c, 0, 0, curHalfW, curH);
          } else {
            // Left cream page unfolding outward to the left
            c.scale(Math.max(0.002, -cosA), 1);
            c.fillStyle = '#8b1622';
            roundRectPath(c, -curHalfW - 12, -10, curHalfW + 14, curH + 20, 16);
            c.fill();
            drawLeftPage(c, -curHalfW, 0, curHalfW, curH);
          }
          c.restore();

          drawParallaxSnow(c);
          parts.draw(c);
          return;
        }

        // ---- STAGE 3: READING INSIDE THE CARD ----
        if (stage === 'reading') {
          const spreadW = 1580, spreadH = 860;
          const spreadX = (W - spreadW) / 2;
          const spreadY = 76;

          drawOpenSpread(c, spreadX, spreadY, spreadW, spreadH);
          drawParallaxSnow(c);
          parts.draw(c);

          const hint = allRevealed
            ? ('Press ' + G.btn('confirm') + ' to continue')
            : ('Press ' + G.btn('confirm') + ' to reveal');
          drawPromptPill(c, hint, 1002);
          return;
        }

        // ---- STAGE 4: OPTIONAL POLAROID PHOTO SLIDESHOW ----
        if (stage === 'photos') {
          drawParallaxSnow(c);
          if (prevPhotoIdx >= 0 && crossfade < 1) {
            drawPolaroid(c, loadedPhotos[prevPhotoIdx], 1 - crossfade, (prevPhotoIdx + 1) + ' / ' + loadedPhotos.length);
          }
          if (loadedPhotos[photoIdx]) {
            drawPolaroid(c, loadedPhotos[photoIdx], crossfade, (photoIdx + 1) + ' / ' + loadedPhotos.length);
          }
          drawPromptPill(c, 'Press ' + G.btn('confirm') + ' to continue', 998);
          return;
        }

        // ---- STAGE 5: FINAL FAMILY & STATS SCREEN ----
        if (stage === 'final') {
          // Draw fireworks behind text/stats
          parts.draw(c);

          // Festive Header
          G.glow(c, W / 2, 74, 340, '#ffd23f', 0.16);
          G.text('Merry Christmas, ' + CFG.playerName + '!', W / 2, 42, {
            size: 52,
            align: 'center',
            color: '#ffe066',
            shadowColor: '#5c1420'
          });

          // Frosted Stats Card
          const sw = 1120, sh = 296, sx = (W - sw) / 2, sy = 132;
          c.save();
          c.fillStyle = 'rgba(12, 18, 46, 0.72)';
          roundRectPath(c, sx, sy, sw, sh, 20);
          c.fill();
          c.strokeStyle = 'rgba(200, 224, 255, 0.36)';
          c.lineWidth = 3;
          roundRectPath(c, sx, sy, sw, sh, 20);
          c.stroke();

          // Subtle frosted top highlight
          const fg = c.createLinearGradient(sx, sy, sx, sy + 70);
          fg.addColorStop(0, 'rgba(255,255,255,0.12)');
          fg.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = fg;
          roundRectPath(c, sx + 2, sy + 2, sw - 4, 68, 18);
          c.fill();

          const diffObj = G.DIFFS[G.state.difficulty] || G.DIFFS.normal;
          const goldenCount = (G.state.golden || []).filter(Boolean).length;
          const totalRolls = G.state.rolls || 0;
          const giftCards = G.state.giftCards || 0;
          const totalDeaths = G.state.deaths || 0;
          const totalTime = G.fmtTime(G.state.elapsed || 0);

          // Left column stats
          const col1 = sx + 56, col2 = sx + sw / 2 + 36;
          G.text('DIFFICULTY:', col1, sy + 36, { size: 20, color: '#a5b4fc' });
          G.text(diffObj.label.toUpperCase(), col1 + 250, sy + 36, { size: 20, color: diffObj.color });

          G.text('TOTAL TIME:', col1, sy + 94, { size: 20, color: '#a5b4fc' });
          G.text(totalTime, col1 + 250, sy + 94, { size: 20, color: '#ffffff' });

          // Right column stats
          G.text('DEATHS:', col2, sy + 36, { size: 20, color: '#a5b4fc' });
          G.text(String(totalDeaths), col2 + 230, sy + 36, { size: 20, color: '#fda4af' });

          G.text('GOLDEN ROLLS:', col2, sy + 94, { size: 20, color: '#a5b4fc' });
          G.text(goldenCount + ' / 5', col2 + 290, sy + 94, { size: 20, color: '#ffd23f' });

          // Divider line
          c.fillStyle = 'rgba(255,255,255,0.16)';
          c.fillRect(sx + 44, sy + 150, sw - 88, 2);

          // Bottom collectible highlights (Rolls + Domino's Gift Cards)
          G.drawRoll(c, col1 + 22, sy + 190, { scale: 3.4, t });
          G.text('Rolls eaten along the way: ' + totalRolls, col1 + 66, sy + 178, { size: 22, color: '#ffe9b0' });

          G.drawGiftCard(c, col1 + 22, sy + 248, { scale: 3.2, t: t + 0.8 });
          G.text("Domino's Gift Cards found: " + giftCards, col1 + 66, sy + 236, { size: 22, color: '#7dd3fc' });
          c.restore();

          // Cozy flanking Christmas trees in the snow
          drawChristmasTree(c, 130, 875, 2.5, t, 3);
          drawChristmasTree(c, 1795, 875, 2.5, t, 8);

          // Whole family standing together in the snow waving!
          // Circe, Dad, Mom, Ryan (center, cheering), Lillian, Ellen, Aspen, Penguin (cheering)
          const famY = 872;
          const ryanHop = Math.abs(Math.sin(t * 5.2)) * 18;
          const ryanState = ryanHop > 8 ? 'jump' : 'idle';

          G.drawCat(c, 430, famY, { who: 'circe', pose: 'sit', scale: 5.2, t });
          G.drawPerson(c, 580, famY, { who: 'dad', wave: true, scale: 5.5, t });
          G.drawPerson(c, 755, famY, { who: 'mom', wave: true, scale: 5.5, t: t + 0.6 });
          G.drawRyan(c, 960, famY - ryanHop, { scale: 6.0, state: ryanState, facing: 1, t });
          G.drawPerson(c, 1165, famY, { who: 'lillian', wave: true, scale: 5.5, facing: -1, t: t + 1.1 });
          G.drawPerson(c, 1320, famY, { who: 'ellen', cheer: true, scale: 5.5, facing: -1, t: t + 0.4 });
          G.drawCat(c, 1445, famY, { who: 'aspen', pose: 'sit', scale: 5.2, facing: -1, t: t + 1.5 });
          G.drawPenguin(c, 1555, famY, { scale: 5.2, cheer: true, facing: -1, t });

          // Crisp name labels in the snow
          const labels = [
            ['Circe', 430], ['Dad', 580], ['Mom', 755], [CFG.playerName, 960],
            ['Lillian', 1165], ['Ellen', 1320], ['Aspen', 1445], ['Penguin', 1555]
          ];
          labels.forEach(([name, lx]) => {
            G.text(name, lx, famY + 14, {
              size: 16,
              align: 'center',
              color: name === CFG.playerName ? '#7c1824' : '#1e293b',
              shadow: false
            });
          });

          drawParallaxSnow(c);

          // Horizontal Options Bar at bottom
          const optY = 936;
          const pillW = 470, pillH = 66, gap = 36;
          const startX = (W - (pillW * 3 + gap * 2)) / 2;
          finalItems.forEach((label, idx) => {
            const on = idx === finalSel;
            const px = startX + idx * (pillW + gap);
            c.save();
            c.fillStyle = on ? 'rgba(20, 26, 62, 0.94)' : 'rgba(15, 22, 52, 0.72)';
            roundRectPath(c, px, optY, pillW, pillH, 14);
            c.fill();
            c.strokeStyle = on ? '#ffd23f' : 'rgba(255,255,255,0.28)';
            c.lineWidth = on ? 4 : 2;
            roundRectPath(c, px, optY, pillW, pillH, 14);
            c.stroke();
            if (on) G.glow(c, px + pillW / 2, optY + pillH / 2, 160, '#ffd23f', 0.14);
            G.text((on ? '\u25B6 ' : '') + label, px + pillW / 2, optY + 22, {
              size: 20,
              align: 'center',
              color: on ? '#ffe066' : '#dce4ff'
            });
            c.restore();
          });

          G.text(G.btn('move') + ' Choose    ' + G.btn('confirm') + ' Select', W / 2, 1024, {
            size: 16,
            align: 'center',
            color: '#1e293b',
            shadow: false
          });
        }
      }
    };
  }

  G.registerCard(() => CardScene());
})();
