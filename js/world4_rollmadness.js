// =====================================================================
//  WORLD 4 HD — ROLL MADNESS (Geometry Dash HD Homage, 1920x1080)
//  Original 142 BPM rhythm run + 112 BPM Practice loop, beat-synced
//  across all 5 speeds (0.65x - 1.30x), 4 themed sections, and the
//  MEGA CIRCE neon boss finale!
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const CFG = G.CONFIG;

  // ------------------------------------------------------------ MUSIC
  // Original 142 BPM Electro-Chiptune main track (F# minor / A major)
  G.music.define('rollmadness', {
    bpm: 142,
    div: 2,
    channels: [
      {
        wave: 'square',
        vol: 0.065,
        notes:
          'F#5 . A5 . C#6 . B5 A5 F#5 . E5 . F#5 - . . ' +
          'D5 . F#5 . A5 . B5 A5 E5 . G#5 . B5 - . . ' +
          'F#5 . A5 . C#6 . E6 D6 C#6 . B5 . A5 - . . ' +
          'G#5 . B5 . E6 . D6 C#6 B5 . A5 . G#5 - . . ' +
          'C#6 . C#6 . E6 . D6 C#6 B5 . A5 . F#5 - . . ' +
          'A5 . B5 . C#6 . B5 A5 G#5 . F#5 . E5 - . . ' +
          'F#5 . A5 . C#6 . E6 . F#6 - E6 . C#6 - . . ' +
          'D6 . C#6 . B5 . A5 G#5 F#5 - - - . . . .'
      },
      {
        wave: 'sawtooth',
        vol: 0.055,
        notes:
          'F#2 F#3 F#2 F#3 F#2 F#3 F#2 F#3 F#2 F#3 F#2 F#3 F#2 F#3 E2 E3 ' +
          'D2 D3 D2 D3 D2 D3 D2 D3 E2 E3 E2 E3 E2 E3 E2 E3 ' +
          'F#2 F#3 F#2 F#3 F#2 F#3 F#2 F#3 A2 A3 A2 A3 A2 A3 A2 A3 ' +
          'E2 E3 E2 E3 E2 E3 E2 E3 C#2 C#3 C#2 C#3 C#2 C#3 C#2 C#3'
      },
      {
        wave: 'triangle',
        vol: 0.045,
        notes:
          'C#5 A4 F#4 A4 C#5 A4 F#4 A4 D5 A4 F#4 A4 E5 B4 G#4 B4 ' +
          'C#5 A4 F#4 A4 E5 C#5 A4 C#5 B4 G#4 E4 G#4 C#5 G#4 F#4 G#4'
      },
      {
        wave: 'noise',
        vol: 0.06,
        notes: 'k . h . s . h . k h k . s . h h'
      }
    ]
  });

  // Chill 112 BPM Practice Mode loop
  G.music.define('rollmadness_practice', {
    bpm: 112,
    div: 2,
    channels: [
      {
        wave: 'triangle',
        vol: 0.085,
        notes:
          'E5 - G5 . B5 - A5 . G5 - E5 . D5 - - . ' +
          'C5 - E5 . G5 - F#5 . E5 - D5 . B4 - - . ' +
          'E5 - G5 . B5 - C6 . B5 - A5 . G5 - - . ' +
          'F#5 - A5 . G5 - E5 . D5 - - . B4 - - .'
      },
      {
        wave: 'sine',
        vol: 0.065,
        notes:
          'E3 - - - B3 - - - C3 - - - G3 - - - ' +
          'A2 - - - E3 - - - B2 - - - F#3 - - -'
      },
      {
        wave: 'noise',
        vol: 0.03,
        notes: 'k . . . h . . . s . . . h . h .'
      }
    ]
  });

  // ------------------------------------------------------------ CONSTANTS
  const BPM = 142;
  const BEAT_SEC = 60 / BPM; // 0.422535 s
  const BASE_PPB = 320; // pixels per beat at gdSpeed=1.0, speedMult=1.0
  const TILE = 80;
  const FLOOR_Y = 880;
  const CEIL_Y = 120;
  const PLAYER_SCREEN_X = 430;
  const TOTAL_BEATS = 200;

  // Cube physics (T_jump = 0.4474s = 1.059 beats, H_jump = 190px = 2.38 tiles)
  const CUBE_S = 68;
  const CUBE_G = 7600;
  const CUBE_JUMP = 1700;
  const PAD_JUMP = 2120;
  const ORB_JUMP = 1750;
  const MAX_FALL = 1950;

  // Ship physics
  const SHIP_GRAV = 2150;
  const SHIP_THRUST = 2650;
  const SHIP_MAX_VY = 640;

  // Boss vertical lanes
  const BOSS_LANES = [250, 500, 750];

  // Section palettes
  const SECTIONS = [
    {
      name: 'ORION HIGHWAY',
      startBeat: 0,
      bgTop: '#070a24',
      bgBot: '#181e54',
      accent: '#38bdf8',
      accent2: '#818cf8',
      ground: '#0d1538',
      grid: 'rgba(56,189,248,0.16)'
    },
    {
      name: 'PENGUIN SLIDE',
      startBeat: 54,
      bgTop: '#051a2e',
      bgBot: '#0f3d5e',
      accent: '#22d3ee',
      accent2: '#a5f3fc',
      ground: '#082540',
      grid: 'rgba(165,243,252,0.16)'
    },
    {
      name: 'PIZZA DROP',
      startBeat: 102,
      bgTop: '#1c081a',
      bgBot: '#0b1c3d',
      accent: '#e31837',
      accent2: '#0092d6',
      ground: '#160d24',
      grid: 'rgba(227,24,55,0.18)'
    },
    {
      name: 'MEGA CIRCE',
      startBeat: 156,
      bgTop: '#1f0518',
      bgBot: '#420a24',
      accent: '#ff2a85',
      accent2: '#ffd23f',
      ground: '#240718',
      grid: 'rgba(255,42,133,0.22)'
    }
  ];

  // Speed portals (piecewise linear beat <-> x mapping so rhythm stays 100% locked!)
  const SPEED_ZONES = [
    { beat: 0, mult: 1.0 },
    { beat: 88, mult: 1.12 },
    { beat: 102, mult: 1.15 },
    { beat: 156, mult: 1.0 }
  ];

  function makeBeatMapper(gdSpeed) {
    const segs = [];
    let curX = 0;
    for (let i = 0; i < SPEED_ZONES.length; i++) {
      const z = SPEED_ZONES[i];
      const nextBeat = i + 1 < SPEED_ZONES.length ? SPEED_ZONES[i + 1].beat : TOTAL_BEATS + 40;
      const ppb = BASE_PPB * gdSpeed * z.mult;
      segs.push({ b0: z.beat, b1: nextBeat, x0: curX, ppb, mult: z.mult });
      curX += (nextBeat - z.beat) * ppb;
    }
    const beatToX = (b) => {
      for (let i = segs.length - 1; i >= 0; i--) {
        if (b >= segs[i].b0) return segs[i].x0 + (b - segs[i].b0) * segs[i].ppb;
      }
      return b * segs[0].ppb;
    };
    const xToBeat = (x) => {
      for (let i = segs.length - 1; i >= 0; i--) {
        if (x >= segs[i].x0) return segs[i].b0 + (x - segs[i].x0) / segs[i].ppb;
      }
      return x / segs[0].ppb;
    };
    const ppbAt = (b) => {
      for (let i = segs.length - 1; i >= 0; i--) {
        if (b >= segs[i].b0) return segs[i].ppb;
      }
      return segs[0].ppb;
    };
    const multAt = (b) => {
      for (let i = segs.length - 1; i >= 0; i--) {
        if (b >= segs[i].b0) return segs[i].mult;
      }
      return 1.0;
    };
    return { beatToX, xToBeat, ppbAt, multAt };
  }

  // ------------------------------------------------------------ LEVEL BUILDER
  function buildLevel(gdSpeed, kidMode) {
    const map = makeBeatMapper(gdSpeed);
    const bx = map.beatToX;
    const blocks = [];
    const spikes = [];
    const saws = [];
    const pads = [];
    const orbs = [];
    const portals = [];
    const items = [];
    const bossLasers = [];
    const bossOrbs = [];

    const addBlock = (b0, b1, y, h, opts = {}) => {
      const x = bx(b0);
      const w = Math.max(40, bx(b1) - x);
      blocks.push({ b0, b1, x, y, w, h, ...opts });
    };
    const addSpike = (b, side = 'floor', yBase = null, opts = {}) => {
      if (opts.hardOnly && kidMode) return;
      const y = yBase != null ? yBase : (side === 'floor' ? FLOOR_Y : CEIL_Y);
      spikes.push({ b, x: bx(b), y, side, w: 72, h: 72, ...opts });
    };
    const addDoubleSpike = (b, side = 'floor', yBase = null) => {
      addSpike(b, side, yBase);
      if (!kidMode) {
        const step = Math.min(0.24, 68 / map.ppbAt(b));
        addSpike(b + step, side, yBase, { hardOnly: true });
      }
    };
    const addSaw = (b, y, r = 64, opts = {}) => {
      if (opts.hardOnly && kidMode) return;
      saws.push({ b, x: bx(b), y, r, phase: G.rand(0, 6.28), ...opts });
    };
    const addPad = (b, side = 'floor', yBase = null) => {
      const y = yBase != null ? yBase : (side === 'floor' ? FLOOR_Y : CEIL_Y);
      pads.push({ b, x: bx(b), y, side, w: 74, h: 20, used: false });
    };
    const addOrb = (b, y) => {
      orbs.push({ b, x: bx(b), y, r: 34, used: false, pulse: 0 });
    };
    const addPortal = (b, kind, val, yTop = CEIL_Y + 60, yBot = FLOOR_Y - 60) => {
      portals.push({ b, x: bx(b), kind, val, yTop, yBot, triggered: false });
    };
    const addItem = (b, y, kind, id) => {
      items.push({ b, x: bx(b), y, kind, id, collected: false });
    };

    // ==================== SECTION 1: ORION HIGHWAY (Beats 0 - 54) ====================
    addSpike(10.0, 'floor');
    addSpike(13.0, 'floor');

    // Elevated step block + Roll #1
    addBlock(15.2, 17.6, FLOOR_Y - TILE, TILE, { style: 'orion' });
    addItem(16.4, FLOOR_Y - TILE - 60, 'roll', 'roll1');

    addSpike(19.4, 'floor');
    addDoubleSpike(21.8, 'floor');

    // Jump Pad onto Orion Sky-Bridge + Roll #2
    addPad(24.5, 'floor');
    addBlock(25.15, 29.0, FLOOR_Y - 2.4 * TILE, 64, { style: 'orion', floating: true });
    addSpike(25.8, 'floor');
    addSpike(27.0, 'floor', null, { hardOnly: true });
    addSpike(28.2, 'floor');
    addItem(27.2, FLOOR_Y - 2.4 * TILE - 62, 'roll', 'roll2');

    // Yellow Jump Orb over spike pit
    addOrb(31.5, FLOOR_Y - 175);
    addSpike(31.2, 'floor');
    addSpike(31.6, 'floor', null, { hardOnly: true });
    addSpike(32.0, 'floor');

    // Gravity Flip to Ceiling!
    addPortal(35.0, 'grav', -1);
    addSpike(38.5, 'ceil');
    addSpike(41.2, 'ceil');
    addItem(41.2, CEIL_Y + 150, 'roll', 'roll3');
    addDoubleSpike(43.8, 'ceil');
    addPortal(46.0, 'grav', 1);

    // Finish Orion Highway
    addSpike(49.2, 'floor');
    addDoubleSpike(51.6, 'floor');
    addPortal(54.0, 'mode', 'ship');

    // ==================== SECTION 2: PENGUIN SLIDE (Beats 54 - 102) ====================
    // Wide, readable icy neon glacier pillars + sawblades
    addBlock(58.0, 61.0, 590, FLOOR_Y - 590, { style: 'ice' });
    addBlock(62.2, 65.0, CEIL_Y, 300, { style: 'ice' });

    // Split ice island: upper lane = Roll #4, lower lane = chill
    addBlock(66.5, 70.0, 440, 130, { style: 'ice', floating: true });
    addItem(68.2, 260, 'roll', 'roll4');

    // Ascending glacier corridor (350px opening)
    addBlock(72.0, 75.5, 620, FLOOR_Y - 620, { style: 'ice' });
    addBlock(72.0, 75.5, CEIL_Y, 150, { style: 'ice' });

    // Sawblade gauntlet + GOLDEN ROLL (Secret Coin!)
    addSaw(78.5, 650, 64);
    addSaw(81.5, 495, 66);
    addBlock(80.6, 83.4, 710, FLOOR_Y - 710, { style: 'ice' });
    addItem(82.2, 230, 'golden', 'golden1');
    addSaw(85.2, 325, 64, { hardOnly: true });

    // Speed up slightly for exhilarating glacier tunnel
    addPortal(88.0, 'speed', 1.12);
    addBlock(90.0, 93.5, 590, FLOOR_Y - 590, { style: 'ice' });
    addBlock(90.0, 93.5, CEIL_Y, 130, { style: 'ice' });
    addBlock(95.0, 98.2, CEIL_Y, 310, { style: 'ice' });
    addBlock(95.0, 98.2, 760, FLOOR_Y - 760, { style: 'ice' });

    // Return to Cube Mode + Pizza Drop!
    addPortal(102.0, 'mode', 'cube');
    addPortal(102.0, 'speed', 1.15);

    // ==================== SECTION 3: PIZZA DROP (Beats 102 - 156) ====================
    addSpike(105.6, 'floor');
    addSpike(108.2, 'floor');

    // Step-up onto "SIDEPIECE WAS HERE" graffiti block + Roll #5
    addBlock(110.2, 111.9, FLOOR_Y - TILE, TILE, { style: 'pizza' });
    addBlock(112.2, 116.0, FLOOR_Y - 2 * TILE, 2 * TILE, { style: 'pizza', graffiti: 'SIDEPIECE WAS HERE' });
    addItem(114.1, FLOOR_Y - 2 * TILE - 62, 'roll', 'roll5');

    addSpike(118.6, 'floor');

    // Jump Pad + Optional High Orb Route for DOMINO'S GIFT CARD!
    addPad(121.0, 'floor');
    addBlock(121.65, 124.2, FLOOR_Y - 2.4 * TILE, 64, { style: 'pizza', floating: true });
    addSpike(122.6, 'floor');
    addOrb(124.6, FLOOR_Y - 2.1 * TILE);
    addItem(125.5, FLOOR_Y - 3.6 * TILE, 'giftcard', 'giftcard1');
    addBlock(126.0, 128.6, FLOOR_Y - 2.4 * TILE, 64, { style: 'pizza', floating: true });

    addSpike(130.8, 'floor');

    // Brief Gravity Flip in Pizza Drop + Roll #6
    addPortal(133.5, 'grav', -1);
    addSpike(136.5, 'ceil');
    addItem(138.6, CEIL_Y + 75, 'roll', 'roll6');
    addSaw(138.6, 560, 74); // visual & mid-air hazard
    addDoubleSpike(140.4, 'ceil');
    addPortal(142.5, 'grav', 1);

    // Finale lead-in to Mega Circe
    addSpike(146.0, 'floor');
    addBlock(148.4, 150.2, FLOOR_Y - TILE, TILE, { style: 'pizza' });
    addSpike(152.0, 'floor');

    // Enter Mega Circe Boss Arena!
    addPortal(156.0, 'speed', 1.0);
    addPortal(156.0, 'mode', 'ship');

    // ==================== SECTION 4: MEGA CIRCE BOSS (Beats 156 - 200) ====================
    const addLaser = (warnBeat, fireBeat, endBeat, lanes, kidLanes) => {
      const useLanes = kidMode && kidLanes ? kidLanes : lanes;
      bossLasers.push({ warnBeat, fireBeat, endBeat, lanes: useLanes, sfxPlayed: false });
    };
    const addHairball = (spawnBeat, y, speed = 520, hardOnly = false) => {
      if (hardOnly && kidMode) return;
      bossOrbs.push({ spawnBeat, y, speed, r: 28, active: false, x: 0 });
    };

    // Wave 1: Single-lane lasers + hairballs
    addLaser(160.0, 162.0, 163.4, [2], [2]);
    addHairball(162.8, 250, 500);
    addLaser(164.2, 166.2, 167.6, [0], [0]);
    addHairball(166.0, 750, 500, true);

    // Wave 2: TOP + BOT pinch (MID safe!) + hairball trio
    addLaser(168.6, 170.6, 172.0, [0, 2], [2]);
    addHairball(172.2, 500, 520);
    addHairball(173.8, 250, 520, true);
    addHairball(175.0, 750, 520);

    // Wave 3: MID + BOT (TOP safe!) -> TOP + MID (BOT safe!)
    addLaser(177.0, 179.0, 180.4, [1, 2], [1]);
    addHairball(179.5, 520, 540, true);
    addLaser(182.0, 184.0, 185.4, [0, 1], [0]);
    addHairball(185.2, 260, 540);

    // Wave 4: Climactic Finale!
    addLaser(187.8, 189.8, 191.2, [0, 2], [0]);
    addHairball(190.8, 750, 550, true);
    addLaser(192.0, 194.0, 195.2, [1], [1]);
    addHairball(193.2, 500, 540);

    return {
      map,
      blocks,
      spikes,
      saws,
      pads,
      orbs,
      portals,
      items,
      bossLasers,
      bossOrbs,
      endX: bx(TOTAL_BEATS)
    };
  }

  // ------------------------------------------------------------ RENDER HELPERS
  function lerpColor(a, b, t) {
    const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16);
    const r = Math.round(G.lerp((na >> 16) & 255, (nb >> 16) & 255, t));
    const g = Math.round(G.lerp((na >> 8) & 255, (nb >> 8) & 255, t));
    const bl = Math.round(G.lerp(na & 255, nb & 255, t));
    return '#' + ((r << 16) | (g << 8) | bl).toString(16).padStart(6, '0');
  }

  function getSectionBlend(beat) {
    let idx = 0;
    for (let i = SECTIONS.length - 1; i >= 0; i--) {
      if (beat >= SECTIONS[i].startBeat) { idx = i; break; }
    }
    const cur = SECTIONS[idx];
    const next = SECTIONS[Math.min(idx + 1, SECTIONS.length - 1)];
    if (next !== cur && beat > next.startBeat - 4) {
      const k = G.clamp((beat - (next.startBeat - 4)) / 4, 0, 1);
      return {
        idx,
        name: cur.name,
        bgTop: lerpColor(cur.bgTop, next.bgTop, k),
        bgBot: lerpColor(cur.bgBot, next.bgBot, k),
        accent: lerpColor(cur.accent, next.accent, k),
        accent2: lerpColor(cur.accent2, next.accent2, k),
        ground: lerpColor(cur.ground, next.ground, k),
        grid: cur.grid
      };
    }
    return { idx, ...cur };
  }

  // Draw Ryan-themed HD Geometry Dash Cube
  function drawRyanCube(c, cx, cy, angle, shieldT, t) {
    c.save();
    c.translate(cx, cy);
    c.rotate(angle);
    const s = CUBE_S;
    const h = s / 2;

    // Outer neon aura
    G.glow(c, 0, 0, s * 0.95, '#38bdf8', 0.35);

    // Base Patagonia R1 fleece blue body
    c.fillStyle = CFG.ryan.colors.hood;
    c.fillRect(-h, -h, s, s);
    // Top dirty-blonde hair stripe
    c.fillStyle = CFG.ryan.colors.hair;
    c.fillRect(-h + 4, -h + 4, s - 8, 16);
    c.fillStyle = CFG.ryan.colors.hairLight;
    c.fillRect(-h + 8, -h + 6, s - 22, 6);
    // Face window
    c.fillStyle = CFG.ryan.colors.skin;
    c.fillRect(-h + 10, -h + 20, s - 20, 26);
    // Determined neon-lit eyes
    c.fillStyle = '#0f172a';
    c.fillRect(-h + 17, -h + 26, 10, 12);
    c.fillRect(h - 27, -h + 26, 10, 12);
    c.fillStyle = '#ffffff';
    c.fillRect(-h + 21, -h + 28, 4, 4);
    c.fillRect(h - 23, -h + 28, 4, 4);
    // Fleece zip accent at bottom
    c.fillStyle = CFG.ryan.colors.hoodLight;
    c.fillRect(-h + 6, h - 18, s - 12, 12);
    c.fillStyle = CFG.ryan.colors.zip;
    c.fillRect(-3, h - 18, 6, 12);

    // Crisp neon cube border
    c.strokeStyle = '#7dd3fc';
    c.lineWidth = 4;
    c.strokeRect(-h + 2, -h + 2, s - 4, s - 4);
    c.restore();

    if (shieldT > 0) drawRainbowShield(c, cx, cy, 56, t);
  }

  // Draw HD Neon Sleigh-Ship with Ryan inside
  function drawSleighShip(c, cx, cy, angle, gravDir, thrusting, shieldT, t) {
    c.save();
    c.translate(cx, cy);
    c.rotate(angle);
    if (gravDir < 0) c.scale(1, -1);

    G.glow(c, 0, 0, 74, thrusting ? '#ffd23f' : '#22d3ee', thrusting ? 0.45 : 0.28);

    // Thruster flame
    const fl = thrusting ? 34 + Math.sin(t * 48) * 10 : 14 + Math.sin(t * 25) * 4;
    c.fillStyle = thrusting ? '#ffd23f' : '#38bdf8';
    c.beginPath();
    c.moveTo(-42, -6);
    c.lineTo(-42 - fl, 2);
    c.lineTo(-42, 12);
    c.closePath();
    c.fill();

    // Mini Ryan head & fleece in cockpit
    c.fillStyle = CFG.ryan.colors.hood;
    c.fillRect(-12, -24, 24, 18);
    c.fillStyle = CFG.ryan.colors.skin;
    c.fillRect(-8, -36, 18, 14);
    c.fillStyle = CFG.ryan.colors.hair;
    c.fillRect(-10, -40, 22, 8);
    c.fillStyle = '#0f172a';
    c.fillRect(4, -32, 4, 5);

    // Neon crimson & gold sleigh hull
    c.fillStyle = '#e11d48';
    c.beginPath();
    c.moveTo(-40, -10);
    c.lineTo(26, -10);
    c.quadraticCurveTo(46, -12, 48, -22);
    c.lineTo(52, -14);
    c.quadraticCurveTo(46, 14, 20, 16);
    c.lineTo(-34, 16);
    c.closePath();
    c.fill();

    // Gold trim & glowing runner ski
    c.strokeStyle = '#ffd23f';
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = '#7dd3fc';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-44, 24);
    c.lineTo(36, 24);
    c.quadraticCurveTo(54, 24, 58, 10);
    c.stroke();

    c.restore();
    if (shieldT > 0) drawRainbowShield(c, cx, cy, 62, t);
  }

  function drawRainbowShield(c, cx, cy, r, t) {
    c.save();
    const hue = (t * 260) % 360;
    G.glow(c, cx, cy, r * 1.4, `hsl(${hue},100%,65%)`, 0.35);
    c.strokeStyle = `hsl(${hue},100%,72%)`;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(cx, cy, r + Math.sin(t * 18) * 3, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = `hsl(${(hue + 140) % 360},100%,75%)`;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(cx, cy, r - 8, t * 4, t * 4 + Math.PI * 1.3);
    c.stroke();
    c.restore();
  }

  // Draw MEGA CIRCE — giant glowing neon 9 lb chonk cat-head boss on right side!
  function drawMegaCirce(c, x, y, beatPhase, charging, firing, defeatedT, t) {
    if (defeatedT > 0.65) return;
    c.save();
    c.translate(x, y);
    const pulse = 1 + Math.pow(1 - beatPhase, 3) * 0.06;
    const shakeX = defeatedT > 0 ? G.rand(-16, 16) : (firing ? G.rand(-5, 5) : 0);
    const shakeY = defeatedT > 0 ? G.rand(-16, 16) : (firing ? G.rand(-5, 5) : 0);
    c.translate(shakeX, shakeY);
    c.scale(pulse, pulse);

    // Huge crimson/magenta aura
    G.glow(c, 0, 0, 310, firing ? '#ff2a55' : '#ff2a85', firing ? 0.55 : 0.32);

    const flash = defeatedT > 0 && Math.floor(t * 28) % 2 === 0;
    const bodyCol = flash ? '#ffffff' : '#2a1230';
    const edgeCol = flash ? '#ffd23f' : (firing ? '#ff4d6d' : '#ff55b8');

    // Chonky cat head silhouette + pointed ears
    c.fillStyle = bodyCol;
    c.strokeStyle = edgeCol;
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(-125, -80);
    c.lineTo(-148, -210); // Left ear tip
    c.lineTo(-42, -138);
    c.quadraticCurveTo(0, -150, 42, -138);
    c.lineTo(148, -210); // Right ear tip
    c.lineTo(125, -80);
    // Extra chonky cheeks (9 lb chonk energy!)
    c.bezierCurveTo(185, -10, 185, 130, 88, 155);
    c.quadraticCurveTo(0, 175, -88, 155);
    c.bezierCurveTo(-185, 130, -185, -10, -125, -80);
    c.closePath();
    c.fill();
    c.stroke();

    // Inner ear neon triangles
    c.fillStyle = 'rgba(255,85,184,0.35)';
    c.beginPath(); c.moveTo(-118, -105); c.lineTo(-132, -182); c.lineTo(-65, -132); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(118, -105); c.lineTo(132, -182); c.lineTo(65, -132); c.closePath(); c.fill();

    // Tabby forehead stripes (Circe's gray tabby heritage)
    c.strokeStyle = '#c084fc';
    c.lineWidth = 6;
    for (const sx of [-28, 0, 28]) {
      c.beginPath(); c.moveTo(sx, -128); c.lineTo(sx * 0.7, -86); c.stroke();
    }

    // Glowing green/laser eyes!
    const eyeCol = firing ? '#ff2a55' : (charging ? '#ffd23f' : CFG.cats.circe.eye);
    for (const ex of [-62, 52]) {
      G.glow(c, ex, -22, firing ? 95 : 58, eyeCol, firing ? 0.75 : 0.45);
      c.fillStyle = eyeCol;
      c.beginPath();
      c.ellipse(ex, -22, 34, 24, ex < 0 ? 0.16 : -0.16, 0, Math.PI * 2);
      c.fill();
      // Vertical cat slit pupil
      c.fillStyle = '#0f0514';
      c.beginPath();
      c.ellipse(ex - 4, -22, firing ? 6 : 9, 20, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.fillRect(ex - 16, -32, 8, 8);
    }

    // Cute pink neon nose
    c.fillStyle = CFG.cats.circe.nose;
    c.beginPath();
    c.moveTo(-18, 22); c.lineTo(18, 22); c.lineTo(0, 44); c.closePath(); c.fill();

    // Roaring / smirking mouth
    c.strokeStyle = '#ff8ad8';
    c.lineWidth = 5;
    if (firing || charging) {
      c.fillStyle = '#580a26';
      c.beginPath(); c.ellipse(0, 74, 38, firing ? 30 : 18, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      // Little fangs!
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(-22, 56); c.lineTo(-14, 72); c.lineTo(-6, 56); c.fill();
      c.beginPath(); c.moveTo(6, 56); c.lineTo(14, 72); c.lineTo(22, 56); c.fill();
    } else {
      c.beginPath();
      c.moveTo(-34, 62); c.quadraticCurveTo(-14, 78, 0, 56); c.quadraticCurveTo(14, 78, 34, 62);
      c.stroke();
    }

    // Neon whiskers
    c.strokeStyle = 'rgba(255,210,240,0.75)';
    c.lineWidth = 4;
    for (const dy of [-8, 12, 32]) {
      c.beginPath(); c.moveTo(-108, 26 + dy); c.lineTo(-195, 18 + dy * 1.4); c.stroke();
      c.beginPath(); c.moveTo(108, 26 + dy); c.lineTo(195, 18 + dy * 1.4); c.stroke();
    }

    c.restore();
  }

  // ------------------------------------------------------------ WORLD SCENE
  function create() {
    G.debug = G.debug || {};
    const urlAuto = new URLSearchParams(location.search).get('autoplay') === '1';

    const diff = G.diff();
    const gdSpeed = diff.gdSpeed || 1.0;
    const kidMode = !!diff.kidMode;
    let practice = !!diff.gdPractice;
    let level = buildLevel(gdSpeed, kidMode);

    let attempt = 1;
    let t = 0;
    let state = 'play'; // 'play' | 'dead' | 'win'
    let stateT = 0;
    let pointerDown = false;
    let pointerJustPressed = false;
    let lastSectionIdx = 0;
    let sectionBanner = { text: 'ORION HIGHWAY', sub: '142 BPM • ONE BUTTON', t: 2.6 };

    // Player state
    const P = {
      x: 0,
      y: FLOOR_Y - CUBE_S,
      vy: 0,
      mode: 'cube', // 'cube' | 'ship'
      grav: 1, // +1 normal, -1 flipped
      grounded: true,
      angle: 0,
      jumpBuf: 0,
      shieldT: 0,
      trail: []
    };

    // Practice checkpoints
    let checkpoints = [];
    let lastAutoCpBeat = 6;

    // Boss state
    let bossActive = false;
    let bossExploded = false;
    let bossDefeatedT = 0;
    let bossIntroSfx = false;
    let bossWarnBanner = false;

    const parts = new G.Particles();
    const bgStars = Array.from({ length: 85 }, (_, i) => ({
      x: (i * 233) % W,
      y: CEIL_Y + ((i * 127) % (FLOOR_Y - CEIL_Y)),
      s: i % 4 === 0 ? 4 : 2.5,
      sp: 0.15 + (i % 5) * 0.08
    }));
    const snowFlakes = Array.from({ length: 70 }, (_, i) => ({
      x: (i * 199) % W,
      y: (i * 97) % H,
      s: 3 + (i % 4),
      vy: 70 + (i % 5) * 28
    }));

    function resetItemsAndTriggers(fromBeat) {
      for (const p of level.portals) p.triggered = p.b < fromBeat - 0.1;
      for (const pad of level.pads) pad.used = pad.b < fromBeat - 0.1;
      for (const o of level.orbs) o.used = o.b < fromBeat - 0.1;
      for (const l of level.bossLasers) l.sfxPlayed = l.fireBeat < fromBeat;
      for (const bo of level.bossOrbs) {
        bo.active = false;
        bo.x = 0;
      }
      if (fromBeat < 155) {
        bossActive = false;
        bossExploded = false;
        bossDefeatedT = 0;
        bossIntroSfx = false;
        bossWarnBanner = false;
      }
    }

    function spawnPlayer(useCp) {
      state = 'play';
      stateT = 0;
      P.trail = [];
      P.jumpBuf = 0;
      P.shieldT = 0;

      if (useCp && practice && checkpoints.length > 0) {
        const cp = checkpoints[checkpoints.length - 1];
        P.x = cp.x;
        P.y = cp.y;
        P.vy = 0;
        P.mode = cp.mode;
        P.grav = cp.grav;
        P.grounded = cp.grounded;
        P.angle = 0;
        const b = level.map.xToBeat(P.x);
        resetItemsAndTriggers(b);
      } else {
        P.x = 0;
        P.y = FLOOR_Y - CUBE_S;
        P.vy = 0;
        P.mode = 'cube';
        P.grav = 1;
        P.grounded = true;
        P.angle = 0;
        checkpoints = [];
        lastAutoCpBeat = 6;
        lastSectionIdx = 0;
        resetItemsAndTriggers(0);
      }
    }

    function startMusic() {
      G.music.play(practice ? 'rollmadness_practice' : 'rollmadness', { restart: !practice });
    }

    // Full-screen touch & mouse pointer support (one-button anywhere!)
    function onPointerDown(e) {
      if (e.target && e.target.closest && e.target.closest('#btn-pause')) return;
      G.audio.init();
      pointerDown = true;
      pointerJustPressed = true;
    }
    function onPointerUp() {
      pointerDown = false;
    }

    function placeCheckpoint(silent) {
      const b = level.map.xToBeat(P.x);
      if (b < 4 || b > TOTAL_BEATS - 6) return;
      checkpoints.push({
        x: P.x,
        y: P.y,
        mode: P.mode,
        grav: P.grav,
        grounded: P.grounded,
        beat: b
      });
      if (checkpoints.length > 24) checkpoints.shift();
      if (!silent) G.sfx('checkpoint');
      parts.emit(P.x, P.y + CUBE_S / 2, { count: 16, color: ['#4ade80', '#ffffff'], speed: 260, life: 0.5, glow: true });
    }

    function killPlayer() {
      if (state !== 'play') return;

      // Super Easy Kid Mode: 1.5s shimmering rainbow invincibility bubble + safe bounce!
      if (kidMode) {
        if (P.shieldT > 0) return;
        P.shieldT = 1.5;
        if (P.mode === 'cube') {
          P.vy = -1650 * P.grav;
          P.grounded = false;
        } else {
          let safeY = 500;
          if (bossActive && !bossExploded) {
            const beatNow = level.map.xToBeat(P.x);
            const blocked = [false, false, false];
            for (const l of level.bossLasers) {
              if (beatNow >= l.warnBeat - 0.5 && beatNow <= l.endBeat + 0.3) {
                for (const ln of l.lanes) blocked[ln] = true;
              }
            }
            for (let ln = 0; ln < 3; ln++) {
              if (!blocked[ln]) { safeY = BOSS_LANES[ln]; break; }
            }
          }
          P.vy = G.clamp((safeY - (P.y + 24)) * 2.4, -SHIP_MAX_VY, SHIP_MAX_VY);
        }
        G.sfx('bounce');
        G.shake(6, 0.14);
        G.rumble(80, 0.25, 0.25);
        parts.emit(P.x + CUBE_S / 2, P.y + CUBE_S / 2, {
          count: 24,
          color: ['#ff8ad8', '#ffd23f', '#38bdf8', '#4ade80', '#ffffff'],
          speed: 360,
          life: 0.55,
          glow: true
        });
        return;
      }

      state = 'dead';
      stateT = 0;
      parts.emit(P.x + CUBE_S / 2, P.y + CUBE_S / 2, {
        count: 46,
        color: ['#38bdf8', '#ffd23f', '#ff2a85', '#ffffff'],
        speed: 520,
        gravity: 900,
        life: 0.75,
        size: 10,
        glow: true
      });
      const steelRestart = G.die();
      if (!steelRestart) {
        attempt++;
      }
    }

    // ---- HONEST REAL-INPUT AUTOPLAY PILOT (no god mode, pure button press/hold!)
    function computeAutoplayInput(beat) {
      let down = false;
      let pressed = false;
      const pcx = P.x + CUBE_S / 2;
      const pcy = P.y + CUBE_S / 2;
      const ppb = level.map.ppbAt(beat);

      if (P.mode === 'cube') {
        // 1. Trigger nearby unused Yellow Jump Orb!
        for (const o of level.orbs) {
          if (o.used) continue;
          const dx = o.x - pcx;
          const dy = o.y - pcy;
          if (dx > -28 && dx < 62 && Math.hypot(dx, dy) < o.r + 54) {
            return { down: true, pressed: true };
          }
        }
        if (!P.grounded) return { down: false, pressed: false };

        // 2. Look ahead for spikes on our current gravity surface
        for (const sp of level.spikes) {
          const sameSide = (P.grav > 0 && sp.side === 'floor') || (P.grav < 0 && sp.side === 'ceil');
          if (!sameSide) continue;
          const dx = sp.x - pcx;
          const dy = Math.abs((P.grav > 0 ? P.y + CUBE_S : P.y) - sp.y);
          if (dy < 60 && dx > 16 && dx < ppb * 0.42) {
            return { down: true, pressed: true };
          }
        }
        // 3. Look ahead for solid blocks blocking our path horizontally
        for (const bl of level.blocks) {
          const dx = bl.x - (P.x + CUBE_S);
          if (dx > 12 && dx < ppb * 0.44) {
            if (P.y + CUBE_S > bl.y + 8 && P.y < bl.y + bl.h - 8) {
              return { down: true, pressed: true };
            }
          }
        }
        return { down: false, pressed: false };
      }

      // SHIP MODE: compute safe vertical corridor looking ahead
      let safeTop = CEIL_Y + 46;
      let safeBot = FLOOR_Y - 46;
      const lookPx = ppb * 1.55;

      for (const bl of level.blocks) {
        if (bl.x + bl.w < P.x - 16 || bl.x > P.x + lookPx) continue;
        // Split island? Pick upper lane for Roll #4!
        if (bl.y > CEIL_Y + 180 && bl.y + bl.h < FLOOR_Y - 180) {
          safeBot = Math.min(safeBot, bl.y - 44);
        } else if (bl.y <= CEIL_Y + 20) {
          safeTop = Math.max(safeTop, bl.y + bl.h + 44);
        } else {
          safeBot = Math.min(safeBot, bl.y - 44);
        }
      }
      for (const sw of level.saws) {
        if (sw.x + sw.r < P.x - 20 || sw.x - sw.r > P.x + lookPx) continue;
        // Go above the sawblade if it's in the lower half, or below if upper half
        if (sw.y > 460) safeBot = Math.min(safeBot, sw.y - sw.r - 48);
        else safeTop = Math.max(safeTop, sw.y + sw.r + 48);
      }

      // Boss lasers: find safe lane during warning & firing!
      if (beat >= 157 && !bossExploded) {
        const blocked = [false, false, false];
        for (const l of level.bossLasers) {
          if (beat >= l.warnBeat - 0.6 && beat <= l.endBeat + 0.25) {
            for (const ln of l.lanes) blocked[ln] = true;
          }
        }
        // Pick closest unblocked lane to current position
        let bestLane = 1;
        let bestDist = 9999;
        for (let ln = 0; ln < 3; ln++) {
          if (blocked[ln]) continue;
          const d = Math.abs(BOSS_LANES[ln] - pcy);
          if (d < bestDist) { bestDist = d; bestLane = ln; }
        }
        const laneY = BOSS_LANES[bestLane];
        safeTop = laneY - 38;
        safeBot = laneY + 38;

        // Dodge incoming hairballs while respecting laser lanes!
        for (const bo of level.bossOrbs) {
          if (!bo.active) continue;
          const dx = bo.x - (PLAYER_SCREEN_X + CUBE_S / 2);
          if (dx > -45 && dx < 460 && Math.abs(bo.y - laneY) < 95) {
            // Pick a safe offset (up or down) that avoids both hairball and blocked lasers
            const upY = G.clamp(bo.y - 110, CEIL_Y + 56, FLOOR_Y - 100);
            const dnY = G.clamp(bo.y + 110, CEIL_Y + 56, FLOOR_Y - 100);
            const upSafe = !blocked.some((b, i) => b && Math.abs(upY - BOSS_LANES[i]) < 82);
            const dnSafe = !blocked.some((b, i) => b && Math.abs(dnY - BOSS_LANES[i]) < 82);
            const pick = upSafe && (!dnSafe || Math.abs(upY - pcy) <= Math.abs(dnY - pcy)) ? upY : dnY;
            safeTop = pick - 18;
            safeBot = pick + 18;
            break;
          }
        }
      }

      // Aim for Golden Roll in Penguin Slide if safe!
      if (beat >= 79.5 && beat <= 83.2) {
        safeTop = 195;
        safeBot = 260;
      }

      const targetY = (safeTop + safeBot) / 2;
      const desiredVy = G.clamp((targetY - pcy) * 5.8, -500, 500);
      if (P.grav > 0) down = P.vy > desiredVy;
      else down = P.vy < desiredVy;
      return { down, pressed: false };
    }

    function updatePlay(dt) {
      const beat = level.map.xToBeat(P.x);
      const speedMult = level.map.multAt(beat);
      const vx = (BASE_PPB * gdSpeed * speedMult) / BEAT_SEC;

      // Optional Practice Mode toggle (disabled on Steel Soul)
      if (!diff.restartWorldOnDeath && G.input.pressed('action')) {
        practice = !practice;
        if (!practice) checkpoints = [];
        G.toast(practice ? 'PRACTICE MODE ON' : 'PRACTICE MODE OFF', 1.6, practice ? '#4ade80' : '#f87171');
        startMusic();
      }

      // Section banner triggers
      const sec = getSectionBlend(beat);
      if (sec.idx !== lastSectionIdx) {
        lastSectionIdx = sec.idx;
        const subs = [
          '142 BPM • ORION CONSTELLATION',
          'SLEIGH-SHIP MODE • WATCH FOR PENGUINS',
          "DOMINO'S NEON DROP • SPEED UP!",
          '9 LB CHONK ENERGY • DODGE THE LASERS!'
        ];
        sectionBanner = { text: sec.name, sub: subs[sec.idx] || '', t: 2.6 };
      }

      // Boss warning & intro
      if (beat >= 153.2 && !bossWarnBanner) {
        bossWarnBanner = true;
        G.toast('WARNING: MEGA CIRCE APPROACHING!', 2.2, '#ff2a85');
        G.sfx('whistle');
      }
      if (beat >= 156.0 && !bossActive) {
        bossActive = true;
        if (!bossIntroSfx) {
          bossIntroSfx = true;
          G.sfx('boss');
          G.sfx('meow');
          G.shake(10, 0.35);
          G.rumble(220, 0.5, 0.6);
        }
      }
      if (beat >= 196.0 && !bossExploded) {
        bossExploded = true;
        G.sfx('explode');
        G.sfx('meow');
        G.shake(18, 0.65);
        G.rumble(360, 0.7, 0.9);
        G.toast('MEGA CIRCE DEFEATED!', 2.5, '#ffd23f');
        for (let k = 0; k < 5; k++) {
          parts.emit(P.x + (1620 - PLAYER_SCREEN_X) + G.rand(-120, 120), 480 + G.rand(-120, 120), {
            count: 24,
            color: ['#ff2a85', '#ffd23f', '#38bdf8', '#4ade80', '#ffffff'],
            speed: 620,
            gravity: 420,
            life: 1.4,
            size: 12,
            glow: true
          });
        }
      }
      if (bossExploded) bossDefeatedT += dt;

      // Read unified one-button input (or real-input autoplay!)
      const autoOn = !!(G.debug && G.debug.autoplay) || urlAuto;
      let hold, justPressed;
      if (autoOn) {
        const ai = computeAutoplayInput(beat);
        hold = ai.down;
        justPressed = ai.pressed;
      } else {
        hold = G.input.down('jump') || G.input.down('up') || pointerDown;
        justPressed = G.input.pressed('jump') || G.input.pressed('up') || pointerJustPressed;
      }
      pointerJustPressed = false;

      if (justPressed) P.jumpBuf = 0.18;
      else if (P.jumpBuf > 0) P.jumpBuf -= dt;

      if (P.shieldT > 0) P.shieldT -= dt;

      // Horizontal advance
      const prevX = P.x;
      P.x += vx * dt;

      // Check portals
      for (const pt of level.portals) {
        if (pt.triggered) continue;
        if (P.x + CUBE_S >= pt.x && prevX <= pt.x + 60) {
          pt.triggered = true;
          G.sfx('portal');
          G.rumble(70, 0.3, 0.2);
          parts.emit(pt.x, P.y + CUBE_S / 2, { count: 22, color: ['#38bdf8', '#ffd23f', '#ff2a85'], speed: 340, life: 0.5, glow: true });
          if (pt.kind === 'mode') {
            P.mode = pt.val;
            P.grounded = false;
            P.vy = G.clamp(P.vy, -300, 300);
          } else if (pt.kind === 'grav') {
            P.grav = pt.val;
            P.grounded = false;
            P.vy *= 0.25;
          } else if (pt.kind === 'speed') {
            G.shake(5, 0.12);
          }
        }
      }

      // Check Yellow Jump Pads (center-aligned so launch beat is identical at every speed!)
      const pCx = P.x + CUBE_S / 2;
      const pFootY = P.grav > 0 ? P.y + CUBE_S : P.y;
      for (const pad of level.pads) {
        if (pad.used) continue;
        if (Math.abs(pCx - pad.x) < 34 && Math.abs(pFootY - pad.y) < 34) {
          pad.used = true;
          P.vy = -PAD_JUMP * P.grav;
          P.grounded = false;
          G.sfx('spring');
          G.rumble(60, 0.25, 0.2);
          parts.emit(pad.x, pad.y, { count: 18, color: ['#ffd23f', '#ffffff'], speed: 320, life: 0.45, glow: true });
        }
      }

      // Check Yellow Jump Orbs (buffered tap, or hold in kidMode)
      const orbTrigger = P.jumpBuf > 0 || (kidMode && hold);
      if (orbTrigger && P.mode === 'cube') {
        const pcx = P.x + CUBE_S / 2;
        const pcy = P.y + CUBE_S / 2;
        for (const o of level.orbs) {
          if (o.used) continue;
          if (G.dist(pcx, pcy, o.x, o.y) <= o.r + 48) {
            o.used = true;
            o.pulse = 1;
            P.vy = -ORB_JUMP * P.grav;
            P.grounded = false;
            P.jumpBuf = 0;
            G.sfx('doublejump');
            G.rumble(65, 0.25, 0.25);
            parts.emit(o.x, o.y, { count: 22, color: ['#ffd23f', '#fff3a6'], speed: 360, life: 0.45, glow: true });
            break;
          }
        }
      }

      // Vertical physics
      if (P.mode === 'cube') {
        if (P.grounded && (hold || P.jumpBuf > 0)) {
          P.vy = -CUBE_JUMP * P.grav;
          P.grounded = false;
          P.jumpBuf = 0;
          G.sfx('jump');
          parts.emit(P.x + CUBE_S / 2, P.grav > 0 ? P.y + CUBE_S : P.y, {
            count: 8,
            color: ['#7dd3fc', '#ffffff'],
            speed: 190,
            life: 0.3
          });
        }
        P.vy = G.clamp(P.vy + CUBE_G * P.grav * dt, -MAX_FALL, MAX_FALL);
        const prevY = P.y;
        P.y += P.vy * dt;
        P.grounded = false;

        // Floor & Ceiling bounds
        if (P.grav > 0) {
          if (P.y + CUBE_S >= FLOOR_Y) {
            P.y = FLOOR_Y - CUBE_S;
            P.vy = 0;
            P.grounded = true;
          }
          if (P.y < CEIL_Y) {
            P.y = CEIL_Y;
            P.vy = Math.max(0, P.vy);
          }
        } else {
          if (P.y <= CEIL_Y) {
            P.y = CEIL_Y;
            P.vy = 0;
            P.grounded = true;
          }
          if (P.y + CUBE_S > FLOOR_Y) {
            P.y = FLOOR_Y - CUBE_S;
            P.vy = Math.min(0, P.vy);
          }
        }

        // Solid Block collisions (safe top/bottom landing, deadly head-on wall hit)
        for (const bl of level.blocks) {
          if (P.x + CUBE_S - 10 <= bl.x || P.x + 10 >= bl.x + bl.w) continue;
          if (P.y + CUBE_S > bl.y && P.y < bl.y + bl.h) {
            if (P.grav > 0 && prevY + CUBE_S <= bl.y + 22 && P.vy >= 0) {
              P.y = bl.y - CUBE_S;
              P.vy = 0;
              P.grounded = true;
            } else if (P.grav < 0 && prevY >= bl.y + bl.h - 22 && P.vy <= 0) {
              P.y = bl.y + bl.h;
              P.vy = 0;
              P.grounded = true;
            } else if (P.grav > 0 && prevY >= bl.y + bl.h - 20 && P.vy < 0) {
              P.y = bl.y + bl.h;
              P.vy = 0;
            } else if (P.grav < 0 && prevY + CUBE_S <= bl.y + 20 && P.vy > 0) {
              P.y = bl.y - CUBE_S;
              P.vy = 0;
            } else {
              if (kidMode && P.shieldT > 0) continue;
              killPlayer();
              if (!kidMode) return;
            }
          }
        }

        // Crisp 90-degree cube rotation
        if (!P.grounded) {
          P.angle += 6.9 * P.grav * dt;
        } else {
          const snap = Math.round(P.angle / (Math.PI / 2)) * (Math.PI / 2);
          P.angle = G.lerp(P.angle, snap, Math.min(1, dt * 24));
        }
      } else {
        // SLEIGH-SHIP MODE
        const acc = hold ? -SHIP_THRUST * P.grav : SHIP_GRAV * P.grav;
        P.vy = G.clamp(P.vy + acc * dt, -SHIP_MAX_VY, SHIP_MAX_VY);
        P.y += P.vy * dt;
        P.grounded = false;

        if (P.y < CEIL_Y) { P.y = CEIL_Y; P.vy = Math.max(0, P.vy); }
        if (P.y + 48 > FLOOR_Y) { P.y = FLOOR_Y - 48; P.vy = Math.min(0, P.vy); }

        P.angle = G.lerp(P.angle, G.clamp(P.vy / 880, -0.52, 0.52), Math.min(1, dt * 14));

        // Solid block collisions in Ship mode (glancing floor/roof slide is forgiving, head-on kills)
        const sRect = { x: P.x + 12, y: P.y + 6, w: 46, h: 36 };
        for (const bl of level.blocks) {
          if (G.aabb(sRect, bl)) {
            if (kidMode && P.shieldT > 0) continue;
            killPlayer();
            if (!kidMode) return;
          }
        }
      }

      // Trail
      P.trail.push({ x: P.x + CUBE_S / 2, y: P.y + (P.mode === 'ship' ? 24 : CUBE_S / 2), a: 1 });
      if (P.trail.length > 26) P.trail.shift();
      for (const tr of P.trail) tr.a -= dt * 2.8;

      // Hazard checks (skipped while Super Easy rainbow shield is active!)
      const hurtRect = P.mode === 'ship'
        ? { x: P.x + 14, y: P.y + 8, w: 42, h: 32 }
        : { x: P.x + 11, y: P.y + 11, w: CUBE_S - 22, h: CUBE_S - 22 };

      if (P.shieldT <= 0) {
        // Spikes (forgiving inner triangle hitbox)
        for (const sp of level.spikes) {
          if (Math.abs(sp.x - P.x) > 120) continue;
          const spRect = {
            x: sp.x - 14,
            y: sp.side === 'floor' ? sp.y - 42 : sp.y,
            w: 28,
            h: 42
          };
          if (G.aabb(hurtRect, spRect)) {
            killPlayer();
            return;
          }
        }

        // Spinning Sawblades
        const pcx = hurtRect.x + hurtRect.w / 2;
        const pcy = hurtRect.y + hurtRect.h / 2;
        for (const sw of level.saws) {
          if (Math.abs(sw.x - pcx) > sw.r + 80) continue;
          if (G.dist(pcx, pcy, sw.x, sw.y) < sw.r * 0.68 + 18) {
            killPlayer();
            return;
          }
        }

        // Mega Circe Boss Lasers & Hairballs
        if (bossActive && !bossExploded) {
          for (const l of level.bossLasers) {
            if (beat >= l.fireBeat && !l.sfxPlayed) {
              l.sfxPlayed = true;
              G.sfx('laser');
              G.shake(7, 0.18);
              G.rumble(110, 0.35, 0.4);
            }
            if (beat >= l.fireBeat && beat <= l.endBeat) {
              for (const ln of l.lanes) {
                const ly = BOSS_LANES[ln];
                if (pcy > ly - 54 && pcy < ly + 54) {
                  killPlayer();
                  return;
                }
              }
            }
          }
          for (const bo of level.bossOrbs) {
            if (!bo.active) continue;
            if (G.dist(PLAYER_SCREEN_X + CUBE_S / 2, pcy, bo.x, bo.y) < bo.r * 0.68 + 18) {
              killPlayer();
              return;
            }
          }
        }
      } else {
        // Still fire laser SFX during shield
        for (const l of level.bossLasers) {
          if (beat >= l.fireBeat && !l.sfxPlayed) {
            l.sfxPlayed = true;
            G.sfx('laser');
          }
        }
      }

      // Update Boss Hairballs
      if (bossActive && !bossExploded) {
        for (const bo of level.bossOrbs) {
          if (!bo.active && beat >= bo.spawnBeat && beat < bo.spawnBeat + 0.5) {
            bo.active = true;
            bo.x = 1520;
          }
          if (bo.active) {
            bo.x -= bo.speed * dt;
            if (bo.x < -80) bo.active = false;
          }
        }
      }

      // Collectibles (Rolls, Golden Roll, Domino's Gift Card)
      const colCx = P.x + CUBE_S / 2;
      const colCy = P.y + (P.mode === 'ship' ? 24 : CUBE_S / 2);
      for (const it of level.items) {
        if (it.collected) continue;
        if (G.dist(colCx, colCy, it.x, it.y) < 62) {
          it.collected = true;
          if (it.kind === 'roll') {
            G.addRoll(1);
            parts.emit(it.x, it.y, { count: 16, color: ['#ffd23f', '#f0c27a', '#ffffff'], speed: 260, life: 0.45, glow: true });
          } else if (it.kind === 'golden') {
            G.addGolden();
            parts.emit(it.x, it.y, { count: 36, color: ['#ffd23f', '#fff3a6', '#ffffff'], speed: 420, life: 0.75, glow: true });
          } else if (it.kind === 'giftcard') {
            G.addGiftCard("DOMINO'S GIFT CARD!");
            parts.emit(it.x, it.y, { count: 32, color: ['#006491', '#e31837', '#ffffff', '#38bdf8'], speed: 380, life: 0.7, glow: true });
          }
        }
      }

      // Practice Mode auto-checkpoints every ~12 beats when safely grounded or centered in ship
      if (practice && beat >= lastAutoCpBeat + 12 && beat < TOTAL_BEATS - 6) {
        const safeCube = P.mode === 'cube' && P.grounded;
        const safeShip = P.mode === 'ship' && P.y > CEIL_Y + 120 && P.y < FLOOR_Y - 170;
        if (safeCube || safeShip) {
          lastAutoCpBeat = beat;
          placeCheckpoint(true);
        }
      }

      // Level Complete!
      if (P.x >= level.endX) {
        state = 'win';
        stateT = 0;
        G.music.stop();
        G.sfx('goal');
        G.rumble(280, 0.5, 0.7);
        parts.emit(P.x + CUBE_S / 2, P.y + CUBE_S / 2, {
          count: 80,
          color: ['#ffd23f', '#38bdf8', '#ff2a85', '#4ade80', '#ffffff'],
          speed: 620,
          gravity: 340,
          life: 1.6,
          size: 12,
          glow: true
        });
      }
    }

    return {
      enter() {
        addEventListener('pointerdown', onPointerDown);
        addEventListener('pointerup', onPointerUp);
        addEventListener('pointercancel', onPointerUp);
        spawnPlayer(false);
        startMusic();
      },
      exit() {
        removeEventListener('pointerdown', onPointerDown);
        removeEventListener('pointerup', onPointerUp);
        removeEventListener('pointercancel', onPointerUp);
        G.music.stop();
      },
      update(dt) {
        t += dt;
        parts.update(dt);
        if (sectionBanner.t > 0) sectionBanner.t -= dt;
        for (const o of level.orbs) if (o.pulse > 0) o.pulse = Math.max(0, o.pulse - dt * 3);
        for (const sf of snowFlakes) {
          sf.y += sf.vy * dt;
          sf.x -= 95 * dt;
          if (sf.y > H) sf.y = -10;
          if (sf.x < -10) sf.x = W + 10;
        }

        if (state === 'play') {
          updatePlay(dt);
        } else if (state === 'dead') {
          stateT += dt;
          if (stateT >= 0.72 && !diff.restartWorldOnDeath) {
            spawnPlayer(practice && checkpoints.length > 0);
            if (!practice) startMusic();
          }
        } else if (state === 'win') {
          stateT += dt;
          if (Math.random() < 0.4) {
            parts.emit(P.x + G.rand(-400, 900), CEIL_Y, {
              count: 2,
              color: ['#ffd23f', '#38bdf8', '#ff2a85', '#4ade80'],
              speed: 180,
              angle: Math.PI / 2,
              spread: 0.7,
              gravity: 160,
              life: 2.5,
              size: 10,
              shrink: false
            });
          }
          if (stateT >= 1.9) {
            state = 'done';
            G.completeWorld();
          }
        }
      },

      draw(c) {
        const beat = level.map.xToBeat(P.x);
        const beatPhase = ((beat % 1) + 1) % 1;
        const beatPulse = Math.pow(1 - beatPhase, 3);
        const sec = getSectionBlend(beat);
        const camX = P.x - PLAYER_SCREEN_X;

        // 1. Dynamic section gradient sky
        const bg = c.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, sec.bgTop);
        bg.addColorStop(1, sec.bgBot);
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);

        // Beat-reactive ambient pulse
        G.glow(c, W * 0.5, H * 0.5, 680 + beatPulse * 140, sec.accent, 0.08 + beatPulse * 0.08);

        // 2. Section-specific rich HD backgrounds!
        // Section 1: Orion Highway (Milky Way + Orion Constellation pulsing to the beat!)
        if (beat < 58) {
          const a = beat > 52 ? G.clamp((58 - beat) / 6, 0, 1) : 1;
          G.drawSpaceSky(c, t, {
            alpha: a * (0.78 + beatPulse * 0.22),
            ox: 1180 - (camX * 0.03) % 360,
            oy: 340,
            scale: 1.25 + beatPulse * 0.05,
            showLines: true
          });
        }

        // Section 2: Penguin Slide (icy aurora + neon hills + background penguin silhouettes!)
        if (beat >= 50 && beat < 106) {
          const a = beat < 54 ? (beat - 50) / 4 : (beat > 100 ? (106 - beat) / 6 : 1);
          c.save();
          c.globalAlpha = G.clamp(a, 0, 1);
          // Icy neon hills
          c.fillStyle = 'rgba(14, 74, 110, 0.45)';
          c.beginPath();
          c.moveTo(0, FLOOR_Y);
          for (let sx = 0; sx <= W + 160; sx += 160) {
            const wx = sx + camX * 0.18;
            c.lineTo(sx, 680 + Math.sin(wx * 0.004) * 75 + Math.cos(wx * 0.009) * 30);
          }
          c.lineTo(W, FLOOR_Y);
          c.closePath();
          c.fill();

          // Background penguin silhouettes cheering & sliding!
          for (let i = 0; i < 6; i++) {
            const px = ((i * 380 - camX * 0.24) % (W + 240) + (W + 240)) % (W + 240) - 120;
            const py = FLOOR_Y - 12 - Math.abs(Math.sin(beat * Math.PI + i)) * 22;
            G.drawPenguin(c, px, py, { scale: 5.5, t: t + i * 0.7, cheer: true, facing: i % 2 ? 1 : -1 });
          }

          // Neon snowflakes
          c.fillStyle = '#a5f3fc';
          for (const sf of snowFlakes) {
            c.globalAlpha = G.clamp(a, 0, 1) * 0.55;
            c.fillRect(Math.round(sf.x), Math.round(sf.y), sf.s, sf.s);
          }
          c.restore();
        }

        // Section 3: Pizza Drop (Domino's Gift Card & Pizza Slice neon signs!)
        if (beat >= 98 && beat < 160) {
          const a = beat < 102 ? (beat - 98) / 4 : (beat > 154 ? (160 - beat) / 6 : 1);
          c.save();
          c.globalAlpha = G.clamp(a, 0, 1);
          for (let i = 0; i < 4; i++) {
            const sx = ((i * 560 - camX * 0.22) % (W + 320) + (W + 320)) % (W + 320) - 160;
            const sy = 330 + (i % 2) * 140;
            // Neon sign frame
            const col = i % 2 === 0 ? '#e31837' : '#0092d6';
            G.glow(c, sx, sy, 130 + beatPulse * 35, col, 0.22 + beatPulse * 0.12);
            c.strokeStyle = col;
            c.lineWidth = 4;
            c.strokeRect(sx - 96, sy - 64, 192, 128);
            if (i % 2 === 0) G.drawPizza(c, sx, sy, { scale: 6.5, t: t + i });
            else G.drawGiftCard(c, sx, sy, { scale: 6.5, t: t + i });
          }
          c.restore();
        }

        // Section 4: Mega Circe Boss Arena (pulsing audio equalizer bars!)
        if (beat >= 152) {
          const a = G.clamp((beat - 152) / 4, 0, 1);
          c.save();
          c.globalAlpha = a * 0.28;
          for (let i = 0; i < 24; i++) {
            const bh = 60 + Math.abs(Math.sin(beat * 1.8 + i * 0.55)) * (220 + beatPulse * 140);
            c.fillStyle = i % 2 === 0 ? '#ff2a85' : '#ffd23f';
            c.fillRect(i * 80 + 10, FLOOR_Y - bh, 56, bh);
          }
          c.restore();
        }

        // Parallax starfield + scrolling neon grid
        c.fillStyle = 'rgba(255,255,255,0.45)';
        for (const st of bgStars) {
          const sx = ((st.x - camX * st.sp) % W + W) % W;
          c.fillRect(Math.round(sx), Math.round(st.y), st.s, st.s);
        }
        c.strokeStyle = sec.grid;
        c.lineWidth = 2;
        const gridSp = 120;
        const gxOff = -((camX * 0.35) % gridSp);
        c.beginPath();
        for (let gx = gxOff; gx < W; gx += gridSp) {
          c.moveTo(gx, CEIL_Y);
          c.lineTo(gx, FLOOR_Y);
        }
        for (let gy = CEIL_Y; gy <= FLOOR_Y; gy += gridSp) {
          c.moveTo(0, gy);
          c.lineTo(W, gy);
        }
        c.stroke();

        // 3. Ceiling & Floor neon tracks
        c.fillStyle = sec.ground;
        c.fillRect(0, 0, W, CEIL_Y);
        c.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
        // Neon trim lines pulsing to beat
        c.fillStyle = sec.accent;
        c.fillRect(0, CEIL_Y - 6, W, 6);
        c.fillRect(0, FLOOR_Y, W, 6);
        G.glow(c, W / 2, FLOOR_Y, 120, sec.accent, 0.14 + beatPulse * 0.1);

        // Floor tile ticks
        c.strokeStyle = 'rgba(255,255,255,0.12)';
        c.lineWidth = 2;
        const tickOff = -(camX % TILE);
        c.beginPath();
        for (let tx = tickOff; tx < W; tx += TILE) {
          c.moveTo(tx, FLOOR_Y);
          c.lineTo(tx, H);
          c.moveTo(tx, 0);
          c.lineTo(tx, CEIL_Y);
        }
        c.stroke();

        // 4. WORLD-SPACE ELEMENTS
        c.save();
        c.translate(-Math.round(camX), 0);

        // World-space "ATTEMPT N" text right at start (classic Geometry Dash!)
        const attX = level.map.beatToX(2.4);
        if (attX > camX - 500 && attX < camX + W + 200) {
          G.text('ATTEMPT ' + attempt, attX, 410, { size: 54, align: 'center', color: '#ffffff', shadowColor: sec.accent });
          G.text('TAP / HOLD ' + G.btn('jump').toUpperCase() + ' TO JUMP!', attX, 495, { size: 20, align: 'center', color: '#7dd3fc' });
        }

        // Practice checkpoints (glowing green diamonds)
        for (const cp of checkpoints) {
          if (cp.x < camX - 100 || cp.x > camX + W + 100) continue;
          G.glow(c, cp.x, cp.y + 30, 48, '#4ade80', 0.42);
          c.fillStyle = '#4ade80';
          c.beginPath();
          c.moveTo(cp.x, cp.y + 6);
          c.lineTo(cp.x + 18, cp.y + 30);
          c.lineTo(cp.x, cp.y + 54);
          c.lineTo(cp.x - 18, cp.y + 30);
          c.closePath();
          c.fill();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.stroke();
        }

        // Solid Neon Blocks
        for (const bl of level.blocks) {
          if (bl.x + bl.w < camX - 80 || bl.x > camX + W + 80) continue;
          const borderCol = bl.style === 'ice' ? '#22d3ee' : bl.style === 'pizza' ? '#e31837' : '#38bdf8';
          const fillCol = bl.style === 'ice' ? '#082f49' : bl.style === 'pizza' ? '#1e1030' : '#0f172a';
          c.fillStyle = fillCol;
          c.fillRect(bl.x, bl.y, bl.w, bl.h);
          // Inner neon grid pattern
          c.strokeStyle = 'rgba(255,255,255,0.10)';
          c.lineWidth = 2;
          for (let gx = bl.x + TILE; gx < bl.x + bl.w; gx += TILE) {
            c.beginPath(); c.moveTo(gx, bl.y); c.lineTo(gx, bl.y + bl.h); c.stroke();
          }
          c.strokeStyle = borderCol;
          c.lineWidth = 5;
          c.strokeRect(bl.x + 2, bl.y + 2, bl.w - 4, bl.h - 4);
          // Top neon highlight
          c.fillStyle = '#ffffff';
          c.globalAlpha = 0.25;
          c.fillRect(bl.x + 4, bl.y + 4, bl.w - 8, 6);
          c.globalAlpha = 1;

          // "SIDEPIECE WAS HERE" graffiti block!
          if (bl.graffiti) {
            G.glow(c, bl.x + bl.w / 2, bl.y + bl.h / 2, 160, '#f97316', 0.22);
            G.text(bl.graffiti, bl.x + bl.w / 2, bl.y + bl.h / 2 - 14, {
              size: 24,
              align: 'center',
              color: '#ffd23f',
              shadowColor: '#e31837'
            });
          }
        }

        // Neon Spikes
        for (const sp of level.spikes) {
          if (sp.x < camX - 100 || sp.x > camX + W + 100) continue;
          const hw = sp.w / 2;
          const tipY = sp.side === 'floor' ? sp.y - sp.h : sp.y + sp.h;
          c.fillStyle = '#090d1f';
          c.strokeStyle = '#ff4d6d';
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(sp.x - hw, sp.y);
          c.lineTo(sp.x, tipY);
          c.lineTo(sp.x + hw, sp.y);
          c.closePath();
          c.fill();
          c.stroke();
          // Inner glow triangle
          c.fillStyle = 'rgba(255,77,109,0.28)';
          c.beginPath();
          c.moveTo(sp.x - hw * 0.5, sp.y + (sp.side === 'floor' ? -4 : 4));
          c.lineTo(sp.x, sp.side === 'floor' ? tipY + 18 : tipY - 18);
          c.lineTo(sp.x + hw * 0.5, sp.y + (sp.side === 'floor' ? -4 : 4));
          c.closePath();
          c.fill();
        }

        // Spinning Sawblades
        for (const sw of level.saws) {
          if (sw.x + sw.r < camX - 100 || sw.x - sw.r > camX + W + 100) continue;
          c.save();
          c.translate(sw.x, sw.y);
          c.rotate(t * 5.2 + sw.phase);
          G.glow(c, 0, 0, sw.r * 1.4, '#ff2a85', 0.28);
          c.fillStyle = '#1e1b2e';
          c.strokeStyle = '#ff55b8';
          c.lineWidth = 4;
          const teeth = 12;
          c.beginPath();
          for (let i = 0; i < teeth * 2; i++) {
            const a = (i / (teeth * 2)) * Math.PI * 2;
            const rr = i % 2 === 0 ? sw.r : sw.r * 0.74;
            if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          c.closePath();
          c.fill();
          c.stroke();
          c.fillStyle = '#ffd23f';
          c.beginPath();
          c.arc(0, 0, sw.r * 0.22, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }

        // Yellow Jump Pads
        for (const pad of level.pads) {
          if (pad.x < camX - 100 || pad.x > camX + W + 100) continue;
          const py = pad.side === 'floor' ? pad.y - 12 : pad.y + 12;
          G.glow(c, pad.x, py, 56, '#ffd23f', 0.45 + beatPulse * 0.2);
          c.fillStyle = '#ffd23f';
          c.beginPath();
          c.ellipse(pad.x, pad.y, pad.w / 2, 16, 0, pad.side === 'floor' ? Math.PI : 0, pad.side === 'floor' ? Math.PI * 2 : Math.PI);
          c.fill();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.stroke();
        }

        // Yellow Jump Orbs
        for (const o of level.orbs) {
          if (o.x < camX - 100 || o.x > camX + W + 100) continue;
          const rr = o.r + beatPulse * 6 + o.pulse * 18;
          G.glow(c, o.x, o.y, rr * 1.9, '#ffd23f', 0.45);
          c.strokeStyle = '#ffffff';
          c.lineWidth = 4;
          c.beginPath();
          c.arc(o.x, o.y, rr, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = o.used ? 'rgba(255,210,63,0.35)' : '#ffd23f';
          c.beginPath();
          c.arc(o.x, o.y, o.r * 0.66, 0, Math.PI * 2);
          c.fill();
        }

        // Mode / Gravity / Speed Portals
        for (const pt of level.portals) {
          if (pt.x < camX - 140 || pt.x > camX + W + 140) continue;
          const pCol =
            pt.kind === 'mode' ? (pt.val === 'ship' ? '#ff2a85' : '#4ade80')
              : pt.kind === 'grav' ? (pt.val < 0 ? '#ffd23f' : '#38bdf8')
                : '#f97316';
          const cy = (pt.yTop + pt.yBot) / 2;
          const rh = (pt.yBot - pt.yTop) / 2;
          G.glow(c, pt.x, cy, 120, pCol, 0.28 + beatPulse * 0.1);
          c.strokeStyle = pCol;
          c.lineWidth = 8;
          c.beginPath();
          c.ellipse(pt.x, cy, 26, Math.min(rh, 170), 0, 0, Math.PI * 2);
          c.stroke();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(pt.x, cy, 14, Math.min(rh - 16, 154), 0, 0, Math.PI * 2);
          c.stroke();

          const lbl =
            pt.kind === 'mode' ? (pt.val === 'ship' ? 'SHIP' : 'CUBE')
              : pt.kind === 'grav' ? (pt.val < 0 ? 'FLIP UP' : 'NORMAL')
                : (pt.val > 1.05 ? 'FAST >>' : '1x');
          G.text(lbl, pt.x, cy - 196, { size: 15, align: 'center', color: pCol });
        }

        // Collectibles (Rolls, Golden Roll, Domino's Gift Card)
        for (const it of level.items) {
          if (it.collected || it.x < camX - 100 || it.x > camX + W + 100) continue;
          if (it.kind === 'roll') G.drawRoll(c, it.x, it.y, { scale: 5, t });
          else if (it.kind === 'golden') G.drawRoll(c, it.x, it.y, { scale: 5.5, golden: true, t });
          else if (it.kind === 'giftcard') G.drawGiftCard(c, it.x, it.y, { scale: 5.2, t });
        }

        // Finish Portal at Beat 200
        if (level.endX > camX - 200 && level.endX < camX + W + 200) {
          G.glow(c, level.endX, 500, 260, '#ffd23f', 0.45 + beatPulse * 0.2);
          c.fillStyle = 'rgba(255,210,63,0.22)';
          c.fillRect(level.endX - 24, CEIL_Y, 48, FLOOR_Y - CEIL_Y);
          c.strokeStyle = '#ffd23f';
          c.lineWidth = 8;
          c.strokeRect(level.endX - 24, CEIL_Y, 48, FLOOR_Y - CEIL_Y);
          G.text('FINISH!', level.endX, 460, { size: 28, align: 'center', color: '#ffd23f' });
        }

        // Player neon trail
        for (let i = 1; i < P.trail.length; i++) {
          const a = P.trail[i - 1], b = P.trail[i];
          if (b.a <= 0) continue;
          c.strokeStyle = P.mode === 'ship' ? '#ffd23f' : '#38bdf8';
          c.globalAlpha = Math.max(0, b.a * 0.55);
          c.lineWidth = 10 * b.a;
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.stroke();
        }
        c.globalAlpha = 1;

        // Player (Cube or Sleigh-Ship)
        if (state !== 'dead') {
          if (P.mode === 'cube') {
            drawRyanCube(c, P.x + CUBE_S / 2, P.y + CUBE_S / 2, P.angle, P.shieldT, t);
          } else {
            const holdVis = G.input.down('jump') || G.input.down('up') || pointerDown;
            drawSleighShip(c, P.x + CUBE_S / 2, P.y + 24, P.angle, P.grav, holdVis, P.shieldT, t);
          }
        }

        // World-space particles
        parts.draw(c, 0, 0);
        c.restore();

        // 5. SCREEN-SPACE MEGA CIRCE BOSS & LASERS!
        if (bossActive) {
          const slide = G.clamp((beat - 156) / 3, 0, 1);
          const bossX = G.lerp(W + 260, 1630, 1 - Math.pow(1 - slide, 3));
          const bossY = 500 + Math.sin(beat * Math.PI * 0.5) * 42;

          let anyCharging = false;
          let anyFiring = false;

          if (!bossExploded) {
            for (const l of level.bossLasers) {
              if (beat >= l.warnBeat && beat < l.fireBeat) {
                anyCharging = true;
                const flash = Math.sin(t * 28) > 0;
                for (const ln of l.lanes) {
                  const ly = BOSS_LANES[ln];
                  c.save();
                  c.fillStyle = flash ? 'rgba(255,42,85,0.22)' : 'rgba(255,210,63,0.14)';
                  c.fillRect(0, ly - 58, bossX - 110, 116);
                  c.strokeStyle = flash ? '#ff2a55' : '#ffd23f';
                  c.lineWidth = 4;
                  c.setLineDash([28, 18]);
                  c.beginPath();
                  c.moveTo(0, ly);
                  c.lineTo(bossX - 110, ly);
                  c.stroke();
                  c.restore();
                  G.text('!', 120, ly - 24, { size: 42, align: 'center', color: flash ? '#ff2a55' : '#ffd23f' });
                }
              } else if (beat >= l.fireBeat && beat <= l.endBeat) {
                anyFiring = true;
                for (const ln of l.lanes) {
                  const ly = BOSS_LANES[ln];
                  G.glow(c, W * 0.45, ly, 160, '#ff2a85', 0.35);
                  c.fillStyle = '#ff2a85';
                  c.fillRect(0, ly - 64, bossX - 80, 128);
                  c.fillStyle = '#ff8ad8';
                  c.fillRect(0, ly - 40, bossX - 80, 80);
                  c.fillStyle = '#ffffff';
                  c.fillRect(0, ly - 18, bossX - 80, 36);
                }
              }
            }

            // Glowing hairball / fireball orbs
            for (const bo of level.bossOrbs) {
              if (!bo.active) continue;
              G.glow(c, bo.x, bo.y, bo.r * 2.4, '#ff6b35', 0.55);
              c.fillStyle = '#ff4d6d';
              c.beginPath();
              c.arc(bo.x, bo.y, bo.r, 0, Math.PI * 2);
              c.fill();
              c.fillStyle = '#ffd23f';
              c.beginPath();
              c.arc(bo.x - 4, bo.y - 4, bo.r * 0.55, 0, Math.PI * 2);
              c.fill();
              c.strokeStyle = '#ffffff';
              c.lineWidth = 3;
              c.beginPath();
              c.arc(bo.x, bo.y, bo.r, 0, Math.PI * 2);
              c.stroke();
            }
          }

          drawMegaCirce(c, bossX, bossY, beatPhase, anyCharging, anyFiring, bossDefeatedT, t);
        }
      },

      // ------------------------------------------------------------ HD GEOMETRY DASH UI
      drawUI(c) {
        const pct = G.clamp(Math.floor((P.x / level.endX) * 100), 0, 100);
        const beat = level.map.xToBeat(P.x);

        // Top glowing progress bar + percentage
        const barW = 760, barH = 22, barX = (W - barW) / 2, barY = 26;
        c.fillStyle = 'rgba(0,0,0,0.62)';
        c.fillRect(barX - 4, barY - 4, barW + 8, barH + 8);
        const fillW = Math.round((barW * pct) / 100);
        const barCol = practice ? '#4ade80' : (bossActive ? '#ff2a85' : '#38bdf8');
        if (fillW > 0) {
          c.fillStyle = barCol;
          c.fillRect(barX, barY, fillW, barH);
          G.glow(c, barX + fillW, barY + barH / 2, 34, barCol, 0.5);
        }
        c.strokeStyle = 'rgba(255,255,255,0.65)';
        c.lineWidth = 3;
        c.strokeRect(barX - 2, barY - 2, barW + 4, barH + 4);
        G.text(pct + '%', barX + barW + 20, barY - 1, { size: 22, color: '#ffffff' });

        // Top-left: Rolls, Gift Cards, Golden Roll
        c.fillStyle = 'rgba(0,0,0,0.54)';
        c.fillRect(20, 16, 420, 60);
        c.strokeStyle = 'rgba(255,255,255,0.18)';
        c.lineWidth = 2;
        c.strokeRect(20, 16, 420, 60);
        G.drawRoll(c, 56, 46, { scale: 4, t });
        G.text('x' + (G.state.rolls + G.world.rolls), 92, 34, { size: 20, color: '#ffe9b0' });
        G.drawGiftCard(c, 214, 46, { scale: 3.4, t });
        G.text('x' + ((G.state.giftCards || 0) + (G.world.giftCards || 0)), 250, 34, { size: 20, color: '#7dd3fc' });
        if (G.world.golden) G.drawRoll(c, 392, 46, { scale: 3.2, golden: true, t });

        // Top-right: Difficulty & Practice Badge
        const d = G.diff();
        G.text(d.label.toUpperCase(), W - 28, 22, { size: 18, color: d.color, align: 'right' });
        if (practice) {
          G.text('PRACTICE MODE', W - 28, 50, { size: 14, color: '#4ade80', align: 'right' });
        } else if (!d.restartWorldOnDeath) {
          G.text(G.btn('action') + ': Practice', W - 28, 50, { size: 12, color: '#9aa4d4', align: 'right' });
        }
        if (kidMode) {
          G.text('RAINBOW SHIELD ON', W - 28, 72, { size: 12, color: '#ff8ad8', align: 'right' });
        }

        // Boss HP bar during Mega Circe finale
        if (bossActive && !bossExploded) {
          const hp = G.clamp(1 - (beat - 158) / (196 - 158), 0, 1);
          const bw = 520, bx = W / 2 - bw / 2, by = 72;
          G.text('MEGA CIRCE (9 LB CHONK)', W / 2, by - 4, { size: 15, align: 'center', color: '#ff8ad8' });
          c.fillStyle = 'rgba(0,0,0,0.65)';
          c.fillRect(bx, by + 20, bw, 16);
          c.fillStyle = '#ff2a85';
          c.fillRect(bx, by + 20, Math.round(bw * hp), 16);
          c.strokeStyle = '#ffd23f';
          c.lineWidth = 2;
          c.strokeRect(bx, by + 20, bw, 16);
        }

        // Section title banner
        if (sectionBanner.t > 0 && state === 'play') {
          const a = Math.min(1, sectionBanner.t * 1.6);
          G.text(sectionBanner.text, W / 2, 160, { size: 38, align: 'center', color: '#ffffff', alpha: a });
          G.text(sectionBanner.sub, W / 2, 212, { size: 16, align: 'center', color: '#ffd23f', alpha: a });
        }

        // Super Easy Kid-Mode: upcoming hazard prompt + bouncing golden arrow + bottom step guide
        if (kidMode && state === 'play') {
          const camX = P.x - PLAYER_SCREEN_X;
          const ppb = level.map.ppbAt(beat);
          let hazX = null, hazY = null, hazPrompt = '';

          if (P.mode === 'cube') {
            // Look ahead for upcoming spikes, blocking walls, or yellow jump orbs
            let bestDx = Infinity;
            for (const sp of level.spikes) {
              const sameSide = (P.grav > 0 && sp.side === 'floor') || (P.grav < 0 && sp.side === 'ceil');
              if (!sameSide) continue;
              const dx = sp.x - (P.x + CUBE_S / 2);
              if (dx > 12 && dx < ppb * 1.5 && dx < bestDx) {
                bestDx = dx;
                hazX = sp.x;
                hazY = sp.side === 'floor' ? sp.y - 68 : sp.y + 130;
                hazPrompt = 'TAP / PRESS ' + G.btn('jump').toUpperCase() + ' TO JUMP!';
              }
            }
            for (const bl of level.blocks) {
              const dx = bl.x - (P.x + CUBE_S);
              if (dx > 12 && dx < ppb * 1.4 && dx < bestDx) {
                if (P.y + CUBE_S > bl.y + 8 && P.y < bl.y + bl.h - 8) {
                  bestDx = dx;
                  hazX = bl.x + 32;
                  hazY = bl.y - 12;
                  hazPrompt = 'TAP / PRESS ' + G.btn('jump').toUpperCase() + ' TO JUMP!';
                }
              }
            }
            for (const o of level.orbs) {
              if (o.used) continue;
              const dx = o.x - (P.x + CUBE_S / 2);
              if (dx > -16 && dx < ppb * 1.15 && dx < bestDx) {
                bestDx = dx;
                hazX = o.x;
                hazY = o.y - 24;
                hazPrompt = 'TAP / PRESS ' + G.btn('jump').toUpperCase() + ' TO JUMP!';
              }
            }
          } else {
            // Ship mode: warn before sawblades or Mega Circe laser lanes
            let bestDx = Infinity;
            for (const sw of level.saws) {
              const dx = sw.x - (P.x + CUBE_S / 2);
              if (dx > 10 && dx < ppb * 1.6 && dx < bestDx) {
                bestDx = dx;
                hazX = sw.x;
                hazY = sw.y - sw.r - 12;
                hazPrompt = 'HOLD / RELEASE ' + G.btn('jump').toUpperCase() + ' TO FLY!';
              }
            }
            if (bossActive && !bossExploded && hazX == null) {
              for (const l of level.bossLasers) {
                if (beat >= l.warnBeat - 0.2 && beat <= l.endBeat) {
                  const blocked = [false, false, false];
                  for (const ln of l.lanes) blocked[ln] = true;
                  for (let ln = 0; ln < 3; ln++) {
                    if (!blocked[ln]) {
                      hazX = camX + PLAYER_SCREEN_X + 180;
                      hazY = BOSS_LANES[ln];
                      hazPrompt = 'FLY TO THE SAFE LANE!';
                      break;
                    }
                  }
                  break;
                }
              }
            }
          }

          if (hazPrompt) {
            const pulse = 0.8 + 0.2 * Math.sin(t * 11);
            const bw = Math.min(980, G.measure(hazPrompt, 26) + 90);
            const bx = Math.round(W / 2 - bw / 2);
            const by = sectionBanner.t > 0 ? 256 : 190;
            c.save();
            c.globalAlpha = pulse;
            c.fillStyle = 'rgba(20, 10, 42, 0.88)';
            c.fillRect(bx, by, bw, 62);
            c.strokeStyle = '#ffd23f';
            c.lineWidth = 4;
            c.strokeRect(bx, by, bw, 62);
            G.text(hazPrompt, W / 2, by + 18, { size: 26, align: 'center', color: '#ffd23f', ctx: c });
            c.restore();
          }

          G.drawKidGuide(
            c,
            'Press ' + G.btn('jump') + ' (or tap screen!) to jump & fly past Mega Circe!',
            hazX,
            hazY,
            camX,
            0
          );
        }

        // Victory overlay
        if (state === 'win' || state === 'done') {
          c.fillStyle = 'rgba(0,0,0,0.45)';
          c.fillRect(0, 340, W, 280);
          G.glow(c, W / 2, 460, 340, '#ffd23f', 0.3);
          G.text('LEVEL COMPLETE!', W / 2, 395, { size: 68, align: 'center', color: '#ffd23f', shadowColor: '#7a3b00' });
          G.text('MEGA CIRCE VANQUISHED  •  ATTEMPT ' + attempt, W / 2, 505, { size: 22, align: 'center', color: '#ffffff' });
        }
      }
    };
  }

  G.registerWorld({
    index: 3,
    id: 'rollmadness',
    name: 'Roll Madness',
    subtitle: 'One button. Zero mercy. Watch out for Mega Circe.',
    color: '#0a0e2e',
    hud: false,
    controls: () => [
      G.btn('jump') + ' / Tap Anywhere: Jump (Cube) & Fly Up (Ship)',
      'Hold to repeat cube jumps or soar in Sleigh-Ship mode',
      'Tap mid-air on Yellow Orbs to bounce!',
      G.btn('action') + ': Toggle Practice Mode (auto-checkpoints)'
    ],
    create
  });
})();
