// =====================================================================
//  WORLD 1 HD: "THE DIG" — Terraria HD Homage (1920x1080)
//  Biomes: Snowy Hill, Forest, Starter House, Stone Caves,
//  Glowing Mushroom Cavern, Underworld Lava, Sky Island.
//  Boss: King Slime -> unlocks 360° Grappling Hook.
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const T = 32;            // Tile size (px)
  const TW = 180, TH = 64; // World size: 5760 x 2048 px

  // Tile IDs
  const AIR = 0, DIRT = 1, GRASS = 2, STONE = 3, COPPER = 4, IRON = 5, GOLD = 6,
        WOOD = 7, PLAT = 8, TORCH = 9, CLOUD = 10, SKY_BRICK = 11, LAVA = 12,
        MUSH_DIRT = 13, BEDROCK = 14, SNOW_GRASS = 15;

  // Background Wall IDs
  const BG_SKY = 0, BG_DIRT = 1, BG_STONE = 2, BG_WOOD = 3, BG_MUSH = 4, BG_HELL = 5;

  const SOLID = new Set([DIRT, GRASS, STONE, COPPER, IRON, GOLD, WOOD, CLOUD, SKY_BRICK, MUSH_DIRT, BEDROCK, SNOW_GRASS]);
  const MINEABLE = new Set([DIRT, GRASS, STONE, COPPER, IRON, GOLD, MUSH_DIRT, SNOW_GRASS]);
  const TILE_HP = {
    [DIRT]: 2, [GRASS]: 2, [SNOW_GRASS]: 2, [MUSH_DIRT]: 3,
    [STONE]: 4, [COPPER]: 5, [IRON]: 6, [GOLD]: 7
  };

  // ------------------------------------------------------------ MUSIC
  G.music.define('dig_day', {
    bpm: 118, div: 2, loop: true,
    channels: [
      { wave: 'square', vol: 0.045, notes: 'E5 . G5 A5 B5 - A5 G5 E5 . D5 E5 G5 - . . C5 . E5 G5 A5 - G5 E5 D5 - . . B4 . D5 E5' },
      { wave: 'triangle', vol: 0.075, notes: 'C3 - G3 - C3 - G3 - G2 - D3 - G2 - D3 - A2 - E3 - A2 - E3 - G2 - D3 - B2 - G2 -' },
      { wave: 'noise', vol: 0.025, notes: 'k . h . s . h . k . h . s . h h' }
    ]
  });
  G.music.define('dig_night', {
    bpm: 92, div: 2, loop: true,
    channels: [
      { wave: 'triangle', vol: 0.06, notes: 'A4 - E5 - C5 - B4 - A4 - G4 - E4 - . . F4 - C5 - A4 - G4 - E4 - - - . . . .' },
      { wave: 'sine', vol: 0.07, notes: 'A2 - - - E2 - - - F2 - - - C3 - - - D2 - - - A2 - - - E2 - - - E2 - - -' }
    ]
  });
  G.music.define('dig_boss', {
    bpm: 148, div: 2, loop: true,
    channels: [
      { wave: 'square', vol: 0.055, notes: 'E4 E4 G4 E4 A4 - G4 F#4 E4 E4 B4 A4 G4 - F#4 D4 E4 E4 G4 E4 C5 - B4 A4 B4 - A4 G4 F#4 - D4 .' },
      { wave: 'sawtooth', vol: 0.04, notes: 'E2 E2 E3 E2 E2 E2 E3 E2 C2 C2 C3 C2 D2 D2 D3 D2' },
      { wave: 'noise', vol: 0.04, notes: 'k h s h k k s h k h s h k s k s' }
    ]
  });

  // Deterministic PRNG for world gen
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // Ore requirements by difficulty
  function getOreReq(diffId) {
    if (diffId === 'supereasy') return { cu: 1, fe: 1, au: 1 };
    if (diffId === 'easy') return { cu: 3, fe: 2, au: 1 };
    if (diffId === 'normal') return { cu: 6, fe: 4, au: 2 };
    return { cu: 8, fe: 6, au: 3 };
  }

  // Build cached static parallax mountain & tree silhouettes (60fps!)
  let bgCache = null;
  function getBgCache() {
    if (bgCache) return bgCache;
    const far = document.createElement('canvas');
    far.width = 1920; far.height = 520;
    const fc = far.getContext('2d');
    // Distant mountain range
    fc.fillStyle = '#334e6b';
    fc.beginPath(); fc.moveTo(0, 520);
    const pts = [0, 340, 180, 190, 360, 290, 560, 140, 780, 270, 980, 110, 1210, 260, 1420, 155, 1650, 280, 1820, 180, 1920, 340];
    for (let i = 0; i < pts.length; i += 2) fc.lineTo(pts[i], pts[i + 1]);
    fc.lineTo(1920, 520); fc.closePath(); fc.fill();
    // Snow caps
    fc.fillStyle = 'rgba(235,245,255,0.55)';
    [[560, 140, 62], [980, 110, 74], [1420, 155, 58]].forEach(([mx, my, r]) => {
      fc.beginPath(); fc.moveTo(mx, my); fc.lineTo(mx - r, my + r * 0.72); fc.lineTo(mx - r * 0.3, my + r * 0.55);
      fc.lineTo(mx, my + r * 0.78); fc.lineTo(mx + r * 0.35, my + r * 0.52); fc.lineTo(mx + r, my + r * 0.72); fc.closePath(); fc.fill();
    });

    const mid = document.createElement('canvas');
    mid.width = 1920; mid.height = 380;
    const mc = mid.getContext('2d');
    mc.fillStyle = '#1f4238';
    mc.beginPath(); mc.moveTo(0, 380);
    for (let x = 0; x <= 1920; x += 40) {
      const y = 210 + Math.sin(x * 0.006) * 45 + Math.cos(x * 0.015) * 22;
      mc.lineTo(x, y);
    }
    mc.lineTo(1920, 380); mc.closePath(); mc.fill();
    // Distant pine silhouettes
    mc.fillStyle = '#17342c';
    for (let x = 20; x < 1900; x += 68) {
      const base = 220 + Math.sin(x * 0.006) * 45 + Math.cos(x * 0.015) * 22;
      const th = 48 + ((x * 17) % 36);
      mc.beginPath(); mc.moveTo(x, base - th); mc.lineTo(x - 18, base + 12); mc.lineTo(x + 18, base + 12); fc && mc.closePath(); mc.fill();
    }
    bgCache = { far, mid };
    return bgCache;
  }

  // Create World 1 Scene
  function createWorld() {
    const diff = G.diff();
    const kidMode = !!diff.kidMode;
    const oreReq = getOreReq(diff.id);
    const rng = makeRng(20251225);

    const grid = new Uint8Array(TW * TH);
    const hpGrid = new Uint8Array(TW * TH);
    const bgGrid = new Uint8Array(TW * TH);

    const idx = (x, y) => y * TW + x;
    const inB = (x, y) => x >= 0 && x < TW && y >= 0 && y < TH;
    const get = (x, y) => (inB(x, y) ? grid[idx(x, y)] : BEDROCK);
    const set = (x, y, t) => {
      if (!inB(x, y)) return;
      grid[idx(x, y)] = t;
      hpGrid[idx(x, y)] = TILE_HP[t] || 0;
    };
    const getBg = (x, y) => (inB(x, y) ? bgGrid[idx(x, y)] : BG_STONE);
    const setBg = (x, y, b) => { if (inB(x, y)) bgGrid[idx(x, y)] = b; };

    // Surface height profile
    const surfY = new Int16Array(TW);
    for (let x = 0; x < TW; x++) {
      let y = 26;
      if (x < 38) {
        // Snowy western hill
        y = 24 - Math.round(Math.sin((x / 38) * Math.PI) * 3);
      } else if (x >= 42 && x <= 64) {
        // Flat house pad
        y = 26;
      } else if (x >= 122 && x <= 172) {
        // Flat Slime Arena clearing
        y = 26;
      } else {
        y = 26 + Math.round(Math.sin(x * 0.14) * 1.4 + Math.cos(x * 0.07) * 1);
      }
      surfY[x] = y;
    }

    // Fill terrain layers
    for (let x = 0; x < TW; x++) {
      const sy = surfY[x];
      const isSnow = x < 40;
      for (let y = sy; y < TH; y++) {
        if (y === TH - 1 || x === 0 || x === TW - 1) {
          set(x, y, BEDROCK); setBg(x, y, BG_HELL);
        } else if (y === sy) {
          set(x, y, isSnow ? SNOW_GRASS : GRASS);
          setBg(x, y, BG_DIRT);
        } else if (y < sy + 5) {
          set(x, y, DIRT);
          setBg(x, y, BG_DIRT);
        } else if (y < 55) {
          set(x, y, STONE);
          setBg(x, y, BG_STONE);
        } else {
          set(x, y, STONE);
          setBg(x, y, BG_HELL);
        }
      }
    }

    // Carve helper
    function carveCircle(cx, cy, rx, ry, bgType) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          if (!inB(x, y) || y >= TH - 2 || x <= 1 || x >= TW - 2) continue;
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          if (nx * nx + ny * ny <= 1) {
            set(x, y, AIR);
            if (bgType != null) setBg(x, y, bgType);
          }
        }
      }
    }

    // Main mine entrance shaft near x = 71..74 descending to stone caves
    for (let y = surfY[72]; y <= 38; y++) {
      for (let dx = -1; dx <= 2; dx++) {
        set(72 + dx, y, AIR);
        if (y > surfY[72]) setBg(72 + dx, y, y < 31 ? BG_DIRT : BG_STONE);
      }
      if (y % 3 === 0) {
        set(72, y, PLAT); set(73, y, PLAT);
      }
    }
    set(71, 28, TORCH); set(74, 33, TORCH); set(71, 37, TORCH);

    // Winding underground stone caves
    const caveRooms = [
      [58, 35, 8, 4], [44, 37, 7, 4], [62, 39, 9, 4], [78, 38, 10, 4],
      [90, 41, 8, 4], [52, 46, 9, 4], [74, 47, 11, 5], [88, 49, 8, 4],
      [36, 44, 7, 4], [150, 40, 8, 4], [160, 46, 7, 4]
    ];
    for (const [cx, cy, rx, ry] of caveRooms) carveCircle(cx, cy, rx, ry, BG_STONE);

    // Connect cave rooms with tunnels
    const tunnels = [
      [72, 38, 62, 39], [62, 39, 44, 37], [72, 38, 90, 41], [90, 41, 104, 43],
      [74, 47, 72, 38], [74, 47, 52, 46], [52, 46, 36, 44], [74, 47, 88, 49],
      [88, 49, 102, 46], [74, 47, 74, 56], [136, 44, 150, 40]
    ];
    for (const [x1, y1, x2, y2] of tunnels) {
      const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
      for (let i = 0; i <= steps; i++) {
        const tx = Math.round(G.lerp(x1, x2, i / steps));
        const ty = Math.round(G.lerp(y1, y2, i / steps));
        carveCircle(tx, ty, 2.2, 2.1, BG_STONE);
      }
    }

    // Glowing Mushroom Cavern (x = 98..146, y = 38..49)
    carveCircle(112, 43, 14, 6, BG_MUSH);
    carveCircle(128, 44, 16, 6.5, BG_MUSH);
    carveCircle(140, 43, 9, 5, BG_MUSH);
    // Floor & ceiling bioluminescent mushroom dirt
    for (let x = 97; x <= 148; x++) {
      for (let y = 36; y <= 51; y++) {
        if (get(x, y) === STONE && (get(x, y - 1) === AIR || get(x, y + 1) === AIR)) {
          set(x, y, MUSH_DIRT);
        }
        if (get(x, y) === AIR && y >= 37 && y <= 50) setBg(x, y, BG_MUSH);
      }
    }
    // Flat pedestal for Domino's Gift Card inside Mushroom Cavern
    for (let x = 119; x <= 125; x++) {
      set(x, 46, MUSH_DIRT);
      set(x, 45, AIR); set(x, 44, AIR); set(x, 43, AIR);
    }

    // Secret Deep West Alcove (Golden Roll!)
    carveCircle(24, 52, 7, 3.5, BG_STONE);
    for (let x = 20; x <= 28; x++) set(x, 54, STONE);
    set(21, 53, TORCH); set(27, 53, TORCH);
    // Narrow cracked hint passage from (36, 47) toward (31, 51) (partially blocked by dirt so Ryan mines in!)
    for (let i = 0; i < 6; i++) {
      set(35 - i, 47 + Math.floor(i * 0.7), DIRT);
      set(35 - i, 48 + Math.floor(i * 0.7), DIRT);
    }

    // Underworld Lava Layer (y = 55..62)
    for (let x = 8; x < TW - 8; x++) {
      for (let y = 55; y <= 61; y++) {
        set(x, y, AIR);
        setBg(x, y, BG_HELL);
      }
      // Molten lava pools at y = 59..61
      if (x % 22 < 16) {
        for (let y = 59; y <= 61; y++) set(x, y, LAVA);
      } else {
        // Stone islands between lava pools
        for (let y = 58; y <= 62; y++) set(x, y, STONE);
      }
      // Stone ceiling bridges & hanging stalactites
      if (x % 9 === 0) set(x, 55, STONE);
      if (x % 15 === 0) { set(x, 55, STONE); set(x, 56, STONE); }
    }
    // Platforms over lava near the main drop shaft (x = 68..82)
    for (let x = 68; x <= 82; x++) set(x, 57, PLAT);
    set(70, 56, TORCH); set(80, 56, TORCH);

    // Cave ledge for Chocolate Ice Cream (x = 59..65, y = 39)
    for (let x = 59; x <= 65; x++) {
      set(x, 39, STONE);
      set(x, 38, AIR); set(x, 37, AIR);
    }
    set(60, 38, TORCH);

    // Scatter Ore Veins
    function placeVein(tile, cx, cy, count) {
      let x = cx, y = cy;
      for (let i = 0; i < count; i++) {
        if (inB(x, y) && (get(x, y) === STONE || get(x, y) === DIRT)) set(x, y, tile);
        x += Math.floor(rng() * 3) - 1;
        y += Math.floor(rng() * 3) - 1;
      }
    }
    for (let i = 0; i < 42; i++) placeVein(COPPER, Math.floor(rng() * (TW - 12)) + 6, 28 + Math.floor(rng() * 14), 4 + Math.floor(rng() * 4));
    for (let i = 0; i < 34; i++) placeVein(IRON, Math.floor(rng() * (TW - 12)) + 6, 33 + Math.floor(rng() * 15), 3 + Math.floor(rng() * 4));
    for (let i = 0; i < 28; i++) placeVein(GOLD, Math.floor(rng() * (TW - 12)) + 6, 40 + Math.floor(rng() * 15), 3 + Math.floor(rng() * 3));

    // Guaranteed rich ore veins along the main shaft & caves so player never has to hunt endlessly
    placeVein(COPPER, 68, 30, 5); placeVein(COPPER, 76, 32, 5); placeVein(COPPER, 65, 36, 4);
    placeVein(IRON, 69, 36, 4); placeVein(IRON, 79, 41, 5); placeVein(IRON, 85, 44, 4);
    placeVein(GOLD, 72, 49, 4); placeVein(GOLD, 95, 47, 4); placeVein(GOLD, 64, 53, 5);

    // Super Easy (kidMode): 1/1/1 ore right next to the Starter House + fluffy cloud staircase to Sky Island!
    if (kidMode) {
      set(64, 27, COPPER); set(65, 27, COPPER);
      set(66, 27, IRON); set(67, 27, IRON);
      set(68, 27, GOLD); set(69, 27, GOLD);

      // Gentle fluffy cloud staircase from right outside the starter house up to Sky Island (x=80, y=10)
      const kidClouds = [
        [63, 24, 4], [66, 22, 4], [69, 20, 4], [72, 18, 4],
        [74, 16, 4], [76, 14, 4], [77, 12, 4]
      ];
      for (const [cx, cy, w] of kidClouds) {
        for (let i = 0; i < w; i++) set(cx + i, cy, CLOUD);
      }
    }

    // ------------------------------------------------------------ STARTER HOUSE (x = 44..61, floor y = 26)
    const HOUSE_L = 44, HOUSE_R = 61, HOUSE_FLOOR = 26, HOUSE_ROOF = 19;
    for (let x = HOUSE_L; x <= HOUSE_R; x++) {
      set(x, HOUSE_FLOOR, WOOD);
      set(x, HOUSE_ROOF, WOOD);
      for (let y = HOUSE_ROOF + 1; y < HOUSE_FLOOR; y++) {
        set(x, y, AIR);
        setBg(x, y, BG_WOOD);
      }
      // Pitched roof overhang
      if (x > HOUSE_L && x < HOUSE_R) set(x, HOUSE_ROOF - 1, WOOD);
    }
    // Side walls with 3-tile-high open doorways (y = 23..25)
    for (let y = HOUSE_ROOF; y <= 22; y++) {
      set(HOUSE_L, y, WOOD);
      set(HOUSE_R, y, WOOD);
    }
    // Interior torches & loft platform
    set(46, 22, TORCH); set(59, 22, TORCH);
    set(42, 25, TORCH); set(63, 25, TORCH);
    for (let x = 48; x <= 57; x++) set(x, 22, PLAT);

    // Slime Arena clearing torches & pillars (x = 124..166)
    set(126, 25, TORCH); set(146, 25, TORCH); set(164, 25, TORCH);

    // ------------------------------------------------------------ SKY ISLAND (x = 80..108, y = 6..12)
    for (let x = 80; x <= 108; x++) {
      const distC = Math.abs(x - 94) / 14;
      const thick = Math.max(1, Math.round((1 - distC * distC) * 4));
      for (let dy = 0; dy < thick; dy++) {
        set(x, 10 + dy, dy === 0 ? GRASS : CLOUD);
      }
      if (x >= 87 && x <= 101) {
        set(x, 10, SKY_BRICK);
      }
    }
    // Golden Sky Shrine upper pillars & roof (leave y = 7..9 open as wide doorways on both sides!)
    for (let y = 5; y <= 6; y++) { set(89, y, SKY_BRICK); set(99, y, SKY_BRICK); }
    for (let x = 88; x <= 100; x++) set(x, 4, SKY_BRICK);
    set(90, 9, TORCH); set(98, 9, TORCH);

    // Stepping-stone cloud islands leading up toward Sky Island (fun grappling chain!)
    const cloudSteps = [
      [76, 20, 5], [86, 17, 5], [102, 18, 5], [78, 14, 4], [110, 14, 5], [94, 15, 4]
    ];
    for (const [cx, cy, w] of cloudSteps) {
      for (let i = 0; i < w; i++) set(cx + i, cy, CLOUD);
    }

    // Decorative Surface Trees, Flowers, & Glowing Mushrooms (non-blocking scenery)
    const trees = [];
    for (let x = 6; x < TW - 6; x += 6) {
      if ((x >= 40 && x <= 66) || (x >= 69 && x <= 77) || (x >= 124 && x <= 168)) continue;
      if (rng() < 0.65) {
        trees.push({
          x: x * T + 16, y: surfY[x] * T,
          h: 110 + Math.floor(rng() * 70),
          snow: x < 40,
          sway: rng() * 6
        });
      }
    }
    const flowers = [];
    for (let x = 40; x < TW - 4; x += 2) {
      if ((x >= 43 && x <= 62) || (x >= 70 && x <= 75)) continue;
      if (rng() < 0.4) {
        flowers.push({
          x: x * T + 16, y: surfY[x] * T,
          color: G.choice(['#f43f5e', '#fbbf24', '#a855f7', '#38bdf8', '#fb7185'])
        });
      }
    }
    const giantMushrooms = [];
    for (let x = 100; x <= 144; x += 4) {
      for (let y = 39; y <= 49; y++) {
        if (get(x, y) === MUSH_DIRT && get(x, y - 1) === AIR && get(x, y - 2) === AIR) {
          if (rng() < 0.72) {
            giantMushrooms.push({
              x: x * T + 16, y: y * T,
              h: 36 + Math.floor(rng() * 44),
              capR: 18 + Math.floor(rng() * 18),
              phase: rng() * 6.28
            });
          }
          break;
        }
      }
    }

    // ------------------------------------------------------------ COLLECTIBLES
    // 15 Bread Rolls (some buried in dirt, some in caves, snowy hill, mushroom cavern, underworld, Sky Island)
    const rollSpots = [
      [14, surfY[14] - 2], [28, surfY[28] - 2],   // Snowy hill
      [84, surfY[84] - 2], [112, surfY[112] - 2], // Surface forest
      [144, surfY[144] - 2],                      // Slime Arena
      [67, 29], [52, 31],                         // Buried in dirt! (mining reveals them)
      [44, 36], [78, 37], [52, 45],               // Stone caves
      [108, 43], [136, 43],                       // Glowing Mushroom Cavern
      [75, 55],                                   // Underworld bridge
      [83, 8], [105, 8]                           // Sky Island
    ];
    const rolls = rollSpots.map(([tx, ty]) => ({ x: tx * T + 16, y: ty * T + 16, got: false }));

    const goldenRoll = { x: 24 * T + 16, y: 52 * T + 16, got: false };
    const giftCard = { x: 122 * T + 16, y: 44 * T + 16, got: false };
    const iceCream = { x: 62 * T + 16, y: 37 * T + 16, got: false };
    const cardPiece = { x: 94 * T + 16, y: 8 * T + 16, got: false };

    // Floating Pizza toast visual when Domino's Gift Card is collected
    let pizzaBanner = null;

    // ------------------------------------------------------------ PLAYER (RYAN)
    const maxHp = kidMode ? 15 : (diff.id === 'easy' ? 9 : diff.id === 'normal' ? 6 : diff.id === 'hard' ? 5 : 4);
    const spawnX = 53 * T, spawnY = HOUSE_FLOOR * T;
    const player = {
      x: spawnX, y: spawnY, vx: 0, vy: 0,
      w: 28, h: 74, facing: 1,
      onGround: false, coyote: 0, jumpBuf: 0, dropTimer: 0,
      hp: maxHp, maxHp, invuln: 0, flash: 0,
      regenTimer: 0, speedBoost: 0,
      swingT: 0, swingAngle: 0, mineCd: 0,
      ore: { cu: 0, fe: 0, au: 0 },
      dirt: 30,
      hasHook: false,
      god: false
    };

    // Grappling Hook state
    const hook = {
      state: 'idle', // 'idle' | 'fly' | 'latch'
      x: 0, y: 0, vx: 0, vy: 0,
      maxLen: 540
    };

    // Workbench & NPCs
    const workbench = { x: 50 * T + 16, y: HOUSE_FLOOR * T };
    const lillian = { x: 56 * T + 16, y: HOUSE_FLOOR * T, facing: -1 };
    const circe = { x: 47 * T + 16, y: HOUSE_FLOOR * T, meowCd: 0 };
    const penguin = { x: 22 * T, y: surfY[22] * T, dir: 1, minX: 10 * T, maxX: 34 * T, chirpCd: 0 };

    // ------------------------------------------------------------ ENEMIES & KING SLIME
    const enemies = [];
    let enemySpawnCd = 2.0;

    function spawnEnemy(type, x, y) {
      if (enemies.length >= 14) return;
      const hpMult = diff.enemyMult;
      if (type === 'slime') {
        enemies.push({ type, x, y, vx: 0, vy: 0, w: 36, h: 28, hp: Math.max(18, Math.round(35 * hpMult)), maxHp: Math.max(18, Math.round(35 * hpMult)), hopCd: G.rand(0.6, 1.8), color: G.choice(['#22c55e', '#38bdf8']), flash: 0, dmg: 1 });
      } else if (type === 'spore_slime') {
        enemies.push({ type, x, y, vx: 0, vy: 0, w: 38, h: 30, hp: Math.max(20, Math.round(45 * hpMult)), maxHp: Math.max(20, Math.round(45 * hpMult)), hopCd: G.rand(0.5, 1.5), color: '#38bdf8', glow: true, flash: 0, dmg: 1 });
      } else if (type === 'bat') {
        enemies.push({ type, x, y, vx: 0, vy: 0, w: 34, h: 24, hp: Math.max(15, Math.round(30 * hpMult)), maxHp: Math.max(15, Math.round(30 * hpMult)), phase: G.rand(0, 6.28), flash: 0, dmg: 1 });
      } else if (type === 'eye') {
        enemies.push({ type, x, y, vx: 0, vy: 0, w: 36, h: 36, hp: Math.max(20, Math.round(40 * hpMult)), maxHp: Math.max(20, Math.round(40 * hpMult)), phase: G.rand(0, 6.28), flash: 0, dmg: 1 });
      }
    }

    // Seed a few initial cave bats & mushroom slimes
    spawnEnemy('bat', 66 * T, 38 * T);
    spawnEnemy('bat', 84 * T, 42 * T);
    spawnEnemy('spore_slime', 112 * T, 44 * T);
    spawnEnemy('spore_slime', 132 * T, 44 * T);
    spawnEnemy('slime', 95 * T, surfY[95] * T - 20);
    spawnEnemy('slime', 136 * T, surfY[136] * T - 20);

    // King Slime Boss
    const bossMaxHp = Math.max(40, Math.round(240 * diff.bossHpMult));
    const boss = {
      active: false, defeated: false, pendingSurface: false,
      x: 146 * T, y: 20 * T, vx: 0, vy: 0,
      w: 152, h: 128,
      hp: bossMaxHp, maxHp: bossMaxHp,
      onGround: false,
      state: 'idle', // 'idle' | 'windup' | 'jump' | 'teleport_out' | 'teleport_in'
      timer: 1.0,
      stuckTimer: 0,
      splitMark: 0.75,
      squashX: 1, squashY: 1,
      flash: 0
    };

    // Grappling Hook Core drop
    let hookDrop = null;

    // Snow flurries & ambient particles
    const parts = new G.Particles();
    const flurries = Array.from({ length: 75 }, () => ({
      x: G.rand(0, W), y: G.rand(0, H), s: G.rand(2, 5), vy: G.rand(28, 70), w: G.rand(0, 6.28)
    }));

    // Lighting offscreen buffer (120 x 68 -> 16px per cell at 1920x1080)
    const LM_W = 120, LM_H = 68;
    const lmCanvas = document.createElement('canvas');
    lmCanvas.width = LM_W; lmCanvas.height = LM_H;
    const lmCtx = lmCanvas.getContext('2d');

    // Camera & Time
    let camX = G.clamp(player.x - W / 2, 0, TW * T - W);
    let camY = G.clamp(player.y - H * 0.58, 0, TH * T - H);
    let worldT = 0;
    let dayCycleT = 12; // 0..90s cycle; starts in bright morning
    const DAY_LEN = 90;
    let completed = false;
    let currentMusic = null;

    function getNightAlpha() {
      const p = (dayCycleT % DAY_LEN) / DAY_LEN; // 0..0.45 day, 0.45..0.55 dusk, 0.55..0.88 night, 0.88..1 dawn
      if (p < 0.42) return 0;
      if (p < 0.54) return (p - 0.42) / 0.12;
      if (p < 0.88) return 1;
      return Math.max(0, 1 - (p - 0.88) / 0.12);
    }

    function updateMusic() {
      let want = 'dig_day';
      if (boss.active) want = 'dig_boss';
      else if (getNightAlpha() > 0.5 || player.y > 32 * T) want = 'dig_night';
      if (want !== currentMusic) {
        currentMusic = want;
        G.music.play(want);
      }
    }

    function isSafeZone(x, y) {
      return x > (HOUSE_L - 1) * T && x < (HOUSE_R + 1) * T && y > (HOUSE_ROOF - 1) * T && y <= (HOUSE_FLOOR + 1) * T;
    }

    function oreComplete() {
      return player.ore.cu >= oreReq.cu && player.ore.fe >= oreReq.fe && player.ore.au >= oreReq.au;
    }

    function spawnKingSlime(forceNearPlayer) {
      if (boss.active || boss.defeated) return;
      if (!forceNearPlayer && player.y > 30 * T) {
        if (!boss.pendingSurface) {
          boss.pendingSurface = true;
          G.sfx('boss');
          G.toast('KING SLIME AWAKENS ON THE SURFACE!', 3.2, '#38bdf8');
        }
        return;
      }
      boss.active = true;
      boss.pendingSurface = false;
      boss.hp = boss.maxHp;
      boss.splitMark = 0.75;
      boss.x = G.clamp(player.x + (player.facing * 260), 18 * T, (TW - 18) * T);
      boss.y = Math.max(12 * T, player.y - 360);
      boss.vx = 0; boss.vy = 100;
      boss.state = 'jump';
      boss.timer = 1.2;
      boss.stuckTimer = 0;
      G.sfx('boss');
      G.shake(14, 0.45);
      G.rumble(260, 0.5, 0.7);
      G.toast('KING SLIME HAS ARRIVED!', 3.0, '#38bdf8');
      updateMusic();
    }

    function killKingSlime() {
      if (!boss.active && boss.defeated) return;
      boss.active = false;
      boss.defeated = true;
      boss.hp = 0;
      G.sfx('explode');
      G.sfx('craft');
      G.shake(18, 0.6);
      G.hitstop(0.08);
      G.rumble(300, 0.7, 0.9);
      parts.emit(boss.x, boss.y - 60, { count: 48, color: ['#38bdf8', '#60a5fa', '#ffd23f', '#ffffff'], speed: 420, gravity: 480, life: 1.1, size: 12, glow: true });
      hookDrop = { x: boss.x, y: boss.y - 40, vy: -260, t: 0 };
      G.toast('KING SLIME DEFEATED! Grab the Hook Core!', 3.2, '#ffd23f');
      updateMusic();
    }

    function unlockHook() {
      if (player.hasHook) return;
      player.hasHook = true;
      hookDrop = null;
      G.sfx('craft');
      G.rumble(180, 0.45, 0.6);
      parts.emit(player.x, player.y - 44, { count: 32, color: ['#ffd23f', '#38bdf8', '#ffffff'], speed: 300, life: 0.9, size: 8, glow: true });
      G.toast('GRAPPLING HOOK UNLOCKED! Press ' + G.btn('dash') + ' to climb to the Sky Island!', 4.0, '#ffd23f');
    }

    function hurtPlayer(dmg, kbX, kbY) {
      if (player.invuln > 0 || player.god || completed) return;
      if (kidMode) {
        // Super Easy: 0 damage, friendly playful bounce!
        player.invuln = 0.9;
        player.vx = kbX || -player.facing * 260;
        player.vy = kbY != null ? kbY : -380;
        G.sfx('bounce');
        parts.emit(player.x, player.y - 36, { count: 10, color: ['#ffd23f', '#ff8ad8', '#fff'], speed: 200, gravity: 300, life: 0.4, size: 7, glow: true });
        return;
      }
      player.hp -= dmg;
      player.invuln = kidMode ? 1.5 : 1.0;
      player.flash = 0.25;
      player.vx = kbX || -player.facing * 260;
      player.vy = kbY != null ? kbY : -320;
      hook.state = 'idle';
      G.sfx('hurt');
      G.shake(10, 0.22);
      G.rumble(160, 0.5, 0.6);
      parts.emit(player.x, player.y - 36, { count: 14, color: ['#ef4444', '#fca5a5'], speed: 240, gravity: 400, life: 0.45, size: 7 });
      if (player.hp <= 0) {
        const restarted = G.die();
        if (!restarted) {
          player.hp = player.maxHp;
          player.x = spawnX; player.y = spawnY;
          player.vx = 0; player.vy = 0;
          player.invuln = 1.6;
          hook.state = 'idle';
          if (boss.active) {
            // Reset boss cleanly to arena/pending so player isn't spawn-camped
            boss.active = false;
            boss.pendingSurface = false;
            boss.hp = boss.maxHp;
            updateMusic();
          }
        }
      }
    }

    // Tile collision resolution (AABB with bottom-center entity origin)
    function moveEntity(e, dt, allowPlatDrop, autoStep) {
      const hw = e.w / 2;
      // Horizontal
      const oldX = e.x;
      e.x += e.vx * dt;
      let hitWall = false;
      const topY = Math.floor((e.y - e.h + 2) / T);
      const botY = Math.floor((e.y - 2) / T);
      if (e.vx > 0) {
        const tx = Math.floor((e.x + hw) / T);
        for (let ty = topY; ty <= botY; ty++) {
          if (SOLID.has(get(tx, ty))) {
            // 1-tile Terraria auto-step when on ground
            if (autoStep && e.onGround && ty === botY && !SOLID.has(get(tx, ty - 1)) && !SOLID.has(get(tx, ty - 2)) && !SOLID.has(get(tx, ty - 3))) {
              e.y = ty * T;
            } else {
              e.x = tx * T - hw - 0.01;
              e.vx = 0;
              hitWall = true;
            }
            break;
          }
        }
      } else if (e.vx < 0) {
        const tx = Math.floor((e.x - hw) / T);
        for (let ty = topY; ty <= botY; ty++) {
          if (SOLID.has(get(tx, ty))) {
            if (autoStep && e.onGround && ty === botY && !SOLID.has(get(tx, ty - 1)) && !SOLID.has(get(tx, ty - 2)) && !SOLID.has(get(tx, ty - 3))) {
              e.y = ty * T;
            } else {
              e.x = (tx + 1) * T + hw + 0.01;
              e.vx = 0;
              hitWall = true;
            }
            break;
          }
        }
      }

      // Vertical
      const prevY = e.y;
      e.y += e.vy * dt;
      e.onGround = false;
      const leftX = Math.floor((e.x - hw + 2) / T);
      const rightX = Math.floor((e.x + hw - 2) / T);
      if (e.vy >= 0) {
        const ty = Math.floor(e.y / T);
        for (let tx = leftX; tx <= rightX; tx++) {
          const tile = get(tx, ty);
          if (SOLID.has(tile)) {
            e.y = ty * T;
            e.vy = 0;
            e.onGround = true;
            break;
          } else if (tile === PLAT && !allowPlatDrop && prevY <= ty * T + 8) {
            e.y = ty * T;
            e.vy = 0;
            e.onGround = true;
            break;
          }
        }
      } else {
        const ty = Math.floor((e.y - e.h) / T);
        for (let tx = leftX; tx <= rightX; tx++) {
          if (SOLID.has(get(tx, ty))) {
            e.y = (ty + 1) * T + e.h + 0.01;
            e.vy = 0;
            break;
          }
        }
      }
      return hitWall || Math.abs(e.x - oldX) < 0.01;
    }

    // Compute aimed tile for mining or placing
    function getAimTarget(forPlace) {
      let ax = G.input.analogX(), ay = G.input.analogY();
      if (Math.hypot(ax, ay) < 0.2) { ax = player.facing; ay = 0; }
      const mag = Math.hypot(ax, ay);
      ax /= mag; ay /= mag;
      const cx = player.x, cy = player.y - player.h * 0.55;
      const maxReach = 3.2 * T;
      let lastAir = null;
      for (let d = 18; d <= maxReach; d += 10) {
        const tx = Math.floor((cx + ax * d) / T);
        const ty = Math.floor((cy + ay * d) / T);
        if (!inB(tx, ty)) break;
        const tile = get(tx, ty);
        if (SOLID.has(tile)) {
          if (forPlace) return lastAir;
          if (MINEABLE.has(tile)) return { tx, ty, tile };
          return null;
        }
        lastAir = { tx, ty, tile };
      }
      return forPlace ? lastAir : null;
    }

    function mineTile(tx, ty) {
      const tile = get(tx, ty);
      if (!MINEABLE.has(tile)) return;
      const i = idx(tx, ty);
      hpGrid[i] = kidMode ? 0 : Math.max(0, hpGrid[i] - 1);
      const wx = tx * T + 16, wy = ty * T + 16;
      G.sfx('mine');
      G.rumble(35, 0.15, 0.2);
      const colMap = {
        [DIRT]: '#8b5a2b', [GRASS]: '#4ade80', [SNOW_GRASS]: '#e2e8f0',
        [STONE]: '#94a3b8', [COPPER]: '#fb923c', [IRON]: '#cbd5e1',
        [GOLD]: '#ffd23f', [MUSH_DIRT]: '#38bdf8'
      };
      parts.emit(wx, wy, { count: 6, color: colMap[tile] || '#aaa', speed: 150, gravity: 450, life: 0.35, size: 6 });

      if (hpGrid[i] <= 0) {
        set(tx, ty, AIR);
        G.sfx('break');
        parts.emit(wx, wy, { count: 14, color: colMap[tile] || '#aaa', speed: 220, gravity: 500, life: 0.5, size: 7 });
        if (tile === DIRT || tile === GRASS || tile === SNOW_GRASS || tile === MUSH_DIRT) {
          player.dirt = Math.min(99, player.dirt + 1);
        } else if (tile === COPPER) {
          player.ore.cu++;
          G.toast('+1 Copper (' + player.ore.cu + '/' + oreReq.cu + ')', 1.2, '#fb923c');
        } else if (tile === IRON) {
          player.ore.fe++;
          G.toast('+1 Iron (' + player.ore.fe + '/' + oreReq.fe + ')', 1.2, '#cbd5e1');
        } else if (tile === GOLD) {
          player.ore.au++;
          G.toast('+1 Gold (' + player.ore.au + '/' + oreReq.au + ')', 1.3, '#ffd23f');
        }
        if (!boss.active && !boss.defeated && oreComplete()) {
          spawnKingSlime(false);
        }
      }
    }

    function placeDirtBlock() {
      if (player.dirt < 5) player.dirt = 10; // anti-softlock
      // If airborne and aiming neutral/down, place right beneath feet for effortless pillaring!
      let target = null;
      const ay = G.input.analogY();
      if (!player.onGround && ay >= -0.2) {
        const tx = Math.floor(player.x / T);
        const ty = Math.floor((player.y + 4) / T);
        if (inB(tx, ty) && get(tx, ty) === AIR) target = { tx, ty };
      }
      if (!target) target = getAimTarget(true);
      if (!target) return;
      const { tx, ty } = target;
      // Don't trap player inside block
      const bx = { x: tx * T, y: ty * T, w: T, h: T };
      const px = { x: player.x - player.w / 2 + 2, y: player.y - player.h + 2, w: player.w - 4, h: player.h - 4 };
      if (G.aabb(bx, px)) return;
      set(tx, ty, DIRT);
      player.dirt = Math.max(1, player.dirt - 1);
      G.sfx('land');
      parts.emit(tx * T + 16, ty * T + 16, { count: 6, color: '#8b5a2b', speed: 90, life: 0.25, size: 5 });
    }

    function fireHook() {
      let ax = G.input.analogX(), ay = G.input.analogY();
      if (Math.hypot(ax, ay) < 0.2) {
        ax = player.facing * 0.65;
        ay = -0.76;
      } else {
        const m = Math.hypot(ax, ay);
        ax /= m; ay /= m;
      }
      hook.state = 'fly';
      hook.x = player.x;
      hook.y = player.y - player.h * 0.6;
      hook.vx = ax * 1500;
      hook.vy = ay * 1500;
      G.sfx('dash');
      G.rumble(45, 0.2, 0.2);
    }

    function pickaxeAttack() {
      const ax = G.input.analogX(), ay = G.input.analogY();
      const ang = Math.hypot(ax, ay) > 0.2 ? Math.atan2(ay, ax) : (player.facing > 0 ? 0 : Math.PI);
      const hitX = player.x + Math.cos(ang) * 52;
      const hitY = player.y - 40 + Math.sin(ang) * 52;
      const hitBox = { x: hitX - 46, y: hitY - 46, w: 92, h: 92 };
      let hitAny = false;

      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const eb = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
        if (G.aabb(hitBox, eb)) {
          e.hp -= 22;
          e.flash = 0.16;
          e.vx = Math.cos(ang) * 320;
          e.vy = -220;
          hitAny = true;
          parts.emit(e.x, e.y - e.h / 2, { count: 10, color: [e.color || '#a855f7', '#fff'], speed: 240, gravity: 350, life: 0.4, size: 6 });
          if (e.hp <= 0) {
            G.sfx('break');
            parts.emit(e.x, e.y - e.h / 2, { count: 18, color: [e.color || '#22c55e', '#fff'], speed: 280, gravity: 400, life: 0.55, size: 8 });
          }
        }
      }

      if (boss.active) {
        const bb = { x: boss.x - boss.w / 2, y: boss.y - boss.h, w: boss.w, h: boss.h };
        if (G.aabb(hitBox, bb)) {
          boss.hp -= 20;
          boss.flash = 0.14;
          boss.squashX = 1.18; boss.squashY = 0.85;
          hitAny = true;
          parts.emit(hitX, hitY, { count: 14, color: ['#38bdf8', '#bae6fd', '#ffd23f'], speed: 300, gravity: 420, life: 0.45, size: 8, glow: true });
          G.hitstop(0.03);
          G.shake(6, 0.14);
          if (boss.hp <= 0) killKingSlime();
          else if (boss.hp / boss.maxHp <= boss.splitMark) {
            boss.splitMark -= 0.25;
            const n = kidMode ? 1 : 2;
            for (let k = 0; k < n; k++) {
              spawnEnemy('slime', boss.x + G.rand(-60, 60), boss.y - 60);
            }
          }
        }
      }

      if (hitAny) {
        G.sfx('hit');
        G.rumble(65, 0.35, 0.4);
      }
    }

    // ------------------------------------------------------------ UPDATE
    function update(dt) {
      const spdMult = diff.gameSpeed;
      worldT += dt;
      dayCycleT += dt;
      updateMusic();

      // Snow flurries
      for (const f of flurries) {
        f.y += f.vy * dt;
        f.x += Math.sin(worldT * 1.4 + f.w) * 24 * dt;
        if (f.y > H) { f.y = -8; f.x = G.rand(0, W); }
      }

      // Player timers
      if (player.invuln > 0) player.invuln -= dt;
      if (player.flash > 0) player.flash -= dt;
      if (player.swingT > 0) player.swingT -= dt;
      if (player.mineCd > 0) player.mineCd -= dt;
      if (player.dropTimer > 0) player.dropTimer -= dt;
      if (player.speedBoost > 0) player.speedBoost -= dt;
      if (pizzaBanner) { pizzaBanner.t -= dt; if (pizzaBanner.t <= 0) pizzaBanner = null; }

      // Gentle auto-heal in Super Easy kidMode or inside safe house
      if (player.hp < player.maxHp && (kidMode || isSafeZone(player.x, player.y))) {
        player.regenTimer += dt;
        const interval = kidMode ? 3.8 : 6.0;
        if (player.regenTimer >= interval) {
          player.regenTimer = 0;
          player.hp = Math.min(player.maxHp, player.hp + 1);
          parts.emit(player.x, player.y - 44, { count: 6, color: '#4ade80', speed: 80, life: 0.5, size: 6, glow: true });
        }
      } else {
        player.regenTimer = 0;
      }

      // Input & Movement
      const ax = G.input.analogX();
      const ay = G.input.analogY();
      const moveSpeed = (player.speedBoost > 0 ? 450 : 340) * (kidMode ? 0.94 : 1);

      if (Math.abs(ax) > 0.15) player.facing = ax > 0 ? 1 : -1;

      if (hook.state === 'latch') {
        const dx = hook.x - player.x;
        const dy = hook.y - (player.y - player.h * 0.5);
        const dist = Math.hypot(dx, dy);
        if (dist < 38) {
          player.vx = 0; player.vy = 0;
        } else {
          player.vx = (dx / dist) * 860;
          player.vy = (dy / dist) * 860;
        }
        if (G.input.pressed('jump')) {
          hook.state = 'idle';
          player.vy = -680;
          G.sfx('jump');
        }
      } else {
        const accel = player.onGround ? 2600 : 1700;
        const targetVx = Math.abs(ax) > 0.12 ? ax * moveSpeed : 0;
        player.vx = G.approach(player.vx, targetVx, accel * dt);

        if (player.onGround) player.coyote = 0.12;
        else player.coyote = Math.max(0, player.coyote - dt);

        if (G.input.pressed('jump')) {
          if (ay > 0.65 && player.onGround) {
            player.dropTimer = 0.22;
            player.onGround = false;
            player.y += 4;
          } else {
            player.jumpBuf = 0.12;
          }
        } else {
          player.jumpBuf = Math.max(0, player.jumpBuf - dt);
        }

        if (player.jumpBuf > 0 && player.coyote > 0) {
          player.vy = -660;
          player.onGround = false;
          player.coyote = 0;
          player.jumpBuf = 0;
          G.sfx('jump');
          parts.emit(player.x, player.y, { count: 6, color: '#e2e8f0', speed: 120, angle: -Math.PI / 2, spread: 1.6, life: 0.3, size: 5 });
        }
        if (G.input.released('jump') && player.vy < -240) {
          player.vy *= 0.55;
        }
        player.vy = Math.min(920, player.vy + 1580 * dt);
      }

      moveEntity(player, dt, player.dropTimer > 0, hook.state !== 'latch');
      player.x = G.clamp(player.x, 2 * T, (TW - 2) * T);

      // Update flying Grappling Hook
      if (hook.state === 'fly') {
        hook.x += hook.vx * dt;
        hook.y += hook.vy * dt;
        const tx = Math.floor(hook.x / T), ty = Math.floor(hook.y / T);
        if (SOLID.has(get(tx, ty))) {
          hook.state = 'latch';
          G.sfx('hit');
          G.rumble(55, 0.25, 0.3);
          parts.emit(hook.x, hook.y, { count: 10, color: ['#ffd23f', '#ffffff'], speed: 180, life: 0.35, size: 6, glow: true });
        } else if (G.dist(player.x, player.y - 40, hook.x, hook.y) > hook.maxLen) {
          hook.state = 'idle';
        }
      }

      // Action button: directional mining & pickaxe combat
      if (G.input.down('action') && player.mineCd <= 0) {
        player.mineCd = kidMode ? 0.12 : 0.19;
        player.swingT = 0.18;
        player.swingAngle = Math.hypot(ax, ay) > 0.2 ? Math.atan2(ay, ax) : (player.facing > 0 ? 0 : Math.PI);
        const tgt = getAimTarget(false);
        if (tgt) mineTile(tgt.tx, tgt.ty);
        else G.sfx('slash');
        pickaxeAttack();
      }

      // Dash button: Grappling Hook (if unlocked) OR Place Dirt Block (anti-softlock)
      if (G.input.pressed('dash')) {
        if (player.hasHook) {
          fireHook();
        } else {
          placeDirtBlock();
        }
      }

      // Lava hazard check
      const feetTx = Math.floor(player.x / T);
      const feetTy = Math.floor((player.y - 6) / T);
      if (get(feetTx, feetTy) === LAVA) {
        if (kidMode) {
          player.vy = -760;
          G.sfx('spring');
          parts.emit(player.x, player.y, { count: 14, color: ['#fb923c', '#fde047', '#fff'], speed: 240, life: 0.5, size: 7, glow: true });
        } else {
          hurtPlayer(2, -player.facing * 200, -540);
        }
      }

      // Trigger King Slime if Ryan walks east into Slime Arena clearing OR surfaces when pending
      if (!boss.active && !boss.defeated) {
        if ((player.x > 128 * T && player.y < 29 * T) || (boss.pendingSurface && player.y < 29 * T)) {
          spawnKingSlime(true);
        }
      }

      // ------------------------------------------------------------ NPCs & CAMEOS
      // Circe sleeping in house -> meow + hearts on touch!
      if (circe.meowCd > 0) circe.meowCd -= dt;
      if (G.dist(player.x, player.y, circe.x, circe.y) < 58 && circe.meowCd <= 0) {
        circe.meowCd = 2.6;
        G.sfx('meow');
        parts.emit(circe.x, circe.y - 38, { count: 8, color: ['#fb7185', '#f472b6', '#fff'], speed: 90, angle: -Math.PI / 2, spread: 1.2, life: 0.9, size: 7 });
      }
      // Lillian faces Ryan
      lillian.facing = player.x < lillian.x ? -1 : 1;

      // Penguin waddling on snowy hill
      penguin.x += penguin.dir * 48 * dt;
      if (penguin.x < penguin.minX) { penguin.x = penguin.minX; penguin.dir = 1; }
      if (penguin.x > penguin.maxX) { penguin.x = penguin.maxX; penguin.dir = -1; }
      const ptx = G.clamp(Math.floor(penguin.x / T), 2, TW - 3);
      penguin.y = surfY[ptx] * T;
      if (penguin.chirpCd > 0) penguin.chirpCd -= dt;
      if (G.dist(player.x, player.y, penguin.x, penguin.y) < 62 && penguin.chirpCd <= 0) {
        penguin.chirpCd = 3.0;
        G.sfx('select');
        parts.emit(penguin.x, penguin.y - 44, { count: 6, color: ['#38bdf8', '#fff'], speed: 80, angle: -Math.PI / 2, spread: 1.0, life: 0.7, size: 6 });
      }

      // ------------------------------------------------------------ COLLECTIBLES
      const pBox = { x: player.x - player.w / 2 - 6, y: player.y - player.h - 4, w: player.w + 12, h: player.h + 8 };

      for (const r of rolls) {
        if (r.got) continue;
        if (G.aabb(pBox, { x: r.x - 18, y: r.y - 18, w: 36, h: 36 })) {
          r.got = true;
          G.addRoll(1);
          parts.emit(r.x, r.y, { count: 14, color: ['#ffd23f', '#f0c27a', '#fff'], speed: 180, life: 0.5, size: 6, glow: true });
        }
      }

      if (!goldenRoll.got && G.aabb(pBox, { x: goldenRoll.x - 22, y: goldenRoll.y - 22, w: 44, h: 44 })) {
        goldenRoll.got = true;
        G.addGolden();
        parts.emit(goldenRoll.x, goldenRoll.y, { count: 28, color: ['#ffd23f', '#fff3a6', '#ffffff'], speed: 260, life: 0.85, size: 9, glow: true });
      }

      if (!giftCard.got && G.aabb(pBox, { x: giftCard.x - 24, y: giftCard.y - 24, w: 48, h: 48 })) {
        giftCard.got = true;
        G.addGiftCard("Domino's Gift Card! Fresh Pizza Full Heal!");
        player.hp = player.maxHp;
        player.speedBoost = 14.0;
        pizzaBanner = { t: 3.4 };
        parts.emit(giftCard.x, giftCard.y, { count: 32, color: ['#006491', '#e31837', '#ffd147', '#fff'], speed: 280, life: 0.9, size: 8, glow: true });
      }

      if (!iceCream.got && G.aabb(pBox, { x: iceCream.x - 22, y: iceCream.y - 22, w: 44, h: 44 })) {
        iceCream.got = true;
        player.hp = Math.min(player.maxHp, player.hp + 2);
        G.sfx('heal');
        G.rumble(100, 0.25, 0.3);
        G.toast('Chocolate Ice Cream! +2 Hearts!', 2.4, '#e0a97b');
        parts.emit(iceCream.x, iceCream.y, { count: 20, color: ['#7c4824', '#f8fafc', '#e11d48'], speed: 200, life: 0.65, size: 7, glow: true });
      }

      // Hook Core pickup (magnetizes to Ryan after 0.9s)
      if (hookDrop) {
        hookDrop.t += dt;
        if (hookDrop.t > 0.9) {
          const dx = player.x - hookDrop.x, dy = (player.y - 40) - hookDrop.y;
          const d = Math.hypot(dx, dy) || 1;
          hookDrop.x += (dx / d) * 480 * dt;
          hookDrop.y += (dy / d) * 480 * dt;
        } else {
          hookDrop.vy = Math.min(500, hookDrop.vy + 900 * dt);
          hookDrop.y += hookDrop.vy * dt;
          const hty = Math.floor((hookDrop.y + 18) / T);
          if (SOLID.has(get(Math.floor(hookDrop.x / T), hty))) {
            hookDrop.y = hty * T - 18; hookDrop.vy = 0;
          }
        }
        if (G.dist(player.x, player.y - 40, hookDrop.x, hookDrop.y) < 54) {
          unlockHook();
        }
      }

      // Card Piece on Sky Island -> Complete World!
      if (!cardPiece.got && G.aabb(pBox, { x: cardPiece.x - 28, y: cardPiece.y - 28, w: 56, h: 56 })) {
        cardPiece.got = true;
        completed = true;
        G.sfx('piece');
        G.rumble(240, 0.5, 0.7);
        parts.emit(cardPiece.x, cardPiece.y, { count: 45, color: ['#ffd23f', '#e84a5f', '#38bdf8', '#6fd36f'], speed: 340, life: 1.2, size: 10, glow: true });
        G.completeWorld();
      }

      // ------------------------------------------------------------ ENEMIES
      enemySpawnCd -= dt;
      if (enemySpawnCd <= 0 && !boss.active) {
        enemySpawnCd = kidMode ? 8.5 : 4.2;
        const side = Math.random() < 0.5 ? -1 : 1;
        const sx = G.clamp(player.x + side * G.rand(640, 860), 8 * T, (TW - 8) * T);
        const stx = Math.floor(sx / T);
        if (!isSafeZone(sx, player.y)) {
          if (player.y < 29 * T) {
            const night = getNightAlpha() > 0.5;
            if (night && Math.random() < 0.55 * diff.terrariaNightMult) {
              spawnEnemy('eye', sx, surfY[stx] * T - 160);
            } else if (Math.random() < 0.65) {
              spawnEnemy('slime', sx, surfY[stx] * T - 24);
            }
          } else if (sx > 98 * T && sx < 146 * T && player.y > 36 * T && player.y < 51 * T) {
            spawnEnemy('spore_slime', sx, player.y - 30);
          } else if (Math.random() < 0.6) {
            spawnEnemy('bat', sx, player.y - 60);
          }
        }
      }

      for (const e of enemies) {
        if (e.hp <= 0) continue;
        if (e.flash > 0) e.flash -= dt;
        const dx = player.x - e.x, dy = (player.y - 36) - e.y;
        const dist = Math.hypot(dx, dy);

        // Keep regular enemies out of Starter House safe zone
        if (isSafeZone(e.x, e.y)) {
          e.vx = e.x < 52 * T ? -180 : 180;
        }

        if (e.type === 'slime' || e.type === 'spore_slime') {
          e.vy = Math.min(720, e.vy + 1200 * dt);
          if (e.onGround) {
            e.vx *= 0.82;
            e.hopCd -= dt;
            if (e.hopCd <= 0 && dist < 820) {
              e.hopCd = kidMode ? G.rand(1.8, 2.8) : G.rand(0.9, 1.7);
              e.vy = -440 * spdMult;
              e.vx = (dx >= 0 ? 1 : -1) * 185 * spdMult;
            }
          }
          moveEntity(e, dt, false, false);
        } else {
          // Bat & Demon Eye fly toward player
          e.phase += dt * 5;
          if (dist < 760) {
            const sp = (e.type === 'eye' ? 175 : 145) * spdMult;
            e.vx = G.lerp(e.vx, (dx / (dist || 1)) * sp, dt * 3);
            e.vy = G.lerp(e.vy, (dy / (dist || 1)) * sp + Math.sin(e.phase) * 55, dt * 3);
          }
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }

        // Contact damage
        const eb = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
        if (G.aabb(pBox, eb)) {
          hurtPlayer(e.dmg, dx > 0 ? 280 : -280, -300);
        }
      }
      // Prune dead or very distant enemies
      for (let i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].hp <= 0 || G.dist(enemies[i].x, enemies[i].y, player.x, player.y) > 2200) {
          enemies.splice(i, 1);
        }
      }

      // ------------------------------------------------------------ KING SLIME AI
      if (boss.active) {
        if (boss.flash > 0) boss.flash -= dt;
        boss.squashX = G.lerp(boss.squashX, 1, dt * 7);
        boss.squashY = G.lerp(boss.squashY, 1, dt * 7);

        const hpRatio = G.clamp(boss.hp / boss.maxHp, 0.25, 1);
        const scale = 0.72 + 0.28 * hpRatio;
        boss.w = Math.round(152 * scale);
        boss.h = Math.round(128 * scale);

        const dx = player.x - boss.x;
        const dist = Math.hypot(dx, player.y - boss.y);

        if (boss.state === 'teleport_out') {
          boss.timer -= dt;
          boss.squashX = Math.max(0.1, boss.timer * 2);
          boss.squashY = Math.max(0.1, boss.timer * 2);
          if (boss.timer <= 0) {
            boss.x = G.clamp(player.x + G.rand(-180, 180), 14 * T, (TW - 14) * T);
            boss.y = Math.max(10 * T, player.y - 260);
            boss.vx = 0; boss.vy = 0;
            boss.state = 'teleport_in';
            boss.timer = 0.45;
            G.sfx('portal');
            parts.emit(boss.x, boss.y - 40, { count: 22, color: ['#38bdf8', '#ffd23f', '#fff'], speed: 240, life: 0.5, size: 8, glow: true });
          }
        } else if (boss.state === 'teleport_in') {
          boss.timer -= dt;
          boss.squashX = 1 - boss.timer;
          boss.squashY = 1 - boss.timer;
          if (boss.timer <= 0) {
            boss.state = 'jump';
            boss.squashX = 1; boss.squashY = 1;
          }
        } else {
          const prevGround = boss.onGround;
          boss.vy = Math.min(920, boss.vy + 1350 * dt);
          const blocked = moveEntity(boss, dt, false, false);

          // Landing shockwave dust!
          if (!prevGround && boss.onGround) {
            boss.squashX = 1.32; boss.squashY = 0.72;
            boss.vx *= 0.3;
            G.shake(9, 0.2);
            G.rumble(120, 0.4, 0.5);
            G.sfx('land');
            parts.emit(boss.x, boss.y - 4, { count: 20, color: ['#38bdf8', '#cbd5e1', '#fff'], speed: 280, angle: -Math.PI / 2, spread: 2.6, gravity: 400, life: 0.55, size: 8 });
          }

          if (blocked || dist > 1100) boss.stuckTimer += dt;
          else boss.stuckTimer = Math.max(0, boss.stuckTimer - dt * 0.5);

          if (boss.stuckTimer > 3.5) {
            boss.stuckTimer = 0;
            boss.state = 'teleport_out';
            boss.timer = 0.45;
            G.sfx('portal');
          } else if (boss.onGround) {
            boss.vx *= 0.85;
            boss.timer -= dt;
            if (boss.timer <= 0.35 && boss.state !== 'windup') {
              boss.state = 'windup';
              boss.squashX = 1.25; boss.squashY = 0.78;
            }
            if (boss.timer <= 0) {
              const highLeap = Math.random() < 0.38;
              const jMult = kidMode ? 0.68 : spdMult;
              boss.vy = (highLeap ? -820 : -580) * jMult;
              boss.vx = (dx >= 0 ? 1 : -1) * (highLeap ? 310 : 250) * jMult;
              boss.squashX = 0.78; boss.squashY = 1.28;
              boss.state = 'jump';
              boss.timer = kidMode ? 2.1 : (diff.id === 'easy' ? 1.5 : 1.05);
              G.sfx('bounce');
            }
          }

          // Boss contact damage
          const bb = { x: boss.x - boss.w / 2 + 10, y: boss.y - boss.h + 14, w: boss.w - 20, h: boss.h - 14 };
          if (G.aabb(pBox, bb)) {
            hurtPlayer(diff.bossDamage, dx > 0 ? 360 : -360, -380);
          }
        }
      }

      // Ambient Mushroom Cavern spores & Underworld embers
      if (Math.random() < 0.25 && player.x > 92 * T && player.x < 152 * T && player.y > 34 * T && player.y < 52 * T) {
        parts.emit(camX + G.rand(0, W), camY + G.rand(0, H), { count: 1, color: ['#38bdf8', '#67e8f9', '#818cf8'], speed: 24, angle: -Math.PI / 2, spread: 1.2, life: 2.2, size: 5, glow: true });
      }
      if (Math.random() < 0.3 && player.y > 49 * T) {
        parts.emit(camX + G.rand(0, W), 59 * T, { count: 1, color: ['#fb923c', '#fde047'], speed: 70, angle: -Math.PI / 2, spread: 0.7, life: 1.5, size: 5, glow: true });
      }

      parts.update(dt);

      // Smooth camera follow
      const targetCamX = G.clamp(player.x - W / 2 + player.facing * 60, 0, TW * T - W);
      const targetCamY = G.clamp(player.y - H * 0.56, 0, TH * T - H);
      camX = G.lerp(camX, targetCamX, Math.min(1, dt * 7.5));
      camY = G.lerp(camY, targetCamY, Math.min(1, dt * 7.5));
    }

    // ------------------------------------------------------------ RENDERING
    function drawSky(c) {
      const night = getNightAlpha();
      const p = (dayCycleT % DAY_LEN) / DAY_LEN;
      const dusk = (p > 0.40 && p < 0.58) || (p > 0.85 && p < 0.99);

      const g = c.createLinearGradient(0, 0, 0, H);
      if (night > 0.85) {
        g.addColorStop(0, '#05081e'); g.addColorStop(0.6, '#101842'); g.addColorStop(1, '#1b2458');
      } else if (dusk) {
        g.addColorStop(0, '#1e2761'); g.addColorStop(0.5, '#9d4edd'); g.addColorStop(1, '#f97316');
      } else {
        g.addColorStop(0, '#2563eb'); g.addColorStop(0.55, '#60a5fa'); g.addColorStop(1, '#bae6fd');
      }
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);

      // Milky Way + Orion Constellation at night!
      if (night > 0.05) {
        G.drawSpaceSky(c, worldT, { alpha: night, ox: 1180, oy: 210, scale: 1.05 });
        // Crescent Moon
        c.save(); c.globalAlpha = night;
        G.glow(c, 1620, 170, 160, '#fef9c3', 0.25);
        c.fillStyle = '#fef9c3'; c.beginPath(); c.arc(1620, 170, 56, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#090e2c'; c.beginPath(); c.arc(1646, 156, 50, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      // Sun during day
      if (night < 0.9) {
        const sunA = 1 - night;
        const sunX = 280 + ((dayCycleT % DAY_LEN) / DAY_LEN) * 1360;
        const sunY = 160 + Math.sin(p * Math.PI * 2) * 55;
        c.save(); c.globalAlpha = sunA;
        G.glow(c, sunX, sunY, 170, '#fde047', 0.35);
        c.fillStyle = '#fef08a'; c.beginPath(); c.arc(sunX, sunY, 46, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      // Parallax mountains & forest silhouettes (cached!)
      const bg = getBgCache();
      const baseH = 26 * T - camY;
      if (baseH > -200) {
        c.save();
        c.globalAlpha = 1 - night * 0.55;
        const fx = -((camX * 0.14) % 1920);
        c.drawImage(bg.far, fx, baseH - 420);
        c.drawImage(bg.far, fx + 1920, baseH - 420);
        const mx = -((camX * 0.32) % 1920);
        c.drawImage(bg.mid, mx, baseH - 290);
        c.drawImage(bg.mid, mx + 1920, baseH - 290);
        c.restore();
      }
    }

    function drawTile(c, tile, sx, sy, tx, ty) {
      if (tile === DIRT) {
        c.fillStyle = '#7c4d27'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#653c1c'; c.fillRect(sx + 4, sy + 6, 8, 6); c.fillRect(sx + 18, sy + 18, 8, 6);
        c.fillStyle = '#915c31'; c.fillRect(sx + 16, sy + 4, 6, 4);
      } else if (tile === GRASS) {
        c.fillStyle = '#7c4d27'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#22c55e'; c.fillRect(sx, sy, T, 9);
        c.fillStyle = '#4ade80'; c.fillRect(sx, sy, T, 4);
        c.fillStyle = '#15803d'; c.fillRect(sx + 4, sy + 9, 6, 4); c.fillRect(sx + 20, sy + 9, 6, 5);
      } else if (tile === SNOW_GRASS) {
        c.fillStyle = '#7c4d27'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#e2e8f0'; c.fillRect(sx, sy, T, 10);
        c.fillStyle = '#ffffff'; c.fillRect(sx, sy, T, 5);
        c.fillStyle = '#cbd5e1'; c.fillRect(sx + 6, sy + 10, 8, 4); c.fillRect(sx + 20, sy + 10, 6, 4);
      } else if (tile === STONE) {
        c.fillStyle = '#5c6675'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#47505e'; c.fillRect(sx, sy + 16, T, 2); c.fillRect(sx + 14, sy, 2, 16);
        c.fillStyle = '#717d8f'; c.fillRect(sx + 3, sy + 3, 10, 4); c.fillRect(sx + 18, sy + 20, 10, 4);
      } else if (tile === COPPER || tile === IRON || tile === GOLD) {
        c.fillStyle = '#5c6675'; c.fillRect(sx, sy, T, T);
        const col = tile === COPPER ? '#f97316' : tile === IRON ? '#e2e8f0' : '#ffd23f';
        const hi = tile === COPPER ? '#fed7aa' : tile === IRON ? '#ffffff' : '#fef9c3';
        c.fillStyle = col;
        c.fillRect(sx + 4, sy + 5, 10, 8); c.fillRect(sx + 17, sy + 14, 11, 10); c.fillRect(sx + 7, sy + 21, 8, 7);
        c.fillStyle = hi;
        c.fillRect(sx + 6, sy + 6, 4, 3); c.fillRect(sx + 20, sy + 16, 4, 3);
      } else if (tile === WOOD) {
        c.fillStyle = '#8d5b2d'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#6f451f'; c.fillRect(sx, sy + 10, T, 2); c.fillRect(sx, sy + 22, T, 2);
        c.fillStyle = '#a8703b'; c.fillRect(sx + 2, sy + 2, T - 4, 4);
      } else if (tile === PLAT) {
        c.fillStyle = '#a8703b'; c.fillRect(sx, sy, T, 10);
        c.fillStyle = '#6f451f'; c.fillRect(sx, sy + 8, T, 3);
        c.fillStyle = '#c88d52'; c.fillRect(sx + 2, sy + 2, T - 4, 3);
      } else if (tile === TORCH) {
        c.fillStyle = '#7c4d27'; c.fillRect(sx + 13, sy + 12, 6, 18);
        const fl = Math.sin(worldT * 14 + tx) * 2;
        c.fillStyle = '#f97316'; c.fillRect(sx + 11, sy + 5 + fl, 10, 9);
        c.fillStyle = '#fef08a'; c.fillRect(sx + 13, sy + 7 + fl, 6, 5);
      } else if (tile === CLOUD) {
        c.fillStyle = '#e0f2fe'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#ffffff'; c.fillRect(sx + 2, sy + 2, T - 4, 12);
        c.fillStyle = '#bae6fd'; c.fillRect(sx, sy + T - 6, T, 6);
      } else if (tile === SKY_BRICK) {
        c.fillStyle = '#1d4ed8'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#ffd23f'; c.fillRect(sx, sy, T, 4); c.fillRect(sx, sy + T - 4, T, 4);
        c.fillStyle = '#3b82f6'; c.fillRect(sx + 4, sy + 8, T - 8, T - 16);
      } else if (tile === LAVA) {
        const wave = Math.sin(worldT * 4 + tx * 0.8) * 3;
        c.fillStyle = '#dc2626'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#f97316'; c.fillRect(sx, sy + 2 + wave, T, 12);
        c.fillStyle = '#fde047'; c.fillRect(sx + 4, sy + 4 + wave, 14, 4);
      } else if (tile === MUSH_DIRT) {
        c.fillStyle = '#25264c'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#1b1b3a'; c.fillRect(sx + 6, sy + 14, 10, 8);
        if (get(tx, ty - 1) === AIR) {
          c.fillStyle = '#0ea5e9'; c.fillRect(sx, sy, T, 8);
          c.fillStyle = '#67e8f9'; c.fillRect(sx + 2, sy, T - 4, 3);
        }
      } else if (tile === BEDROCK) {
        c.fillStyle = '#1e202b'; c.fillRect(sx, sy, T, T);
        c.fillStyle = '#2e3142'; c.fillRect(sx + 4, sy + 4, 10, 10); c.fillRect(sx + 18, sy + 18, 10, 10);
      }

      // Mining crack overlay
      const maxH = TILE_HP[tile];
      const curH = hpGrid[idx(tx, ty)];
      if (maxH && curH > 0 && curH < maxH) {
        const dmg = 1 - curH / maxH;
        c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineWidth = 2;
        c.beginPath();
        c.moveTo(sx + 6, sy + 6); c.lineTo(sx + 16, sy + 16);
        if (dmg > 0.35) { c.lineTo(sx + 26, sy + 10); c.moveTo(sx + 16, sy + 16); c.lineTo(sx + 12, sy + 26); }
        if (dmg > 0.65) { c.moveTo(sx + 16, sy + 16); c.lineTo(sx + 26, sy + 26); }
        c.stroke();
      }
    }

    function drawLightmap(c, x0, x1, y0, y1) {
      const night = getNightAlpha();
      const depthK = G.clamp((player.y - 25 * T) / (10 * T), 0, 1);
      const ambient = G.clamp(Math.max(night * 0.58, depthK * 0.78), 0, 0.84);
      if (ambient < 0.03) return;

      lmCtx.globalCompositeOperation = 'source-over';
      lmCtx.clearRect(0, 0, LM_W, LM_H);
      const inMush = player.x > 94 * T && player.x < 150 * T && player.y > 35 * T && player.y < 52 * T;
      const inHell = player.y > 52 * T;
      lmCtx.fillStyle = inHell
        ? `rgba(28,8,8,${ambient * 0.82})`
        : inMush
          ? `rgba(8,14,42,${ambient * 0.82})`
          : `rgba(6,9,24,${ambient})`;
      lmCtx.fillRect(0, 0, LM_W, LM_H);

      lmCtx.globalCompositeOperation = 'destination-out';
      const punch = (wx, wy, rPx, strength = 1) => {
        const lx = ((wx - camX) / W) * LM_W;
        const ly = ((wy - camY) / H) * LM_H;
        const lr = (rPx / W) * LM_W;
        if (lx < -lr || lx > LM_W + lr || ly < -lr || ly > LM_H + lr) return;
        const g = lmCtx.createRadialGradient(lx, ly, lr * 0.1, lx, ly, lr);
        g.addColorStop(0, `rgba(255,255,255,${strength})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        lmCtx.fillStyle = g;
        lmCtx.beginPath(); lmCtx.arc(lx, ly, lr, 0, Math.PI * 2); lmCtx.fill();
      };

      // Ryan's personal lantern
      punch(player.x, player.y - 44, 340, 1);

      // Torches, Lava, Glowing Mushrooms
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          const tile = get(tx, ty);
          if (tile === TORCH) punch(tx * T + 16, ty * T + 10, 260 + Math.sin(worldT * 10 + tx) * 14, 0.95);
          else if (tile === LAVA && tx % 2 === 0 && ty === 59) punch(tx * T + 16, ty * T + 8, 220, 0.85);
          else if (tile === MUSH_DIRT && tx % 3 === 0 && get(tx, ty - 1) === AIR) punch(tx * T + 16, ty * T, 180, 0.72);
        }
      }
      if (!giftCard.got) punch(giftCard.x, giftCard.y, 240, 0.9);
      if (!goldenRoll.got) punch(goldenRoll.x, goldenRoll.y, 200, 0.85);
      if (!cardPiece.got) punch(cardPiece.x, cardPiece.y, 260, 0.9);
      if (boss.active) punch(boss.x, boss.y - 60, 280, 0.8);

      c.save();
      c.imageSmoothingEnabled = true;
      c.drawImage(lmCanvas, 0, 0, W, H);
      c.imageSmoothingEnabled = false;
      c.restore();
    }

    function draw(c) {
      drawSky(c);

      const x0 = Math.max(0, Math.floor(camX / T) - 1);
      const x1 = Math.min(TW - 1, Math.ceil((camX + W) / T) + 1);
      const y0 = Math.max(0, Math.floor(camY / T) - 1);
      const y1 = Math.min(TH - 1, Math.ceil((camY + H) / T) + 1);

      // 1. Background Walls
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          const bg = getBg(tx, ty);
          if (bg === BG_SKY) continue;
          const sx = Math.round(tx * T - camX), sy = Math.round(ty * T - camY);
          if (bg === BG_DIRT) c.fillStyle = '#3b2414';
          else if (bg === BG_STONE) c.fillStyle = '#252a34';
          else if (bg === BG_WOOD) c.fillStyle = '#4e331b';
          else if (bg === BG_MUSH) c.fillStyle = '#141736';
          else if (bg === BG_HELL) c.fillStyle = '#2b1216';
          c.fillRect(sx, sy, T, T);
          if (bg === BG_WOOD && ty % 2 === 0) {
            c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(sx, sy + T - 2, T, 2);
          }
        }
      }

      // 2. Scenery: Trees, Flowers, Giant Glowing Mushrooms, Workbench
      for (const tr of trees) {
        const sx = tr.x - camX, sy = tr.y - camY;
        if (sx < -120 || sx > W + 120 || sy < -220 || sy > H + 120) continue;
        c.fillStyle = '#5a3a1e';
        c.fillRect(Math.round(sx - 9), Math.round(sy - tr.h), 18, tr.h);
        const sway = Math.sin(worldT * 1.6 + tr.sway) * 3;
        if (tr.snow) {
          for (let i = 0; i < 4; i++) {
            const w = 68 - i * 12;
            c.fillStyle = i % 2 ? '#1b4d3e' : '#23634f';
            c.fillRect(Math.round(sx - w + sway * 0.4), Math.round(sy - tr.h - 10 + i * 26), w * 2, 30);
            c.fillStyle = '#e2e8f0';
            c.fillRect(Math.round(sx - w + 4 + sway * 0.4), Math.round(sy - tr.h - 10 + i * 26), w * 2 - 8, 6);
          }
        } else {
          c.fillStyle = '#15803d'; c.beginPath(); c.arc(sx + sway, sy - tr.h, 46, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#22c55e'; c.beginPath(); c.arc(sx - 18 + sway, sy - tr.h - 14, 34, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#4ade80'; c.beginPath(); c.arc(sx + 16 + sway, sy - tr.h - 18, 28, 0, Math.PI * 2); c.fill();
        }
      }
      for (const fl of flowers) {
        const sx = fl.x - camX, sy = fl.y - camY;
        if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
        c.fillStyle = '#22c55e'; c.fillRect(Math.round(sx - 1), Math.round(sy - 12), 3, 12);
        c.fillStyle = fl.color; c.fillRect(Math.round(sx - 4), Math.round(sy - 16), 9, 7);
      }
      for (const gm of giantMushrooms) {
        const sx = gm.x - camX, sy = gm.y - camY;
        if (sx < -80 || sx > W + 80 || sy < -100 || sy > H + 80) continue;
        c.fillStyle = '#cbd5e1'; c.fillRect(Math.round(sx - 6), Math.round(sy - gm.h), 12, gm.h);
        c.fillStyle = '#0284c7';
        c.beginPath(); c.arc(sx, sy - gm.h, gm.capR, Math.PI, 0); c.fill();
        c.fillStyle = '#38bdf8';
        c.fillRect(Math.round(sx - gm.capR * 0.55), Math.round(sy - gm.h - gm.capR * 0.65), 7, 7);
        c.fillRect(Math.round(sx + gm.capR * 0.15), Math.round(sy - gm.h - gm.capR * 0.5), 6, 6);
        G.glow(c, sx, sy - gm.h - 6, gm.capR * 2.4, '#38bdf8', 0.25 + 0.08 * Math.sin(worldT * 2.5 + gm.phase));
      }

      // Workbench inside Starter House
      const wbx = workbench.x - camX, wby = workbench.y - camY;
      if (wbx > -80 && wbx < W + 80) {
        c.fillStyle = '#6f451f'; c.fillRect(Math.round(wbx - 24), Math.round(wby - 26), 8, 26); c.fillRect(Math.round(wbx + 16), Math.round(wby - 26), 8, 26);
        c.fillStyle = '#a8703b'; c.fillRect(Math.round(wbx - 30), Math.round(wby - 32), 60, 10);
        c.fillStyle = '#cbd5e1'; c.fillRect(Math.round(wbx - 10), Math.round(wby - 38), 18, 6);
        G.text('WORKBENCH', wbx, wby - 56, { size: 11, align: 'center', color: '#fde68a' });
      }

      // Slime Arena sign
      const signX = 128 * T - camX, signY = 26 * T - camY;
      if (signX > -120 && signX < W + 120) {
        c.fillStyle = '#6f451f'; c.fillRect(signX - 4, signY - 48, 8, 48);
        c.fillStyle = '#a8703b'; c.fillRect(signX - 58, signY - 68, 116, 26);
        G.text('SLIME ARENA', signX, signY - 61, { size: 10, align: 'center', color: '#fff' });
      }

      // 3. Foreground Tiles
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          const tile = get(tx, ty);
          if (tile === AIR) continue;
          drawTile(c, tile, Math.round(tx * T - camX), Math.round(ty * T - camY), tx, ty);
        }
      }

      // Aim reticle for mining / placing
      const aimTgt = getAimTarget(!player.hasHook && G.input.down('dash'));
      if (aimTgt) {
        c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 3;
        c.strokeRect(Math.round(aimTgt.tx * T - camX + 2), Math.round(aimTgt.ty * T - camY + 2), T - 4, T - 4);
      }

      // 4. Collectibles
      for (const r of rolls) {
        if (!r.got) G.drawRoll(c, r.x - camX, r.y - camY, { scale: 3.6, t: worldT });
      }
      if (!goldenRoll.got) {
        G.drawRoll(c, goldenRoll.x - camX, goldenRoll.y - camY, { scale: 4.4, golden: true, t: worldT });
      }
      if (!giftCard.got) {
        G.drawGiftCard(c, giftCard.x - camX, giftCard.y - camY, { scale: 4.2, t: worldT });
      }
      if (!iceCream.got) {
        G.drawIceCream(c, iceCream.x - camX, iceCream.y - camY, { scale: 4.0, t: worldT });
      }
      if (hookDrop) {
        const hx = hookDrop.x - camX, hy = hookDrop.y - camY + Math.sin(worldT * 5) * 6;
        G.glow(c, hx, hy, 56, '#ffd23f', 0.45);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 5;
        c.beginPath(); c.arc(hx, hy, 14, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#ffd23f'; c.fillRect(hx - 6, hy - 6, 12, 12);
        G.text('HOOK CORE', hx, hy - 36, { size: 12, align: 'center', color: '#ffd23f' });
      }
      if (!cardPiece.got) {
        const cx = cardPiece.x - camX, cy = cardPiece.y - camY + Math.sin(worldT * 3) * 8;
        G.glow(c, cx, cy, 85, '#ffd23f', 0.48);
        c.fillStyle = '#c0392b'; c.fillRect(Math.round(cx - 22), Math.round(cy - 30), 44, 60);
        c.fillStyle = '#ffd23f'; c.fillRect(Math.round(cx - 22), Math.round(cy - 5), 44, 10); c.fillRect(Math.round(cx - 5), Math.round(cy - 30), 10, 60);
        G.text('CARD PIECE', cx, cy - 58, { size: 14, align: 'center', color: '#ffe066' });
      }

      // 5. Cameos: Lillian, Circe, Penguin
      G.drawPerson(c, lillian.x - camX, lillian.y - camY, { who: 'lillian', facing: lillian.facing, scale: 4, t: worldT, label: true });
      G.drawCat(c, circe.x - camX, circe.y - camY, { who: 'circe', pose: 'sleep', scale: 4, t: worldT });
      G.drawPenguin(c, penguin.x - camX, penguin.y - camY, { scale: 4, facing: penguin.dir, t: worldT });

      // Lillian's dynamic Guide speech bubble when Ryan is nearby
      if (G.dist(player.x, player.y, lillian.x, lillian.y) < 220) {
        let hint = `Mine ${oreReq.cu} Copper, ${oreReq.fe} Iron & ${oreReq.au} Gold — or walk east to the Slime Arena!`;
        if (boss.active) hint = 'Watch out! Swing your pickaxe (' + G.btn('action') + ') at King Slime!';
        else if (boss.pendingSurface) hint = 'King Slime is waiting outside! Beat him for the Grappling Hook!';
        else if (player.hasHook) hint = 'Aim with ' + G.btn('move') + ' and press ' + G.btn('dash') + ' to grapple up to the Sky Island!';
        G.drawSpeech(c, lillian.x - camX, lillian.y - camY - 94, hint, { size: 14, maxWidth: 420 });
      }

      // 6. Enemies
      for (const e of enemies) {
        const sx = e.x - camX, sy = e.y - camY;
        if (sx < -80 || sx > W + 80 || sy < -80 || sy > H + 80) continue;
        if (e.type === 'slime' || e.type === 'spore_slime') {
          if (e.glow) G.glow(c, sx, sy - 14, 42, '#38bdf8', 0.35);
          c.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
          c.globalAlpha = 0.85;
          c.beginPath(); c.arc(sx, sy - 6, 18, Math.PI, 0); c.lineTo(sx + 18, sy); c.lineTo(sx - 18, sy); c.closePath(); c.fill();
          c.globalAlpha = 1;
          c.fillStyle = '#0f172a'; c.fillRect(sx - 8, sy - 14, 4, 5); c.fillRect(sx + 4, sy - 14, 4, 5);
        } else if (e.type === 'bat') {
          const wing = Math.sin(e.phase * 3) * 10;
          c.fillStyle = e.flash > 0 ? '#fff' : '#4c1d95';
          c.fillRect(sx - 10, sy - 16, 20, 14);
          c.beginPath(); c.moveTo(sx - 10, sy - 10); c.lineTo(sx - 26, sy - 18 + wing); c.lineTo(sx - 16, sy - 2); c.fill();
          c.beginPath(); c.moveTo(sx + 10, sy - 10); c.lineTo(sx + 26, sy - 18 + wing); c.lineTo(sx + 16, sy - 2); c.fill();
          c.fillStyle = '#ef4444'; c.fillRect(sx - 5, sy - 13, 3, 3); c.fillRect(sx + 2, sy - 13, 3, 3);
        } else if (e.type === 'eye') {
          c.fillStyle = e.flash > 0 ? '#fff' : '#f8fafc';
          c.beginPath(); c.arc(sx, sy - 18, 17, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#dc2626'; c.beginPath(); c.arc(sx + (player.x > e.x ? 5 : -5), sy - 18, 8, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#0f172a'; c.beginPath(); c.arc(sx + (player.x > e.x ? 7 : -7), sy - 18, 4, 0, Math.PI * 2); c.fill();
        }
      }

      // 7. KING SLIME BOSS
      if (boss.active) {
        const bx = boss.x - camX, by = boss.y - camY;
        const bw = boss.w * boss.squashX, bh = boss.h * boss.squashY;
        G.glow(c, bx, by - bh * 0.5, bw * 0.9, '#38bdf8', 0.32);
        c.save();
        c.translate(bx, by);
        // Translucent royal-blue slime dome
        c.fillStyle = boss.flash > 0 ? '#ffffff' : 'rgba(37, 99, 235, 0.78)';
        c.beginPath();
        c.moveTo(-bw / 2, 0);
        c.quadraticCurveTo(-bw / 2, -bh * 1.15, 0, -bh);
        c.quadraticCurveTo(bw / 2, -bh * 1.15, bw / 2, 0);
        c.closePath();
        c.fill();
        // Gloss highlight & inner ninja core
        c.fillStyle = 'rgba(186, 230, 253, 0.45)';
        c.beginPath(); c.ellipse(-bw * 0.2, -bh * 0.65, bw * 0.14, bh * 0.1, -0.4, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(15, 23, 42, 0.55)';
        c.fillRect(-16, -bh * 0.55, 32, 34);
        c.fillStyle = '#ef4444'; c.fillRect(-10, -bh * 0.48, 6, 4); c.fillRect(4, -bh * 0.48, 6, 4);
        // Golden Crown on top!
        const cy = -bh - 4;
        c.fillStyle = '#ffd23f';
        c.beginPath();
        c.moveTo(-34, cy); c.lineTo(-40, cy - 30); c.lineTo(-16, cy - 14);
        c.lineTo(0, cy - 38); c.lineTo(16, cy - 14); c.lineTo(40, cy - 30); c.lineTo(34, cy);
        c.closePath(); c.fill();
        c.fillStyle = '#e11d48';
        c.fillRect(-5, cy - 16, 10, 10);
        c.fillStyle = '#38bdf8';
        c.fillRect(-26, cy - 12, 8, 8); c.fillRect(18, cy - 12, 8, 8);
        c.restore();
      }

      // 8. Grappling Hook Chain
      if (hook.state !== 'idle') {
        const px = player.x - camX, py = player.y - 44 - camY;
        const hx = hook.x - camX, hy = hook.y - camY;
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(px, py); c.lineTo(hx, hy); c.stroke();
        c.fillStyle = '#ffd23f';
        c.beginPath(); c.arc(hx, hy, 8, 0, Math.PI * 2); c.fill();
      }

      // 9. Ryan & Pickaxe Swing
      const pState = player.swingT > 0 ? 'attack'
        : !player.onGround ? (player.vy < 0 ? 'jump' : 'fall')
        : Math.abs(player.vx) > 25 ? 'run' : 'idle';
      const blink = player.invuln > 0 && Math.floor(worldT * 18) % 2 === 0;
      if (!blink) {
        G.drawRyan(c, player.x - camX, player.y - camY, {
          scale: 4, facing: player.facing, state: pState, t: worldT, flash: player.flash > 0
        });
      }
      if (player.swingT > 0) {
        const px = player.x - camX, py = player.y - 44 - camY;
        const swingOff = (0.09 - player.swingT) * 7.5 * player.facing;
        const ang = player.swingAngle + swingOff;
        c.save();
        c.translate(px, py);
        c.rotate(ang);
        c.fillStyle = '#8d5b2d'; c.fillRect(8, -3, 38, 6);
        c.fillStyle = '#cbd5e1'; c.fillRect(40, -16, 10, 32);
        c.fillStyle = '#38bdf8'; c.fillRect(46, -16, 4, 8); c.fillRect(46, 8, 4, 8);
        c.restore();
      }

      // 10. Particles
      parts.draw(c, camX, camY);

      // 11. Smooth Underground / Night Lightmap
      drawLightmap(c, x0, x1, y0, y1);

      // 12. Additive HD Glows (Ryan's lantern, torches, lava)
      G.glow(c, player.x - camX, player.y - 46 - camY, 150, '#fde68a', 0.16);
      for (let ty = y0; ty <= y1; ty++) {
        for (let tx = x0; tx <= x1; tx++) {
          const tile = get(tx, ty);
          if (tile === TORCH) {
            G.glow(c, tx * T + 16 - camX, ty * T + 8 - camY, 95 + Math.sin(worldT * 12 + tx) * 8, '#fb923c', 0.28);
          } else if (tile === LAVA && tx % 3 === 0 && ty === 59) {
            G.glow(c, tx * T + 16 - camX, ty * T + 8 - camY, 130, '#f97316', 0.22);
          }
        }
      }

      // 13. Surface Snow Flurries
      if (camY < 24 * T) {
        c.fillStyle = '#ffffff';
        for (const f of flurries) {
          c.globalAlpha = 0.55;
          c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s));
        }
        c.globalAlpha = 1;
      }
    }

    // ------------------------------------------------------------ WORLD UI
    function drawUI(c) {
      // Hearts Row (below engine HUD box)
      const hx0 = 20, hy0 = 92;
      for (let i = 0; i < player.maxHp; i++) {
        const hx = hx0 + (i % 10) * 28;
        const hy = hy0 + Math.floor(i / 10) * 26;
        const full = i < player.hp;
        c.fillStyle = full ? '#ef4444' : 'rgba(255,255,255,0.18)';
        c.fillRect(hx + 2, hy, 7, 7); c.fillRect(hx + 11, hy, 7, 7);
        c.fillRect(hx, hy + 4, 20, 7); c.fillRect(hx + 3, hy + 11, 14, 5); c.fillRect(hx + 7, hy + 16, 6, 3);
      }

      // Ore & Tool Panel
      const py = hy0 + (player.maxHp > 10 ? 60 : 34);
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(16, py, 410, 78);
      c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2; c.strokeRect(16, py, 410, 78);
      G.text(`Cu ${player.ore.cu}/${oreReq.cu}`, 30, py + 12, { size: 15, color: player.ore.cu >= oreReq.cu ? '#4ade80' : '#fb923c' });
      G.text(`Fe ${player.ore.fe}/${oreReq.fe}`, 162, py + 12, { size: 15, color: player.ore.fe >= oreReq.fe ? '#4ade80' : '#e2e8f0' });
      G.text(`Au ${player.ore.au}/${oreReq.au}`, 294, py + 12, { size: 15, color: player.ore.au >= oreReq.au ? '#4ade80' : '#ffd23f' });
      const toolText = player.hasHook
        ? G.btn('dash') + ': GRAPPLING HOOK READY!'
        : G.btn('dash') + ': Place Dirt (' + player.dirt + ')';
      G.text(toolText, 30, py + 44, { size: 13, color: player.hasHook ? '#ffd23f' : '#cbd5e1' });

      // Speed boost timer
      if (player.speedBoost > 0) {
        G.text('PIZZA SPEED BOOST ' + Math.ceil(player.speedBoost) + 's', 30, py + 90, { size: 14, color: '#fb923c' });
      }

      // Floating Pizza Visual Toast
      if (pizzaBanner) {
        const a = Math.min(1, pizzaBanner.t * 2);
        c.save(); c.globalAlpha = a;
        G.drawPizza(c, W / 2, 200, { scale: 6, t: worldT });
        c.restore();
      }

      // Boss HP Bar OR Objective Banner (top-center)
      if (boss.active) {
        const bw = 620, bx = W / 2 - bw / 2, by = 22;
        c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(bx - 6, by - 6, bw + 12, 54);
        c.fillStyle = '#1e293b'; c.fillRect(bx, by + 22, bw, 20);
        c.fillStyle = '#38bdf8'; c.fillRect(bx, by + 22, Math.max(0, bw * (boss.hp / boss.maxHp)), 20);
        c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.strokeRect(bx, by + 22, bw, 20);
        G.text('KING SLIME', W / 2, by, { size: 16, align: 'center', color: '#ffd23f' });
      } else {
        let obj = 'Dig for Ore or walk East to the Slime Arena';
        if (boss.pendingSurface) obj = 'Return to the Surface — King Slime awaits!';
        else if (hookDrop) obj = 'Pick up the Grappling Hook Core!';
        else if (player.hasHook) obj = 'Grapple up to the Sky Island for the Card Piece!';
        G.text(obj, W / 2, 24, { size: 15, align: 'center', color: '#e2e8f0' });
      }

      // Biome & Day/Night tag (top-right below difficulty)
      let biome = 'FOREST';
      if (player.y < 16 * T) biome = 'SKY ISLAND';
      else if (player.y > 53 * T) biome = 'UNDERWORLD';
      else if (player.x > 96 * T && player.x < 148 * T && player.y > 35 * T) biome = 'GLOWING MUSHROOMS';
      else if (player.y > 29 * T) biome = 'STONE CAVES';
      else if (player.x < 40 * T) biome = 'SNOWY HILL';
      else if (isSafeZone(player.x, player.y)) biome = 'SAFE HOUSE';
      else if (player.x > 124 * T) biome = 'SLIME ARENA';
      const timeTag = getNightAlpha() > 0.5 ? 'NIGHT' : 'DAY';
      G.text(`${biome}  •  ${timeTag}`, W - 24, 72, { size: 13, align: 'right', color: '#94a3b8' });

      // Super Easy Kid-Mode Guidance Overlay
      if (kidMode && !completed) {
        if (player.hasHook) {
          G.drawKidGuide(
            c,
            'Climb the clouds (' + G.btn('jump') + ' jump / ' + G.btn('dash') + ' grapple) to grab the red card!',
            cardPiece.x, cardPiece.y, camX, camY
          );
        } else if (hookDrop) {
          G.drawKidGuide(c, 'Grab the shiny Grappling Hook!', hookDrop.x, hookDrop.y, camX, camY);
        } else if (boss.active || boss.pendingSurface) {
          const tx = boss.active ? boss.x : player.x;
          const ty = boss.active ? boss.y - boss.h : 24 * T;
          G.drawKidGuide(c, 'Tap ' + G.btn('action') + ' near King Slime to bonk him!', tx, ty, camX, camY);
        } else if (!oreComplete()) {
          // Find nearest needed ore (preferring surface ores right outside the house)
          const needCu = player.ore.cu < oreReq.cu;
          const needFe = player.ore.fe < oreReq.fe;
          const needAu = player.ore.au < oreReq.au;
          const wantTile = (t) => (needCu && t === COPPER) || (needFe && t === IRON) || (needAu && t === GOLD);
          let bestX = 66 * T + 16, bestY = 27 * T + 16, bestD = Infinity;
          for (let ty = 26; ty <= 28; ty++) {
            for (let tx = 62; tx <= 72; tx++) {
              if (wantTile(get(tx, ty))) {
                const wx = tx * T + 16, wy = ty * T + 16;
                const d = G.dist(player.x, player.y, wx, wy);
                if (d < bestD) { bestD = d; bestX = wx; bestY = wy; }
              }
            }
          }
          if (bestD === Infinity) {
            for (let ty = 24; ty < TH - 2; ty++) {
              for (let tx = 4; tx < TW - 4; tx++) {
                if (wantTile(get(tx, ty))) {
                  const wx = tx * T + 16, wy = ty * T + 16;
                  const d = G.dist(player.x, player.y, wx, wy);
                  if (d < bestD) { bestD = d; bestX = wx; bestY = wy; }
                }
              }
            }
          }
          G.drawKidGuide(
            c,
            'Walk RIGHT -> and hold ' + G.btn('action') + ' to dig the shiny ore!',
            bestX, bestY, camX, camY
          );
        }
      }
    }

    // Debug helpers for testing
    G.debug = {
      giveOre() {
        player.ore.cu = oreReq.cu;
        player.ore.fe = oreReq.fe;
        player.ore.au = oreReq.au;
        G.toast('Debug: Ore filled!', 1.5, '#ffd23f');
        if (!boss.active && !boss.defeated) spawnKingSlime(true);
      },
      spawnBoss() {
        boss.defeated = false;
        spawnKingSlime(true);
      },
      killBoss() {
        if (!boss.active) spawnKingSlime(true);
        killKingSlime();
        unlockHook();
      },
      toIsland() {
        player.hasHook = true;
        player.x = 92 * T;
        player.y = 10 * T;
        player.vx = 0; player.vy = 0;
        G.toast('Debug: Warped to Sky Island!', 1.5, '#38bdf8');
      },
      god() {
        player.god = !player.god;
        player.hp = player.maxHp;
        G.toast('Debug: God mode ' + (player.god ? 'ON' : 'OFF'), 1.5, '#6fd36f');
      }
    };

    return {
      enter() { updateMusic(); },
      exit() { G.music.stop(); },
      update,
      draw,
      drawUI
    };
  }

  G.registerWorld({
    index: 0,
    id: 'dig',
    name: 'The Dig',
    subtitle: 'Dig deep. Defeat King Slime. Reach the Sky Island.',
    accent: '#6fd36f',
    controls: () => [
      G.btn('move') + '  :  Move & Aim Pickaxe / Hook',
      G.btn('jump') + '  :  Jump  (Down + Jump to drop through platforms)',
      G.btn('action') + '  :  Mine Blocks & Attack Enemies',
      G.btn('dash') + '  :  Place Dirt Block  /  Fire Grappling Hook (after Boss)',
      G.btn('pause') + '  :  Pause'
    ],
    create: createWorld
  });
})();
