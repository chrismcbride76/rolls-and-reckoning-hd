// =====================================================================
//  WORLD 6 (BONUS): THE PIZZA SLOPE — 1080p HD Downhill Ski Run
//  "French Fries are fast... but ONLY the Pizza wins!"
//  Ryan hates doing the snowplow "pizza" wedge in real life, so here
//  he literally HAS to do the Pizza to clear checkpoints & win!
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const CFG = G.CONFIG;
  const I = G.input;

  // ------------------------------------------------------------ MUSIC
  // Upbeat alpine chiptune ("ski_slope") — bright, bouncy winter groove
  G.music.define('ski_slope', {
    bpm: 148,
    div: 2,
    loop: true,
    channels: [
      {
        wave: 'square',
        vol: 0.065,
        notes:
          'G5 . E5 G5 C6 - G5 . A5 G5 F5 E5 D5 - - . ' +
          'F5 . D5 F5 B5 - G5 . A5 B5 C6 A5 G5 - - . ' +
          'G5 . E5 G5 C6 - E6 . D6 C6 B5 A5 G5 - E5 . ' +
          'F5 . A5 G5 F5 E5 D5 . G5 . B5 A5 G5 - C6 .'
      },
      {
        wave: 'triangle',
        vol: 0.085,
        notes:
          'C3 . G3 . C3 . G3 . F3 . C4 . G3 . D3 . ' +
          'G3 . D3 . G3 . D3 . C3 . G3 . C3 . G3 . ' +
          'C3 . G3 . A3 . E3 . F3 . C4 . C3 . G3 . ' +
          'F3 . C4 . G3 . D3 . G3 . B3 . C3 . G3 .'
      },
      {
        wave: 'square',
        vol: 0.032,
        notes:
          '. E4 . E4 . E4 . E4 . A4 . A4 . B4 . B4 ' +
          '. D4 . D4 . D4 . D4 . E4 . E4 . E4 . E4 ' +
          '. E4 . E4 . C4 . C4 . A4 . A4 . E4 . E4 ' +
          '. A4 . A4 . B4 . B4 . D4 . D4 . E4 . E4'
      },
      {
        wave: 'noise',
        vol: 0.032,
        notes: 'k . h s k h h s k . h s k h s h'
      }
    ]
  });

  // ------------------------------------------------------------ CONSTANTS
  const HORIZON_Y = 178;     // Top twilight sky + alpine peaks end here
  const SLOPE_LEFT = 225;    // Playable snow slope left edge
  const SLOPE_RIGHT = 1695;  // Playable snow slope right edge
  const FINISH_Y = 23200;    // Bottom of the run (Christmas House!)
  const PLAYER_SCREEN_Y = 345;

  // Deterministic PRNG for clean, fair course generation
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // ------------------------------------------------------------ CACHED BACKGROUNDS
  let skyCache = null;
  function getSkyCache() {
    if (skyCache) return skyCache;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = HORIZON_Y + 26;
    const c = cv.getContext('2d');

    // Deep alpine twilight gradient
    const g = c.createLinearGradient(0, 0, 0, HORIZON_Y + 20);
    g.addColorStop(0, '#09102e');
    g.addColorStop(0.55, '#1d2d6b');
    g.addColorStop(0.88, '#4e5f9c');
    g.addColorStop(1, '#9fc4e8');
    c.fillStyle = g;
    c.fillRect(0, 0, W, HORIZON_Y + 26);

    // Subtle glowing alpine sunset/twilight horizon haze
    const hg = c.createRadialGradient(W * 0.5, HORIZON_Y + 10, 40, W * 0.5, HORIZON_Y + 10, 780);
    hg.addColorStop(0, 'rgba(255, 210, 155, 0.30)');
    hg.addColorStop(0.5, 'rgba(180, 195, 255, 0.14)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = hg;
    c.fillRect(0, 0, W, HORIZON_Y + 26);

    // Distant jagged alpine peaks (layer 1)
    c.fillStyle = '#24356b';
    c.beginPath();
    c.moveTo(0, HORIZON_Y + 20);
    const peaks1 = [0, 140, 260, 410, 560, 720, 880, 1040, 1210, 1380, 1540, 1700, 1840, 1920];
    const h1 = [135, 76, 125, 58, 118, 66, 120, 48, 116, 62, 122, 56, 112, 130];
    for (let i = 0; i < peaks1.length; i++) c.lineTo(peaks1[i], h1[i]);
    c.lineTo(W, HORIZON_Y + 20);
    c.closePath();
    c.fill();

    // Closer snow-capped peaks (layer 2)
    const peaks2 = [
      [110, 96], [280, 148], [460, 84], [650, 152], [840, 92],
      [1040, 146], [1230, 82], [1420, 150], [1610, 88], [1810, 144]
    ];
    c.fillStyle = '#384f8c';
    c.beginPath();
    c.moveTo(0, HORIZON_Y + 20);
    c.lineTo(0, 142);
    for (const [px, py] of peaks2) c.lineTo(px, py);
    c.lineTo(W, 132);
    c.lineTo(W, HORIZON_Y + 20);
    c.closePath();
    c.fill();

    // Snow caps on closer peaks
    c.fillStyle = '#d9ecff';
    for (let i = 0; i < peaks2.length; i += 2) {
      const [px, py] = peaks2[i];
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px - 36, py + 24);
      c.lineTo(px - 12, py + 17);
      c.lineTo(px + 6, py + 28);
      c.lineTo(px + 34, py + 20);
      c.closePath();
      c.fill();
    }

    skyCache = cv;
    return cv;
  }

  let snowTileCache = null;
  function getSnowTileCache() {
    if (snowTileCache) return snowTileCache;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = 256;
    const c = cv.getContext('2d');

    // Deep forest snow borders
    c.fillStyle = '#cfe2f7';
    c.fillRect(0, 0, W, 256);

    // Groomed slope base
    const sg = c.createLinearGradient(SLOPE_LEFT, 0, SLOPE_RIGHT, 0);
    sg.addColorStop(0, '#ddebf9');
    sg.addColorStop(0.08, '#eef6ff');
    sg.addColorStop(0.5, '#f7fbff');
    sg.addColorStop(0.92, '#eef6ff');
    sg.addColorStop(1, '#ddebf9');
    c.fillStyle = sg;
    c.fillRect(SLOPE_LEFT, 0, SLOPE_RIGHT - SLOPE_LEFT, 256);

    // Crisp groomed corduroy ski tracks (subtle vertical snow ridges)
    for (let x = SLOPE_LEFT + 18; x < SLOPE_RIGHT - 12; x += 26) {
      c.fillStyle = 'rgba(155, 190, 228, 0.22)';
      c.fillRect(x, 0, 4, 256);
      c.fillStyle = 'rgba(255, 255, 255, 0.55)';
      c.fillRect(x + 4, 0, 3, 256);
    }

    // Soft snowbank edge shading
    c.fillStyle = '#b4cde8';
    c.fillRect(SLOPE_LEFT - 10, 0, 12, 256);
    c.fillRect(SLOPE_RIGHT - 2, 0, 12, 256);

    // Subtle sparkling snow texture speckles
    const rng = makeRng(20251225);
    for (let i = 0; i < 120; i++) {
      const sx = Math.floor(rng() * W);
      const sy = Math.floor(rng() * 256);
      c.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.85)' : 'rgba(160,196,232,0.28)';
      c.fillRect(sx, sy, 4, 4);
    }

    snowTileCache = cv;
    return cv;
  }

  // ------------------------------------------------------------ DRAWING HELPERS
  function drawPineTree(c, x, y, scale = 1, snowHeavy = true) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(scale, scale);

    // Soft snow shadow
    c.fillStyle = 'rgba(30, 58, 102, 0.20)';
    c.beginPath();
    c.ellipse(10, 6, 44, 15, 0, 0, Math.PI * 2);
    c.fill();

    // Trunk
    c.fillStyle = '#5c3a21';
    c.fillRect(-10, -14, 20, 24);
    c.fillStyle = '#3f2614';
    c.fillRect(2, -14, 8, 24);

    // 3 layered evergreen tiers
    const tiers = [
      { y: -14, w: 54, h: 46, col: '#145232', hi: '#1d6b42' },
      { y: -48, w: 43, h: 42, col: '#18613b', hi: '#227a4c' },
      { y: -78, w: 30, h: 38, col: '#1f7346', hi: '#2b8f5a' }
    ];
    for (const tr of tiers) {
      c.fillStyle = tr.col;
      c.beginPath();
      c.moveTo(0, tr.y - tr.h);
      c.lineTo(-tr.w, tr.y);
      c.lineTo(tr.w, tr.y);
      c.closePath();
      c.fill();

      // Lighter left sunlit side
      c.fillStyle = tr.hi;
      c.beginPath();
      c.moveTo(0, tr.y - tr.h);
      c.lineTo(-tr.w, tr.y);
      c.lineTo(-4, tr.y);
      c.closePath();
      c.fill();

      // Snow cap on boughs
      if (snowHeavy) {
        c.fillStyle = '#f1f8ff';
        c.beginPath();
        c.moveTo(0, tr.y - tr.h);
        c.lineTo(-tr.w * 0.56, tr.y - tr.h * 0.42);
        c.lineTo(-tr.w * 0.2, tr.y - tr.h * 0.52);
        c.lineTo(0, tr.y - tr.h * 0.36);
        c.lineTo(tr.w * 0.24, tr.y - tr.h * 0.5);
        c.lineTo(tr.w * 0.54, tr.y - tr.h * 0.42);
        c.closePath();
        c.fill();
      }
    }
    c.restore();
  }

  function drawSnowman(c, x, y, t) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    // Shadow
    c.fillStyle = 'rgba(30, 58, 102, 0.22)';
    c.beginPath(); c.ellipse(4, 4, 34, 11, 0, 0, Math.PI * 2); c.fill();
    // Bottom ball
    c.fillStyle = '#d4e6f9'; c.beginPath(); c.arc(0, -18, 28, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-4, -21, 22, 0, Math.PI * 2); c.fill();
    // Middle ball
    c.fillStyle = '#d4e6f9'; c.beginPath(); c.arc(0, -52, 21, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-3, -54, 16, 0, Math.PI * 2); c.fill();
    // Buttons
    c.fillStyle = '#1e293b';
    c.fillRect(-3, -58, 5, 5); c.fillRect(-3, -47, 5, 5);
    // Stick arms
    c.strokeStyle = '#5c3a21'; c.lineWidth = 4;
    const wave = Math.sin(t * 4 + x) * 6;
    c.beginPath(); c.moveTo(-18, -54); c.lineTo(-40, -68 + wave); c.stroke();
    c.beginPath(); c.moveTo(18, -54); c.lineTo(40, -68 - wave); c.stroke();
    // Red scarf
    c.fillStyle = '#e11d48';
    c.fillRect(-16, -71, 32, 9);
    c.fillRect(8, -66, 9, 20);
    // Head
    c.fillStyle = '#d4e6f9'; c.beginPath(); c.arc(0, -82, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-2, -84, 13, 0, Math.PI * 2); c.fill();
    // Eyes + carrot nose
    c.fillStyle = '#1e293b';
    c.fillRect(-7, -87, 4, 4); c.fillRect(3, -87, 4, 4);
    c.fillStyle = '#f97316';
    c.beginPath(); c.moveTo(0, -82); c.lineTo(14, -79); c.lineTo(0, -76); c.closePath(); c.fill();
    // Cozy beanie
    c.fillStyle = '#2563eb';
    c.fillRect(-14, -102, 28, 12);
    c.fillStyle = '#ffd23f';
    c.beginPath(); c.arc(0, -105, 6, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawAlpineLodge(c, x, y, side) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    // Warm timber cabin on the sideline
    c.fillStyle = 'rgba(20, 40, 80, 0.25)';
    c.fillRect(-76, -8, 160, 26);
    c.fillStyle = '#6b3e24';
    c.fillRect(-70, -88, 140, 88);
    c.fillStyle = '#522e19';
    for (let ly = -80; ly < 0; ly += 14) c.fillRect(-70, ly, 140, 3);
    // Snowy pitched roof
    c.fillStyle = '#3a2216';
    c.beginPath(); c.moveTo(-88, -82); c.lineTo(0, -142); c.lineTo(88, -82); c.closePath(); c.fill();
    c.fillStyle = '#f0f7ff';
    c.beginPath(); c.moveTo(-92, -84); c.lineTo(0, -148); c.lineTo(92, -84); c.lineTo(74, -76); c.lineTo(0, -126); c.lineTo(-74, -76); c.closePath(); c.fill();
    // Glowing warm windows
    G.glow(c, -30, -48, 44, '#ffcf5c', 0.35);
    G.glow(c, 30, -48, 44, '#ffcf5c', 0.35);
    c.fillStyle = '#ffe285';
    c.fillRect(-46, -64, 32, 28);
    c.fillRect(14, -64, 32, 28);
    c.fillStyle = '#4a2b17';
    c.fillRect(-31, -64, 3, 28); c.fillRect(-46, -51, 32, 3);
    c.fillRect(29, -64, 3, 28); c.fillRect(14, -51, 32, 3);
    // Tiny chimney
    c.fillStyle = '#7c3228';
    c.fillRect(side > 0 ? -52 : 34, -144, 20, 34);
    c.restore();
  }

  function drawRamp(c, x, y, w, h, isGolden, t) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    // Ramp shadow
    c.fillStyle = 'rgba(20, 50, 95, 0.22)';
    c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);

    // Snow/wood kicker surface (slopes upward toward bottom of screen)
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    if (isGolden) {
      g.addColorStop(0, '#fef08a');
      g.addColorStop(1, '#eab308');
    } else {
      g.addColorStop(0, '#bae6fd');
      g.addColorStop(1, '#38bdf8');
    }
    c.fillStyle = g;
    c.fillRect(-w / 2, -h / 2, w, h);

    // Side rails
    c.fillStyle = isGolden ? '#a16207' : '#0369a1';
    c.fillRect(-w / 2, -h / 2, 8, h);
    c.fillRect(w / 2 - 8, -h / 2, 8, h);
    // Launch lip at bottom edge
    c.fillStyle = '#ffffff';
    c.fillRect(-w / 2, h / 2 - 8, w, 8);

    // Animated downward chevrons
    const pulse = (t * 4) % 1;
    c.strokeStyle = isGolden ? '#ffffff' : '#ffffff';
    c.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const cy = -h / 2 + 18 + ((i + pulse) / 3) * (h - 24);
      c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 6 + i);
      c.beginPath();
      c.moveTo(-w * 0.28, cy - 8);
      c.lineTo(0, cy + 8);
      c.lineTo(w * 0.28, cy - 8);
      c.stroke();
    }
    c.globalAlpha = 1;
    if (isGolden) {
      G.glow(c, 0, 0, w * 0.85, '#ffd23f', 0.28 + 0.12 * Math.sin(t * 5));
    }
    c.restore();
  }

  function drawSlalomFlag(c, x, y, color, passed) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.fillStyle = 'rgba(30,50,90,0.22)';
    c.beginPath(); c.ellipse(4, 2, 12, 4, 0, 0, Math.PI * 2); c.fill();
    // Pole
    c.fillStyle = passed ? '#22c55e' : color;
    c.fillRect(-3, -64, 6, 66);
    // Pennant flag
    c.fillStyle = passed ? '#4ade80' : color;
    c.beginPath();
    c.moveTo(3, -62);
    c.lineTo(36, -50);
    c.lineTo(3, -38);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(-3, -24, 6, 8);
    c.restore();
  }

  // Draw Ryan on Skis from behind/above!
  // Clearly distinguishes FRENCH FRIES (|| parallel) vs THE PIZZA (/\ snowplow wedge!)
  function drawSkiRyan(c, sx, sy, o) {
    const C = CFG.ryan.colors;
    const isPizza = !!o.isPizza;
    const steer = o.steer || 0;      // -1..1
    const z = o.z || 0;              // jump height in px
    const spin = o.spin || 0;        // radians during air trick
    const t = o.t || 0;
    const wipeout = o.wipeout > 0;
    const flash = o.flash;

    c.save();
    // Shadow on the snow
    const shadowScale = G.clamp(1 - z / 320, 0.42, 1);
    c.fillStyle = 'rgba(20, 44, 88, 0.26)';
    c.beginPath();
    c.ellipse(sx, sy + 14, (isPizza ? 38 : 26) * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
    c.fill();

    // Lift up for jump + subtle scale boost in air
    const airScale = 1 + (z / 260) * 0.34;
    c.translate(Math.round(sx), Math.round(sy - z));
    c.scale(airScale, airScale);

    if (wipeout) {
      // Hilarious tumbled-in-snow pose (skis sticking up!)
      c.rotate(Math.sin(t * 24) * 0.25);
      // Snow mound around him
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(0, 10, 44, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d9ecff';
      c.beginPath(); c.ellipse(0, 14, 38, 12, 0, 0, Math.PI * 2); c.fill();
      // Two skis sticking out at silly angles!
      c.save(); c.translate(-22, -6); c.rotate(-0.65);
      c.fillStyle = '#ef4444'; c.fillRect(-5, -34, 10, 42);
      c.restore();
      c.save(); c.translate(22, -4); c.rotate(0.75);
      c.fillStyle = '#ef4444'; c.fillRect(-5, -34, 10, 42);
      c.restore();
      // Boots & fleece peeking out
      c.fillStyle = C.hood;
      c.fillRect(-18, -14, 36, 22);
      c.fillStyle = C.hair;
      c.beginPath(); c.arc(0, -18, 13, 0, Math.PI * 2); c.fill();
      c.restore();
      return;
    }

    if (spin !== 0) c.rotate(spin);

    // Lean slightly into turn
    const lean = steer * (isPizza ? 0.11 : 0.22);

    // -------- SKIS --------
    // Left ski & Right ski:
    // French Fries: parallel (||), both rotated by -steer*0.35
    // The Pizza: big unmistakable snowplow wedge (/\)! Tips point TOGETHER downward (ahead of Ryan)!
    // Wait: Ryan is skiing DOWN the screen (toward +Y).
    // A snowplow wedge pointing downhill looks like \/ visually from behind, OR /\ pointing up!
    // Actually on a ski slope going downhill, tips together in front = V shape pointing downhill,
    // AND wait — skiers call it "make a pizza slice" (triangle pointing downhill toward where you're going!).
    // Let's draw the skis with tips pointing together in front (downhill, +Y) AND also add a clear
    // bright glowing wedge chevron + "PIZZA!" badge so it's 100% unmistakable!
    const drawOneSki = (ox, oy, ang) => {
      c.save();
      c.translate(ox, oy);
      c.rotate(ang);
      // Ski body (sleek Seahawks/alpine navy & lime-gold trim!)
      c.fillStyle = flash ? '#fff' : '#0f172a';
      c.fillRect(-6, -26, 12, 62);
      c.fillStyle = flash ? '#fff' : (isPizza ? '#ef4444' : '#38bdf8');
      c.fillRect(-4, -22, 8, 52);
      // Curved ski tip (at bottom +Y = downhill front)
      c.fillStyle = flash ? '#fff' : '#ffd23f';
      c.beginPath();
      c.moveTo(-6, 36);
      c.quadraticCurveTo(0, 48, 6, 36);
      c.closePath();
      c.fill();
      // Boot binding
      c.fillStyle = '#1e293b';
      c.fillRect(-6, -6, 12, 14);
      c.restore();
    };

    if (isPizza) {
      // Glowing wedge guide under skis when in PIZZA mode!
      G.glow(c, 0, 12, 62, '#ffd23f', 0.34);
      // Snowplow wedge: heels wide apart (-24, +24), tips angled inward toward center!
      drawOneSki(-20, 6, -0.46 - steer * 0.14);
      drawOneSki(20, 6, 0.46 - steer * 0.14);
    } else {
      // Parallel French Fries!
      const ang = -steer * 0.34;
      drawOneSki(-11, 6, ang);
      drawOneSki(11, 6, ang);
    }

    // -------- BODY (Ryan seen from behind/above) --------
    c.save();
    c.rotate(lean);

    // Ski poles in gloved hands
    const poleBob = Math.sin(t * 10) * 2;
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 3.5;
    // Left pole
    c.beginPath();
    c.moveTo(-22, -16 + poleBob);
    c.lineTo(-34 - (isPizza ? 6 : 0), -42 + poleBob);
    c.stroke();
    // Right pole
    c.beginPath();
    c.moveTo(22, -16 - poleBob);
    c.lineTo(34 + (isPizza ? 6 : 0), -42 - poleBob);
    c.stroke();
    // Pole baskets
    c.fillStyle = '#334155';
    c.beginPath(); c.arc(-34 - (isPizza ? 6 : 0), -42 + poleBob, 4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(34 + (isPizza ? 6 : 0), -42 - poleBob, 4, 0, Math.PI * 2); c.fill();

    // Legs (wider stance in Pizza!)
    const stance = isPizza ? 11 : 6;
    c.fillStyle = flash ? '#fff' : C.pantsDark;
    c.fillRect(-stance - 6, -12, 11, 19);
    c.fillStyle = flash ? '#fff' : C.pants;
    c.fillRect(stance - 5, -12, 11, 19);

    // Torso — Patagonia R1 blue fleece hoodie!
    const crouch = isPizza ? 4 : 0;
    c.fillStyle = flash ? '#fff' : C.hoodDark;
    c.fillRect(-19, -38 + crouch, 38, 28);
    c.fillStyle = flash ? '#fff' : C.hood;
    c.fillRect(-16, -38 + crouch, 32, 26);
    // R1 fleece waffle grid highlights
    c.fillStyle = flash ? '#fff' : C.hoodLight;
    c.fillRect(-12, -34 + crouch, 8, 6);
    c.fillRect(4, -34 + crouch, 8, 6);
    c.fillRect(-12, -23 + crouch, 8, 6);
    c.fillRect(4, -23 + crouch, 8, 6);
    // Hoodie hood resting on back of shoulders
    c.fillStyle = flash ? '#fff' : C.hoodLight;
    c.fillRect(-13, -41 + crouch, 26, 9);

    // Arms & gloves
    c.fillStyle = flash ? '#fff' : C.hood;
    c.fillRect(-25, -34 + crouch, 8, 18);
    c.fillRect(17, -34 + crouch, 8, 18);
    c.fillStyle = '#1e293b';
    c.fillRect(-26, -18 + crouch, 9, 7);
    c.fillRect(17, -18 + crouch, 9, 7);

    // Head — Dirty-blonde medium hair + ski goggles strap!
    const headY = -52 + crouch;
    c.fillStyle = flash ? '#fff' : C.hairDark;
    c.beginPath(); c.arc(0, headY, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = flash ? '#fff' : C.hair;
    c.beginPath(); c.arc(0, headY - 2, 13.5, 0, Math.PI * 2); c.fill();
    // Hair highlight tufts fluttering in wind
    const flutter = Math.sin(t * 18) * 2;
    c.fillStyle = flash ? '#fff' : C.hairLight;
    c.fillRect(-8, headY - 12, 16, 5);
    c.fillRect(-13, headY - 4 + flutter * 0.5, 5, 8);
    c.fillRect(8, headY - 4 - flutter * 0.5, 5, 8);
    // Ski goggles strap across back of head + bright orange/amber goggle sides
    c.fillStyle = '#0f172a';
    c.fillRect(-15, headY - 3, 30, 5);
    c.fillStyle = '#f97316';
    c.fillRect(-16, headY - 4, 4, 7);
    c.fillRect(12, headY - 4, 4, 7);

    c.restore();

    // -------- HILARIOUS FLOATING "PIZZA!" INDICATOR --------
    if (isPizza) {
      const bob = Math.sin(t * 10) * 3;
      const by = -98 + bob;
      c.fillStyle = 'rgba(20, 12, 8, 0.82)';
      c.fillRect(-74, by - 16, 148, 34);
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 3;
      c.strokeRect(-74, by - 16, 148, 34);
      G.text('PIZZA!', -18, by - 8, { size: 17, align: 'center', color: '#ffd23f', ctx: c });
      G.drawPizza(c, 48, by + 1, { scale: 2.4, t });
    }

    c.restore();
  }

  // Draw the warm glowing Christmas House at the bottom of the mountain!
  function drawChristmasHouse(c, cx, baseY, t, won) {
    c.save();
    c.translate(Math.round(cx), Math.round(baseY));

    // Warm snowy front yard glow
    G.glow(c, 0, -90, 380, '#ffcf66', 0.25 + 0.05 * Math.sin(t * 3));

    // Chimney + rising cozy smoke puffs
    c.fillStyle = '#7f2d24';
    c.fillRect(128, -280, 44, 96);
    c.fillStyle = '#f1f5f9';
    c.fillRect(124, -286, 52, 10);
    for (let i = 0; i < 4; i++) {
      const st = (t * 0.65 + i * 0.25) % 1;
      c.globalAlpha = (1 - st) * 0.45;
      c.fillStyle = '#e2e8f0';
      c.beginPath();
      c.arc(150 + Math.sin(t * 2 + i) * 14 + st * 28, -295 - st * 85, 10 + st * 18, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // House walls
    c.fillStyle = '#8c3b2b';
    c.fillRect(-230, -175, 460, 175);
    c.fillStyle = '#702d20';
    for (let wy = -165; wy < 0; wy += 22) c.fillRect(-230, wy, 460, 3);

    // Pitched snowy roof
    c.fillStyle = '#3b2418';
    c.beginPath(); c.moveTo(-270, -168); c.lineTo(0, -305); c.lineTo(270, -168); c.closePath(); c.fill();
    c.fillStyle = '#f8fbff';
    c.beginPath();
    c.moveTo(-278, -172); c.lineTo(0, -315); c.lineTo(278, -172);
    c.lineTo(246, -156); c.lineTo(0, -284); c.lineTo(-246, -156);
    c.closePath(); c.fill();

    // Twinkling Christmas lights along the eaves!
    const lightCols = ['#ef4444', '#ffd23f', '#22c55e', '#38bdf8', '#f472b6'];
    for (let lx = -245; lx <= 245; lx += 35) {
      const idx = Math.abs(Math.floor(lx / 35));
      const col = lightCols[idx % lightCols.length];
      const on = Math.sin(t * 5 + idx * 1.1) > -0.2;
      if (on) G.glow(c, lx, -162, 22, col, 0.45);
      c.fillStyle = on ? col : '#475569';
      c.beginPath(); c.arc(lx, -162, 5.5, 0, Math.PI * 2); c.fill();
    }

    // Front door with Christmas wreath
    c.fillStyle = '#4a2511';
    c.fillRect(-38, -108, 76, 108);
    c.fillStyle = '#ffd23f';
    c.fillRect(22, -56, 8, 8);
    // Wreath
    c.strokeStyle = '#15803d'; c.lineWidth = 8;
    c.beginPath(); c.arc(0, -72, 16, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ef4444'; c.fillRect(-5, -92, 10, 8);

    // Warm glowing windows
    [[-160, -118], [92, -118]].forEach(([wx, wy]) => {
      G.glow(c, wx + 34, wy + 30, 78, '#ffe066', 0.42);
      c.fillStyle = '#fff1a8';
      c.fillRect(wx, wy, 68, 60);
      c.strokeStyle = '#4a2511'; c.lineWidth = 5;
      c.strokeRect(wx, wy, 68, 60);
      c.fillStyle = '#4a2511';
      c.fillRect(wx + 32, wy, 4, 60);
      c.fillRect(wx, wy + 28, 68, 4);
    });

    // Family & cats waiting outside cheering!
    G.drawPerson(c, -310, 8, { who: 'mom', scale: 4, t, cheer: won, wave: true, facing: 1 });
    G.drawPerson(c, -255, 16, { who: 'dad', scale: 4, t: t + 0.5, cheer: won, wave: true, facing: 1 });
    G.drawPerson(c, 255, 14, { who: 'lillian', scale: 4, t: t + 0.9, cheer: won, wave: true, facing: -1 });
    G.drawPerson(c, 315, 20, { who: 'ellen', scale: 4, t: t + 1.3, cheer: won, wave: true, facing: -1 });
    G.drawCat(c, -190, 18, { who: 'circe', scale: 4.5, t, facing: 1 });
    G.drawCat(c, 195, 18, { who: 'aspen', scale: 4.5, t: t + 1.1, facing: -1 });

    // Glowing outdoor Christmas tree
    drawPineTree(c, -395, 12, 1.25, true);
    drawPineTree(c, 395, 12, 1.25, true);

    c.restore();
  }

  // ------------------------------------------------------------ WORLD SCENE
  function createSkiWorld() {
    const diff = G.diff();
    const kidMode = !!diff.kidMode;
    const isSteel = diff.id === 'steel';

    // Difficulty-tuned parameters
    const PARAMS = {
      supereasy: { friesSpeed: 295, pizzaSpeed: 170, steerSpeed: 420, pizzaSteer: 520, treeCount: 34, snowmanCount: 6, penguinCount: 5, grace: 0.58 },
      easy:      { friesSpeed: 365, pizzaSpeed: 205, steerSpeed: 470, pizzaSteer: 560, treeCount: 58, snowmanCount: 10, penguinCount: 9, grace: 0.36 },
      normal:    { friesSpeed: 445, pizzaSpeed: 235, steerSpeed: 520, pizzaSteer: 620, treeCount: 82, snowmanCount: 14, penguinCount: 13, grace: 0.28 },
      hard:      { friesSpeed: 525, pizzaSpeed: 265, steerSpeed: 575, pizzaSteer: 680, treeCount: 108, snowmanCount: 18, penguinCount: 17, grace: 0.22 },
      steel:     { friesSpeed: 580, pizzaSpeed: 280, steerSpeed: 610, pizzaSteer: 710, treeCount: 120, snowmanCount: 20, penguinCount: 20, grace: 0.20 }
    }[diff.id] || { friesSpeed: 445, pizzaSpeed: 235, steerSpeed: 520, pizzaSteer: 620, treeCount: 82, snowmanCount: 14, penguinCount: 13, grace: 0.28 };

    // State
    let t = 0;
    let godMode = false;
    let won = false;
    let winTimer = 0;
    let completeFired = false;
    let styleScore = 0;
    let pizzaZonesCleared = 0;
    let checkpointY = 300;
    let checkpointX = W / 2;

    const player = {
      x: W / 2,
      y: 300,
      vx: 0,
      vy: PARAMS.friesSpeed * 0.5,
      z: 0,
      vz: 0,
      isPizza: false,
      steer: 0,
      spin: 0,
      trickDone: false,
      bigAir: false,
      wipeout: 0,
      invuln: 0.8,
      shield: 0,
      bounceBack: 0,
      respawnY: null,
      respawnX: W / 2,
      pizzaGrace: 0
    };

    // Patrol penguin at the finish gate
    const patrol = {
      x: W / 2 + 230,
      y: FINISH_Y + 12,
      speechTimer: 0,
      speechText: "PIZZA ONLY! NO FRENCH FRIES!",
      hop: 0
    };

    const parts = new G.Particles();
    const popups = []; // { x, y, text, color, life, max, size }
    const tracks = []; // ski trails: { lx, ly, rx, ry, isPizza, gap }
    const snowflakes = Array.from({ length: 130 }, () => ({
      x: G.rand(0, W), y: G.rand(0, H), s: G.rand(2.5, 6), vy: G.rand(65, 160), w: G.rand(0, 6.28)
    }));

    function addPopup(x, y, text, color = '#ffd23f', size = 22) {
      popups.push({ x, y, text, color, life: 1.35, max: 1.35, size });
    }

    // -------- 4 PIZZA ZONE CHECKPOINTS --------
    const pizzaZones = [
      { id: 0, yStart: 4200,  yEnd: 4960,  cleared: false, instructor: 'dad',     side: 1,  line: 'DO THE PIZZA, RYAN!!' },
      { id: 1, yStart: 9200,  yEnd: 9980,  cleared: false, instructor: 'lillian', side: -1, line: 'PIZZA! NOT FRENCH FRIES!' },
      { id: 2, yStart: 14400, yEnd: 15200, cleared: false, instructor: 'dad',     side: -1, line: 'WEDGE TURN!! MAKE A PIZZA!' },
      { id: 3, yStart: 19200, yEnd: 20020, cleared: false, instructor: 'lillian', side: 1,  line: 'SLOW DOWN — PIZZA TIME!!' }
    ];

    function inAnyZoneBuffer(y, padBefore = 280, padAfter = 220) {
      for (const z of pizzaZones) {
        if (y >= z.yStart - padBefore && y <= z.yEnd + padAfter) return true;
      }
      return y < 900 || y > FINISH_Y - 560;
    }

    // -------- GENERATE COURSE ENTITIES --------
    const rng = makeRng(11112025);
    const borderTrees = [];
    const lodges = [];
    const trees = [];
    const snowmen = [];
    const penguins = [];
    const ramps = [];
    const slaloms = [];
    const items = []; // { type: 'roll'|'golden'|'pizza'|'giftcard'|'icecream', x, y, got }

    // Dense scenic pine border + alpine lodges along the left & right edges
    for (let y = 100; y < FINISH_Y + 400; y += 115) {
      borderTrees.push({ x: 55 + rng() * 110, y: y + rng() * 60, s: 0.85 + rng() * 0.45 });
      borderTrees.push({ x: SLOPE_RIGHT + 55 + rng() * 115, y: y + rng() * 60, s: 0.85 + rng() * 0.45 });
    }
    for (let y = 2100; y < FINISH_Y - 1200; y += 3400) {
      const side = ((y / 3400) | 0) % 2 === 0 ? -1 : 1;
      lodges.push({ x: side < 0 ? 105 : W - 105, y, side });
    }

    // Ski Ramps (including the special side ramp for the hidden Golden Roll!)
    const rampPositions = [
      { x: 640,  y: 2300,  w: 118, h: 110, golden: false },
      { x: 1260, y: 6500,  w: 118, h: 110, golden: false },
      { x: 1515, y: 12050, w: 112, h: 112, golden: true }, // Hidden side ramp -> Golden Roll!
      { x: 760,  y: 12900, w: 118, h: 110, golden: false },
      { x: 1160, y: 17100, w: 118, h: 110, golden: false },
      { x: 960,  y: 21300, w: 126, h: 112, golden: false }
    ];
    rampPositions.forEach((r) => ramps.push(r));

    // Slalom flag gates between Pizza Zones
    const slalomYs = [1700, 2900, 5800, 7400, 10800, 13400, 16200, 17900, 20800];
    slalomYs.forEach((sy, idx) => {
      const cx = SLOPE_LEFT + 340 + ((idx * 370) % (SLOPE_RIGHT - SLOPE_LEFT - 680));
      slaloms.push({ x: cx, y: sy, w: 230, color: idx % 2 === 0 ? '#ef4444' : '#3b82f6', passed: false });
    });

    // Collectibles: 8 Bread Rolls, 1 Golden Roll (above side ramp!), 3 Domino's Pizzas, 2 Gift Cards, 2 Chocolate Ice Creams
    const rollSpots = [
      [820, 1450], [1180, 3250], [640, 6100], [1260, 6780],
      [920, 11100], [760, 13180], [1280, 16600], [880, 21050]
    ];
    rollSpots.forEach(([x, y]) => items.push({ type: 'roll', x, y, got: false }));

    // Hidden Golden Roll floating right past the golden side ramp!
    items.push({ type: 'golden', x: 1515, y: 12360, got: false });

    // Domino's Pizza slices ("Real Pizza > Ski Pizza!")
    [[1320, 3600], [620, 11650], [1340, 18350]].forEach(([x, y]) => items.push({ type: 'pizza', x, y, got: false }));

    // Domino's Gift Cards
    [[560, 8150], [1160, 17380]].forEach(([x, y]) => items.push({ type: 'giftcard', x, y, got: false }));

    // Chocolate Ice Cream cones
    [[1360, 5450], [640, 15900]].forEach(([x, y]) => items.push({ type: 'icecream', x, y, got: false }));

    // Helper to keep obstacles away from ramps, items, slaloms, and Pizza Zones
    function isClearSpot(x, y, minDist = 135) {
      if (inAnyZoneBuffer(y, 260, 180)) return false;
      for (const r of ramps) if (G.dist(x, y, r.x, r.y) < 190 || (Math.abs(x - r.x) < 110 && y > r.y && y < r.y + 420)) return false;
      for (const it of items) if (G.dist(x, y, it.x, it.y) < 115) return false;
      for (const sl of slaloms) if (Math.abs(y - sl.y) < 110 && Math.abs(x - sl.x) < sl.w * 0.65) return false;
      for (const tr of trees) if (G.dist(x, y, tr.x, tr.y) < minDist) return false;
      for (const sm of snowmen) if (G.dist(x, y, sm.x, sm.y) < minDist) return false;
      return true;
    }

    // Slalom Pine Trees on the slope
    let tries = 0;
    while (trees.length < PARAMS.treeCount && tries < 1800) {
      tries++;
      const x = SLOPE_LEFT + 70 + rng() * (SLOPE_RIGHT - SLOPE_LEFT - 140);
      const y = 1050 + rng() * (FINISH_Y - 1750);
      if (isClearSpot(x, y, kidMode ? 220 : 145)) {
        trees.push({ x, y, s: 0.85 + rng() * 0.3 });
      }
    }

    // Cheerful Snowmen
    tries = 0;
    while (snowmen.length < PARAMS.snowmanCount && tries < 600) {
      tries++;
      const x = SLOPE_LEFT + 110 + rng() * (SLOPE_RIGHT - SLOPE_LEFT - 220);
      const y = 1300 + rng() * (FINISH_Y - 2100);
      if (isClearSpot(x, y, 160)) {
        snowmen.push({ x, y, smashed: false });
      }
    }

    // Waddling / Sliding Penguins crossing the slope!
    for (let i = 0; i < PARAMS.penguinCount; i++) {
      const py = 1900 + (i / PARAMS.penguinCount) * (FINISH_Y - 2900);
      if (inAnyZoneBuffer(py, 220, 160)) continue;
      const dir = i % 2 === 0 ? 1 : -1;
      penguins.push({
        x: SLOPE_LEFT + 180 + rng() * (SLOPE_RIGHT - SLOPE_LEFT - 360),
        y: py,
        vx: dir * (kidMode ? 70 : (105 + rng() * 65)),
        dir,
        hitCd: 0
      });
    }

    // -------- WIPEOUT / OBSTACLE RESPONSE --------
    function triggerWipeout(msg, respawnAtY = null, color = '#fbbf24') {
      if (godMode || player.wipeout > 0 || won) return;
      if (isSteel) {
        G.die();
        player.wipeout = 1.5;
        return;
      }
      player.wipeout = 0.95;
      player.vx = 0;
      player.vy = 0;
      player.z = 0;
      player.vz = 0;
      player.spin = 0;
      player.respawnY = respawnAtY;
      player.respawnX = W / 2;
      G.sfx('bounce');
      G.shake(9, 0.25);
      G.rumble(180, 0.5, 0.5);
      G.toast(msg, 2.3, color);
      parts.emit(player.x, player.y, {
        count: 26, color: ['#ffffff', '#dbeafe', '#bae6fd'],
        speed: 260, life: 0.75, size: 10, gravity: 220
      });
    }

    function softBounce(fromX, msg) {
      const pushDir = player.x >= fromX ? 1 : -1;
      player.vx = pushDir * 290;
      player.vy = Math.max(PARAMS.pizzaSpeed * 0.75, player.vy * 0.6);
      player.invuln = 0.65;
      G.sfx('bounce');
      G.shake(5, 0.14);
      G.rumble(90, 0.3, 0.25);
      if (msg) addPopup(player.x, player.y - 40, msg, '#93c5fd', 18);
      parts.emit(player.x, player.y, {
        count: 14, color: ['#ffffff', '#bae6fd'], speed: 180, life: 0.5, size: 7
      });
    }

    // -------- DEBUG HOOK --------
    G.debug = {
      god: (v) => { godMode = v == null ? !godMode : !!v; G.toast('GOD MODE: ' + (godMode ? 'ON' : 'OFF'), 1.5, '#ffd23f'); return godMode; },
      warpFinish: (pizza = false) => {
        player.x = W / 2;
        player.y = FINISH_Y - 220;
        player.vx = 0;
        player.vy = pizza ? PARAMS.pizzaSpeed : PARAMS.friesSpeed;
        player.z = 0; player.vz = 0;
        player.wipeout = 0; player.bounceBack = 0;
        player.isPizza = !!pizza;
        tracks.length = 0;
        return { x: player.x, y: player.y, isPizza: player.isPizza };
      },
      warpZone: (idx = 0) => {
        const z = pizzaZones[G.clamp(idx, 0, pizzaZones.length - 1)];
        player.x = W / 2;
        player.y = z.yStart - 260;
        player.vx = 0; player.vy = PARAMS.friesSpeed;
        player.z = 0; player.vz = 0; player.wipeout = 0;
        tracks.length = 0;
        return { zone: z.id, y: player.y };
      },
      setPizza: (v) => { player.isPizza = !!v; return player.isPizza; },
      info: () => ({
        x: Math.round(player.x),
        y: Math.round(player.y),
        finishY: FINISH_Y,
        progress: Math.round((player.y / FINISH_Y) * 100),
        isPizza: player.isPizza,
        vy: Math.round(player.vy),
        z: Math.round(player.z),
        wipeout: player.wipeout,
        bounceBack: player.bounceBack,
        pizzaZonesCleared,
        styleScore,
        won,
        completeFired,
        diff: diff.id,
        patrolSpeech: patrol.speechTimer > 0 ? patrol.speechText : ''
      })
    };

    // -------- CAMERA HELPER --------
    function getCamY() {
      return G.clamp(player.y - PLAYER_SCREEN_Y, 0, FINISH_Y - 590);
    }

    // -------- UPDATE LOOP --------
    function update(dt) {
      t += dt;
      parts.update(dt);

      // Update drifting ambient snow
      for (const f of snowflakes) {
        f.y += (f.vy + player.vy * 0.14) * dt;
        f.x += Math.sin(t * 1.4 + f.w) * 28 * dt - player.vx * 0.08 * dt;
        if (f.y > H + 10) { f.y = -10; f.x = G.rand(0, W); }
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;
      }

      // Update floating popups
      for (const p of popups) { p.y -= 55 * dt; p.life -= dt; }
      for (let i = popups.length - 1; i >= 0; i--) if (popups[i].life <= 0) popups.splice(i, 1);

      if (patrol.speechTimer > 0) patrol.speechTimer -= dt;
      if (patrol.hop > 0) patrol.hop = Math.max(0, patrol.hop - dt * 3);

      // -------- WIN CELEBRATION --------
      if (won) {
        winTimer += dt;
        player.vy = G.approach(player.vy, 0, 520 * dt);
        player.vx = G.approach(player.vx, 0, 520 * dt);
        player.y += player.vy * dt;
        player.x += player.vx * dt;
        // Fireworks & confetti!
        if (Math.random() < 0.28) {
          parts.emit(G.rand(260, W - 260), getCamY() + G.rand(80, 380), {
            count: 14,
            color: ['#ffd23f', '#ef4444', '#38bdf8', '#4ade80', '#f472b6', '#ffffff'],
            speed: 240, life: 1.1, size: 9, gravity: 140, glow: true
          });
        }
        if (winTimer >= 2.0 && !completeFired) {
          completeFired = true;
          G.completeWorld();
        }
        return;
      }

      // -------- WIPEOUT RECOVERY --------
      if (player.wipeout > 0) {
        player.wipeout -= dt;
        if (player.wipeout <= 0 && !isSteel) {
          if (player.respawnY != null) {
            player.y = player.respawnY;
            player.x = player.respawnX;
            player.respawnY = null;
            tracks.length = 0;
          }
          player.vy = PARAMS.pizzaSpeed * 0.9;
          player.invuln = 1.4;
        }
        return;
      }

      if (player.invuln > 0) player.invuln -= dt;
      if (player.shield > 0) player.shield -= dt;

      // -------- SKI-PATROL FINISH BOUNCE BACK --------
      if (player.bounceBack > 0) {
        player.bounceBack -= dt;
        player.y += player.vy * dt;
        player.vy = G.approach(player.vy, 0, 920 * dt);
        if (player.bounceBack <= 0) {
          player.vy = PARAMS.pizzaSpeed * 0.7;
        }
        return;
      }

      // -------- CONTROLS: STEER + PIZZA STANCE + JUMP --------
      const ax = I.analogX();
      player.steer = G.lerp(player.steer, ax, Math.min(1, dt * 12));

      // Hold action (X/J/Y/ZL), down (Down/S/L-Stick Down), OR dash (C/Shift/ZR/X) for THE PIZZA!
      const pizzaHeld = I.down('action') || I.down('down') || I.down('dash') || I.analogY() > 0.45;
      const wasPizza = player.isPizza;
      player.isPizza = pizzaHeld;
      if (player.isPizza && !wasPizza) {
        G.sfx('land');
        G.rumble(45, 0.2, 0.15);
      }

      // Horizontal carving
      const maxSteer = player.isPizza ? PARAMS.pizzaSteer : PARAMS.steerSpeed;
      const targetVx = ax * maxSteer;
      const accelX = player.z > 0 ? 900 : (player.isPizza ? 2600 : 1850);
      player.vx = G.approach(player.vx, targetVx, accelX * dt);

      // Downhill speed (French Fries = fast, Pizza = controlled snowplow!)
      const targetVy = player.isPizza ? PARAMS.pizzaSpeed : PARAMS.friesSpeed;
      const accelY = player.isPizza ? 760 : 420;
      player.vy = G.approach(player.vy, targetVy, accelY * dt);

      // Jump / Air Trick!
      if (I.pressed('jump')) {
        if (player.z <= 0) {
          player.vz = 320;
          player.bigAir = false;
          player.trickDone = false;
          G.sfx('jump');
          parts.emit(player.x, player.y + 10, { count: 10, color: '#ffffff', speed: 130, life: 0.4, size: 6 });
        } else if (player.bigAir && !player.trickDone && player.z > 28) {
          player.trickDone = true;
          styleScore += 100;
          G.sfx('golden');
          G.rumble(100, 0.35, 0.3);
          addPopup(player.x, player.y - player.z - 55, '+100 STYLE!', '#ffd23f', 24);
          parts.emit(player.x, player.y - player.z, {
            count: 20, color: ['#ffd23f', '#38bdf8', '#ffffff'], speed: 220, life: 0.65, size: 8, glow: true
          });
        }
      }
      // Also allow pressing action mid-big-air to trigger trick
      if (I.pressed('action') && player.z > 32 && player.bigAir && !player.trickDone) {
        player.trickDone = true;
        styleScore += 100;
        G.sfx('golden');
        G.rumble(100, 0.35, 0.3);
        addPopup(player.x, player.y - player.z - 55, '+100 STYLE!', '#ffd23f', 24);
      }

      // Vertical air physics
      if (player.z > 0 || player.vz > 0) {
        player.z += player.vz * dt;
        player.vz -= 980 * dt;
        if (player.trickDone) player.spin += Math.PI * 4.5 * dt;
        if (player.z <= 0) {
          player.z = 0;
          player.vz = 0;
          player.spin = 0;
          player.bigAir = false;
          G.sfx('land');
          parts.emit(player.x, player.y + 14, { count: 14, color: ['#ffffff', '#dbeafe'], speed: 160, life: 0.45, size: 7 });
        }
      }

      // Move Ryan
      player.x += player.vx * dt;
      player.y += player.vy * dt;

      // Keep inside groomed slope borders
      if (player.x < SLOPE_LEFT + 34) { player.x = SLOPE_LEFT + 34; player.vx = Math.max(0, player.vx); }
      if (player.x > SLOPE_RIGHT - 34) { player.x = SLOPE_RIGHT - 34; player.vx = Math.min(0, player.vx); }

      // Record ski tracks & snow spray when grounded
      if (player.z <= 2) {
        const halfW = player.isPizza ? 20 : 11;
        tracks.push({
          lx: player.x - halfW, ly: player.y + 6,
          rx: player.x + halfW, ry: player.y + 6,
          isPizza: player.isPizza, gap: false
        });
        if (tracks.length > 165) tracks.shift();

        // Snow spray particles
        if (player.isPizza) {
          if (Math.random() < 0.72) {
            parts.emit(player.x - 24, player.y + 14, { count: 1, color: ['#ffffff', '#e0f2fe'], angle: Math.PI * 1.15, spread: 0.6, speed: 120, life: 0.38, size: 7 });
            parts.emit(player.x + 24, player.y + 14, { count: 1, color: ['#ffffff', '#e0f2fe'], angle: -Math.PI * 0.15, spread: 0.6, speed: 120, life: 0.38, size: 7 });
          }
        } else if (Math.abs(player.steer) > 0.25 && Math.random() < 0.55) {
          const sprayAng = player.steer > 0 ? Math.PI * 1.1 : -Math.PI * 0.1;
          parts.emit(player.x, player.y + 16, { count: 2, color: '#ffffff', angle: sprayAng, spread: 0.5, speed: 145, life: 0.35, size: 6 });
        }
      } else if (tracks.length > 0 && !tracks[tracks.length - 1].gap) {
        tracks.push({ gap: true });
      }

      // -------- RAMPS --------
      if (player.z <= 10) {
        for (const r of ramps) {
          if (Math.abs(player.x - r.x) < r.w * 0.52 && Math.abs(player.y - (r.y + r.h * 0.3)) < 32) {
            player.vz = player.isPizza ? 470 : 610;
            player.z = 12;
            player.bigAir = true;
            player.trickDone = false;
            G.sfx('spring');
            G.rumble(90, 0.3, 0.35);
            addPopup(player.x, player.y - 40, r.golden ? 'GOLDEN LAUNCH!' : 'BIG AIR!', r.golden ? '#ffd23f' : '#38bdf8', 22);
            parts.emit(player.x, player.y, { count: 18, color: r.golden ? ['#ffd23f', '#ffffff'] : ['#38bdf8', '#ffffff'], speed: 200, life: 0.55, size: 7, glow: true });
          }
        }
      }

      // -------- SLALOM GATES --------
      for (const sl of slaloms) {
        if (!sl.passed && player.y >= sl.y - 12 && player.y <= sl.y + 24 && Math.abs(player.x - sl.x) < sl.w * 0.5) {
          sl.passed = true;
          styleScore += 50;
          G.sfx('select');
          addPopup(sl.x, sl.y - 30, 'SLALOM! +50', '#4ade80', 18);
        }
      }

      // -------- COLLECTIBLES --------
      for (const it of items) {
        if (it.got) continue;
        // Golden roll can be collected mid-air over the side ramp!
        const reach = it.type === 'golden' ? 74 : 58;
        if (G.dist(player.x, player.y, it.x, it.y) < reach) {
          it.got = true;
          if (it.type === 'roll') {
            G.addRoll(1);
            addPopup(it.x, it.y - 24, '+1 ROLL!', '#ffe9b0', 20);
            parts.emit(it.x, it.y, { count: 12, color: ['#ffd23f', '#f0c27a'], speed: 160, life: 0.5, size: 7 });
          } else if (it.type === 'golden') {
            G.addGolden();
            styleScore += 250;
            addPopup(it.x, it.y - 40, 'GOLDEN ROLL!!', '#ffd23f', 26);
            parts.emit(it.x, it.y, { count: 30, color: ['#ffd23f', '#fff3a6', '#ffffff'], speed: 260, life: 0.85, size: 9, glow: true });
          } else if (it.type === 'pizza') {
            G.sfx('heal');
            G.rumble(100, 0.3, 0.3);
            styleScore += 100;
            G.toast('Real Pizza > Ski Pizza!', 2.2, '#fb923c');
            addPopup(it.x, it.y - 30, 'REAL PIZZA!', '#fb923c', 20);
            parts.emit(it.x, it.y, { count: 16, color: ['#fb923c', '#ffd23f', '#ef4444'], speed: 180, life: 0.6, size: 8, glow: true });
          } else if (it.type === 'giftcard') {
            G.addGiftCard("DOMINO'S GIFT CARD! Real Pizza > Ski Pizza!");
            styleScore += 150;
            parts.emit(it.x, it.y, { count: 18, color: ['#38bdf8', '#ef4444', '#ffffff'], speed: 200, life: 0.65, size: 8, glow: true });
          } else if (it.type === 'icecream') {
            G.sfx('heal');
            player.shield = 5.5;
            styleScore += 100;
            G.toast('CHOCOLATE ICE CREAM! Frost Shield!', 2.2, '#f4a261');
            addPopup(it.x, it.y - 30, 'ICE CREAM SHIELD!', '#fde68a', 20);
            parts.emit(it.x, it.y, { count: 16, color: ['#d9a05b', '#7c4824', '#ffffff'], speed: 170, life: 0.55, size: 7 });
          }
        }
      }

      // -------- UPDATE PENGUINS --------
      for (const pg of penguins) {
        if (pg.hitCd > 0) pg.hitCd -= dt;
        // Only move penguins near camera for performance
        if (Math.abs(pg.y - player.y) < 1100) {
          pg.x += pg.vx * dt;
          if (pg.x < SLOPE_LEFT + 90) { pg.x = SLOPE_LEFT + 90; pg.vx = Math.abs(pg.vx); pg.dir = 1; }
          if (pg.x > SLOPE_RIGHT - 90) { pg.x = SLOPE_RIGHT - 90; pg.vx = -Math.abs(pg.vx); pg.dir = -1; }
        }
      }

      // -------- OBSTACLE COLLISIONS (skipped if airborne high enough or invulnerable) --------
      if (player.z < 26 && player.invuln <= 0 && !godMode) {
        // Pine trees
        for (const tr of trees) {
          if (Math.abs(tr.y - player.y) > 48) continue;
          if (Math.abs(tr.x - player.x) < 34 * tr.s && Math.abs(tr.y - player.y) < 28) {
            if (player.shield > 0) {
              player.shield = 0;
              softBounce(tr.x, 'SHIELD SAVED!');
            } else if (kidMode) {
              softBounce(tr.x, 'BOING!');
            } else {
              triggerWipeout('WATCH OUT FOR THAT TREE!', null, '#fca5a5');
            }
            break;
          }
        }
        // Snowmen
        if (player.wipeout <= 0 && player.invuln <= 0) {
          for (const sm of snowmen) {
            if (sm.smashed || Math.abs(sm.y - player.y) > 48) continue;
            if (Math.abs(sm.x - player.x) < 36 && Math.abs(sm.y - player.y) < 28) {
              sm.smashed = true;
              G.sfx('break');
              parts.emit(sm.x, sm.y - 30, { count: 24, color: ['#ffffff', '#dbeafe', '#f97316', '#e11d48'], speed: 240, life: 0.7, size: 9, gravity: 240 });
              if (player.shield > 0 || kidMode || diff.id === 'easy') {
                softBounce(sm.x, 'SNOWMAN SMASH!');
              } else {
                triggerWipeout('SNOWMAN WIPEOUT!', null, '#bae6fd');
              }
              break;
            }
          }
        }
        // Penguins
        if (player.wipeout <= 0 && player.invuln <= 0) {
          for (const pg of penguins) {
            if (pg.hitCd > 0 || Math.abs(pg.y - player.y) > 44) continue;
            if (Math.abs(pg.x - player.x) < 36 && Math.abs(pg.y - player.y) < 28) {
              pg.hitCd = 1.0;
              if (isSteel) {
                triggerWipeout('PENGUIN COLLISION!', null, '#e84a5f');
              } else {
                softBounce(pg.x, 'NOOT NOOT!');
              }
              break;
            }
          }
        }
      }

      // -------- 4 PIZZA ZONE CHECKPOINTS --------
      let insideZone = null;
      for (const z of pizzaZones) {
        if (player.y >= z.yStart && player.y <= z.yEnd) {
          insideZone = z;
          if (!z.cleared) {
            if (player.isPizza) {
              player.pizzaGrace = 0;
            } else {
              player.pizzaGrace += dt;
              if (player.pizzaGrace > PARAMS.grace) {
                player.pizzaGrace = 0;
                const funnyMsgs = [
                  "FRENCH FRIED WHEN YOU SHOULD'VE PIZZA'D!",
                  'WHOA! HOLD ' + G.btn('action') + ' TO DO THE PIZZA!',
                  'TOO FAST! PIZZA WEDGE REQUIRED HERE!'
                ];
                G.sfx('whistle');
                triggerWipeout(funnyMsgs[z.id % funnyMsgs.length], z.yStart - 340, '#ffd23f');
                return;
              }
            }
          }
        } else if (player.y > z.yEnd && !z.cleared) {
          z.cleared = true;
          pizzaZonesCleared++;
          checkpointY = z.yEnd + 60;
          checkpointX = W / 2;
          styleScore += 150;
          G.sfx('checkpoint');
          G.rumble(110, 0.35, 0.35);
          G.toast('NICE PIZZA!! (' + pizzaZonesCleared + ' / 4)', 2.2, '#4ade80');
          addPopup(player.x, player.y - 60, 'NICE PIZZA!! ✓', '#4ade80', 26);
          parts.emit(player.x, player.y, {
            count: 26, color: ['#4ade80', '#ffd23f', '#ffffff'], speed: 240, life: 0.75, size: 8, glow: true
          });
        }
      }
      if (!insideZone) player.pizzaGrace = 0;

      // -------- FINAL FINISH GATE ("PIZZA ONLY — NO FRENCH FRIES!") --------
      if (player.y >= FINISH_Y) {
        if (player.isPizza) {
          // VICTORY!!
          won = true;
          winTimer = 0;
          player.y = FINISH_Y + 25;
          patrol.speechText = 'AWESOME PIZZA!! WELCOME HOME!';
          patrol.speechTimer = 3.0;
          patrol.hop = 1.0;
          G.sfx('goal');
          G.sfx('piece');
          G.rumble(260, 0.6, 0.7);
          G.toast('PIZZA MASTER!!', 3.0, '#ffd23f');
          parts.emit(player.x, player.y - 40, {
            count: 55, color: ['#ffd23f', '#ef4444', '#4ade80', '#38bdf8', '#f472b6', '#ffffff'],
            speed: 360, life: 1.4, size: 10, gravity: 180, glow: true
          });
        } else {
          // FRENCH FRIES AT THE FINISH?! Ski-Patrol Penguin blows whistle and bounces Ryan back up 260px!
          player.y = FINISH_Y - 12;
          player.vy = -560;
          player.vx = 0;
          player.z = 0;
          player.vz = 0;
          player.bounceBack = 0.62;
          patrol.speechText = 'Nice try, Ryan! DO THE PIZZA to finish!';
          patrol.speechTimer = 4.2;
          patrol.hop = 1.0;
          G.sfx('whistle');
          G.sfx('bounce');
          G.shake(8, 0.22);
          G.rumble(180, 0.5, 0.55);
          G.toast("PIZZA ONLY AT THE FINISH! Hold " + G.btn('action') + " / " + G.btn('dash') + "!", 3.0, '#ffd23f');
          parts.emit(player.x, FINISH_Y, {
            count: 22, color: ['#ffffff', '#ffd23f', '#ef4444'], speed: 240, life: 0.7, size: 8
          });
        }
      }
    }

    // -------- DRAW SCENE --------
    function draw(c) {
      const camY = getCamY();

      // 1. Tiled snowy corduroy slope scrolling smoothly underneath
      const tile = getSnowTileCache();
      const offsetY = Math.floor(camY % 256);
      for (let sy = HORIZON_Y - offsetY; sy < H + 256; sy += 256) {
        c.drawImage(tile, 0, Math.round(sy));
      }

      // 2. World-space objects (clipped below horizon)
      c.save();
      c.beginPath();
      c.rect(0, HORIZON_Y - 6, W, H - HORIZON_Y + 6);
      c.clip();

      // 2a. Ski tracks left behind Ryan's skis!
      if (tracks.length > 1) {
        c.lineCap = 'round';
        for (let i = 1; i < tracks.length; i++) {
          const a = tracks[i - 1], b = tracks[i];
          if (a.gap || b.gap) continue;
          const syA = a.ly - camY, syB = b.ly - camY;
          if (syB < HORIZON_Y - 20 || syA > H + 20) continue;
          const fade = i / tracks.length;
          c.strokeStyle = b.isPizza ? `rgba(120, 165, 215, ${0.42 * fade})` : `rgba(145, 185, 225, ${0.34 * fade})`;
          c.lineWidth = b.isPizza ? 9 : 5;
          c.beginPath(); c.moveTo(a.lx, syA); c.lineTo(b.lx, syB); c.stroke();
          c.beginPath(); c.moveTo(a.rx, a.ry - camY); c.lineTo(b.rx, b.ry - camY); c.stroke();
        }
      }

      // 2b. Pizza Zone floor markings & advance warnings
      for (const z of pizzaZones) {
        const sy1 = z.yStart - camY;
        const sy2 = z.yEnd - camY;
        const warnY = z.yStart - 460 - camY;

        // Advance warning painted on the snow
        if (warnY > HORIZON_Y - 120 && warnY < H + 120 && !z.cleared) {
          const pulse = 0.65 + 0.35 * Math.sin(t * 7);
          c.fillStyle = `rgba(250, 204, 21, ${0.22 * pulse})`;
          c.fillRect(SLOPE_LEFT + 60, warnY - 38, SLOPE_RIGHT - SLOPE_LEFT - 120, 76);
          G.text(
            kidMode
              ? '>>> PIZZA ZONE AHEAD! HOLD ' + G.btn('action') + ' / ' + G.btn('dash') + ' <<<'
              : '⚠ PIZZA ZONE AHEAD — HOLD ' + G.btn('action') + ' FOR PIZZA! ⚠',
            W / 2, warnY - 12,
            { size: kidMode ? 24 : 20, align: 'center', color: '#b45309', shadow: false, ctx: c }
          );
        }

        if (sy2 < HORIZON_Y - 160 || sy1 > H + 160) continue;

        const active = player.y >= z.yStart && player.y <= z.yEnd;
        const happy = z.cleared || (active && player.isPizza);
        const zoneH = z.yEnd - z.yStart;

        // Tinted snow lane
        c.fillStyle = happy ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.13)';
        c.fillRect(SLOPE_LEFT + 8, sy1, SLOPE_RIGHT - SLOPE_LEFT - 16, zoneH);

        // Flashing checkered side borders
        const stripeColA = happy ? '#22c55e' : (Math.floor(t * 6) % 2 === 0 ? '#ef4444' : '#facc15');
        const stripeColB = happy ? '#bbf7d0' : (Math.floor(t * 6) % 2 === 0 ? '#facc15' : '#ef4444');
        for (let yy = 0; yy < zoneH; yy += 44) {
          c.fillStyle = (Math.floor(yy / 44) % 2 === 0) ? stripeColA : stripeColB;
          c.fillRect(SLOPE_LEFT + 6, sy1 + yy, 18, Math.min(44, zoneH - yy));
          c.fillRect(SLOPE_RIGHT - 24, sy1 + yy, 18, Math.min(44, zoneH - yy));
        }

        // Giant snow-painted "/\" chevron in the middle of the zone
        c.save();
        c.globalAlpha = 0.25;
        c.strokeStyle = happy ? '#16a34a' : '#dc2626';
        c.lineWidth = 14;
        for (let k = 0; k < 2; k++) {
          const cy = sy1 + 220 + k * 280;
          c.beginPath(); c.moveTo(W / 2 - 90, cy - 45); c.lineTo(W / 2, cy + 45); c.lineTo(W / 2 + 90, cy - 45); c.stroke();
        }
        c.restore();

        // Entry overhead banner
        c.fillStyle = '#475569';
        c.fillRect(SLOPE_LEFT + 12, sy1 - 92, 16, 102);
        c.fillRect(SLOPE_RIGHT - 28, sy1 - 92, 16, 102);
        c.fillStyle = happy ? '#15803d' : '#b91c1c';
        c.fillRect(SLOPE_LEFT + 22, sy1 - 88, SLOPE_RIGHT - SLOPE_LEFT - 44, 50);
        c.strokeStyle = happy ? '#86efac' : '#fde047';
        c.lineWidth = 4;
        c.strokeRect(SLOPE_LEFT + 22, sy1 - 88, SLOPE_RIGHT - SLOPE_LEFT - 44, 50);
        G.text(
          happy ? '✓ PIZZA ZONE ' + (z.id + 1) + ' — AWESOME WEDGE! ✓' : '★ PIZZA ZONE ' + (z.id + 1) + ' — HOLD ' + G.btn('action') + ' FOR PIZZA! ★',
          W / 2, sy1 - 74,
          { size: 22, align: 'center', color: '#ffffff', ctx: c }
        );

        // Exit checkered line
        for (let x = SLOPE_LEFT + 20; x < SLOPE_RIGHT - 20; x += 32) {
          c.fillStyle = (Math.floor(x / 32) % 2 === 0) ? (happy ? '#22c55e' : '#ef4444') : '#ffffff';
          c.fillRect(x, sy2 - 8, 32, 14);
        }

        // Ski-instructor family member waving on the sideline with speech bubble!
        const instX = z.side > 0 ? SLOPE_RIGHT - 65 : SLOPE_LEFT + 65;
        const instY = sy1 + 120;
        if (instY > HORIZON_Y - 60 && instY < H + 100) {
          G.drawPerson(c, instX, instY, { who: z.instructor, scale: 4.2, t, wave: true, cheer: happy, facing: -z.side });
          G.drawSpeech(c, instX + (z.side > 0 ? -120 : 120), instY - 102, happy ? 'NICE PIZZA!!' : z.line, { size: 15, maxWidth: 320 });
        }
      }

      // 2c. Ramps
      for (const r of ramps) {
        const sy = r.y - camY;
        if (sy < HORIZON_Y - 120 || sy > H + 120) continue;
        drawRamp(c, r.x, sy, r.w, r.h, r.golden, t);
      }

      // 2d. Finish Gate & Christmas House!
      const finSy = FINISH_Y - camY;
      if (finSy > HORIZON_Y - 300 && finSy < H + 520) {
        // Checkered finish line across slope
        for (let x = SLOPE_LEFT + 12; x < SLOPE_RIGHT - 12; x += 36) {
          c.fillStyle = (Math.floor(x / 36) % 2 === 0) ? '#0f172a' : '#ffffff';
          c.fillRect(x, finSy - 10, 36, 16);
          c.fillStyle = (Math.floor(x / 36) % 2 === 0) ? '#ffffff' : '#0f172a';
          c.fillRect(x, finSy + 6, 36, 16);
        }
        // Finish Arch Banner
        c.fillStyle = '#b91c1c';
        c.fillRect(SLOPE_LEFT + 10, finSy - 124, 20, 134);
        c.fillRect(SLOPE_RIGHT - 30, finSy - 124, 20, 134);
        c.fillStyle = player.isPizza || won ? '#15803d' : '#991b1b';
        c.fillRect(SLOPE_LEFT + 20, finSy - 120, SLOPE_RIGHT - SLOPE_LEFT - 40, 58);
        c.strokeStyle = '#ffd23f';
        c.lineWidth = 5;
        c.strokeRect(SLOPE_LEFT + 20, finSy - 120, SLOPE_RIGHT - SLOPE_LEFT - 40, 58);
        G.text(
          won ? '★ PIZZA MASTER!! WELCOME HOME, RYAN! ★' : 'FINISH — PIZZA ONLY! NO FRENCH FRIES!',
          W / 2, finSy - 103,
          { size: 25, align: 'center', color: '#ffd23f', ctx: c }
        );

        // Warm Glowing Christmas House right past the finish line!
        drawChristmasHouse(c, W / 2, finSy + 430, t, won);

        // Ski-Patrol Penguin standing guard at the finish gate!
        const pSy = patrol.y - camY - patrol.hop * 28;
        G.drawPenguin(c, patrol.x, pSy, { scale: 4.8, t, facing: -1, cheer: won || patrol.hop > 0 });
        // Tiny red ski-patrol hat with white cross!
        c.fillStyle = '#dc2626';
        c.fillRect(patrol.x - 16, pSy - 62, 32, 12);
        c.fillStyle = '#ffffff';
        c.fillRect(patrol.x - 2, pSy - 60, 4, 8);
        c.fillRect(patrol.x - 4, pSy - 58, 8, 4);
        if (patrol.speechTimer > 0 || (!won && Math.abs(player.y - FINISH_Y) < 700)) {
          const msg = patrol.speechTimer > 0 ? patrol.speechText : (player.isPizza ? 'YES!! THAT PIZZA IS PERFECT!' : 'PIZZA ONLY! Hold ' + G.btn('action') + '!');
          G.drawSpeech(c, patrol.x + 115, pSy - 76, msg, { size: 15, maxWidth: 330 });
        }
      }

      // 2e. Collectibles
      for (const it of items) {
        if (it.got) continue;
        const sy = it.y - camY;
        if (sy < HORIZON_Y - 80 || sy > H + 80) continue;
        if (it.type === 'roll') G.drawRoll(c, it.x, sy, { scale: 4.2, t });
        else if (it.type === 'golden') G.drawRoll(c, it.x, sy, { scale: 4.8, t, golden: true });
        else if (it.type === 'pizza') G.drawPizza(c, it.x, sy, { scale: 4.2, t });
        else if (it.type === 'giftcard') G.drawGiftCard(c, it.x, sy, { scale: 4.2, t });
        else if (it.type === 'icecream') G.drawIceCream(c, it.x, sy, { scale: 4.2, t });
      }

      // 2f. Slalom flags
      for (const sl of slaloms) {
        const sy = sl.y - camY;
        if (sy < HORIZON_Y - 90 || sy > H + 90) continue;
        drawSlalomFlag(c, sl.x - sl.w / 2, sy, sl.color, sl.passed);
        drawSlalomFlag(c, sl.x + sl.w / 2, sy, sl.color, sl.passed);
      }

      // 2g. Depth-sorted entities (trees, snowmen, penguins, lodges, Ryan)
      const drawables = [];
      for (const l of lodges) {
        const sy = l.y - camY;
        if (sy > HORIZON_Y - 180 && sy < H + 200) drawables.push({ y: l.y, fn: () => drawAlpineLodge(c, l.x, sy, l.side) });
      }
      for (const bt of borderTrees) {
        const sy = bt.y - camY;
        if (sy > HORIZON_Y - 130 && sy < H + 150) drawables.push({ y: bt.y, fn: () => drawPineTree(c, bt.x, sy, bt.s, true) });
      }
      for (const tr of trees) {
        const sy = tr.y - camY;
        if (sy > HORIZON_Y - 130 && sy < H + 150) drawables.push({ y: tr.y, fn: () => drawPineTree(c, tr.x, sy, tr.s, true) });
      }
      for (const sm of snowmen) {
        if (sm.smashed) continue;
        const sy = sm.y - camY;
        if (sy > HORIZON_Y - 120 && sy < H + 120) drawables.push({ y: sm.y, fn: () => drawSnowman(c, sm.x, sy, t) });
      }
      for (const pg of penguins) {
        const sy = pg.y - camY;
        if (sy > HORIZON_Y - 90 && sy < H + 90) drawables.push({ y: pg.y, fn: () => G.drawPenguin(c, pg.x, sy, { scale: 4, t, facing: pg.dir }) });
      }
      // Ryan!
      drawables.push({
        y: player.y + (player.z > 20 ? 60 : 0),
        fn: () => {
          const rSy = player.y - camY;
          if (player.shield > 0) {
            G.glow(c, player.x, rSy - player.z - 22, 68, '#bae6fd', 0.35 + 0.12 * Math.sin(t * 8));
          }
          drawSkiRyan(c, player.x, rSy, {
            isPizza: player.isPizza,
            steer: player.steer,
            z: player.z,
            spin: player.spin,
            t,
            wipeout: player.wipeout,
            flash: player.invuln > 0 && Math.floor(t * 18) % 2 === 0
          });
        }
      });

      drawables.sort((a, b) => a.y - b.y);
      for (const d of drawables) d.fn();

      // 2h. World-space particles & popups
      parts.draw(c, 0, camY);
      for (const p of popups) {
        const a = Math.min(1, (p.life / p.max) * 2.2);
        G.text(p.text, p.x, p.y - camY, { size: p.size, align: 'center', color: p.color, alpha: a, ctx: c });
      }

      c.restore(); // end slope clip

      // 3. Twilight Sky + Space Sky Horizon at the top!
      c.drawImage(getSkyCache(), 0, 0);
      G.drawSpaceSky(c, t, { alpha: 0.72, ox: 1280, oy: 74, scale: 0.56, showLines: true });
      // Crisp snowy crest line separating horizon & slope
      c.fillStyle = '#ffffff';
      c.fillRect(0, HORIZON_Y - 4, W, 6);
      c.fillStyle = '#cfe4fa';
      c.fillRect(0, HORIZON_Y + 2, W, 5);

      // 4. Speed lines on screen edges when zooming in French Fries!
      if (!player.isPizza && player.vy > PARAMS.friesSpeed * 0.85 && player.wipeout <= 0 && !won) {
        c.save();
        c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        c.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const lx = side < 0 ? 30 + (i * 29) % 140 : W - 30 - (i * 29) % 140;
          const ly = HORIZON_Y + ((t * 1400 + i * 197) % (H - HORIZON_Y));
          c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 72); c.stroke();
        }
        c.restore();
      }

      // 5. Ambient drifting snow
      c.fillStyle = '#ffffff';
      for (const f of snowflakes) {
        c.globalAlpha = f.s > 4.2 ? 0.85 : 0.52;
        c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s));
      }
      c.globalAlpha = 1;

      // 6. Victory Celebration Overlay!
      if (won) {
        const pop = Math.min(1, winTimer * 2.5);
        G.glow(c, W / 2, 340, 340 * pop, '#ffd23f', 0.24);
        G.text('PIZZA MASTER!!', W / 2, 270, { size: 74, align: 'center', color: '#ffd23f', shadowColor: '#7c2d12', ctx: c });
        G.text("You did the Pizza AND made it home for Christmas!", W / 2, 366, { size: 24, align: 'center', color: '#ffffff', ctx: c });
      }
    }

    // -------- CUSTOM HUD (drawUI) --------
    function drawUI(c) {
      // Top-Center: Distance-to-Lodge Progress Bar + Pizza Zones Cleared
      const barX = 520, barY = 24, barW = 660, barH = 20;
      c.fillStyle = 'rgba(8, 16, 42, 0.76)';
      c.fillRect(barX - 24, 14, barW + 258, 66);
      c.strokeStyle = 'rgba(255,255,255,0.18)';
      c.lineWidth = 2;
      c.strokeRect(barX - 24, 14, barW + 258, 66);

      // Bar track
      c.fillStyle = '#1e293b';
      c.fillRect(barX, barY, barW, barH);
      const prog = G.clamp(player.y / FINISH_Y, 0, 1);
      const pg = c.createLinearGradient(barX, 0, barX + barW, 0);
      pg.addColorStop(0, '#38bdf8');
      pg.addColorStop(1, '#4ade80');
      c.fillStyle = pg;
      c.fillRect(barX, barY, Math.round(barW * prog), barH);

      // 4 Pizza Zone pips on the progress bar
      for (const z of pizzaZones) {
        const px = barX + Math.round((z.yStart / FINISH_Y) * barW);
        c.fillStyle = z.cleared ? '#4ade80' : '#facc15';
        c.fillRect(px - 3, barY - 4, 6, barH + 8);
      }
      // Mini house icon at right end of bar
      c.fillStyle = '#ffd23f';
      c.fillRect(barX + barW - 4, barY - 4, 12, barH + 8);
      // Ryan cursor
      c.fillStyle = '#ffffff';
      c.fillRect(barX + Math.round(barW * prog) - 4, barY - 5, 8, barH + 10);

      G.text('PIZZA ZONES', barX + barW + 20, 22, { size: 11, color: '#94a3b8', ctx: c });
      G.text(pizzaZonesCleared + ' / 4', barX + barW + 20, 44, { size: 20, color: pizzaZonesCleared >= 4 ? '#4ade80' : '#ffd23f', ctx: c });
      G.text(Math.max(0, Math.round((FINISH_Y - player.y) / 25)) + 'm to Christmas House', barX + barW / 2, 56, { size: 12, align: 'center', color: '#cbd5e1', ctx: c });

      // Super Easy Kid Mode: Giant bouncing arrow + step-by-step bottom guide!
      if (kidMode && !won) {
        const camY = getCamY();
        let urgent = false;
        let arrowX = null, arrowY = null;

        if (FINISH_Y - player.y < 1050) {
          urgent = true;
          arrowX = W / 2;
          arrowY = Math.max(camY + 340, FINISH_Y - 12);
        } else {
          for (const z of pizzaZones) {
            if (!z.cleared && player.y >= z.yStart - 850 && player.y <= z.yEnd) {
              urgent = true;
              arrowX = player.y >= z.yStart ? player.x : W / 2;
              arrowY = player.y >= z.yStart ? Math.max(camY + 320, player.y - 20) : Math.max(camY + 340, z.yStart + 40);
              break;
            }
          }
        }

        if (urgent) {
          if (!player.isPizza) {
            const pulse = 0.78 + 0.22 * Math.sin(t * 9);
            c.save();
            c.globalAlpha = pulse;
            c.fillStyle = 'rgba(180, 28, 28, 0.88)';
            c.fillRect(W / 2 - 440, 196, 880, 62);
            c.strokeStyle = '#ffd23f';
            c.lineWidth = 4;
            c.strokeRect(W / 2 - 440, 196, 880, 62);
            G.text('HOLD ' + G.btn('action') + ' (PIZZA /\\) NOW!', W / 2, 214, { size: 26, align: 'center', color: '#ffd23f', ctx: c });
            c.restore();
          }
          G.drawKidGuide(
            c,
            player.isPizza ? 'AWESOME PIZZA /\\! Keep holding through the zone!' : 'HOLD ' + G.btn('action') + ' (PIZZA /\\) NOW!',
            arrowX,
            arrowY,
            0,
            camY
          );
        } else {
          // On open slope: point gently down toward next Pizza Zone (or Finish Gate)
          let nextY = FINISH_Y;
          for (const z of pizzaZones) {
            if (!z.cleared) { nextY = z.yStart; break; }
          }
          G.drawKidGuide(
            c,
            'Steer left/right! Hold ' + G.btn('action') + ' for PIZZA in yellow zones!',
            W / 2,
            nextY,
            0,
            camY
          );
        }
      }

      // Bottom-Right: Speedometer + FRENCH FRIES || vs PIZZA /\ Stance Meter
      const sx = W - 380, sy = H - 178, sw = 356, sh = 154;
      c.fillStyle = 'rgba(8, 16, 42, 0.78)';
      c.fillRect(sx, sy, sw, sh);
      c.strokeStyle = player.isPizza ? '#ffd23f' : '#38bdf8';
      c.lineWidth = 3;
      c.strokeRect(sx, sy, sw, sh);

      const mph = Math.max(0, Math.round(player.vy / 11));
      G.text(mph + ' MPH', sx + 20, sy + 18, { size: 28, color: player.isPizza ? '#ffd23f' : '#7dd3fc', ctx: c });

      // Speed gauge bar
      const spdFrac = G.clamp(player.vy / (PARAMS.friesSpeed * 1.05), 0, 1);
      c.fillStyle = '#1e293b';
      c.fillRect(sx + 20, sy + 58, sw - 40, 16);
      c.fillStyle = player.isPizza ? '#facc15' : '#38bdf8';
      c.fillRect(sx + 20, sy + 58, Math.round((sw - 40) * spdFrac), 16);

      // Active Stance Badge
      c.fillStyle = player.isPizza ? 'rgba(234, 179, 8, 0.28)' : 'rgba(56, 189, 248, 0.22)';
      c.fillRect(sx + 20, sy + 86, sw - 40, 36);
      G.text(
        player.isPizza ? 'STANCE: PIZZA /\\' : 'STANCE: FRENCH FRIES ||',
        sx + sw / 2, sy + 96,
        { size: 14, align: 'center', color: player.isPizza ? '#ffd23f' : '#bae6fd', ctx: c }
      );
      G.text('Hold ' + G.btn('action') + ' / Down for PIZZA', sx + sw / 2, sy + 130, { size: 11, align: 'center', color: '#94a3b8', ctx: c });

      // Bottom-Left: Style score (kept clear of touch stick when touch mode is active)
      if (styleScore > 0 && G.inputMode !== 'touch') {
        c.fillStyle = 'rgba(8, 16, 42, 0.72)';
        c.fillRect(20, H - 72, 270, 50);
        c.strokeStyle = 'rgba(255, 210, 63, 0.4)';
        c.lineWidth = 2;
        c.strokeRect(20, H - 72, 270, 50);
        G.text('STYLE: ' + styleScore, 38, H - 56, { size: 18, color: '#ffd23f', ctx: c });
      }
    }

    return {
      enter() {
        G.music.play('ski_slope');
        G.toast('Hold ' + G.btn('action') + ' or Down to DO THE PIZZA!', 3.2, '#ffd23f');
      },
      exit() {
        G.music.stop();
      },
      update,
      draw,
      drawUI
    };
  }

  // ------------------------------------------------------------ REGISTER WORLD 6
  G.registerWorld({
    index: 5,
    id: 'ski',
    name: 'The Pizza Slope',
    subtitle: 'French Fries are fast... but ONLY the Pizza wins!',
    controls: () => [
      G.btn('move') + ': Carve Left & Right',
      'HOLD ' + G.btn('action') + ' / ' + G.btn('dash') + ' / Down: DO THE PIZZA (/\\)',
      G.btn('jump') + ': Jump & Air Tricks off Ramps',
      'Clear all 4 PIZZA ZONES & cross the Finish in PIZZA stance!'
    ],
    create: createSkiWorld
  });
})();
