// =====================================================================
//  WORLD 3 HD: HOLLOW DEPTHS (1920x1080)
//  Hollow Knight HD homage — Nail combat, Pogo, Mothwing Dash, Focus Heal,
//  Mom's Shop (Domino's Gift Card -> Hot Pizza Long Nail), Chocolate Ice Cream,
//  Circe & Aspen Benches, Penguin cameo, Mini-Boss "The Stale Knight",
//  Final Boss "The Frost Weaver".
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const I = G.input;

  // ------------------------------------------------------------ MUSIC
  G.music.define('depths_cavern', {
    bpm: 76, div: 4,
    channels: [
      {
        wave: 'triangle', vol: 0.085,
        notes:
          'A4 . C5 . E5 . A5 . G5 . E5 . C5 . B4 . ' +
          'A4 . C5 . E5 . F5 . E5 . D5 . C5 . B4 . ' +
          'F4 . A4 . C5 . F5 . E5 . C5 . A4 . G4 . ' +
          'E4 . G#4 . B4 . E5 . D5 . B4 . G#4 . E4 .'
      },
      {
        wave: 'sine', vol: 0.075,
        notes:
          'A2 - - - - - - - A2 - - - G2 - - - ' +
          'F2 - - - - - - - E2 - - - - - - - ' +
          'D2 - - - - - - - F2 - - - - - - - ' +
          'E2 - - - - - - - E2 - - - G#2 - - -'
      },
      {
        wave: 'square', vol: 0.025,
        notes:
          '. . . . E6 - . . . . . . C6 - . . ' +
          '. . . . B5 - . . . . . . A5 - . . ' +
          '. . . . A5 - . . . . . . G5 - . . ' +
          '. . . . G#5 - . . . . . . E5 - . .'
      }
    ]
  });

  G.music.define('depths_boss', {
    bpm: 148, div: 4,
    channels: [
      {
        wave: 'square', vol: 0.06,
        notes:
          'A4 A4 C5 E5 A5 G5 E5 C5 D5 D5 F5 A5 G5 F5 E5 D5 ' +
          'E5 E5 G#5 B5 C6 B5 A5 G#5 A5 . E5 . C5 . B4 . ' +
          'A4 C5 E5 A5 B5 C6 B5 A5 G5 B5 D6 B5 G5 F5 E5 D5 ' +
          'F5 A5 C6 A5 E5 G#5 B5 G#5 A5 - - - . . . .'
      },
      {
        wave: 'sawtooth', vol: 0.04,
        notes:
          'A2 A2 . A2 A2 A2 . A2 D2 D2 . D2 D2 D2 . D2 ' +
          'E2 E2 . E2 E2 E2 . E2 A2 . A2 . G2 . E2 . ' +
          'F2 F2 . F2 F2 F2 . F2 G2 G2 . G2 G2 G2 . G2 ' +
          'D2 D2 . D2 E2 E2 . E2 A2 A2 E2 A2 . . . .'
      },
      {
        wave: 'noise', vol: 0.045,
        notes: 'k . h . s . h k k . h s . h s h'
      }
    ]
  });

  // ------------------------------------------------------------ CONSTANTS
  const WORLD_W = 11500;
  const WORLD_H = 1600;
  const FLOOR_Y = 1340;
  const GRAVITY = 1750;
  const MAX_FALL = 1020;

  // ------------------------------------------------------------ CACHED VISUALS
  let vignetteCanvas = null;
  let farBgCanvas = null;
  let midBgCanvas = null;

  function ensureCachedVisuals() {
    if (!vignetteCanvas) {
      vignetteCanvas = document.createElement('canvas');
      vignetteCanvas.width = W; vignetteCanvas.height = H;
      const vc = vignetteCanvas.getContext('2d');
      const g = vc.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.64);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.65, 'rgba(4,10,22,0.28)');
      g.addColorStop(1, 'rgba(2,5,12,0.78)');
      vc.fillStyle = g;
      vc.fillRect(0, 0, W, H);
    }

    if (!farBgCanvas) {
      const bw = 2400, bh = H;
      farBgCanvas = document.createElement('canvas');
      farBgCanvas.width = bw; farBgCanvas.height = bh;
      const c = farBgCanvas.getContext('2d');
      // Distant ruined gothic silhouettes
      c.fillStyle = '#0b182c';
      for (let x = 0; x < bw; x += 300) {
        c.fillRect(x, 0, 52, bh);
        // Pointed gothic arch top
        c.beginPath();
        c.moveTo(x + 52, 280);
        c.quadraticCurveTo(x + 150, 90, x + 248, 280);
        c.lineTo(x + 248, 0);
        c.lineTo(x + 52, 0);
        c.closePath();
        c.fill();
        // Distant stalactites
        c.fillStyle = '#0e2038';
        c.beginPath();
        c.moveTo(x + 90, 0); c.lineTo(x + 110, 140); c.lineTo(x + 130, 0);
        c.moveTo(x + 190, 0); c.lineTo(x + 205, 110); c.lineTo(x + 220, 0);
        c.fill();
        c.fillStyle = '#0b182c';
      }
      // Faint ruined spires in background
      c.fillStyle = '#091426';
      for (let i = 0; i < 10; i++) {
        const sx = i * 240 + 80;
        const sh = 260 + (i % 3) * 110;
        c.fillRect(sx, bh - sh, 60, sh);
        c.beginPath();
        c.moveTo(sx - 6, bh - sh);
        c.lineTo(sx + 30, bh - sh - 70);
        c.lineTo(sx + 66, bh - sh);
        c.fill();
      }
    }

    if (!midBgCanvas) {
      const bw = 2400, bh = H;
      midBgCanvas = document.createElement('canvas');
      midBgCanvas.width = bw; midBgCanvas.height = bh;
      const c = midBgCanvas.getContext('2d');
      for (let x = 0; x < bw; x += 400) {
        // Gothic stone pillars with carved ribs
        c.fillStyle = '#11243d';
        c.fillRect(x, 0, 64, bh);
        c.fillStyle = '#17304f';
        c.fillRect(x + 8, 0, 12, bh);
        c.fillRect(x + 44, 0, 10, bh);
        // Arch connecting pillars
        c.fillStyle = '#11243d';
        c.beginPath();
        c.moveTo(x + 64, 340);
        c.quadraticCurveTo(x + 200, 110, x + 336, 340);
        c.lineTo(x + 336, 0);
        c.lineTo(x + 64, 0);
        c.closePath();
        c.fill();
        // Arch trim
        c.strokeStyle = '#1d3b5e';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x + 64, 340);
        c.quadraticCurveTo(x + 200, 110, x + 336, 340);
        c.stroke();
        // Hanging iron chains
        c.strokeStyle = 'rgba(130, 175, 210, 0.18)';
        c.lineWidth = 3;
        const cx = x + 200;
        c.beginPath();
        c.moveTo(cx, 180); c.lineTo(cx, 380 + (x % 3) * 40);
        c.stroke();
      }
    }
  }

  // ------------------------------------------------------------ LEVEL BUILDER
  function buildLevel(diff) {
    // Solid platforms: { x, y, w, h, kind: 'stone'|'ice'|'bridge'|'ceiling' }
    const solids = [
      // Left & right world boundaries
      { x: -80, y: 0, w: 80, h: WORLD_H, kind: 'stone' },
      { x: WORLD_W, y: 0, w: 80, h: WORLD_H, kind: 'stone' },
      // Cavern ceiling
      { x: 0, y: 0, w: WORLD_W, h: 120, kind: 'ceiling' },

      // --- ZONE 1: Entrance & Mom's Lantern Shop (0 .. 1800) ---
      { x: 0, y: FLOOR_Y, w: 1860, h: 260, kind: 'stone' },
      // Stepped platforms up to Domino's Gift Card alcove
      { x: 1180, y: 1180, w: 200, h: 36, kind: 'stone' },
      { x: 1410, y: 1030, w: 210, h: 36, kind: 'stone' },
      { x: 1320, y: 860, w: 340, h: 40, kind: 'stone' }, // Gift Card Alcove
      // Low overhang / wall pocket for breakable Roll #3
      { x: 1620, y: 1090, w: 240, h: 40, kind: 'stone' },

      // --- ZONE 2: Fungal & Spike Cavern (1800 .. 4650) ---
      { x: 1860, y: FLOOR_Y, w: 880, h: 260, kind: 'stone' },
      { x: 2020, y: 1180, w: 220, h: 34, kind: 'bridge' },
      { x: 2340, y: 1040, w: 240, h: 34, kind: 'bridge' },
      // Spike Pogo Canyon floor (2740 .. 3600)
      { x: 2740, y: 1430, w: 860, h: 170, kind: 'stone' },
      // Floating stone pillars over Spike Canyon
      { x: 2880, y: 1220, w: 130, h: 34, kind: 'stone' },
      { x: 3140, y: 1150, w: 140, h: 34, kind: 'stone' },
      { x: 3400, y: 1220, w: 130, h: 34, kind: 'stone' },
      // Upper route to Chocolate Ice Cream secret nook
      { x: 2760, y: 970, w: 180, h: 34, kind: 'bridge' },
      { x: 3020, y: 830, w: 260, h: 38, kind: 'stone' }, // Chocolate Ice Cream nook!
      // Post-canyon landing + bench #2 area
      { x: 3600, y: FLOOR_Y, w: 1120, h: 260, kind: 'stone' },
      // Secret Golden Roll Pogo Trial (upper corridor 3660 .. 4420, behind breakable wall)
      { x: 3480, y: 1020, w: 180, h: 34, kind: 'bridge' },
      { x: 3660, y: 1060, w: 780, h: 42, kind: 'stone' }, // floor of secret wing
      { x: 3660, y: 690, w: 780, h: 42, kind: 'stone' },  // ceiling of secret wing
      { x: 4400, y: 690, w: 44, h: 412, kind: 'stone' },  // back wall of secret wing
      { x: 4230, y: 960, w: 170, h: 34, kind: 'stone' },  // Golden Roll pedestal

      // --- ZONE 3: Mini-Boss Arena — The Stale Knight (4720 .. 6240) ---
      { x: 4720, y: FLOOR_Y, w: 1520, h: 260, kind: 'stone' },
      // Optional high decorative balconies inside mini-boss arena
      { x: 4920, y: 1050, w: 160, h: 30, kind: 'bridge' },
      { x: 5840, y: 1050, w: 160, h: 30, kind: 'bridge' },

      // --- ZONE 4: Crystal & Frost Wing (6240 .. 9020) ---
      { x: 6240, y: FLOOR_Y, w: 680, h: 260, kind: 'ice' },
      { x: 6500, y: 1170, w: 200, h: 34, kind: 'ice' },
      { x: 6780, y: 1010, w: 220, h: 34, kind: 'ice' },
      // Frost Chasm with spikes at bottom (6920 .. 8260)
      { x: 6920, y: 1450, w: 1340, h: 150, kind: 'ice' },
      { x: 7060, y: 1210, w: 180, h: 34, kind: 'ice' },
      { x: 7360, y: 1090, w: 200, h: 34, kind: 'ice' },
      // Penguin's Cozy Icy Lantern Alcove!
      { x: 7640, y: 940, w: 300, h: 40, kind: 'ice' },
      { x: 7680, y: 1240, w: 180, h: 34, kind: 'ice' },
      { x: 7980, y: 1120, w: 200, h: 34, kind: 'ice' },
      // Pre-Cathedral landing + Bench #3
      { x: 8260, y: FLOOR_Y, w: 760, h: 260, kind: 'ice' },
      // Breakable wall secret roll pocket at 8380
      { x: 8300, y: 1080, w: 240, h: 36, kind: 'ice' },

      // --- ZONE 5: Final Boss Cathedral — The Frost Weaver (9020 .. 11500) ---
      { x: 9020, y: FLOOR_Y, w: 2480, h: 260, kind: 'ice' }
    ];

    // Spikes (pogo-able! 0-damage safety bounce in kidMode)
    const spikes = [
      // Spike Pogo Canyon
      { x: 2748, y: 1396, w: 844, h: 34 },
      // Secret Golden Roll Pogo Trial
      { x: 3740, y: 1026, w: 480, h: 34 },
      // Frost Chasm
      { x: 6930, y: 1416, w: 1320, h: 34 }
    ];

    // Super Easy (kidMode): Solid wooden bridges over EVERY spike pit!
    if (diff.kidMode) {
      solids.push(
        { x: 2736, y: FLOOR_Y, w: 868, h: 34, kind: 'wood_bridge' },
        { x: 3720, y: 1000, w: 520, h: 28, kind: 'wood_bridge' },
        { x: 6916, y: FLOOR_Y, w: 1348, h: 34, kind: 'wood_bridge' }
      );
    }

    // Breakable cracked walls: { x, y, w, h, hp, maxHp, broken, shakeT }
    const breakables = [
      // Zone 1 secret Roll #3
      { x: 1630, y: 1130, w: 38, h: 210, hp: 3, maxHp: 3, broken: false, shakeT: 0 },
      // Zone 2 entrance to Golden Roll Pogo Trial
      { x: 3660, y: 732, w: 42, h: 328, hp: 3, maxHp: 3, broken: false, shakeT: 0 },
      // Zone 4 frosty secret pocket
      { x: 8310, y: 1116, w: 40, h: 224, hp: 3, maxHp: 3, broken: false, shakeT: 0 }
    ];

    // Dynamic boss arena gates (become solid when active)
    const gates = {
      miniLeft:  { x: 4730, y: 800, w: 36, h: 540, closed: false, openY: 0 },
      miniRight: { x: 6180, y: 800, w: 36, h: 540, closed: true, openY: 0 },
      bossLeft:  { x: 9120, y: 740, w: 40, h: 600, closed: false, openY: 0 },
      bossRight: { x: 11260, y: 740, w: 40, h: 600, closed: true, openY: 0 }
    };

    // Benches with Circe & Aspen
    const benches = [
      { id: 0, x: 460, y: FLOOR_Y, cat1: 'circe', cat2: 'aspen', used: false },
      { id: 1, x: 4460, y: FLOOR_Y, cat1: 'aspen', cat2: 'circe', used: false },
      { id: 2, x: 8760, y: FLOOR_Y, cat1: 'circe', cat2: 'aspen', used: false }
    ];

    // Collectibles: 12 Rolls + 1 Golden Roll + 1 Domino's Gift Card + 1 Chocolate Ice Cream
    const rolls = [
      { x: 700,  y: 1270, got: false },
      { x: 1280, y: 1120, got: false },
      { x: 1750, y: 1270, got: false }, // behind breakable wall #1
      { x: 2130, y: 1120, got: false },
      { x: 2460, y: 980,  got: false },
      { x: 2945, y: 1150, got: false },
      { x: 3465, y: 1150, got: false },
      { x: 4050, y: 1270, got: false },
      { x: 6600, y: 1110, got: false },
      { x: 7150, y: 1150, got: false },
      { x: 8080, y: 1060, got: false },
      { x: 8440, y: 1270, got: false }  // behind breakable wall #3
    ];

    const goldenRoll = { x: 4315, y: 900, got: false };
    const giftCard = { x: 1490, y: 800, got: false };
    const iceCream = { x: 3150, y: 770, got: false };

    // Enemies
    const hpMult = diff.kidMode ? 0.5 : (diff.enemyMult >= 1.3 ? 1.4 : 1);
    const eHp = (base) => diff.kidMode ? 1 : Math.max(1, Math.round(base * hpMult));
    const enemies = [
      // Zone 1 guard near Gift Card
      { type: 'crawler', x: 1440, y: 860, minX: 1340, maxX: 1620, vx: 110, hp: eHp(2), maxHp: eHp(2), w: 54, h: 42, facing: 1, flash: 0, dead: false },
      // Zone 2
      { type: 'crawler', x: 2150, y: FLOOR_Y, minX: 1920, maxX: 2660, vx: 130, hp: eHp(3), maxHp: eHp(3), w: 54, h: 42, facing: 1, flash: 0, dead: false },
      { type: 'vengefly', x: 2420, y: 870, homeX: 2420, homeY: 870, vx: 0, vy: 0, hp: eHp(2), maxHp: eHp(2), w: 56, h: 46, facing: -1, flash: 0, dead: false, aggro: false },
      { type: 'aspid', x: 3210, y: 980, homeX: 3210, homeY: 980, vx: 0, vy: 0, hp: eHp(3), maxHp: eHp(3), w: 54, h: 50, facing: -1, flash: 0, dead: false, shootT: 1.5 },
      { type: 'crawler', x: 3920, y: FLOOR_Y, minX: 3650, maxX: 4300, vx: 140, hp: eHp(3), maxHp: eHp(3), w: 54, h: 42, facing: -1, flash: 0, dead: false },
      // Zone 4
      { type: 'crawler', x: 6460, y: FLOOR_Y, minX: 6280, maxX: 6860, vx: 140, hp: eHp(3), maxHp: eHp(3), w: 54, h: 42, facing: 1, flash: 0, dead: false },
      { type: 'vengefly', x: 7180, y: 960, homeX: 7180, homeY: 960, vx: 0, vy: 0, hp: eHp(2), maxHp: eHp(2), w: 56, h: 46, facing: -1, flash: 0, dead: false, aggro: false },
      { type: 'aspid', x: 7520, y: 1020, homeX: 7520, homeY: 1020, vx: 0, vy: 0, hp: eHp(3), maxHp: eHp(3), w: 54, h: 50, facing: -1, flash: 0, dead: false, shootT: 1.8 },
      { type: 'vengefly', x: 8060, y: 940, homeX: 8060, homeY: 940, vx: 0, vy: 0, hp: eHp(2), maxHp: eHp(2), w: 56, h: 46, facing: -1, flash: 0, dead: false, aggro: false },
      { type: 'crawler', x: 8560, y: FLOOR_Y, minX: 8380, maxX: 8700, vx: 130, hp: eHp(3), maxHp: eHp(3), w: 54, h: 42, facing: -1, flash: 0, dead: false }
    ];

    // Ambient lanterns & crystal clusters
    const lanterns = [
      { x: 360, y: FLOOR_Y, warm: true },
      { x: 840, y: FLOOR_Y, warm: true },
      { x: 1040, y: FLOOR_Y, warm: true },
      { x: 1960, y: FLOOR_Y, warm: false },
      { x: 2620, y: FLOOR_Y, warm: false },
      { x: 3720, y: FLOOR_Y, warm: false },
      { x: 4380, y: FLOOR_Y, warm: true },
      { x: 4920, y: FLOOR_Y, warm: false },
      { x: 5980, y: FLOOR_Y, warm: false },
      { x: 6420, y: FLOOR_Y, warm: false },
      { x: 7710, y: 940, warm: true }, // Penguin's lantern!
      { x: 8680, y: FLOOR_Y, warm: true },
      { x: 9380, y: FLOOR_Y, warm: false },
      { x: 11000, y: FLOOR_Y, warm: false }
    ];

    const crystals = [
      { x: 150, y: FLOOR_Y, col: '#38bdf8', s: 1.1 },
      { x: 1580, y: 860, col: '#67e8f9', s: 0.9 },
      { x: 2240, y: FLOOR_Y, col: '#38bdf8', s: 1.2 },
      { x: 3180, y: 830, col: '#a78bfa', s: 1.0 },
      { x: 4160, y: FLOOR_Y, col: '#38bdf8', s: 1.1 },
      { x: 6340, y: FLOOR_Y, col: '#7dd3fc', s: 1.4 },
      { x: 6840, y: 1010, col: '#bae6fd', s: 1.1 },
      { x: 7420, y: 1090, col: '#7dd3fc', s: 1.2 },
      { x: 7900, y: 940, col: '#bae6fd', s: 1.1 },
      { x: 8920, y: FLOOR_Y, col: '#7dd3fc', s: 1.5 },
      { x: 9540, y: FLOOR_Y, col: '#bae6fd', s: 1.4 },
      { x: 10840, y: FLOOR_Y, col: '#bae6fd', s: 1.4 }
    ];

    // God-ray light shafts from ceiling cracks
    const godRays = [
      { x: 460, w: 160, col: '#bae6fd', a: 0.09 },
      { x: 950, w: 190, col: '#fde68a', a: 0.11 },
      { x: 2150, w: 150, col: '#7dd3fc', a: 0.08 },
      { x: 3140, w: 180, col: '#a5f3fc', a: 0.09 },
      { x: 4460, w: 150, col: '#bae6fd', a: 0.09 },
      { x: 5460, w: 260, col: '#7dd3fc', a: 0.10 },
      { x: 7780, w: 190, col: '#e0f2fe', a: 0.11 },
      { x: 8760, w: 160, col: '#bae6fd', a: 0.09 },
      { x: 10200, w: 340, col: '#e0f2fe', a: 0.12 }
    ];

    return { solids, spikes, breakables, gates, benches, rolls, goldenRoll, giftCard, iceCream, enemies, lanterns, crystals, godRays };
  }

  // ------------------------------------------------------------ WORLD CREATE
  function create() {
    ensureCachedVisuals();
    const diff = G.diff();
    const lvl = buildLevel(diff);
    const parts = new G.Particles();

    // Player state
    const maxMasksBase = diff.hkMasks || 5;
    const shopCost = diff.kidMode ? 2 : 5;
    const P = {
      x: 240, y: FLOOR_Y - 76, w: 34, h: 76,
      vx: 0, vy: 0, facing: 1,
      onGround: false, coyote: 0, jumpBuf: 0,
      hp: maxMasksBase, maxHp: maxMasksBase,
      soul: diff.kidMode ? 66 : 0, // 0..100
      invuln: 0, flash: 0,
      // Dash
      dashT: 0, dashCd: 0, airDash: true, dashDir: 1,
      afterimages: [],
      // Nail slash
      slashT: 0, slashCd: 0, slashDir: 'right', slashHitIds: new Set(),
      longNail: false,
      // Focus heal
      focusT: 0, focusing: false,
      // Gift card & shop
      hasGiftCard: false, giftCardRedeemed: false,
      shopUpgrades: 0,
      // Checkpoint
      cpX: 240, cpY: FLOOR_Y - 76,
      // Death respawn
      deadT: 0
    };

    // Camera
    const cam = { x: 0, y: FLOOR_Y - H + 180 };

    // Projectiles (enemy crystal shards, boss shockwaves, silk traps)
    let projs = [];
    // Bonus dropped rolls (e.g. from Stale Knight)
    let bonusRolls = [];

    // Boss 1: Mini-Boss "THE STALE KNIGHT"
    const staleMaxHp = diff.kidMode ? 4 : Math.max(4, Math.round(14 * diff.bossHpMult));
    const stale = {
      active: false, defeated: false,
      x: 5760, y: FLOOR_Y, vx: 0, vy: 0, w: 124, h: 146,
      facing: -1, hp: staleMaxHp, maxHp: staleMaxHp,
      state: 'idle', stateT: 0, flash: 0,
      staggerCount: 0, onGround: true,
      maceAngle: 0, hitId: 'stale'
    };

    // Boss 2: Final Boss "THE FROST WEAVER"
    const weaverMaxHp = diff.kidMode ? 5 : Math.max(8, Math.round(30 * diff.bossHpMult));
    const weaver = {
      active: false, defeated: false,
      x: 10680, y: FLOOR_Y, vx: 0, vy: 0, w: 68, h: 112,
      facing: -1, hp: weaverMaxHp, maxHp: weaverMaxHp,
      phase: 1, state: 'idle', stateT: 0, flash: 0,
      onGround: true, hitId: 'weaver',
      // Needle boomerang state
      needle: null, // { x, y, vx, vy, returning, startX, startY }
      // Silk burst aura
      silkBurstR: 0,
      // Aim telegraph for dive
      diveTx: 0, diveTy: 0,
      attackIdx: 0
    };

    // Card Piece dropped after Frost Weaver
    const cardPiece = { active: false, x: 10200, y: FLOOR_Y - 120, vy: 0, collected: false, timer: 0 };

    // UI banners & timers
    let titleCard = null; // { name, sub, t, max }
    let worldT = 0;
    let godMode = false;
    let momSpeech = '';
    let momSpeechT = 0;
    let promptText = '';
    let maskShakeT = 0;
    let healFlashT = 0;
    let snowIntensity = 0;

    // Ambient motes & snow particles (pre-allocated for 60fps)
    const motes = Array.from({ length: 75 }, () => ({
      x: G.rand(0, W), y: G.rand(0, H),
      r: G.rand(2, 4.5), vx: G.rand(-14, 14), vy: G.rand(-18, -4),
      phase: G.rand(0, 6.28), col: Math.random() < 0.35 ? '#bae6fd' : '#e0f2fe'
    }));
    const snow = Array.from({ length: 110 }, () => ({
      x: G.rand(0, W), y: G.rand(0, H),
      s: G.rand(2, 5.5), vy: G.rand(45, 130), vx: G.rand(-35, -10), w: G.rand(0, 6.28)
    }));

    // ------------------------------------------------------------ HELPERS
    function activeSolids() {
      const list = lvl.solids.slice();
      for (const b of lvl.breakables) if (!b.broken) list.push(b);
      for (const k in lvl.gates) {
        const g = lvl.gates[k];
        if (g.closed) list.push(g);
      }
      return list;
    }

    function showTitleCard(name, sub) {
      titleCard = { name, sub, t: 0, max: 3.2 };
    }

    function gainSoul(amt) {
      P.soul = Math.min(100, P.soul + amt);
    }

    function damagePlayer(dmg, srcX) {
      if (godMode || P.invuln > 0 || P.deadT > 0 || cardPiece.collected) return;
      if (diff.kidMode) {
        // Super Easy: 0 damage, friendly playful bounce — Ryan cannot die!
        P.invuln = 1.1;
        P.flash = 0.18;
        P.focusing = false; P.focusT = 0;
        const kbDir = P.x + P.w / 2 < srcX ? -1 : 1;
        P.vx = kbDir * 280;
        P.vy = -380;
        P.dashT = 0;
        G.sfx('bounce');
        parts.emit(P.x + P.w / 2, P.y + P.h / 2, {
          count: 12, color: ['#ffd23f', '#ff8ad8', '#ffffff'], speed: 240, gravity: 400, life: 0.4, size: 7, glow: true
        });
        return;
      }
      const actual = dmg;
      P.hp = Math.max(0, P.hp - actual);
      P.invuln = diff.kidMode ? 1.6 : 1.15;
      P.flash = 0.25;
      P.focusing = false; P.focusT = 0;
      maskShakeT = 0.35;
      const kbDir = P.x + P.w / 2 < srcX ? -1 : 1;
      P.vx = kbDir * 360;
      P.vy = -420;
      P.dashT = 0;
      G.sfx('hurt');
      G.hitstop(0.06);
      G.shake(10, 0.24);
      G.rumble(180, 0.5, 0.65);
      parts.emit(P.x + P.w / 2, P.y + P.h / 2, {
        count: 18, color: ['#ffffff', '#bae6fd', '#f43f5e'], speed: 340, gravity: 520, life: 0.5, size: 7, glow: true
      });
      if (P.hp <= 0) {
        P.deadT = 0.95;
        const reset = G.die();
        if (reset) return;
      }
    }

    function respawnAtCheckpoint() {
      P.x = P.cpX; P.y = P.cpY;
      P.vx = 0; P.vy = 0;
      P.hp = P.maxHp;
      P.soul = Math.max(P.soul, diff.kidMode ? 66 : 33);
      P.invuln = 1.2;
      P.deadT = 0;
      P.dashT = 0; P.slashT = 0; P.focusing = false; P.focusT = 0;
      projs = [];
      // Reset active un-defeated boss if player died in arena
      if (stale.active && !stale.defeated) {
        stale.active = false;
        stale.hp = stale.maxHp;
        stale.x = 5760; stale.y = FLOOR_Y; stale.vx = 0; stale.vy = 0;
        stale.state = 'idle'; stale.stateT = 0; stale.staggerCount = 0;
        lvl.gates.miniLeft.closed = false;
        G.music.play('depths_cavern');
      }
      if (weaver.active && !weaver.defeated) {
        weaver.active = false;
        weaver.hp = weaver.maxHp;
        weaver.phase = 1;
        weaver.x = 10680; weaver.y = FLOOR_Y; weaver.vx = 0; weaver.vy = 0;
        weaver.state = 'idle'; weaver.stateT = 0; weaver.needle = null; weaver.silkBurstR = 0;
        lvl.gates.bossLeft.closed = false;
        G.music.play('depths_cavern');
      }
    }

    function getSlashBox() {
      const reach = P.longNail ? 156 : 114;
      const thick = P.longNail ? 88 : 74;
      const cx = P.x + P.w / 2;
      const cy = P.y + P.h * 0.48;
      if (P.slashDir === 'right') return { x: cx + 6, y: cy - thick / 2, w: reach, h: thick };
      if (P.slashDir === 'left')  return { x: cx - 6 - reach, y: cy - thick / 2, w: reach, h: thick };
      if (P.slashDir === 'up')    return { x: cx - thick / 2, y: P.y - reach + 10, w: thick, h: reach };
      return { x: cx - thick / 2, y: P.y + P.h - 10, w: thick, h: reach }; // down
    }

    function pogoBounce() {
      P.vy = -700;
      P.airDash = true;
      P.coyote = 0;
      G.sfx('bounce');
      G.rumble(55, 0.25, 0.2);
      parts.emit(P.x + P.w / 2, P.y + P.h + 12, {
        count: 10, color: ['#ffffff', '#7dd3fc', '#fde68a'], speed: 240, life: 0.3, size: 6, glow: true
      });
    }

    function redeemGiftCard(viaMom) {
      if (P.giftCardRedeemed) return;
      P.hasGiftCard = true;
      P.giftCardRedeemed = true;
      P.longNail = true;
      P.hp = P.maxHp;
      healFlashT = 0.6;
      G.sfx('craft');
      G.sfx('heal');
      G.rumble(180, 0.4, 0.5);
      G.toast("HOT PIZZA SLICE! LONG NAIL (+35% REACH) + FULL HEAL!", 3.4, '#ffd23f');
      if (viaMom) {
        momSpeech = "Fresh Domino's slice! Your Nail feels way longer now, Ryan!";
        momSpeechT = 4.2;
      }
      parts.emit(P.x + P.w / 2, P.y + P.h / 2, {
        count: 34, color: ['#ffd23f', '#f97316', '#ffffff', '#38bdf8'], speed: 420, gravity: 320, life: 0.8, size: 8, glow: true
      });
    }

    // ------------------------------------------------------------ COLLISION MOVE
    function moveEntity(e, dt, solids) {
      e.x += e.vx * dt;
      for (const s of solids) {
        if (G.aabb(e, s)) {
          if (e.vx > 0) e.x = s.x - e.w;
          else if (e.vx < 0) e.x = s.x + s.w;
          e.vx = 0;
        }
      }
      e.y += e.vy * dt;
      e.onGround = false;
      for (const s of solids) {
        if (G.aabb(e, s)) {
          if (e.vy > 0) {
            e.y = s.y - e.h;
            e.vy = 0;
            e.onGround = true;
          } else if (e.vy < 0) {
            e.y = s.y + s.h;
            e.vy = 0;
          }
        }
      }
    }

    // ------------------------------------------------------------ STALE KNIGHT AI
    function triggerStaleKnight() {
      stale.active = true;
      lvl.gates.miniLeft.closed = true;
      lvl.gates.miniRight.closed = true;
      stale.state = 'intro';
      stale.stateT = 1.0;
      G.music.play('depths_boss');
      G.sfx('boss');
      G.shake(12, 0.4);
      G.rumble(260, 0.5, 0.7);
      showTitleCard('THE STALE KNIGHT', 'Armored Guardian of the Crust');
    }

    function defeatStaleKnight() {
      if (stale.defeated) return;
      stale.defeated = true;
      stale.active = false;
      lvl.gates.miniLeft.closed = false;
      lvl.gates.miniRight.closed = false;
      G.sfx('explode');
      G.hitstop(0.14);
      G.shake(16, 0.55);
      G.rumble(350, 0.7, 0.9);
      G.toast('THE STALE KNIGHT DEFEATED! GATE OPENED!', 3.2, '#ffd23f');
      G.music.play('depths_cavern');
      parts.emit(stale.x, stale.y - 70, {
        count: 60, color: ['#e2e8f0', '#94a3b8', '#ffd23f', '#7dd3fc'], speed: 520, gravity: 700, life: 1.1, size: 10, glow: true
      });
      // Shower 3 bonus rolls!
      for (let i = -1; i <= 1; i++) {
        bonusRolls.push({
          x: stale.x + i * 30, y: stale.y - 80,
          vx: i * 190 + G.rand(-40, 40), vy: G.rand(-640, -480),
          got: false
        });
      }
    }

    function updateStaleKnight(dt) {
      if (!stale.active || stale.defeated) return;
      const slow = diff.kidMode ? 1.45 : (diff.id === 'hard' || diff.id === 'steel' ? 0.82 : 1.0);
      if (stale.flash > 0) stale.flash -= dt;
      stale.stateT -= dt;

      const pcx = P.x + P.w / 2;
      const dx = pcx - stale.x;

      if (stale.state === 'intro') {
        stale.facing = dx < 0 ? -1 : 1;
        if (stale.stateT <= 0) { stale.state = 'idle'; stale.stateT = 0.65 * slow; }
      } else if (stale.state === 'idle') {
        stale.vx *= 0.85;
        stale.facing = dx < 0 ? -1 : 1;
        stale.maceAngle = Math.sin(worldT * 4) * 0.1;
        if (stale.stateT <= 0) {
          if (Math.abs(dx) < 380 && Math.random() < 0.55) {
            stale.state = 'windup_slam';
            stale.stateT = 0.62 * slow;
          } else {
            stale.state = 'windup_leap';
            stale.stateT = 0.48 * slow;
          }
        }
      } else if (stale.state === 'windup_slam') {
        stale.vx = 0;
        stale.maceAngle = -1.35;
        if (stale.stateT <= 0) {
          stale.state = 'slam';
          stale.stateT = 0.55 * slow;
          stale.maceAngle = 0.95;
          G.sfx('explode');
          G.shake(12, 0.25);
          G.rumble(200, 0.5, 0.7);
          const waveSpeed = diff.kidMode ? 390 : 540;
          const sx = stale.x + stale.facing * 85;
          projs.push({
            kind: 'shockwave', x: sx, y: FLOOR_Y - 52, w: 66, h: 52,
            vx: stale.facing * waveSpeed, vy: 0, life: 2.2, col: '#bae6fd'
          });
          parts.emit(sx, FLOOR_Y - 10, { count: 22, color: ['#e2e8f0', '#7dd3fc', '#fff'], speed: 340, gravity: 650, life: 0.45, size: 8, glow: true });
        }
      } else if (stale.state === 'slam') {
        if (stale.stateT <= 0) { stale.state = 'idle'; stale.stateT = 0.72 * slow; }
      } else if (stale.state === 'windup_leap') {
        stale.vx = 0;
        stale.maceAngle = -0.7;
        if (stale.stateT <= 0) {
          stale.state = 'leap';
          stale.vy = -880;
          stale.vx = G.clamp(dx * 1.15, -520, 520);
          stale.onGround = false;
          G.sfx('jump');
        }
      } else if (stale.state === 'leap') {
        stale.maceAngle = -0.35;
        stale.vy += GRAVITY * 0.95 * dt;
        stale.x += stale.vx * dt;
        stale.y += stale.vy * dt;
        stale.x = G.clamp(stale.x, 4860, 6080);
        if (stale.y >= FLOOR_Y) {
          stale.y = FLOOR_Y; stale.vy = 0; stale.vx = 0; stale.onGround = true;
          G.sfx('hit'); G.shake(10, 0.2); G.rumble(150, 0.4, 0.55);
          parts.emit(stale.x, FLOOR_Y - 6, { count: 18, color: ['#94a3b8', '#e2e8f0'], speed: 280, gravity: 550, life: 0.4, size: 7 });
          stale.state = 'idle';
          stale.stateT = 0.78 * slow;
        }
      } else if (stale.state === 'stagger') {
        stale.vx *= 0.85;
        stale.maceAngle = 1.25;
        if (stale.y < FLOOR_Y) { stale.vy += GRAVITY * dt; stale.y = Math.min(FLOOR_Y, stale.y + stale.vy * dt); }
        if (stale.stateT <= 0) {
          stale.state = 'idle';
          stale.stateT = 0.45 * slow;
        }
      }

      // Contact damage with Ryan
      const box = { x: stale.x - stale.w / 2, y: stale.y - stale.h, w: stale.w, h: stale.h };
      if (stale.state !== 'stagger' && G.aabb(P, box)) {
        damagePlayer(diff.bossDamage, stale.x);
      }
    }

    function hitStaleKnight(dmg) {
      if (!stale.active || stale.defeated) return;
      stale.hp -= dmg;
      stale.flash = 0.14;
      gainSoul(14);
      G.sfx('hit');
      G.hitstop(0.055);
      G.shake(6, 0.14);
      G.rumble(110, 0.35, 0.45);
      parts.emit(stale.x, stale.y - 75, {
        count: 14, color: ['#ffffff', '#e2e8f0', '#ffd23f'], speed: 320, gravity: 500, life: 0.4, size: 7, glow: true
      });
      // Armor stagger milestones at 66% and 33%
      const ratio = stale.hp / stale.maxHp;
      if ((stale.staggerCount === 0 && ratio <= 0.66) || (stale.staggerCount === 1 && ratio <= 0.33)) {
        stale.staggerCount++;
        stale.state = 'stagger';
        stale.stateT = diff.kidMode ? 3.2 : 2.1;
        G.sfx('break');
        G.hitstop(0.09);
        G.shake(12, 0.3);
        G.toast('ARMOR CRACKED!', 1.5, '#ffd23f');
        parts.emit(stale.x, stale.y - 80, { count: 28, color: ['#cbd5e1', '#ffd23f', '#ffffff'], speed: 420, gravity: 650, life: 0.65, size: 9, glow: true });
      }
      if (stale.hp <= 0) defeatStaleKnight();
    }

    // ------------------------------------------------------------ FROST WEAVER AI
    function triggerFrostWeaver() {
      weaver.active = true;
      lvl.gates.bossLeft.closed = true;
      lvl.gates.bossRight.closed = true;
      weaver.state = 'intro';
      weaver.stateT = 1.25;
      G.music.play('depths_boss');
      G.sfx('boss');
      G.shake(12, 0.45);
      G.rumble(260, 0.5, 0.75);
      showTitleCard('THE FROST WEAVER', 'Sentinel of the Frozen Depths');
    }

    function defeatFrostWeaver() {
      if (weaver.defeated) return;
      weaver.defeated = true;
      weaver.active = false;
      weaver.needle = null;
      weaver.silkBurstR = 0;
      projs = [];
      G.music.stop();
      G.sfx('boss');
      G.sfx('explode');
      G.hitstop(0.18);
      G.shake(18, 0.7);
      G.rumble(420, 0.8, 1.0);
      G.toast('THE FROST WEAVER VANQUISHED!', 3.5, '#ffd23f');
      parts.emit(weaver.x, weaver.y - 60, {
        count: 85, color: ['#ffffff', '#bae6fd', '#f43f5e', '#ffd23f'], speed: 580, gravity: 380, life: 1.4, size: 10, glow: true
      });
      // Drop the glowing Card Piece!
      cardPiece.active = true;
      cardPiece.x = G.clamp(weaver.x, 9500, 10900);
      cardPiece.y = Math.min(weaver.y - 80, FLOOR_Y - 220);
      cardPiece.vy = -380;
    }

    function updateFrostWeaver(dt) {
      if (!weaver.active || weaver.defeated) return;
      const p2 = weaver.phase === 2;
      const slow = (diff.kidMode ? 1.55 : (diff.id === 'hard' || diff.id === 'steel' ? 0.82 : 1.0)) * (p2 ? 0.78 : 1.0);
      if (weaver.flash > 0) weaver.flash -= dt;
      weaver.stateT -= dt;

      const pcx = P.x + P.w / 2;
      const pcy = P.y + P.h / 2;
      const dx = pcx - weaver.x;

      // Update boomerang needle if active
      if (weaver.needle) {
        const nd = weaver.needle;
        nd.t += dt;
        if (!nd.returning) {
          nd.x += nd.vx * dt;
          if (Math.abs(nd.x - nd.startX) >= nd.maxDist || nd.x < 9200 || nd.x > 11200) {
            nd.returning = true;
            G.sfx('slash');
          }
        } else {
          const rdx = weaver.x - nd.x;
          const step = Math.abs(nd.vx) * 1.15 * dt;
          if (Math.abs(rdx) <= step + 28) {
            weaver.needle = null;
          } else {
            nd.x += Math.sign(rdx) * step;
          }
        }
        if (weaver.needle) {
          const nBox = { x: nd.x - 42, y: nd.y - 16, w: 84, h: 32 };
          if (G.aabb(P, nBox)) damagePlayer(diff.bossDamage, nd.x);
        }
      }

      if (weaver.state === 'intro') {
        weaver.facing = dx < 0 ? -1 : 1;
        if (weaver.stateT <= 0) { weaver.state = 'idle'; weaver.stateT = 0.5 * slow; }
      } else if (weaver.state === 'idle') {
        weaver.vx *= 0.82;
        weaver.facing = dx < 0 ? -1 : 1;
        if (weaver.y < FLOOR_Y) { weaver.vy += GRAVITY * dt; weaver.y = Math.min(FLOOR_Y, weaver.y + weaver.vy * dt); }
        if (weaver.stateT <= 0) {
          // Cycle thoughtfully through Hornet-style moveset
          const moves = ['dash', 'needle', 'dive', 'silk'];
          const pick = moves[weaver.attackIdx % moves.length];
          weaver.attackIdx++;
          if (pick === 'dash') {
            weaver.state = 'tele_dash';
            weaver.stateT = 0.45 * slow;
          } else if (pick === 'needle') {
            weaver.state = 'tele_needle';
            weaver.stateT = 0.48 * slow;
          } else if (pick === 'dive') {
            weaver.state = 'jump_dive';
            weaver.vy = -960;
            weaver.vx = (dx > 0 ? 1 : -1) * 260;
            weaver.stateT = 0.46;
            G.sfx('jump');
          } else {
            weaver.state = 'jump_silk';
            weaver.vy = -820;
            weaver.vx = G.clamp(dx * 0.45, -340, 340);
            weaver.stateT = 0.42;
            G.sfx('jump');
          }
        }
      } else if (weaver.state === 'tele_dash') {
        weaver.facing = dx < 0 ? -1 : 1;
        if (weaver.stateT <= 0) {
          weaver.state = 'dash';
          weaver.stateT = 0.34;
          weaver.vx = weaver.facing * (p2 ? 1280 : 1020) * (diff.kidMode ? 0.72 : 1);
          G.sfx('dash');
          parts.emit(weaver.x, weaver.y - 50, { count: 16, color: ['#ffffff', '#bae6fd', '#e11d48'], speed: 300, life: 0.35, size: 7, glow: true });
        }
      } else if (weaver.state === 'dash') {
        weaver.x = G.clamp(weaver.x + weaver.vx * dt, 9220, 11180);
        if (Math.random() < 0.6) {
          parts.emit(weaver.x, weaver.y - 50, { count: 2, color: ['#e0f2fe', '#f43f5e'], speed: 120, life: 0.25, size: 6, glow: true });
        }
        if (weaver.stateT <= 0) {
          weaver.vx = 0;
          weaver.state = 'idle';
          weaver.stateT = 0.6 * slow;
        }
      } else if (weaver.state === 'tele_needle') {
        weaver.facing = dx < 0 ? -1 : 1;
        if (weaver.stateT <= 0) {
          weaver.state = 'needle';
          weaver.stateT = 1.05 * slow;
          const spd = (p2 ? 1050 : 840) * (diff.kidMode ? 0.7 : 1);
          weaver.needle = {
            x: weaver.x + weaver.facing * 45, y: FLOOR_Y - 56,
            startX: weaver.x, vx: weaver.facing * spd,
            maxDist: p2 ? 820 : 680, returning: false, t: 0
          };
          G.sfx('slash');
        }
      } else if (weaver.state === 'needle') {
        if (!weaver.needle && weaver.stateT <= 0.3) {
          weaver.state = 'idle';
          weaver.stateT = 0.55 * slow;
        } else if (weaver.stateT <= -0.6) {
          weaver.needle = null;
          weaver.state = 'idle';
          weaver.stateT = 0.55 * slow;
        }
      } else if (weaver.state === 'jump_dive') {
        weaver.vy += GRAVITY * 0.8 * dt;
        weaver.x = G.clamp(weaver.x + weaver.vx * dt, 9240, 11160);
        weaver.y = Math.min(FLOOR_Y, weaver.y + weaver.vy * dt);
        if (weaver.stateT <= 0) {
          weaver.state = 'tele_dive';
          weaver.stateT = 0.42 * slow;
          weaver.vx = 0; weaver.vy = 0;
          weaver.diveTx = G.clamp(pcx, 9240, 11160);
          weaver.diveTy = FLOOR_Y;
          weaver.facing = weaver.diveTx < weaver.x ? -1 : 1;
          // Phase 2: spawn a floating spiky frost-silk trap in midair!
          if (p2 && projs.filter((p) => p.kind === 'silk_trap').length < 3) {
            projs.push({
              kind: 'silk_trap', x: weaver.x, y: weaver.y - 50, w: 46, h: 46,
              vx: 0, vy: 0, life: 6.5, hp: 1, col: '#e0f2fe'
            });
          }
        }
      } else if (weaver.state === 'tele_dive') {
        if (weaver.stateT <= 0) {
          weaver.state = 'dive';
          const ang = Math.atan2(weaver.diveTy - weaver.y, weaver.diveTx - weaver.x);
          const spd = (p2 ? 1240 : 1020) * (diff.kidMode ? 0.72 : 1);
          weaver.vx = Math.cos(ang) * spd;
          weaver.vy = Math.sin(ang) * spd;
          G.sfx('dash');
        }
      } else if (weaver.state === 'dive') {
        weaver.x = G.clamp(weaver.x + weaver.vx * dt, 9220, 11180);
        weaver.y += weaver.vy * dt;
        parts.emit(weaver.x, weaver.y - 45, { count: 2, color: ['#bae6fd', '#ffffff'], speed: 120, life: 0.22, size: 6, glow: true });
        if (weaver.y >= FLOOR_Y) {
          weaver.y = FLOOR_Y; weaver.vx = 0; weaver.vy = 0;
          G.sfx('hit'); G.shake(8, 0.18); G.rumble(120, 0.35, 0.4);
          parts.emit(weaver.x, FLOOR_Y - 8, { count: 18, color: ['#e0f2fe', '#7dd3fc', '#ffffff'], speed: 300, gravity: 500, life: 0.4, size: 7, glow: true });
          // Phase 2 combo: occasional instant follow-up lunge!
          if (p2 && Math.random() < 0.45) {
            weaver.state = 'tele_dash';
            weaver.stateT = 0.38 * slow;
          } else {
            weaver.state = 'idle';
            weaver.stateT = 0.62 * slow;
          }
        }
      } else if (weaver.state === 'jump_silk') {
        weaver.vy += GRAVITY * 0.85 * dt;
        weaver.x = G.clamp(weaver.x + weaver.vx * dt, 9320, 11080);
        weaver.y = Math.min(FLOOR_Y, weaver.y + weaver.vy * dt);
        if (weaver.stateT <= 0) {
          weaver.state = 'tele_silk';
          weaver.stateT = 0.48 * slow;
          weaver.vx = 0; weaver.vy = 0;
        }
      } else if (weaver.state === 'tele_silk') {
        if (weaver.stateT <= 0) {
          weaver.state = 'silk_burst';
          weaver.stateT = 0.62;
          weaver.silkBurstR = p2 ? 205 : 175;
          G.sfx('slash'); G.sfx('laser');
          G.shake(9, 0.28); G.rumble(160, 0.4, 0.5);
          parts.emit(weaver.x, weaver.y - 56, { count: 32, color: ['#ffffff', '#bae6fd', '#38bdf8'], speed: 380, life: 0.45, size: 7, glow: true });
        }
      } else if (weaver.state === 'silk_burst') {
        if (weaver.stateT <= 0) {
          weaver.silkBurstR = 0;
          weaver.state = 'idle';
          weaver.stateT = 0.65 * slow;
        }
      }

      // Silk burst area damage
      if (weaver.silkBurstR > 0) {
        if (G.dist(pcx, pcy, weaver.x, weaver.y - 56) < weaver.silkBurstR) {
          damagePlayer(diff.bossDamage, weaver.x);
        }
      }

      // Body contact damage
      const wBox = { x: weaver.x - weaver.w / 2, y: weaver.y - weaver.h, w: weaver.w, h: weaver.h };
      if (G.aabb(P, wBox)) {
        damagePlayer(diff.bossDamage, weaver.x);
      }
    }

    function hitFrostWeaver(dmg) {
      if (!weaver.active || weaver.defeated) return;
      weaver.hp -= dmg;
      weaver.flash = 0.14;
      gainSoul(14);
      G.sfx('hit');
      G.hitstop(0.055);
      G.shake(6, 0.14);
      G.rumble(110, 0.35, 0.45);
      parts.emit(weaver.x, weaver.y - 60, {
        count: 14, color: ['#ffffff', '#bae6fd', '#f43f5e'], speed: 340, gravity: 380, life: 0.4, size: 7, glow: true
      });
      if (weaver.phase === 1 && weaver.hp <= weaver.maxHp * 0.5 && weaver.hp > 0) {
        weaver.phase = 2;
        G.sfx('boss');
        G.hitstop(0.11);
        G.shake(14, 0.45);
        G.rumble(260, 0.6, 0.75);
        G.toast('PHASE 2 — FROST STORM UNLEASHED!', 2.6, '#7dd3fc');
        parts.emit(weaver.x, weaver.y - 60, {
          count: 45, color: ['#ffffff', '#7dd3fc', '#f43f5e'], speed: 480, life: 0.8, size: 9, glow: true
        });
      }
      if (weaver.hp <= 0) defeatFrostWeaver();
    }

    // ------------------------------------------------------------ UPDATE
    function update(dt) {
      worldT += dt;
      parts.update(dt);
      if (maskShakeT > 0) maskShakeT -= dt;
      if (healFlashT > 0) healFlashT -= dt;
      if (momSpeechT > 0) momSpeechT -= dt;
      if (titleCard) { titleCard.t += dt; if (titleCard.t >= titleCard.max) titleCard = null; }

      // Ambient snow intensity ramps up in the Frost Wing & Cathedral
      const targetSnow = P.x > 6200 ? (weaver.phase === 2 ? 1.0 : 0.65) : 0.18;
      snowIntensity = G.lerp(snowIntensity, targetSnow, dt * 1.5);

      // Update ambient motes & snow
      for (const m of motes) {
        m.x += (m.vx + Math.sin(worldT + m.phase) * 10) * dt;
        m.y += m.vy * dt;
        if (m.y < -10) { m.y = H + 10; m.x = G.rand(0, W); }
        if (m.x < -10) m.x = W + 10;
        if (m.x > W + 10) m.x = -10;
      }
      for (const f of snow) {
        const stormMult = weaver.phase === 2 ? 2.4 : 1.0;
        f.y += f.vy * stormMult * dt;
        f.x += (f.vx * stormMult + Math.sin(worldT * 1.5 + f.w) * 22) * dt;
        if (f.y > H + 10) { f.y = -10; f.x = G.rand(0, W); }
        if (f.x < -10) f.x = W + 10;
      }

      // Super Easy passive Soul regen
      if (diff.kidMode && P.deadT <= 0) {
        P.soul = Math.min(100, P.soul + 9 * dt);
      }

      // Death freeze & respawn
      if (P.deadT > 0) {
        P.deadT -= dt;
        if (P.deadT <= 0 && !diff.restartWorldOnDeath) respawnAtCheckpoint();
        return;
      }

      if (P.invuln > 0) P.invuln -= dt;
      if (P.flash > 0) P.flash -= dt;
      if (P.dashCd > 0) P.dashCd -= dt;
      if (P.slashCd > 0) P.slashCd -= dt;
      if (P.slashT > 0) P.slashT -= dt;

      // Update afterimages
      for (const a of P.afterimages) a.life -= dt;
      P.afterimages = P.afterimages.filter((a) => a.life > 0);

      // ---- Player Input & Movement ----
      const ax = I.analogX();
      const ay = I.analogY();
      const moveSpeed = 440;

      // Focus Heal (hold action while standing still on ground with >= 33 soul)
      const canFocus = P.onGround && Math.abs(P.vx) < 40 && P.soul >= 33 && P.hp < P.maxHp && P.dashT <= 0 && P.slashT <= 0;
      if (I.down('action') && Math.abs(ax) < 0.25 && canFocus) {
        P.focusing = true;
        P.focusT += dt;
        const need = diff.kidMode ? 0.55 : 0.85;
        if (Math.random() < 0.45) {
          parts.emit(P.x + P.w / 2 + G.rand(-34, 34), P.y + P.h - G.rand(0, 20), {
            count: 1, color: ['#ffffff', '#bae6fd'], speed: 120, angle: -Math.PI / 2, spread: 0.4, life: 0.35, size: 6, glow: true
          });
        }
        if (P.focusT >= need) {
          P.focusT = 0;
          P.focusing = false;
          P.soul = Math.max(0, P.soul - 33);
          P.hp = Math.min(P.maxHp, P.hp + (diff.kidMode ? 2 : 1));
          healFlashT = 0.45;
          G.sfx('heal');
          G.rumble(100, 0.25, 0.35);
          parts.emit(P.x + P.w / 2, P.y + P.h / 2, {
            count: 24, color: ['#ffffff', '#bae6fd', '#38bdf8'], speed: 280, life: 0.5, size: 8, glow: true
          });
        }
      } else {
        P.focusing = false;
        P.focusT = 0;
      }

      // Mothwing Cloak Dash
      if (I.pressed('dash') && P.dashCd <= 0 && (P.onGround || P.airDash)) {
        P.dashT = 0.17;
        P.dashCd = 0.48;
        if (!P.onGround) P.airDash = false;
        P.dashDir = Math.abs(ax) > 0.2 ? Math.sign(ax) : P.facing;
        P.facing = P.dashDir;
        P.vy = 0;
        P.vx = P.dashDir * 1020;
        P.focusing = false; P.focusT = 0;
        G.sfx('dash');
        G.rumble(80, 0.3, 0.35);
        parts.emit(P.x + P.w / 2, P.y + P.h / 2, {
          count: 14, color: ['#ffffff', '#7dd3fc', '#38bdf8'], speed: 240, life: 0.32, size: 7, glow: true
        });
      }

      if (P.dashT > 0) {
        P.dashT -= dt;
        P.vx = P.dashDir * 1020;
        P.vy = 0;
        P.afterimages.push({ x: P.x + P.w / 2, y: P.y + P.h, facing: P.facing, life: 0.18, max: 0.18 });
      } else {
        // Horizontal run
        if (!P.focusing) {
          if (Math.abs(ax) > 0.15) {
            P.facing = ax > 0 ? 1 : -1;
            P.vx = G.approach(P.vx, ax * moveSpeed, 3400 * dt);
          } else {
            P.vx = G.approach(P.vx, 0, (P.onGround ? 3600 : 1800) * dt);
          }
        } else {
          P.vx = G.approach(P.vx, 0, 3600 * dt);
        }

        // Coyote & Jump buffer
        if (P.onGround) { P.coyote = 0.11; P.airDash = true; }
        else if (P.coyote > 0) P.coyote -= dt;

        if (I.pressed('jump')) P.jumpBuf = 0.12;
        else if (P.jumpBuf > 0) P.jumpBuf -= dt;

        if (P.jumpBuf > 0 && P.coyote > 0) {
          P.vy = -820;
          P.onGround = false;
          P.coyote = 0;
          P.jumpBuf = 0;
          P.focusing = false; P.focusT = 0;
          G.sfx('jump');
          parts.emit(P.x + P.w / 2, P.y + P.h, { count: 8, color: ['#cbd5e1', '#7dd3fc'], speed: 150, life: 0.28, size: 5 });
        }
        // Variable jump cut
        if (I.released('jump') && P.vy < -220) {
          P.vy *= 0.5;
        }

        P.vy = Math.min(MAX_FALL, P.vy + GRAVITY * dt);
      }

      // 4-way Nail Slash
      if (I.pressed('action') && P.slashCd <= 0 && !P.focusing) {
        P.slashT = 0.15;
        P.slashCd = 0.25;
        P.slashHitIds = new Set();
        if (ay < -0.45) P.slashDir = 'up';
        else if (ay > 0.45 && !P.onGround) P.slashDir = 'down';
        else P.slashDir = P.facing > 0 ? 'right' : 'left';
        G.sfx('slash');
      }

      // Move Ryan against solids
      const solids = activeSolids();
      const wasGround = P.onGround;
      moveEntity(P, dt, solids);
      if (!wasGround && P.onGround) G.sfx('land');

      // ---- Nail Slash Hit Detection ----
      if (P.slashT > 0) {
        const sbox = getSlashBox();

        // 1) Spikes pogo!
        if (P.slashDir === 'down' && !P.slashHitIds.has('spike')) {
          for (const sp of lvl.spikes) {
            if (G.aabb(sbox, sp)) {
              P.slashHitIds.add('spike');
              pogoBounce();
              break;
            }
          }
        }

        // 2) Breakable walls
        lvl.breakables.forEach((b, idx) => {
          const key = 'brk_' + idx;
          if (!b.broken && !P.slashHitIds.has(key) && G.aabb(sbox, b)) {
            P.slashHitIds.add(key);
            b.hp--;
            b.shakeT = 0.16;
            G.sfx(b.hp <= 0 ? 'break' : 'mine');
            G.hitstop(0.04);
            G.shake(6, 0.14);
            G.rumble(90, 0.3, 0.35);
            parts.emit(b.x + b.w / 2, b.y + b.h / 2, {
              count: b.hp <= 0 ? 28 : 10, color: ['#94a3b8', '#cbd5e1', '#7dd3fc'], speed: 320, gravity: 650, life: 0.55, size: 8
            });
            if (b.hp <= 0) {
              b.broken = true;
              G.toast('SECRET PATH OPENED!', 1.8, '#7dd3fc');
            }
          }
        });

        // 3) Enemies
        lvl.enemies.forEach((e, idx) => {
          const key = 'en_' + idx;
          if (e.dead || P.slashHitIds.has(key)) return;
          const ebox = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          if (G.aabb(sbox, ebox)) {
            P.slashHitIds.add(key);
            e.hp -= 1;
            e.flash = 0.14;
            gainSoul(14);
            G.sfx('hit');
            G.hitstop(0.045);
            G.rumble(90, 0.3, 0.35);
            if (P.slashDir === 'down') pogoBounce();
            else P.vx = (P.slashDir === 'right' ? -180 : 180);
            parts.emit(e.x, e.y - e.h / 2, {
              count: 14, color: ['#ffffff', '#7dd3fc', '#f59e0b'], speed: 300, gravity: 450, life: 0.4, size: 7, glow: true
            });
            if (e.hp <= 0) {
              e.dead = true;
              G.sfx('break');
              parts.emit(e.x, e.y - e.h / 2, {
                count: 24, color: ['#e2e8f0', '#38bdf8', '#fde68a'], speed: 380, gravity: 550, life: 0.6, size: 8, glow: true
              });
            }
          }
        });

        // 4) Slashable silk traps & shockwave pogo
        projs.forEach((pr, idx) => {
          const key = 'pr_' + idx;
          if (P.slashHitIds.has(key)) return;
          const pbox = { x: pr.x - pr.w / 2, y: pr.y - pr.h / 2, w: pr.w, h: pr.h };
          if (G.aabb(sbox, pbox)) {
            P.slashHitIds.add(key);
            if (pr.kind === 'silk_trap') {
              pr.life = 0;
              G.sfx('hit');
              if (P.slashDir === 'down') pogoBounce();
              parts.emit(pr.x, pr.y, { count: 14, color: ['#ffffff', '#bae6fd'], speed: 260, life: 0.35, size: 6, glow: true });
            } else if (pr.kind === 'shockwave' && P.slashDir === 'down') {
              pogoBounce();
            }
          }
        });

        // 5) Mini-Boss: The Stale Knight
        if (stale.active && !stale.defeated && !P.slashHitIds.has('stale')) {
          const sBox = { x: stale.x - stale.w / 2, y: stale.y - stale.h, w: stale.w, h: stale.h };
          if (G.aabb(sbox, sBox)) {
            P.slashHitIds.add('stale');
            hitStaleKnight(1);
            if (P.slashDir === 'down') pogoBounce();
          }
        }

        // 6) Final Boss: The Frost Weaver
        if (weaver.active && !weaver.defeated && !P.slashHitIds.has('weaver')) {
          const wBox = { x: weaver.x - weaver.w / 2, y: weaver.y - weaver.h, w: weaver.w, h: weaver.h };
          if (G.aabb(sbox, wBox)) {
            P.slashHitIds.add('weaver');
            hitFrostWeaver(1);
            if (P.slashDir === 'down') pogoBounce();
          }
        }
      }

      // ---- Spikes Contact ----
      for (const sp of lvl.spikes) {
        if (G.aabb(P, sp)) {
          if (diff.kidMode) {
            // Super Easy: 0-damage safety bounce!
            P.vy = -760;
            P.airDash = true;
            G.sfx('spring');
            parts.emit(P.x + P.w / 2, P.y + P.h, { count: 12, color: ['#ff8ad8', '#ffffff'], speed: 240, life: 0.35, size: 6, glow: true });
          } else {
            damagePlayer(1, sp.x + sp.w / 2);
            if (P.hp > 0) { P.vy = -680; P.airDash = true; }
          }
        }
      }

      // ---- Breakable wall shake timers ----
      for (const b of lvl.breakables) if (b.shakeT > 0) b.shakeT -= dt;

      // ---- Collectibles ----
      const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
      for (const r of lvl.rolls) {
        if (!r.got && G.dist(pcx, pcy, r.x, r.y) < 54) {
          r.got = true;
          G.addRoll(1);
          parts.emit(r.x, r.y, { count: 14, color: ['#ffd23f', '#f0c27a', '#fff'], speed: 240, life: 0.45, size: 6, glow: true });
        }
      }
      for (const br of bonusRolls) {
        if (br.got) continue;
        br.vy += GRAVITY * 0.85 * dt;
        br.x = G.clamp(br.x + br.vx * dt, 4800, 6120);
        br.y += br.vy * dt;
        if (br.y >= FLOOR_Y - 26) { br.y = FLOOR_Y - 26; br.vy *= -0.35; br.vx *= 0.72; }
        if (G.dist(pcx, pcy, br.x, br.y) < 56) {
          br.got = true;
          G.addRoll(1);
          parts.emit(br.x, br.y, { count: 14, color: ['#ffd23f', '#fff'], speed: 260, life: 0.45, size: 6, glow: true });
        }
      }

      if (!lvl.goldenRoll.got && G.dist(pcx, pcy, lvl.goldenRoll.x, lvl.goldenRoll.y) < 60) {
        lvl.goldenRoll.got = true;
        G.addGolden();
        parts.emit(lvl.goldenRoll.x, lvl.goldenRoll.y, { count: 36, color: ['#ffd23f', '#fff3a6', '#ffffff'], speed: 380, life: 0.8, size: 8, glow: true });
      }

      if (!lvl.giftCard.got && G.dist(pcx, pcy, lvl.giftCard.x, lvl.giftCard.y) < 62) {
        lvl.giftCard.got = true;
        P.hasGiftCard = true;
        G.addGiftCard("DOMINO'S GIFT CARD! Bring to Mom for Hot Pizza (Long Nail)!");
        parts.emit(lvl.giftCard.x, lvl.giftCard.y, { count: 28, color: ['#38bdf8', '#e31837', '#ffffff'], speed: 340, life: 0.7, size: 8, glow: true });
      }

      if (!lvl.iceCream.got && G.dist(pcx, pcy, lvl.iceCream.x, lvl.iceCream.y) < 62) {
        lvl.iceCream.got = true;
        P.hp = Math.min(P.maxHp, P.hp + 2);
        healFlashT = 0.5;
        G.sfx('heal');
        G.rumble(120, 0.3, 0.35);
        G.toast('CHOCOLATE ICE CREAM! +2 MASKS!', 2.6, '#d9a05b');
        parts.emit(lvl.iceCream.x, lvl.iceCream.y, { count: 24, color: ['#7c4824', '#d9a05b', '#e11d48', '#ffffff'], speed: 300, life: 0.65, size: 7, glow: true });
      }

      // ---- Interactive Prompts: Benches & Mom's Shop ----
      promptText = '';
      // Benches
      for (const b of lvl.benches) {
        if (Math.abs(pcx - b.x) < 95 && Math.abs(P.y + P.h - b.y) < 60) {
          promptText = 'Press UP to Rest on Bench (Heal & Checkpoint)';
          if (I.pressed('up')) {
            b.used = true;
            P.cpX = b.x - P.w / 2;
            P.cpY = b.y - P.h;
            P.hp = P.maxHp;
            P.soul = Math.max(P.soul, 66);
            healFlashT = 0.5;
            G.checkpoint();
            G.sfx('meow');
            parts.emit(b.x, b.y - 40, { count: 22, color: ['#ffffff', '#bae6fd', '#fde68a'], speed: 220, life: 0.6, size: 7, glow: true });
          }
        }
      }

      // Mom's Shop (x=940, y=FLOOR_Y)
      if (Math.abs(pcx - 940) < 115 && Math.abs(P.y + P.h - FLOOR_Y) < 70) {
        if (P.hasGiftCard && !P.giftCardRedeemed) {
          promptText = "Press UP: Trade Domino's Gift Card -> Hot Pizza (Long Nail!)";
          if (I.pressed('up')) redeemGiftCard(true);
        } else if (P.shopUpgrades < 3) {
          promptText = `Press UP: Mom's Shop — Trade ${shopCost} Rolls for +1 Max Mask`;
          if (I.pressed('up')) {
            if (G.world.rolls >= shopCost) {
              G.world.rolls -= shopCost;
              P.shopUpgrades++;
              P.maxHp++;
              P.hp = P.maxHp;
              healFlashT = 0.55;
              G.sfx('craft');
              G.sfx('heal');
              G.rumble(140, 0.35, 0.4);
              G.toast('+1 MAX MASK & FULL HEAL!', 2.5, '#ffd23f');
              momSpeech = 'Stay warm down there, Ryan! +1 Max Mask!';
              momSpeechT = 3.5;
              parts.emit(940, FLOOR_Y - 70, { count: 26, color: ['#ffd23f', '#ffffff', '#bae6fd'], speed: 280, life: 0.65, size: 7, glow: true });
            } else {
              G.sfx('back');
              momSpeech = `Bring me ${shopCost} rolls for a Mask upgrade — or find a Domino's card!`;
              momSpeechT = 3.5;
            }
          }
        } else {
          promptText = "Mom's Shop (Sold Out — You're Fully Powered Up!)";
        }
      }

      // ---- Enemies AI ----
      const eSpd = diff.kidMode ? 0.6 : (diff.id === 'hard' || diff.id === 'steel' ? 1.2 : 1.0);
      for (const e of lvl.enemies) {
        if (e.dead) continue;
        if (e.flash > 0) e.flash -= dt;
        const d = G.dist(pcx, pcy, e.x, e.y - e.h / 2);

        if (e.type === 'crawler') {
          e.x += e.vx * eSpd * dt;
          if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
          if (e.x >= e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
          e.facing = e.vx >= 0 ? 1 : -1;
        } else if (e.type === 'vengefly') {
          if (d < 520) e.aggro = true;
          else if (d > 820) e.aggro = false;
          if (e.aggro) {
            const ang = Math.atan2(pcy - (e.y - e.h / 2), pcx - e.x);
            const sp = 210 * eSpd;
            e.vx = G.lerp(e.vx, Math.cos(ang) * sp, dt * 3);
            e.vy = G.lerp(e.vy, Math.sin(ang) * sp, dt * 3);
            e.facing = pcx < e.x ? -1 : 1;
          } else {
            e.vx = G.lerp(e.vx, (e.homeX - e.x) * 1.2, dt * 2);
            e.vy = G.lerp(e.vy, (e.homeY + Math.sin(worldT * 3 + e.homeX) * 20 - e.y) * 1.5, dt * 2);
          }
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        } else if (e.type === 'aspid') {
          e.y = e.homeY + Math.sin(worldT * 2.5 + e.homeX) * 24;
          e.facing = pcx < e.x ? -1 : 1;
          if (d < 680) {
            e.shootT -= dt;
            if (e.shootT <= 0) {
              e.shootT = diff.kidMode ? 3.2 : 2.1;
              const ang = Math.atan2(pcy - (e.y - e.h / 2), pcx - e.x);
              const sp = 360 * eSpd;
              projs.push({
                kind: 'crystal', x: e.x, y: e.y - e.h / 2, w: 22, h: 22,
                vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 3.0, col: '#f97316'
              });
              G.sfx('laser');
            }
          }
        }

        const ebox = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
        if (G.aabb(P, ebox)) damagePlayer(1, e.x);
      }

      // ---- Projectiles Update ----
      for (const pr of projs) {
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.kind === 'crystal') {
          // Stop on solids
          const pbox = { x: pr.x - pr.w / 2, y: pr.y - pr.h / 2, w: pr.w, h: pr.h };
          for (const s of lvl.solids) {
            if (G.aabb(pbox, s)) { pr.life = 0; break; }
          }
        }
        if (pr.life > 0) {
          const pbox = { x: pr.x - pr.w / 2, y: pr.y - pr.h / 2, w: pr.w, h: pr.h };
          if (G.aabb(P, pbox)) {
            damagePlayer(pr.kind === 'shockwave' || pr.kind === 'silk_trap' ? diff.bossDamage : 1, pr.x);
            if (pr.kind === 'crystal') pr.life = 0;
          }
        }
      }
      projs = projs.filter((pr) => pr.life > 0);

      // ---- Boss Triggers & Updates ----
      if (!stale.active && !stale.defeated && P.x > 4900 && P.x < 6100) {
        triggerStaleKnight();
      }
      updateStaleKnight(dt);

      if (!weaver.active && !weaver.defeated && P.x > 9340) {
        triggerFrostWeaver();
      }
      updateFrostWeaver(dt);

      // ---- Card Piece Pickup -> Complete World ----
      if (cardPiece.active && !cardPiece.collected) {
        cardPiece.vy += GRAVITY * 0.55 * dt;
        cardPiece.y += cardPiece.vy * dt;
        if (cardPiece.y > FLOOR_Y - 72) { cardPiece.y = FLOOR_Y - 72; cardPiece.vy = 0; }
        cardPiece.timer += dt;
        if (G.dist(pcx, pcy, cardPiece.x, cardPiece.y) < 76) {
          cardPiece.collected = true;
          G.sfx('piece');
          G.rumble(250, 0.5, 0.7);
          parts.emit(cardPiece.x, cardPiece.y, { count: 55, color: ['#ffd23f', '#e84a5f', '#ffffff', '#bae6fd'], speed: 460, life: 1.0, size: 9, glow: true });
          G.completeWorld();
        }
      }

      // ---- Smooth Camera ----
      let targetX = P.x + P.w / 2 - W / 2 + P.facing * 130;
      let targetY = P.y + P.h / 2 - H * 0.56;
      if (stale.active && !stale.defeated) {
        targetX = 5470 - W / 2;
        targetY = FLOOR_Y - H + 190;
      } else if (weaver.active && !weaver.defeated) {
        targetX = 10200 - W / 2;
        targetY = FLOOR_Y - H + 190;
      }
      targetX = G.clamp(targetX, 0, WORLD_W - W);
      targetY = G.clamp(targetY, 0, WORLD_H - H);
      cam.x = G.lerp(cam.x, targetX, Math.min(1, dt * 6.5));
      cam.y = G.lerp(cam.y, targetY, Math.min(1, dt * 5.5));
    }

    // ------------------------------------------------------------ DRAW HELPERS
    function drawLantern(c, lx, ly, warm) {
      const sway = Math.sin(worldT * 2.1 + lx * 0.01) * 4;
      // Wrought-iron post
      c.fillStyle = '#1e293b';
      c.fillRect(lx - 4, ly - 140, 8, 140);
      c.fillRect(lx - 14, ly - 10, 28, 10);
      // Curved hook
      c.strokeStyle = '#334155';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(lx, ly - 140);
      c.quadraticCurveTo(lx + 26, ly - 165, lx + 34, ly - 132);
      c.stroke();
      // Hanging lantern globe
      const gx = lx + 34 + sway, gy = ly - 114;
      const col = warm ? '#fde68a' : '#bae6fd';
      G.glow(c, gx, gy, warm ? 110 : 88, col, 0.32 + 0.08 * Math.sin(worldT * 4 + lx));
      c.fillStyle = '#0f172a';
      c.fillRect(gx - 10, gy - 16, 20, 6);
      c.fillRect(gx - 8, gy + 10, 16, 5);
      c.fillStyle = col;
      c.beginPath(); c.arc(gx, gy, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(gx, gy, 4.5, 0, Math.PI * 2); c.fill();
    }

    function drawCrystal(c, cr) {
      const s = cr.s || 1;
      G.glow(c, cr.x, cr.y - 34 * s, 72 * s, cr.col, 0.28 + 0.08 * Math.sin(worldT * 3 + cr.x));
      c.save();
      c.translate(cr.x, cr.y);
      const spikes = [
        { dx: -16 * s, h: 42 * s, w: 14 * s, tilt: -0.25 },
        { dx: 0, h: 64 * s, w: 18 * s, tilt: 0.04 },
        { dx: 16 * s, h: 48 * s, w: 14 * s, tilt: 0.28 }
      ];
      for (const sp of spikes) {
        c.save();
        c.translate(sp.dx, 0);
        c.rotate(sp.tilt);
        c.fillStyle = cr.col;
        c.beginPath();
        c.moveTo(-sp.w / 2, 0);
        c.lineTo(-sp.w * 0.35, -sp.h * 0.72);
        c.lineTo(0, -sp.h);
        c.lineTo(sp.w * 0.35, -sp.h * 0.72);
        c.lineTo(sp.w / 2, 0);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.45)';
        c.beginPath();
        c.moveTo(-sp.w * 0.22, -sp.h * 0.1);
        c.lineTo(0, -sp.h * 0.92);
        c.lineTo(sp.w * 0.1, -sp.h * 0.65);
        c.closePath();
        c.fill();
        c.restore();
      }
      c.restore();
    }

    function drawBench(c, b) {
      // Ornate wrought-iron Hallownest bench
      const bx = b.x, by = b.y;
      G.glow(c, bx, by - 45, 110, '#bae6fd', 0.15);
      c.fillStyle = '#1e293b';
      c.fillRect(bx - 64, by - 26, 128, 10); // seat
      c.fillRect(bx - 56, by - 20, 10, 20);  // left leg
      c.fillRect(bx + 46, by - 20, 10, 20);  // right leg
      c.strokeStyle = '#64748b';
      c.lineWidth = 4;
      c.strokeRect(bx - 60, by - 54, 120, 28); // backrest frame
      for (let i = -40; i <= 40; i += 20) {
        c.beginPath(); c.moveTo(bx + i, by - 54); c.lineTo(bx + i, by - 26); c.stroke();
      }
      // Sleeping Circe & Aspen on the bench!
      G.drawCat(c, bx - 28, by - 24, { who: b.cat1, pose: 'sleep', scale: 3.4, t: worldT });
      G.drawCat(c, bx + 28, by - 24, { who: b.cat2, pose: 'sleep', scale: 3.4, t: worldT + 1.1, facing: -1 });
    }

    function drawMomShop(c) {
      const sx = 940, sy = FLOOR_Y;
      // Warm lantern glow
      G.glow(c, sx, sy - 95, 220, '#fbbf24', 0.22 + 0.05 * Math.sin(worldT * 3));
      // Timber canopy stall
      c.fillStyle = '#4a2c1d';
      c.fillRect(sx - 115, sy - 165, 14, 165);
      c.fillRect(sx + 101, sy - 165, 14, 165);
      // Striped warm canopy roof
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#b91c1c' : '#fef3c7';
        c.fillRect(sx - 128 + i * 32, sy - 188, 32, 32);
      }
      // Wooden counter
      c.fillStyle = '#6b3f27';
      c.fillRect(sx - 92, sy - 46, 184, 46);
      c.fillStyle = '#8b5738';
      c.fillRect(sx - 98, sy - 54, 196, 12);
      // Mom behind counter!
      G.drawPerson(c, sx, sy - 44, { who: 'mom', scale: 4, t: worldT, wave: true, facing: P.x < sx ? -1 : 1 });
      G.text("MOM'S SHOP", sx, sy - 216, { size: 15, align: 'center', color: '#fef3c7' });
      // Display items on counter
      if (!P.giftCardRedeemed) {
        G.drawPizza(c, sx + 54, sy - 70, { scale: 3, t: worldT });
      }
      // Speech bubble if active
      if (momSpeechT > 0 && momSpeech) {
        G.drawSpeech(c, sx - cam.x, sy - 185 - cam.y, momSpeech, { size: 15, maxWidth: 360 });
      }
    }

    function drawEnemy(c, e) {
      if (e.dead) return;
      const fl = e.flash > 0;
      c.save();
      c.translate(e.x, e.y);
      if (e.type === 'crawler') {
        // Armored Hallownest Husk Crawler
        c.fillStyle = fl ? '#ffffff' : '#1e293b';
        c.beginPath(); c.ellipse(0, -18, 26, 18, 0, Math.PI, 0); c.fill();
        c.fillStyle = fl ? '#ffffff' : '#334155';
        c.beginPath(); c.ellipse(0, -18, 20, 12, 0, Math.PI, 0); c.fill();
        // Little white shell horns & glowing orange eyes
        c.fillStyle = fl ? '#ffffff' : '#e2e8f0';
        c.beginPath(); c.moveTo(e.facing * 12, -26); c.lineTo(e.facing * 22, -38); c.lineTo(e.facing * 4, -30); c.fill();
        c.fillStyle = '#fb923c';
        c.fillRect(e.facing * 10 - 3, -18, 6, 6);
        // Animated scurrying legs
        const step = Math.sin(worldT * 16 + e.x * 0.05) * 4;
        c.fillStyle = '#0f172a';
        for (let i = -16; i <= 16; i += 10) c.fillRect(i, -6 + (i % 20 === 0 ? step : -step), 4, 8);
      } else if (e.type === 'vengefly') {
        // Winged Vengefly
        const wing = Math.sin(worldT * 28) * 14;
        c.fillStyle = 'rgba(224,242,254,0.65)';
        c.beginPath(); c.ellipse(-10, -34 + wing * 0.4, 18, 8, -0.4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(10, -34 - wing * 0.4, 18, 8, 0.4, 0, Math.PI * 2); c.fill();
        c.fillStyle = fl ? '#ffffff' : '#1e293b';
        c.beginPath(); c.arc(0, -20, 18, 0, Math.PI * 2); c.fill();
        c.fillStyle = fl ? '#ffffff' : '#e2e8f0';
        c.beginPath(); c.arc(e.facing * 8, -22, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fb923c';
        c.fillRect(e.facing * 10 - 3, -24, 6, 6);
      } else if (e.type === 'aspid') {
        // Crystal Aspid
        G.glow(c, 0, -24, 46, '#f97316', 0.22);
        const wing = Math.sin(worldT * 22) * 10;
        c.fillStyle = 'rgba(186,230,253,0.6)';
        c.beginPath(); c.ellipse(-16, -34 + wing * 0.3, 15, 7, -0.3, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(16, -34 - wing * 0.3, 15, 7, 0.3, 0, Math.PI * 2); c.fill();
        c.fillStyle = fl ? '#ffffff' : '#312e81';
        c.beginPath(); c.arc(0, -22, 20, 0, Math.PI * 2); c.fill();
        c.fillStyle = fl ? '#ffffff' : '#f97316';
        c.beginPath(); c.arc(0, -14, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(e.facing * 7 - 3, -28, 6, 6);
      }
      c.restore();
    }

    function drawStaleKnight(c) {
      if (stale.defeated && !stale.active) return;
      if (!stale.active && P.x < 4200) return;
      const fl = stale.flash > 0;
      const staggerDip = stale.state === 'stagger' ? 28 : 0;
      c.save();
      c.translate(stale.x, stale.y + staggerDip);
      c.scale(stale.facing, 1);

      // Shadow
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath(); c.ellipse(0, -staggerDip, 64, 14, 0, 0, Math.PI * 2); c.fill();

      // Massive beetle-plate torso
      c.fillStyle = fl ? '#ffffff' : '#334155';
      c.beginPath(); c.roundRect(-54, -124, 108, 102, 26); c.fill();
      c.strokeStyle = fl ? '#ffffff' : '#94a3b8';
      c.lineWidth = 4;
      c.stroke();

      // Armor crack lines when staggered/damaged
      if (stale.staggerCount > 0) {
        c.strokeStyle = '#ffd23f';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-18, -110); c.lineTo(4, -76); c.lineTo(-8, -50);
        if (stale.staggerCount > 1) { c.moveTo(22, -104); c.lineTo(8, -68); c.lineTo(28, -42); }
        c.stroke();
      }

      // Horned Knight Helmet
      c.fillStyle = fl ? '#ffffff' : '#cbd5e1';
      c.beginPath(); c.roundRect(-34, -156, 68, 52, 16); c.fill();
      // Crest horns
      c.beginPath();
      c.moveTo(-26, -152); c.lineTo(-42, -184); c.lineTo(-10, -154);
      c.moveTo(26, -152); c.lineTo(42, -184); c.lineTo(10, -154);
      c.fill();
      // Glowing eyes (dim when staggered)
      c.fillStyle = stale.state === 'stagger' ? '#64748b' : '#fb923c';
      c.fillRect(4, -138, 12, 10);
      c.fillRect(20, -138, 10, 10);

      // Feet
      c.fillStyle = '#1e293b';
      c.fillRect(-38, -24, 28, 24);
      c.fillRect(10, -24, 28, 24);

      // Huge Stale-Bread Mace!
      c.save();
      c.translate(34, -76);
      c.rotate(stale.maceAngle);
      c.fillStyle = '#64748b';
      c.fillRect(-6, -12, 92, 12);
      // Giant crusty loaf head
      c.fillStyle = fl ? '#ffffff' : '#c0843d';
      c.beginPath(); c.ellipse(98, -6, 36, 26, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#78350f'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#f0c27a';
      c.fillRect(82, -18, 26, 6);
      c.restore();

      c.restore();
    }

    function drawFrostWeaver(c) {
      if (weaver.defeated) return;
      if (!weaver.active && P.x < 8600) return;
      const fl = weaver.flash > 0;
      const p2 = weaver.phase === 2;

      // Silk burst sphere
      if (weaver.silkBurstR > 0) {
        G.glow(c, weaver.x, weaver.y - 56, weaver.silkBurstR * 1.15, '#bae6fd', 0.42);
        c.save();
        c.strokeStyle = 'rgba(255,255,255,0.85)';
        c.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          const a = worldT * 8 + i * 0.63;
          c.beginPath();
          c.arc(weaver.x, weaver.y - 56, weaver.silkBurstR * (0.45 + 0.55 * ((i % 3) / 2)), a, a + 2.2);
          c.stroke();
        }
        c.restore();
      }

      // Dive telegraph line
      if (weaver.state === 'tele_dive') {
        c.save();
        c.strokeStyle = 'rgba(186,230,253,0.55)';
        c.setLineDash([12, 10]);
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(weaver.x, weaver.y - 45);
        c.lineTo(weaver.diveTx, weaver.diveTy);
        c.stroke();
        c.restore();
      }

      // Boomerang needle + silk thread
      if (weaver.needle) {
        const nd = weaver.needle;
        c.save();
        c.strokeStyle = 'rgba(224,242,254,0.8)';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(weaver.x, weaver.y - 56);
        c.lineTo(nd.x, nd.y);
        c.stroke();
        G.glow(c, nd.x, nd.y, 44, '#bae6fd', 0.35);
        c.translate(nd.x, nd.y);
        c.scale(weaver.facing, 1);
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.moveTo(-42, 0); c.lineTo(44, -8); c.lineTo(54, 0); c.lineTo(44, 8); c.closePath();
        c.fill();
        c.restore();
      }

      // Frost Weaver body (Hornet-inspired crimson/frost cloak + twin-horned white mask)
      c.save();
      c.translate(weaver.x, weaver.y);
      if (p2) G.glow(c, 0, -56, 86, '#7dd3fc', 0.32 + 0.1 * Math.sin(worldT * 8));
      c.scale(weaver.facing, 1);

      // Flowing crimson-frost cloak
      c.fillStyle = fl ? '#ffffff' : (p2 ? '#be123c' : '#9f1239');
      c.beginPath();
      c.moveTo(0, -82);
      c.lineTo(-34, -8);
      c.lineTo(34, -8);
      c.closePath();
      c.fill();
      // Icy trim on cloak hem
      c.strokeStyle = '#bae6fd';
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(-34, -8); c.lineTo(34, -8); c.stroke();

      // Slender dark legs
      c.fillStyle = '#0f172a';
      c.fillRect(-10, -14, 6, 14);
      c.fillRect(6, -14, 6, 14);

      // Iconic curved twin-horned white mask
      c.fillStyle = fl ? '#ffffff' : '#f8fafc';
      c.beginPath();
      c.ellipse(0, -90, 18, 22, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(-14, -98); c.quadraticCurveTo(-28, -138, -10, -146); c.quadraticCurveTo(-8, -118, -2, -106);
      c.moveTo(14, -98); c.quadraticCurveTo(28, -138, 10, -146); c.quadraticCurveTo(8, -118, 2, -106);
      c.fill();
      // Dark almond eyes
      c.fillStyle = '#090d18';
      c.beginPath(); c.ellipse(-4, -88, 4, 7, 0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(10, -88, 4, 7, -0.2, 0, Math.PI * 2); c.fill();

      // Held silver-ice needle (when not thrown)
      if (!weaver.needle) {
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(-22, -52);
        c.lineTo(58, -60);
        c.stroke();
        if (weaver.state === 'tele_dash' || weaver.state === 'tele_needle') {
          G.glow(c, 58, -60, 42, '#ffffff', 0.65);
        }
      }
      c.restore();
    }

    function drawSlashArc(c) {
      if (P.slashT <= 0) return;
      const k = P.slashT / 0.15;
      const reach = P.longNail ? 150 : 108;
      const cx = P.x + P.w / 2;
      const cy = P.y + P.h * 0.48;
      c.save();
      c.translate(cx, cy);
      let ang = 0;
      if (P.slashDir === 'left') ang = Math.PI;
      else if (P.slashDir === 'up') ang = -Math.PI / 2;
      else if (P.slashDir === 'down') ang = Math.PI / 2;
      c.rotate(ang);
      const col = P.longNail ? '#fde68a' : '#e0f2fe';
      G.glow(c, reach * 0.55, 0, reach * 0.7, col, 0.35 * k);
      c.globalAlpha = Math.min(1, k * 1.4);
      c.strokeStyle = '#ffffff';
      c.lineWidth = P.longNail ? 16 * k + 4 : 12 * k + 3;
      c.beginPath();
      c.arc(10, 0, reach * 0.72, -1.05, 1.05);
      c.stroke();
      c.strokeStyle = P.longNail ? '#fbbf24' : '#7dd3fc';
      c.lineWidth = 6 * k + 2;
      c.beginPath();
      c.arc(18, 0, reach * 0.85, -0.95, 0.95);
      c.stroke();
      c.restore();
    }

    // ------------------------------------------------------------ DRAW WORLD
    function draw(c) {
      // Deep blue-teal cavern sky gradient
      const bg = c.createLinearGradient(0, 0, 0, H);
      const inFrost = G.clamp((cam.x - 5800) / 2200, 0, 1);
      bg.addColorStop(0, inFrost > 0.5 ? '#071426' : '#060c18');
      bg.addColorStop(0.55, inFrost > 0.5 ? '#0f2847' : '#0c1f35');
      bg.addColorStop(1, '#07111e');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Far parallax layer (0.2x)
      const farX = -((cam.x * 0.2) % 2400);
      c.drawImage(farBgCanvas, Math.round(farX), 0);
      c.drawImage(farBgCanvas, Math.round(farX + 2400), 0);

      // Mid parallax layer (0.45x)
      const midX = -((cam.x * 0.45) % 2400);
      c.drawImage(midBgCanvas, Math.round(midX), 0);
      c.drawImage(midBgCanvas, Math.round(midX + 2400), 0);

      // ---- World-Space Drawing ----
      c.save();
      c.translate(-Math.round(cam.x), -Math.round(cam.y));

      // God-ray light shafts from ceiling cracks
      for (const ray of lvl.godRays) {
        if (ray.x + ray.w + 300 < cam.x || ray.x - 300 > cam.x + W) continue;
        c.save();
        const rg = c.createLinearGradient(ray.x, 100, ray.x + 140, FLOOR_Y);
        rg.addColorStop(0, ray.col);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = ray.a * (0.85 + 0.15 * Math.sin(worldT * 1.3 + ray.x));
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(ray.x, 100);
        c.lineTo(ray.x + ray.w, 100);
        c.lineTo(ray.x + ray.w + 220, FLOOR_Y);
        c.lineTo(ray.x + 80, FLOOR_Y);
        c.closePath();
        c.fill();
        c.restore();
      }

      // Platforms & Stone/Ice geometry
      for (const s of lvl.solids) {
        if (s.x + s.w < cam.x - 60 || s.x > cam.x + W + 60) continue;
        if (s.kind === 'ice') {
          c.fillStyle = '#132a45';
          c.fillRect(s.x, s.y, s.w, s.h);
          c.fillStyle = '#38bdf8';
          c.fillRect(s.x, s.y, s.w, 8);
          c.fillStyle = '#bae6fd';
          c.fillRect(s.x, s.y, s.w, 3);
        } else if (s.kind === 'wood_bridge') {
          // Super Easy cozy wooden plank bridge over spikes
          c.fillStyle = '#5a361b';
          c.fillRect(s.x, s.y, s.w, s.h);
          c.fillStyle = '#8b5a2b';
          c.fillRect(s.x, s.y, s.w, 12);
          c.fillStyle = '#c88d52';
          c.fillRect(s.x, s.y, s.w, 4);
          // Plank seams & support posts
          c.fillStyle = '#3d220f';
          for (let px = s.x + 28; px < s.x + s.w; px += 36) {
            c.fillRect(px, s.y, 3, s.h);
          }
          for (let px = s.x + 60; px < s.x + s.w - 40; px += 180) {
            c.fillRect(px, s.y + s.h, 12, 95);
          }
        } else if (s.kind === 'bridge') {
          c.fillStyle = '#1b2c44';
          c.fillRect(s.x, s.y, s.w, s.h);
          c.fillStyle = '#475569';
          c.fillRect(s.x, s.y, s.w, 6);
        } else if (s.kind === 'ceiling') {
          c.fillStyle = '#07101d';
          c.fillRect(s.x, s.y, s.w, s.h);
        } else {
          c.fillStyle = '#101d30';
          c.fillRect(s.x, s.y, s.w, s.h);
          c.fillStyle = '#243b55';
          c.fillRect(s.x, s.y, s.w, 8);
          c.fillStyle = '#3b5b7d';
          c.fillRect(s.x, s.y, s.w, 3);
        }
        // Subtle carved stone brick seams
        c.strokeStyle = 'rgba(255,255,255,0.05)';
        c.lineWidth = 2;
        c.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
      }

      // Breakable cracked walls
      for (const b of lvl.breakables) {
        if (b.broken) continue;
        const jx = b.shakeT > 0 ? G.rand(-4, 4) : 0;
        c.fillStyle = '#1e324a';
        c.fillRect(b.x + jx, b.y, b.w, b.h);
        c.strokeStyle = '#7dd3fc';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(b.x + 8 + jx, b.y + 20);
        c.lineTo(b.x + 28 + jx, b.y + b.h * 0.35);
        c.lineTo(b.x + 10 + jx, b.y + b.h * 0.65);
        c.lineTo(b.x + 30 + jx, b.y + b.h - 20);
        c.stroke();
      }

      // Boss gates
      for (const k in lvl.gates) {
        const g = lvl.gates[k];
        if (!g.closed) continue;
        c.fillStyle = '#1e293b';
        c.fillRect(g.x, g.y, g.w, g.h);
        c.strokeStyle = '#64748b';
        c.lineWidth = 3;
        for (let gy = g.y + 24; gy < g.y + g.h; gy += 36) {
          c.beginPath(); c.moveTo(g.x, gy); c.lineTo(g.x + g.w, gy); c.stroke();
        }
        c.strokeRect(g.x, g.y, g.w, g.h);
      }

      // Spikes
      for (const sp of lvl.spikes) {
        if (sp.x + sp.w < cam.x - 40 || sp.x > cam.x + W + 40) continue;
        const step = 28;
        for (let sx = sp.x; sx < sp.x + sp.w - 10; sx += step) {
          c.fillStyle = '#94a3b8';
          c.beginPath();
          c.moveTo(sx, sp.y + sp.h);
          c.lineTo(sx + step / 2, sp.y);
          c.lineTo(sx + step, sp.y + sp.h);
          c.closePath();
          c.fill();
          c.fillStyle = '#e2e8f0';
          c.beginPath();
          c.moveTo(sx + step / 2, sp.y);
          c.lineTo(sx + step * 0.65, sp.y + sp.h);
          c.lineTo(sx + step / 2, sp.y + sp.h);
          c.closePath();
          c.fill();
        }
      }

      // Crystals & Lumafly Lanterns
      for (const cr of lvl.crystals) {
        if (cr.x < cam.x - 140 || cr.x > cam.x + W + 140) continue;
        drawCrystal(c, cr);
      }
      for (const l of lvl.lanterns) {
        if (l.x < cam.x - 160 || l.x > cam.x + W + 160) continue;
        drawLantern(c, l.x, l.y, l.warm);
      }

      // Benches with Circe & Aspen
      for (const b of lvl.benches) drawBench(c, b);

      // Mom's Shop
      drawMomShop(c);

      // Cute Penguin Cameo in the Frost Wing (x=7800, y=940)
      const pengDist = G.dist(P.x + P.w / 2, P.y + P.h, 7800, 940);
      G.drawPenguin(c, 7800, 940, { scale: 4.2, t: worldT, facing: P.x < 7800 ? -1 : 1, cheer: pengDist < 260 });
      if (pengDist < 280) {
        G.drawSpeech(c, 7800 - cam.x, 865 - cam.y, "Brrr! Stay sharp — the Frost Weaver awaits ahead, Ryan!", { size: 15, maxWidth: 340 });
      }

      // Collectibles
      for (const r of lvl.rolls) if (!r.got) G.drawRoll(c, r.x, r.y, { scale: 4, t: worldT });
      for (const br of bonusRolls) if (!br.got) G.drawRoll(c, br.x, br.y, { scale: 4, t: worldT });
      if (!lvl.goldenRoll.got) G.drawRoll(c, lvl.goldenRoll.x, lvl.goldenRoll.y, { scale: 4.6, golden: true, t: worldT });
      if (!lvl.giftCard.got) G.drawGiftCard(c, lvl.giftCard.x, lvl.giftCard.y, { scale: 4.5, t: worldT });
      if (!lvl.iceCream.got) G.drawIceCream(c, lvl.iceCream.x, lvl.iceCream.y, { scale: 4.4, t: worldT });

      // Enemies & Bosses
      for (const e of lvl.enemies) drawEnemy(c, e);
      drawStaleKnight(c);
      drawFrostWeaver(c);

      // Projectiles
      for (const pr of projs) {
        if (pr.kind === 'shockwave') {
          G.glow(c, pr.x, pr.y + 10, 56, '#7dd3fc', 0.45);
          c.fillStyle = '#e0f2fe';
          c.beginPath();
          c.moveTo(pr.x - 32, pr.y + 26);
          c.quadraticCurveTo(pr.x, pr.y - 44, pr.x + 32, pr.y + 26);
          c.closePath();
          c.fill();
        } else if (pr.kind === 'silk_trap') {
          G.glow(c, pr.x, pr.y, 40, '#bae6fd', 0.35);
          c.strokeStyle = '#ffffff'; c.lineWidth = 3;
          for (let a = 0; a < Math.PI; a += Math.PI / 4) {
            c.beginPath();
            c.moveTo(pr.x - Math.cos(a + worldT * 2) * 24, pr.y - Math.sin(a + worldT * 2) * 24);
            c.lineTo(pr.x + Math.cos(a + worldT * 2) * 24, pr.y + Math.sin(a + worldT * 2) * 24);
            c.stroke();
          }
          c.fillStyle = '#7dd3fc';
          c.beginPath(); c.arc(pr.x, pr.y, 9, 0, Math.PI * 2); c.fill();
        } else {
          G.glow(c, pr.x, pr.y, 28, pr.col || '#f97316', 0.45);
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(pr.x, pr.y, 9, 0, Math.PI * 2); c.fill();
        }
      }

      // Card Piece reward
      if (cardPiece.active && !cardPiece.collected) {
        const bob = Math.sin(worldT * 4) * 10;
        G.glow(c, cardPiece.x, cardPiece.y + bob, 110, '#ffd23f', 0.48);
        c.fillStyle = '#c0392b';
        c.fillRect(cardPiece.x - 24, cardPiece.y - 32 + bob, 48, 64);
        c.fillStyle = '#ffd23f';
        c.fillRect(cardPiece.x - 24, cardPiece.y - 6 + bob, 48, 12);
        G.text('CARD PIECE!', cardPiece.x, cardPiece.y - 64 + bob, { size: 16, align: 'center', color: '#ffd23f' });
      }

      // Ryan dash afterimages
      for (const a of P.afterimages) {
        G.drawRyan(c, a.x, a.y, { scale: 4, facing: a.facing, state: 'dash', alpha: (a.life / a.max) * 0.4, shadowMode: false, noShadow: true });
      }

      // Focus heal swirling glow
      if (P.focusing) {
        const need = diff.kidMode ? 0.55 : 0.85;
        const pct = G.clamp(P.focusT / need, 0, 1);
        G.glow(c, P.x + P.w / 2, P.y + P.h / 2, 72 + pct * 30, '#e0f2fe', 0.35 + pct * 0.25);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(P.x + P.w / 2, P.y + P.h / 2, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        c.stroke();
      }

      // Ryan
      if (P.deadT <= 0) {
        const blink = P.invuln > 0 && Math.floor(worldT * 18) % 2 === 0;
        if (!blink) {
          let st = 'idle';
          if (P.dashT > 0) st = 'dash';
          else if (P.slashT > 0) st = 'attack';
          else if (!P.onGround) st = P.vy < 0 ? 'jump' : 'fall';
          else if (Math.abs(P.vx) > 25) st = 'run';
          G.drawRyan(c, P.x + P.w / 2, P.y + P.h, { scale: 4, facing: P.facing, state: st, t: worldT, flash: P.flash > 0 });
        }
        drawSlashArc(c);
      }

      // World-space particles
      parts.draw(c, 0, 0);

      c.restore();

      // ---- Screen-Space Atmosphere: Motes, Christmas Snow & Cached Vignette ----
      for (const m of motes) {
        c.fillStyle = m.col;
        c.globalAlpha = 0.22 + 0.22 * Math.sin(worldT * 2.5 + m.phase);
        c.beginPath(); c.arc(m.x, m.y, m.r, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;

      if (snowIntensity > 0.05) {
        c.fillStyle = '#ffffff';
        for (let i = 0; i < Math.floor(snow.length * snowIntensity); i++) {
          const f = snow[i];
          c.globalAlpha = f.s > 4 ? 0.8 : 0.45;
          c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s));
        }
        c.globalAlpha = 1;
      }

      // Cached Radial Vignette
      c.drawImage(vignetteCanvas, 0, 0);

      // Heal screen flash
      if (healFlashT > 0) {
        c.fillStyle = `rgba(224,242,254,${healFlashT * 0.28})`;
        c.fillRect(0, 0, W, H);
      }

      // Interactive world prompt pill (bottom-center above boss bar / KidGuide)
      if (promptText) {
        const pw = G.measure(promptText, 18) + 48;
        const py = diff.kidMode ? H - 178 : H - 140;
        c.fillStyle = 'rgba(6,12,24,0.82)';
        c.fillRect(W / 2 - pw / 2, py, pw, 48);
        c.strokeStyle = 'rgba(186,230,253,0.45)';
        c.lineWidth = 2;
        c.strokeRect(W / 2 - pw / 2, py, pw, 48);
        G.text(promptText, W / 2, py + 15, { size: 18, align: 'center', color: '#e0f2fe' });
      }
    }

    // ------------------------------------------------------------ HOLLOW KNIGHT HD HUD
    function drawHornedMask(c, cx, cy, filled, scale = 1) {
      c.save();
      c.translate(cx, cy);
      c.scale(scale, scale);
      // Horned mask silhouette
      c.beginPath();
      c.moveTo(-12, -10);
      c.lineTo(-16, -24);
      c.lineTo(-4, -14);
      c.lineTo(4, -14);
      c.lineTo(16, -24);
      c.lineTo(12, -10);
      c.quadraticCurveTo(15, 8, 0, 16);
      c.quadraticCurveTo(-15, 8, -12, -10);
      c.closePath();
      if (filled) {
        c.fillStyle = '#f8fafc';
        c.fill();
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 2;
        c.stroke();
        // Crisp dark eyes
        c.fillStyle = '#090d18';
        c.beginPath(); c.ellipse(-5, -1, 3, 4.5, 0.15, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(5, -1, 3, 4.5, -0.15, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = 'rgba(15,23,42,0.72)';
        c.fill();
        c.strokeStyle = 'rgba(148,163,184,0.48)';
        c.lineWidth = 2;
        c.stroke();
      }
      c.restore();
    }

    function drawUI(c) {
      const d = G.diff();
      const shakeX = maskShakeT > 0 ? G.rand(-4, 4) : 0;
      const shakeY = maskShakeT > 0 ? G.rand(-4, 4) : 0;

      // ---- Top-Left: Ornate Soul Vessel + Horned Masks ----
      const vx = 86 + shakeX, vy = 84 + shakeY, vr = 46;
      const soulPct = G.clamp(P.soul / 100, 0, 1);

      // Soul ready glow
      if (P.soul >= 33) {
        G.glow(c, vx, vy, 78, '#bae6fd', 0.25 + 0.12 * Math.sin(worldT * 5));
      }

      // Ornate filigree backing frame
      c.save();
      c.fillStyle = 'rgba(6, 12, 24, 0.84)';
      c.beginPath(); c.arc(vx, vy, vr + 8, 0, Math.PI * 2); c.fill();

      // Clipped Soul liquid inside vessel
      c.save();
      c.beginPath(); c.arc(vx, vy, vr, 0, Math.PI * 2); c.clip();
      const liqY = vy + vr - soulPct * (vr * 2);
      const sg = c.createLinearGradient(vx, liqY, vx, vy + vr);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.35, '#bae6fd');
      sg.addColorStop(1, '#38bdf8');
      c.fillStyle = sg;
      c.beginPath();
      c.moveTo(vx - vr, vy + vr);
      for (let x = -vr; x <= vr; x += 6) {
        const wave = Math.sin(worldT * 5 + x * 0.12) * 3.5;
        c.lineTo(vx + x, liqY + wave);
      }
      c.lineTo(vx + vr, vy + vr);
      c.closePath();
      c.fill();
      c.restore();

      // Vessel silver rim & decorative horns
      c.strokeStyle = P.soul >= 33 ? '#e0f2fe' : '#64748b';
      c.lineWidth = 4;
      c.beginPath(); c.arc(vx, vy, vr, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(vx + vr + 4, vy - 18); c.lineTo(vx + vr + 26, vy - 18);
      c.moveTo(vx + vr + 4, vy + 18); c.lineTo(vx + vr + 20, vy + 18);
      c.stroke();
      if (P.soul >= 33 && P.hp < P.maxHp) {
        G.text('HEAL', vx, vy + vr + 12, { size: 10, align: 'center', color: '#bae6fd' });
      }
      c.restore();

      // Horned Masks (wrap neatly to 2 rows if > 8 masks so Super Easy's 15+ masks look crisp)
      const cols = P.maxHp > 8 ? 8 : P.maxHp;
      const mScale = P.maxHp > 10 ? 0.88 : 1.05;
      const spacingX = P.maxHp > 10 ? 38 : 44;
      for (let i = 0; i < P.maxHp; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const mx = vx + 78 + col * spacingX;
        const my = vy - (P.maxHp > 8 ? 20 : 8) + row * 42;
        drawHornedMask(c, mx, my, i < P.hp, mScale);
      }

      // ---- Roll Counter + Golden Roll + Domino's Gift Card / Long Nail Badge ----
      const hudY = P.maxHp > 8 ? 142 : 122;
      c.fillStyle = 'rgba(6,12,24,0.72)';
      c.fillRect(154, hudY, 390, 48);
      c.strokeStyle = 'rgba(186,230,253,0.22)';
      c.lineWidth = 2;
      c.strokeRect(154, hudY, 390, 48);
      G.drawRoll(c, 184, hudY + 24, { scale: 3.2 });
      G.text('x ' + (G.state.rolls + G.world.rolls), 214, hudY + 14, { size: 20, color: '#ffe9b0' });
      if (G.world.golden) G.drawRoll(c, 344, hudY + 24, { scale: 2.6, golden: true });

      // Domino's Gift Card / Long Nail badge
      if (P.longNail) {
        G.drawPizza(c, 396, hudY + 24, { scale: 2.8, t: worldT });
        G.text('LONG NAIL', 424, hudY + 17, { size: 12, color: '#ffd23f' });
      } else if (P.hasGiftCard) {
        G.drawGiftCard(c, 396, hudY + 24, { scale: 2.8, t: worldT });
        G.text('MOM!', 430, hudY + 17, { size: 13, color: '#38bdf8' });
      }

      // ---- Top-Right: Difficulty + Controller Tag ----
      G.text(d.label.toUpperCase(), W - 28, 26, { size: 18, color: d.color, align: 'right' });
      const modeTag = G.inputMode === 'switch' ? 'SWITCH PRO' : G.inputMode === 'gamepad' ? 'CONTROLLER' : G.inputMode === 'touch' ? 'TOUCH' : 'KEYBOARD';
      G.text(modeTag + (godMode ? ' [GOD]' : ''), W - 28, 52, { size: 12, color: '#94a3b8', align: 'right' });

      // ---- Boss Bottom HP Bar ----
      const activeBoss = (stale.active && !stale.defeated)
        ? { name: 'THE STALE KNIGHT', hp: stale.hp, maxHp: stale.maxHp, col: '#f59e0b' }
        : (weaver.active && !weaver.defeated)
          ? { name: weaver.phase === 2 ? 'THE FROST WEAVER — STORM' : 'THE FROST WEAVER', hp: weaver.hp, maxHp: weaver.maxHp, col: '#38bdf8' }
          : null;

      if (activeBoss) {
        const bw = d.kidMode ? 680 : 920, bh = 22, bx = W / 2 - bw / 2, by = d.kidMode ? 52 : H - 62;
        G.text(activeBoss.name, W / 2, by - 32, { size: 20, align: 'center', color: '#f8fafc' });
        c.fillStyle = 'rgba(6,12,24,0.86)';
        c.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
        c.fillStyle = activeBoss.col;
        c.fillRect(bx, by, bw * G.clamp(activeBoss.hp / activeBoss.maxHp, 0, 1), bh);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 2;
        c.strokeRect(bx - 4, by - 4, bw + 8, bh + 8);
      }

      // Super Easy Kid-Mode Guidance Overlay
      if (d.kidMode && !cardPiece.collected) {
        if (cardPiece.active) {
          G.drawKidGuide(c, 'You beat the boss! Grab the red Card Piece!', cardPiece.x, cardPiece.y, cam.x, cam.y);
        } else if (weaver.active && !weaver.defeated) {
          G.drawKidGuide(c, 'Press ' + G.btn('action') + ' to hit the boss!', weaver.x, weaver.y - weaver.h, cam.x, cam.y);
        } else if (stale.active && !stale.defeated) {
          G.drawKidGuide(c, 'Press ' + G.btn('action') + ' to hit the boss!', stale.x, stale.y - stale.h, cam.x, cam.y);
        } else if (!stale.defeated) {
          G.drawKidGuide(c, 'Go RIGHT -> press ' + G.btn('action') + ' to swing your sword!', stale.x, stale.y - stale.h, cam.x, cam.y);
        } else {
          G.drawKidGuide(c, 'Go RIGHT -> press ' + G.btn('action') + ' to swing your sword!', weaver.x, weaver.y - weaver.h, cam.x, cam.y);
        }
      }

      // ---- Boss Title Card Overlay ----
      if (titleCard) {
        const a = Math.min(1, titleCard.t * 2.5, (titleCard.max - titleCard.t) * 2.5);
        c.save();
        c.globalAlpha = G.clamp(a, 0, 1);
        c.fillStyle = 'rgba(4,9,18,0.68)';
        c.fillRect(0, H * 0.28, W, 168);
        c.strokeStyle = 'rgba(186,230,253,0.45)';
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(W * 0.25, H * 0.28 + 12); c.lineTo(W * 0.75, H * 0.28 + 12); c.stroke();
        c.beginPath(); c.moveTo(W * 0.25, H * 0.28 + 156); c.lineTo(W * 0.75, H * 0.28 + 156); c.stroke();
        G.text(titleCard.name, W / 2, H * 0.28 + 40, { size: 46, align: 'center', color: '#f8fafc' });
        G.text(titleCard.sub, W / 2, H * 0.28 + 106, { size: 20, align: 'center', color: '#bae6fd' });
        c.restore();
      }
    }

    // ------------------------------------------------------------ LIFECYCLE & DEBUG
    function enter() {
      G.music.play('depths_cavern');
      G.debug = {
        teleportMiniBoss() {
          P.x = 4830; P.y = FLOOR_Y - P.h; P.vx = 0; P.vy = 0;
          cam.x = G.clamp(P.x - W / 2, 0, WORLD_W - W);
          return 'Teleported before The Stale Knight';
        },
        teleportBoss() {
          stale.defeated = true; stale.active = false;
          lvl.gates.miniLeft.closed = false; lvl.gates.miniRight.closed = false;
          P.x = 9250; P.y = FLOOR_Y - P.h; P.vx = 0; P.vy = 0;
          cam.x = G.clamp(P.x - W / 2, 0, WORLD_W - W);
          return 'Teleported before The Frost Weaver';
        },
        godMode(on) {
          godMode = on == null ? !godMode : !!on;
          G.toast('God Mode: ' + (godMode ? 'ON' : 'OFF'), 1.5, '#ffd23f');
          return godMode;
        },
        killBoss() {
          if (stale.active && !stale.defeated) { defeatStaleKnight(); return 'Killed The Stale Knight'; }
          if (!weaver.active && !weaver.defeated) triggerFrostWeaver();
          if (weaver.active && !weaver.defeated) { defeatFrostWeaver(); return 'Killed The Frost Weaver & spawned Card Piece'; }
          return 'No active boss';
        },
        giveGiftCard() {
          lvl.giftCard.got = true;
          P.hasGiftCard = true;
          G.addGiftCard("DOMINO'S GIFT CARD! (Debug)");
          return 'Gave Domino\'s Gift Card';
        },
        redeemPizza() {
          redeemGiftCard(false);
          return 'Redeemed Hot Pizza (Long Nail)';
        },
        collectCardPiece() {
          if (cardPiece.active && !cardPiece.collected) {
            P.x = cardPiece.x - P.w / 2;
            P.y = cardPiece.y - P.h / 2;
            return 'Moved Ryan to Card Piece';
          }
          return 'Card Piece not active';
        },
        state() {
          return {
            x: Math.round(P.x), y: Math.round(P.y), hp: P.hp, maxHp: P.maxHp,
            soul: Math.round(P.soul), longNail: P.longNail, hasGiftCard: P.hasGiftCard,
            staleActive: stale.active, staleHp: stale.hp, staleDefeated: stale.defeated,
            weaverActive: weaver.active, weaverHp: weaver.hp, weaverDefeated: weaver.defeated,
            cardPieceActive: cardPiece.active, diff: G.state.difficulty
          };
        }
      };
    }

    function exit() {
      G.music.stop();
    }

    return { enter, exit, update, draw, drawUI };
  }

  G.registerWorld({
    index: 2,
    id: 'depths',
    name: 'Hollow Depths',
    subtitle: 'No cost too great.',
    color: '#081426',
    hud: false,
    controls: () => [
      G.btn('move') + ': Move & Aim Nail (4-Way)',
      G.btn('jump') + ': Jump (Hold for height)',
      G.btn('action') + ': Nail Slash / Down-Slash to Pogo / Hold to Focus Heal',
      G.btn('dash') + ': Mothwing Cloak Dash',
      'Up: Rest on Bench / Talk to Mom'
    ],
    create
  });
})();
