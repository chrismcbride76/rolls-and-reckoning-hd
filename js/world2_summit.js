// =====================================================================
//  WORLD 2 HD: THE SUMMIT (Celeste HD Homage — 1920x1080)
//  48x27 grid of 40x40 HD tiles, 360° analog dash with 8-way assist,
//  Dream/Space blocks, Milky Way & Orion sky, Shadow Ryan chase & duel,
//  Aspen + Chocolate Ice Cream, Penguins, Ellen + Domino's Pizza & Card.
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const T = 40;
  const COLS = 48, ROWS = 27; // 48*40 = 1920, 27*40 = 1080 exact

  // ------------------------------------------------------------ MUSIC
  G.music.define('summit', {
    bpm: 132, div: 2, loop: true,
    channels: [
      { wave: 'triangle', vol: 0.085, notes: 'E5 . G5 B5 A5 . G5 E5 D5 . F#5 A5 G5 - - . E5 . G5 B5 C6 . B5 A5 B5 - . G5 F#5 - - .' },
      { wave: 'square',   vol: 0.04,  notes: 'E4 B4 G4 B4 D4 A4 F#4 A4 C4 G4 E4 G4 B3 F#4 D4 F#4 E4 B4 G4 B4 C4 G4 E4 G4 D4 A4 F#4 A4 B3 F#4 D4 .' },
      { wave: 'sine',     vol: 0.09,  notes: 'E2 - . E2 D2 - . D2 C2 - . C2 B1 - . B1 E2 - . E2 C2 - . C2 D2 - . D2 B1 - . B1' },
      { wave: 'noise',    vol: 0.035, notes: 'k . h . s . h . k . h h s . h . k . h . s . h . k . h . s . h h' }
    ]
  });

  G.music.define('summit_boss', {
    bpm: 156, div: 2, loop: true,
    channels: [
      { wave: 'sawtooth', vol: 0.065, notes: 'E5 . E5 G5 F#5 . D5 . E5 . B5 A5 G5 . F#5 . C5 . C5 E5 D5 . B4 . A4 . B4 C5 B4 - - .' },
      { wave: 'square',   vol: 0.045, notes: 'E3 E4 E3 E4 D3 D4 D3 D4 C3 C4 C3 C4 B2 B3 B2 B3 E3 E4 E3 E4 C3 C4 C3 C4 A2 A3 B2 B3 B2 B3 B2 .' },
      { wave: 'noise',    vol: 0.05,  notes: 'k h s h k k s h k h s h k h s s' }
    ]
  });

  G.music.define('summit_peak', {
    bpm: 96, div: 2, loop: true,
    channels: [
      { wave: 'triangle', vol: 0.08, notes: 'G4 . B4 D5 G5 - F#5 . E5 - D5 B4 A4 - - . G4 . B4 D5 A5 - G5 . F#5 - D5 . G5 - - .' },
      { wave: 'sine',     vol: 0.08, notes: 'G2 - - - E2 - - - C2 - - - D2 - - - G2 - - - C2 - - - D2 - - - G2 - - .' }
    ]
  });

  // ------------------------------------------------------------ ROOM BUILDER
  function makeGrid(fn) {
    const g = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
    const fill = (x, y, w, h, ch = '#') => {
      for (let r = y; r < y + h; r++)
        for (let c = x; c < x + w; c++)
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = ch;
    };
    const set = (x, y, ch) => { if (y >= 0 && y < ROWS && x >= 0 && x < COLS) g[y][x] = ch; };
    fn(fill, set, g);
    return g;
  }

  function buildRooms() {
    return [
      // ROOM 0: Whitney Portal Basecamp — First Steps
      {
        id: 0, name: 'Whitney Portal', sub: 'Elev. 8,360 ft \u2014 Trailhead', alt: 0.0, wind: 0.15,
        spawn: { c: 4, r: 20 },
        exits: { right: 1 },
        ellen: { c: 11.2, r: 22, facing: -1, msg: 'Good luck on Mt. Whitney, Ryan!' },
        penguins: [{ c: 14.2, r: 22, facing: -1, cheer: false }],
        trees: [{ c: 5.5, r: 22, s: 1.1 }, { c: 31, r: 17, s: 1.0 }],
        signs: [{ c: 7.5, r: 22, text: () => G.btn('jump') + ' Jump   ' + G.btn('dash') + ' 360\u00B0 Air Dash' }],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 27, '#');
          fill(46, 2, 2, 8, '#');
          fill(0, 22, 16, 5, '#');
          fill(16, 26, 2, 1, 'e');
          fill(18, 20, 8, 7, '#');
          fill(20, 15, 5, 1, '=');
          set(22, 13, 'R');
          fill(26, 26, 2, 1, 'e');
          fill(28, 17, 7, 10, '#');
          fill(35, 26, 3, 1, 'e');
          fill(38, 15, 10, 12, '#');
        })
      },

      // ROOM 1: Wall-Kick Chasm — Find Your Grip
      {
        id: 1, name: 'Lone Pine Lake', sub: 'Elev. 9,900 ft \u2014 Find Your Grip', alt: 0.15, wind: 0.25,
        spawn: { c: 3, r: 13 },
        exits: { left: 0, right: 2 },
        penguins: [{ c: 36.5, r: 12, facing: -1, cheer: true }],
        trees: [{ c: 5, r: 15, s: 0.9 }],
        signs: [{ c: 4, r: 15, text: () => G.btn('action') + ' Grab & Climb   Jump off walls!' }],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 10, '#');
          fill(46, 2, 2, 3, '#');
          fill(0, 15, 7, 12, '#');
          fill(7, 23, 5, 4, '#');
          set(9, 22, 'S');
          fill(12, 10, 3, 17, '#');
          set(13, 8, 'R');
          set(17, 12, 'C');
          fill(19, 6, 3, 16, '#');
          fill(22, 26, 12, 1, '^');
          fill(25, 11, 4, 1, 'c');
          set(31, 9, 'C');
          fill(34, 12, 5, 15, '#');
          fill(39, 26, 2, 1, 'e');
          fill(41, 10, 7, 17, '#');
        })
      },

      // ROOM 2: Crystal Crossing — Breathe
      {
        id: 2, name: 'Outpost Camp', sub: 'Elev. 10,365 ft \u2014 Just Breathe', alt: 0.30, wind: 0.4,
        spawn: { c: 3, r: 8 },
        exits: { left: 1, right: 3 },
        penguins: [],
        trees: [{ c: 43, r: 19, s: 1.0 }],
        signs: [{ c: 3.5, r: 10, text: () => 'Green Crystals refill your Dash & Stamina!' }],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 5, '#');
          fill(46, 2, 2, 12, '#');
          fill(0, 10, 6, 17, '#');
          fill(6, 26, 34, 1, '^');
          set(10, 9, 'C');
          fill(13, 13, 5, 14, '#');
          set(15, 12, 'S');
          fill(17, 6, 5, 1, '=');
          set(19, 4, 'R');
          fill(21, 15, 3, 1, 'c');
          set(27, 13, 'C');
          fill(30, 16, 4, 11, '#');
          set(37, 16, 'C');
          fill(40, 19, 8, 8, '#');
        })
      },

      // ROOM 3: Aspen's Ledge — Warmth in the Snow (Sanctuary)
      {
        id: 3, name: "Mirror Lake (Aspen's Camp)", sub: 'Elev. 10,640 ft \u2014 Warmth in the Snow', alt: 0.42, wind: 0.1,
        spawn: { c: 4, r: 17 },
        exits: { left: 2, right: 4 },
        aspen: { c: 22, r: 17 },
        iceCream: { c: 26, r: 15.6 },
        penguins: [{ c: 36, r: 19, facing: -1, cheer: false }],
        trees: [{ c: 6, r: 19, s: 1.15 }, { c: 14, r: 19, s: 0.9 }, { c: 40, r: 19, s: 1.05 }],
        signs: [],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 14, '#');
          fill(46, 0, 2, 14, '#');
          fill(0, 19, 48, 8, '#');
          fill(16, 17, 16, 2, '#');
          fill(10, 12, 5, 1, '=');
          set(12, 10, 'R');
        })
      },

      // ROOM 4: Dream Blocks — Through the Starlight (branch UP to Room 9 Golden Spire)
      {
        id: 4, name: 'Trailside Meadow', sub: 'Elev. 11,400 ft \u2014 Dash Through the Cosmos', alt: 0.56, wind: 0.35,
        spawn: { c: 4, r: 17 },
        exits: { left: 3, right: 5, up: 9 },
        penguins: [],
        trees: [{ c: 3.5, r: 19, s: 0.85 }],
        signs: [
          { c: 5.5, r: 19, text: () => G.btn('dash') + ' through Star Blocks!' },
          { c: 38, r: 8, text: () => 'GOLDEN ROLL \u2191 (Hard!)' }
        ],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 34, 2, '#');
          fill(40, 0, 8, 2, '#'); // cols 34..39 open to Room 9!
          fill(0, 0, 2, 14, '#');
          fill(46, 2, 2, 8, '#');
          fill(0, 19, 8, 8, '#');
          fill(8, 26, 32, 1, '^');
          fill(11, 13, 6, 6, 'D');
          set(14, 10, 'R');
          fill(19, 17, 6, 10, '#');
          set(24, 14, 'C');
          fill(26, 10, 5, 6, 'D');
          fill(33, 8, 7, 1, '=');
          set(36, 7, 'S');
          set(31, 15, 'C');
          fill(33, 16, 4, 1, 'c');
          fill(40, 15, 8, 12, '#');
        })
      },

      // ROOM 5: Starlight Ascent — Orion's Ridge
      {
        id: 5, name: 'Trail Camp', sub: 'Elev. 12,039 ft \u2014 Under Orion & the Milky Way', alt: 0.70, wind: 0.55,
        spawn: { c: 3, r: 13 },
        exits: { left: 4, right: 6 },
        penguins: [{ c: 43.5, r: 13, facing: -1, cheer: true }],
        trees: [],
        signs: [],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 10, '#');
          fill(46, 2, 2, 6, '#');
          fill(0, 15, 6, 12, '#');
          fill(6, 26, 35, 1, '^');
          fill(9, 11, 5, 5, 'D');
          set(11, 7, 'R');
          fill(16, 16, 4, 11, '#');
          set(18, 15, 'S');
          set(22, 9, 'C');
          fill(25, 6, 5, 11, 'D');
          fill(32, 18, 4, 1, '=');
          set(34, 16, 'R');
          set(36, 13, 'C');
          fill(33, 11, 4, 1, 'c');
          set(38, 10, 'C');
          fill(41, 13, 7, 14, '#');
        })
      },

      // ROOM 6: Shadow's Awakening — Outrun Your Shadow (Chase!)
      {
        id: 6, name: 'The 99 Switchbacks', sub: 'Elev. 12,800 ft \u2014 Outrun Your Shadow!', alt: 0.82, wind: 0.75,
        spawn: { c: 3, r: 11 },
        exits: { left: 5, right: 7 },
        shadowChase: true,
        penguins: [],
        trees: [],
        signs: [],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 8, '#');
          fill(46, 2, 2, 8, '#');
          fill(0, 13, 7, 14, '#');
          fill(7, 26, 35, 1, '^');
          fill(10, 10, 5, 5, 'D');
          fill(17, 14, 5, 13, '#');
          set(19, 13, 'S');
          set(24, 9, 'C');
          fill(27, 8, 5, 6, 'D');
          set(34, 9, 'R');
          fill(34, 14, 4, 13, '#');
          set(39, 12, 'C');
          fill(42, 15, 6, 12, '#');
        })
      },

      // ROOM 7: Heart of the Mountain — Calm the Shadow (Mini-Boss Arena)
      {
        id: 7, name: 'Trail Crest', sub: 'Elev. 13,600 ft \u2014 Dash into Shadow Ryan!', alt: 0.90, wind: 0.5,
        spawn: { c: 3, r: 13 },
        exits: { left: 6, right: 8 },
        shadowBoss: true,
        penguins: [],
        trees: [],
        signs: [],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 10, '#');
          fill(0, 15, 5, 7, '#');
          fill(0, 22, 48, 5, '#');
          fill(45, 2, 3, 13, '#');
          fill(45, 15, 2, 7, 'G'); // Summit Gate opens when Shadow Ryan is calmed!
          // Arena platforms
          fill(7, 16, 6, 1, '=');
          fill(19, 17, 10, 1, '=');
          fill(34, 16, 6, 1, '=');
          fill(10, 9, 6, 1, '=');
          fill(30, 9, 6, 1, '=');
          // Center Dream Block
          fill(22, 8, 4, 4, 'D');
          // Springs & Crystals
          set(15, 21, 'S');
          set(31, 21, 'S');
          set(17, 12, 'C');
          set(29, 12, 'C');
          set(24, 15, 'C');
        })
      },

      // ROOM 8: Mt. Whitney Summit — Elev. 14,505 ft (Golden Sunrise)
      {
        id: 8, name: 'Mt. Whitney Summit', sub: 'Elev. 14,505 ft \u2014 Golden Sunrise', alt: 1.0, wind: 0.08,
        spawn: { c: 4, r: 20 },
        exits: { left: 7 },
        summit: true,
        whitneySign: { c: 25.8, r: 18 },
        campfire: { c: 30.8, r: 18 },
        pizza: { c: 32.4, r: 16.9 },
        dad: { c: 35.0, r: 18 },
        giftCard: { c: 20.5, r: 17.6 },
        cardPiece: { c: 42.4, r: 16.2 },
        penguins: [
          { c: 17.0, r: 20, facing: 1, cheer: true },
          { c: 38.8, r: 18, facing: -1, cheer: true }
        ],
        trees: [{ c: 9, r: 22, s: 1.0 }],
        signs: [],
        grid: makeGrid((fill) => {
          fill(0, 22, 14, 5, '#');
          fill(14, 20, 10, 7, '#');
          fill(24, 18, 24, 9, '#');
          fill(47, 0, 1, 27, '#');
        })
      },

      // ROOM 9: The Golden Spire — Optional Hard Side Room (from top of Room 4)
      {
        id: 9, name: 'Mt. Muir Spire', sub: 'Elev. 14,012 ft \u2014 Optional Challenge', alt: 0.78, wind: 0.6,
        spawn: { c: 37, r: 22 },
        exits: { down: 4 },
        penguins: [],
        trees: [],
        signs: [{ c: 38, r: 24, text: () => 'Drop left \u2193 to return anytime' }],
        grid: makeGrid((fill, set) => {
          fill(0, 0, 48, 2, '#');
          fill(0, 0, 2, 27, '#');
          fill(46, 0, 2, 27, '#');
          fill(0, 25, 34, 2, '#');
          fill(40, 25, 8, 2, '#');
          fill(36, 24, 4, 1, '='); // cols 34..35 open to drop back down to Room 4
          fill(2, 24, 32, 1, 'e');
          fill(28, 19, 5, 4, 'D');
          set(24, 17, 'C');
          fill(16, 14, 3, 11, '#');
          set(17, 13, 'e');
          fill(6, 18, 4, 7, '#');
          set(8, 17, 'S');
          fill(10, 9, 6, 4, 'D');
          set(19, 9, 'C');
          fill(23, 7, 5, 4, 'D');
          fill(31, 9, 8, 1, '=');
          set(35, 7, 'W');
        })
      }
    ];
  }

  // ------------------------------------------------------------ CACHED HD PARALLAX BACKDROPS
  function buildBackdropCache() {
    const specs = [
      // 0: Twilight Foothills
      { top: '#0b1335', mid: '#1d2f66', bot: '#3e578c', far: '#16244f', near: '#21366b', snow: '#6b87b8', moon: true },
      // 1: Dusk Violet Ridge
      { top: '#18103c', mid: '#472566', bot: '#8c4972', far: '#2a184f', near: '#3d2266', snow: '#a979a8', moon: false },
      // 2: Cosmic Starry Heights
      { top: '#05071a', mid: '#12133a', bot: '#291e54', far: '#0e1030', near: '#1a1647', snow: '#6d62a8', moon: false },
      // 3: Golden Summit Sunrise
      { top: '#1d1b4b', mid: '#b45309', bot: '#fcd34d', far: '#4c2c52', near: '#7c3f4a', snow: '#fde68a', sun: true }
    ];
    return specs.map((sp, idx) => {
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, sp.top);
      g.addColorStop(0.55, sp.mid);
      g.addColorStop(1, sp.bot);
      c.fillStyle = g; c.fillRect(0, 0, W, H);

      // Subtle background stars
      if (idx < 3) {
        for (let i = 0; i < 85; i++) {
          const sx = (i * 227 + idx * 97) % W;
          const sy = (i * 109 + idx * 53) % 580;
          c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(190,210,255,0.42)';
          c.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
        }
      }
      if (sp.moon) {
        G.glow(c, 1580, 175, 190, '#dbeafe', 0.25);
        c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(1580, 175, 58, 0, Math.PI * 2); c.fill();
        c.fillStyle = sp.top; c.beginPath(); c.arc(1604, 160, 50, 0, Math.PI * 2); c.fill();
      }
      if (sp.sun) {
        G.glow(c, 1180, 560, 480, '#fde047', 0.42);
        G.glow(c, 1180, 560, 210, '#fffbeb', 0.65);
        c.fillStyle = '#fef9c3'; c.beginPath(); c.arc(1180, 560, 110, 0, Math.PI * 2); c.fill();
        // Sea of golden clouds
        c.fillStyle = 'rgba(254, 243, 199, 0.26)';
        for (let x = -80; x < W + 120; x += 180) {
          c.beginPath(); c.arc(x, 860 + Math.sin(x * 0.01) * 28, 120, 0, Math.PI * 2); c.fill();
        }
      }

      // Far mountain silhouettes
      c.fillStyle = sp.far;
      c.beginPath(); c.moveTo(0, H);
      const farPeaks = [[0, 740], [220, 490], [460, 670], [740, 400], [1020, 620], [1340, 380], [1640, 610], [1840, 470], [W, 650]];
      for (const [px, py] of farPeaks) c.lineTo(px, py);
      c.lineTo(W, H); c.closePath(); c.fill();

      // Near mountain silhouettes + snow caps
      c.fillStyle = sp.near;
      const nearPeaks = [[0, 860], [160, 630], [390, 810], [640, 560], [920, 780], [1220, 540], [1510, 770], [1760, 590], [W, 790]];
      c.beginPath(); c.moveTo(0, H);
      for (const [px, py] of nearPeaks) c.lineTo(px, py);
      c.lineTo(W, H); c.closePath(); c.fill();

      // Snow highlight ridges on peaks
      c.fillStyle = sp.snow; c.globalAlpha = 0.26;
      for (let i = 1; i < nearPeaks.length - 1; i += 2) {
        const [px, py] = nearPeaks[i];
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + 65, py + 72); c.lineTo(px + 12, py + 54); c.lineTo(px - 38, py + 68); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
      return cv;
    });
  }

  // ------------------------------------------------------------ WORLD SCENE
  function create() {
    const I = G.input;
    const rooms = buildRooms();
    const backdrops = buildBackdropCache();
    const parts = new G.Particles();

    let roomIdx = 0;
    let time = 0;
    let godMode = false;
    let completed = false;
    let aspenMeowed = false;
    let iceCreamGot = false;
    let pizzaGot = false;
    let giftCardGot = false;
    let bossCalmed = false;

    // Camera room-slide transition
    let trans = null; // { fromIdx, toIdx, dx, dy, t, dur }
    let roomBannerT = 2.4;

    // Collectibles state
    const collectedRolls = new Set(); // key: `${roomIdx}_${c}_${r}`
    let goldenGot = false;
    let trailingRolls = []; // { key, x, y, roomIdx, golden }

    // Per-room dynamic objects
    let crystals = [];   // { c, r, x, y, cd }
    let crumbles = [];   // { c, r, state:'solid'|'shake'|'gone', t }
    let springs = [];    // { c, r, anim }
    let dreamTiles = []; // cached list of dream block rects for shimmer
    let afterimages = []; // { x, y, facing, state, color, alpha }

    // Shadow Ryan (Room 6 chase & Room 7 boss)
    let shadow = null;
    let orbs = [];
    let lasers = [];

    // 3-layer snow particles
    const snow = Array.from({ length: 135 }, (_, i) => {
      const layer = i < 55 ? 0 : i < 105 ? 1 : 2;
      return {
        x: G.rand(0, W), y: G.rand(0, H), layer,
        sz: layer === 0 ? 3 : layer === 1 ? 5 : 8,
        vy: layer === 0 ? G.rand(45, 85) : layer === 1 ? G.rand(95, 160) : G.rand(170, 250),
        vx: layer === 0 ? G.rand(-30, -10) : layer === 1 ? G.rand(-90, -40) : G.rand(-180, -90),
        phase: G.rand(0, 6.28)
      };
    });

    // Player physics state (1920x1080 scale)
    const p = {
      x: 160, y: 800, w: 28, h: 72,
      vx: 0, vy: 0, facing: 1,
      onGround: false, coyote: 0, jumpBuf: 0,
      wallDir: 0, wallCoyote: 0, wallJumpLock: 0,
      climbing: false, stamina: 110, maxStamina: 110,
      dashes: 1, maxDashes: 1, dashT: 0, dashCd: 0, dashVx: 0, dashVy: 0,
      inDream: false, dreamJumpT: 0,
      invuln: 0, deadT: 0,
      safeX: 160, safeY: 800, safeGroundT: 0,
      spawnX: 160, spawnY: 800
    };

    function refreshDifficulty() {
      const d = G.diff();
      p.maxDashes = d.celesteDashes;
      p.maxStamina = 110 * d.celesteStamina;
    }

    function tileAt(rm, c, r) {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return '.';
      const ch = rm.grid[r][c];
      if (ch === 'e' && (G.diff().kidMode || G.diff().id === 'easy')) return '.';
      if (ch === 'G' && bossCalmed) return '.';
      return ch;
    }

    function isCrumbleSolid(c, r) {
      for (const cr of crumbles) if (cr.c === c && cr.r === r) return cr.state !== 'gone';
      return true;
    }

    function isSolid(rm, c, r, ignoreDream) {
      const ch = tileAt(rm, c, r);
      if (ch === '#' || ch === 'B' || ch === 'G') return true;
      if (ch === 'c') return isCrumbleSolid(c, r);
      if (ch === 'D') return !ignoreDream;
      return false;
    }

    function isOneWay(rm, c, r) {
      return tileAt(rm, c, r) === '=';
    }

    function isSpike(rm, c, r) {
      const ch = tileAt(rm, c, r);
      return ch === '^' || ch === 'v' || ch === '<' || ch === '>' || ch === 'e';
    }

    function loadRoom(idx, spawnOverride) {
      roomIdx = idx;
      const rm = rooms[roomIdx];
      refreshDifficulty();
      crystals = [];
      crumbles = [];
      springs = [];
      dreamTiles = [];
      orbs = [];
      lasers = [];
      afterimages = [];
      roomBannerT = 2.4;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = rm.grid[r][c];
          if (ch === 'C') crystals.push({ c, r, x: c * T + T / 2, y: r * T + T / 2, cd: 0 });
          else if (ch === 'c') crumbles.push({ c, r, state: 'solid', t: 0 });
          else if (ch === 'S') springs.push({ c, r, anim: 0 });
          else if (ch === 'D') dreamTiles.push({ c, r });
        }
      }

      if (spawnOverride) {
        p.x = spawnOverride.x; p.y = spawnOverride.y;
      } else {
        p.x = rm.spawn.c * T + (T - p.w) / 2;
        p.y = rm.spawn.r * T - p.h;
      }
      p.spawnX = p.x; p.spawnY = p.y;
      p.safeX = p.x; p.safeY = p.y;
      p.dashes = p.maxDashes;
      p.stamina = p.maxStamina;
      p.inDream = false;
      p.dashT = 0;
      p.deadT = 0;

      // Setup Shadow Ryan in Rooms 6 & 7
      shadow = null;
      if (rm.shadowChase) {
        G.music.play('summit_boss');
        shadow = {
          mode: 'chase', active: false,
          x: 4 * T, y: 6 * T, vx: 0, vy: 0, facing: 1,
          orbT: 1.4, laserT: 3.4, speech: '', speechT: 0
        };
      } else if (rm.shadowBoss && !bossCalmed) {
        G.music.play('summit_boss');
        const d = G.diff();
        const hitsNeeded = d.kidMode ? 1 : d.id === 'easy' ? 2 : 3;
        const perches = [
          { x: 36 * T, y: 12 * T },
          { x: 13 * T, y: 6 * T },
          { x: 33 * T, y: 6 * T },
          { x: 24 * T, y: 14 * T },
          { x: 11 * T, y: 13 * T }
        ];
        shadow = {
          mode: 'boss', active: true,
          x: perches[0].x, y: perches[0].y, facing: -1,
          perches, perchIdx: 0, hits: 0, hitsNeeded,
          orbT: 1.4, laserT: 3.2, invuln: 0, flash: 0,
          speech: 'Dash into me if you dare!', speechT: 3.2
        };
      } else if (rm.summit) {
        G.music.play('summit_peak');
      } else {
        G.music.play('summit');
      }
    }

    function startTransition(nextIdx, dir) {
      const prevIdx = roomIdx;
      const nextRm = rooms[nextIdx];
      const nx = dir === 'right' ? 28 : dir === 'left' ? W - p.w - 28 : G.clamp(p.x, 80, W - 80);
      let ny = dir === 'up' ? H - p.h - 48 : dir === 'down' ? 48 : G.clamp(p.y, 60, H - p.h - 40);
      // Ensure clean doorway spawn when kidMode skips rooms (e.g. 1->3, 3->7, 7->3, 3->1)
      if (G.diff().kidMode && (dir === 'right' || dir === 'left')) {
        if (overlapsSolid(nextRm, nx, ny, p.w, p.h, false)) {
          if (dir === 'right') {
            ny = nextRm.spawn.r * T - p.h;
          } else {
            // Find the open doorway floor on the right edge of nextRm
            for (let r = ROWS - 2; r >= 2; r--) {
              if (!isSolid(nextRm, COLS - 2, r, false) && !isSolid(nextRm, COLS - 2, r - 1, false)) {
                ny = (r + 1) * T - p.h;
                break;
              }
            }
          }
        }
      }
      // Bank any trailing rolls on room transition
      bankTrailingRolls();
      loadRoom(nextIdx, { x: nx, y: ny });
      if (dir === 'up') p.vy = -780;
      else if (dir === 'right') { p.vx = Math.max(p.vx, 240); p.vy = Math.min(p.vy, -120); }
      else if (dir === 'left') { p.vx = Math.min(p.vx, -240); p.vy = Math.min(p.vy, -120); }
      const dx = dir === 'right' ? 1 : dir === 'left' ? -1 : 0;
      const dy = dir === 'down' ? 1 : dir === 'up' ? -1 : 0;
      trans = { fromIdx: prevIdx, toIdx: nextIdx, dx, dy, t: 0, dur: 0.36 };
      G.checkpoint(true);
    }

    function bankTrailingRolls() {
      if (!trailingRolls.length) return;
      for (const tr of trailingRolls) {
        if (tr.golden) {
          goldenGot = true;
          G.addGolden();
        } else {
          collectedRolls.add(tr.key);
          G.addRoll(1);
        }
        parts.emit(tr.x, tr.y, { count: 16, color: tr.golden ? ['#ffd23f', '#fff'] : ['#f0c27a', '#ffe9b0', '#fff'], speed: 220, life: 0.55, size: 7, glow: true });
      }
      trailingRolls = [];
    }

    function killPlayer(reason) {
      if (godMode || p.deadT > 0 || p.invuln > 0) return;
      if (G.diff().kidMode) {
        // Super Easy safety bounce/rescue!
        if (reason === 'pit') {
          p.x = p.safeX; p.y = p.safeY - 12; p.vx = 0; p.vy = -340;
          G.toast('Whoosh! Saved!', 1.2, '#ff8ad8');
        } else {
          p.vy = -780; p.vx = -p.facing * 180;
        }
        p.dashes = p.maxDashes; p.stamina = p.maxStamina; p.invuln = 0.55;
        G.sfx('spring');
        parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 18, color: ['#ff8ad8', '#ffd23f', '#fff'], speed: 260, life: 0.5, size: 8, glow: true });
        return;
      }
      p.deadT = 0.55;
      trailingRolls = []; // unbanked rolls return to their perches!
      parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 28, color: ['#7dd3fc', '#ff6ec7', '#fff'], speed: 360, life: 0.6, size: 8, glow: true });
      const steelReset = G.die();
      if (steelReset) p.deadT = 99;
    }

    function respawnInRoom() {
      loadRoom(roomIdx, { x: p.spawnX, y: p.spawnY });
      p.vx = 0; p.vy = 0; p.invuln = 0.35;
      parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 18, color: ['#7dd3fc', '#fff'], speed: 200, life: 0.45, size: 7, glow: true });
    }

    // ------------------------------------------------------------ COLLISION HELPERS
    function overlapsSolid(rm, x, y, w, h, ignoreDream) {
      const c0 = Math.floor(x / T), c1 = Math.floor((x + w - 0.01) / T);
      const r0 = Math.floor(y / T), r1 = Math.floor((y + h - 0.01) / T);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++)
          if (isSolid(rm, c, r, ignoreDream)) return true;
      return false;
    }

    function overlapsDream(rm, x, y, w, h) {
      const c0 = Math.floor(x / T), c1 = Math.floor((x + w - 0.01) / T);
      const r0 = Math.floor(y / T), r1 = Math.floor((y + h - 0.01) / T);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++)
          if (tileAt(rm, c, r) === 'D') return true;
      return false;
    }

    function touchCrumble(rm, x, y, w, h) {
      const c0 = Math.floor(x / T), c1 = Math.floor((x + w - 0.01) / T);
      const r0 = Math.floor(y / T), r1 = Math.floor((y + h - 0.01) / T);
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++)
          if (tileAt(rm, c, r) === 'c') {
            for (const cr of crumbles) {
              if (cr.c === c && cr.r === r && cr.state === 'solid') {
                cr.state = 'shake'; cr.t = 0.48; G.sfx('crumble');
              }
            }
          }
    }

    // 360° analog aim with gentle 8-way cardinal/diagonal snap assist
    function getDashVector() {
      const ax = I.analogX(), ay = I.analogY();
      const mag = Math.hypot(ax, ay);
      if (mag < 0.18) return { dx: p.facing, dy: 0 };
      let ang = Math.atan2(ay, ax);
      const step = Math.PI / 4;
      const nearest = Math.round(ang / step) * step;
      if (Math.abs(ang - nearest) < 0.244) ang = nearest; // ±14° snap assist
      return { dx: Math.cos(ang), dy: Math.sin(ang) };
    }

    function movePlayer(rm, dt) {
      const stepX = p.vx * dt;
      const stepY = p.vy * dt;

      // Horizontal movement
      const nx = p.x + stepX;
      if (!overlapsSolid(rm, nx, p.y, p.w, p.h, p.inDream)) {
        p.x = nx;
      } else {
        // Enter Dream Block if dashing!
        if (p.dashT > 0 && !p.inDream && overlapsDream(rm, nx, p.y, p.w, p.h) && !overlapsSolid(rm, nx, p.y, p.w, p.h, true)) {
          p.inDream = true; p.x = nx;
          G.sfx('portal'); G.rumble(70, 0.25, 0.35);
          parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 14, color: ['#38bdf8', '#e879f9', '#fff'], speed: 240, life: 0.4, size: 7, glow: true });
        } else {
          // Horizontal dash corner correction (up to 14px)
          let nudged = false;
          if (p.dashT > 0 && Math.abs(p.dashVy) < 120) {
            for (let off = 2; off <= 14; off += 2) {
              if (!overlapsSolid(rm, nx, p.y - off, p.w, p.h, p.inDream)) { p.y -= off; p.x = nx; nudged = true; break; }
              if (!overlapsSolid(rm, nx, p.y + off, p.w, p.h, p.inDream)) { p.y += off; p.x = nx; nudged = true; break; }
            }
          }
          if (!nudged) {
            const dir = Math.sign(stepX);
            while (dir !== 0 && !overlapsSolid(rm, p.x + dir, p.y, p.w, p.h, p.inDream)) p.x += dir;
            p.vx = 0;
          }
        }
      }

      // Vertical movement
      const oldBottom = p.y + p.h;
      const ny = p.y + stepY;
      p.onGround = false;

      if (!overlapsSolid(rm, p.x, ny, p.w, p.h, p.inDream)) {
        // Check one-way platforms when falling (unless holding Down + Jump)
        let landedOneWay = false;
        if (stepY > 0 && !p.inDream) {
          const newBottom = ny + p.h;
          const rCheck = Math.floor((newBottom - 0.01) / T);
          if (oldBottom <= rCheck * T + 6) {
            const c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w - 0.01) / T);
            for (let c = c0; c <= c1; c++) {
              if (isOneWay(rm, c, rCheck)) {
                p.y = rCheck * T - p.h;
                p.vy = 0;
                p.onGround = true;
                landedOneWay = true;
                break;
              }
            }
          }
        }
        if (!landedOneWay) p.y = ny;
      } else {
        if (p.dashT > 0 && !p.inDream && overlapsDream(rm, p.x, ny, p.w, p.h) && !overlapsSolid(rm, p.x, ny, p.w, p.h, true)) {
          p.inDream = true; p.y = ny;
          G.sfx('portal'); G.rumble(70, 0.25, 0.35);
          parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 14, color: ['#38bdf8', '#e879f9', '#fff'], speed: 240, life: 0.4, size: 7, glow: true });
        } else if (stepY < 0) {
          // Upward head-bonk corner correction (up to 14px!)
          let nudged = false;
          for (let off = 2; off <= 14; off += 2) {
            if (!overlapsSolid(rm, p.x - off, ny, p.w, p.h, p.inDream)) { p.x -= off; p.y = ny; nudged = true; break; }
            if (!overlapsSolid(rm, p.x + off, ny, p.w, p.h, p.inDream)) { p.x += off; p.y = ny; nudged = true; break; }
          }
          if (!nudged) {
            while (!overlapsSolid(rm, p.x, p.y - 1, p.w, p.h, p.inDream)) p.y -= 1;
            p.vy = 0;
          }
        } else {
          while (!overlapsSolid(rm, p.x, p.y + 1, p.w, p.h, p.inDream)) p.y += 1;
          if (p.vy > 220) G.sfx('land');
          p.vy = 0;
          p.onGround = true;
        }
      }

      // Check crumble blocks under feet
      if (p.onGround) touchCrumble(rm, p.x, p.y + p.h + 1, p.w, 2);
    }

    // ------------------------------------------------------------ UPDATE
    function update(rawDt) {
      const dt = rawDt * G.diff().gameSpeed;
      time += rawDt;
      if (roomBannerT > 0) roomBannerT -= rawDt;

      // Snow particles always animate
      const rm = rooms[roomIdx];
      const windMult = 0.6 + rm.wind * 2.2;
      for (const f of snow) {
        f.y += f.vy * rawDt;
        f.x += (f.vx * windMult + Math.sin(time * 1.4 + f.phase) * 28) * rawDt;
        if (f.y > H + 10) { f.y = -10; f.x = G.rand(0, W + 240); }
        if (f.x < -16) f.x = W + 16;
        if (f.x > W + 260) f.x = -12;
      }

      parts.update(rawDt);
      for (const a of afterimages) a.alpha -= rawDt * 4.5;
      afterimages = afterimages.filter((a) => a.alpha > 0.02);

      // Room slide transition
      if (trans) {
        trans.t += rawDt;
        if (trans.t >= trans.dur) trans = null;
        return;
      }

      // Respawn timer
      if (p.deadT > 0) {
        p.deadT -= rawDt;
        if (p.deadT <= 0) respawnInRoom();
        return;
      }
      if (p.invuln > 0) p.invuln -= rawDt;

      // Update room dynamic tiles
      for (const cr of crystals) if (cr.cd > 0) cr.cd -= dt;
      for (const sp of springs) if (sp.anim > 0) sp.anim = Math.max(0, sp.anim - rawDt * 5);
      for (const cb of crumbles) {
        if (cb.state === 'shake') {
          cb.t -= dt;
          if (cb.t <= 0) {
            cb.state = 'gone'; cb.t = 2.4;
            parts.emit(cb.c * T + T / 2, cb.r * T + T / 2, { count: 10, color: ['#cbd5e1', '#94a3b8'], speed: 150, gravity: 500, life: 0.45, size: 6 });
          }
        } else if (cb.state === 'gone') {
          cb.t -= dt;
          if (cb.t <= 0) cb.state = 'solid';
        }
      }

      // ---- PLAYER INPUT & PHYSICS
      const ax = I.axisX(), ay = I.axisY();
      if (ax !== 0 && p.wallJumpLock <= 0 && !p.inDream) p.facing = ax > 0 ? 1 : -1;

      if (I.pressed('jump')) p.jumpBuf = 0.11;
      else if (p.jumpBuf > 0) p.jumpBuf -= dt;

      if (p.wallJumpLock > 0) p.wallJumpLock -= dt;
      if (p.dashCd > 0) p.dashCd -= dt;
      if (p.dreamJumpT > 0) p.dreamJumpT -= dt;

      // Wall detection
      const wallL = overlapsSolid(rm, p.x - 3, p.y + 6, 3, p.h - 12, false);
      const wallR = overlapsSolid(rm, p.x + p.w, p.y + 6, 3, p.h - 12, false);
      p.wallDir = wallR ? 1 : wallL ? -1 : 0;
      if (p.wallDir !== 0 && !p.onGround) p.wallCoyote = 0.09;
      else if (p.wallCoyote > 0) p.wallCoyote -= dt;

      // Dream Block phase-through state
      if (p.inDream) {
        p.vx = p.dashVx * 0.92;
        p.vy = p.dashVy * 0.92;
        movePlayer(rm, dt);
        if (Math.random() < 0.7) {
          parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 2, color: ['#38bdf8', '#e879f9', '#fff'], speed: 90, life: 0.35, size: 6, glow: true });
        }
        // Check if exited dream block
        if (!overlapsDream(rm, p.x, p.y, p.w, p.h)) {
          p.inDream = false;
          p.dashT = 0;
          p.dreamJumpT = 0.14;
          p.vx = p.dashVx * 0.56;
          p.vy = Math.min(p.dashVy * 0.52, -260);
          G.sfx('doublejump');
          parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 16, color: ['#38bdf8', '#fde047', '#fff'], speed: 280, life: 0.45, size: 7, glow: true });
        }
      } else {
        // Trigger Air Dash
        if (I.pressed('dash') && p.dashes > 0 && p.dashCd <= 0) {
          const { dx, dy } = getDashVector();
          p.dashes--;
          p.dashT = 0.17;
          p.dashCd = 0.21;
          p.climbing = false;
          p.dashVx = dx * 1020;
          p.dashVy = dy * 1020;
          p.vx = p.dashVx;
          p.vy = p.dashVy;
          if (Math.abs(dx) > 0.1) p.facing = dx > 0 ? 1 : -1;
          G.hitstop(0.04);
          G.rumble(90, 0.3, 0.5);
          G.shake(10, 0.15);
          G.sfx('dash');
          const dashCol = p.dashes >= 1 ? '#ff6ec7' : '#7dd3fc';
          parts.emit(p.x + p.w / 2, p.y + p.h / 2, { count: 16, color: [dashCol, '#fff'], speed: 280, angle: Math.atan2(-dy, -dx), spread: 1.1, life: 0.4, size: 7, glow: true });
        }

        if (p.dashT > 0) {
          p.dashT -= dt;
          p.vx = p.dashVx;
          p.vy = p.dashVy;
          if (Math.floor(time * 60) % 2 === 0) {
            afterimages.push({
              x: p.x + p.w / 2, y: p.y + p.h, facing: p.facing, state: 'dash',
              color: p.dashes >= 1 ? '#ff6ec7' : '#38bdf8', alpha: 0.65
            });
          }
          if (p.dashT <= 0) {
            p.vx *= 0.42;
            p.vy *= 0.42;
          }
        } else {
          // Grab & Climb
          p.climbing = false;
          if (I.down('action') && p.wallDir !== 0 && p.stamina > 0 && p.wallJumpLock <= 0) {
            p.climbing = true;
            p.facing = p.wallDir;
            p.vx = 0;
            if (ay < 0) { p.vy = -210; p.stamina -= 45 * dt; }
            else if (ay > 0) { p.vy = 240; }
            else { p.vy = 0; p.stamina -= 10 * dt; }
            touchCrumble(rm, p.x + p.wallDir * 3, p.y, p.w, p.h);
          } else {
            // Horizontal run / air control
            if (p.wallJumpLock <= 0) {
              const target = ax * 380;
              const accel = p.onGround ? (ax !== 0 ? 3200 : 3600) : (ax !== 0 ? 2200 : 1400);
              p.vx = G.approach(p.vx, target, accel * dt);
            }
            // Gravity (half gravity near jump apex like Celeste)
            let grav = 2150;
            if (Math.abs(p.vy) < 110 && I.down('jump')) grav *= 0.52;
            const maxFall = (p.wallDir !== 0 && p.vy > 0 && ax === p.wallDir) ? 160 : (ay > 0 ? 1050 : 780);
            p.vy = Math.min(p.vy + grav * dt, maxFall);
            if (p.wallDir !== 0 && p.vy > 80 && ax === p.wallDir && Math.random() < 0.25) {
              parts.emit(p.x + (p.wallDir > 0 ? p.w : 0), p.y + p.h * 0.7, { count: 1, color: '#e2e8f0', speed: 40, life: 0.3, size: 5 });
            }
          }

          // Jumps (Ground / Coyote / Dream-Jump / Wall-Jump)
          if (p.jumpBuf > 0) {
            if (p.coyote > 0 || p.dreamJumpT > 0) {
              p.vy = p.dreamJumpT > 0 ? -820 : -740;
              if (p.dreamJumpT > 0) p.vx *= 1.15;
              p.coyote = 0; p.jumpBuf = 0; p.dreamJumpT = 0; p.onGround = false;
              G.sfx('jump');
              parts.emit(p.x + p.w / 2, p.y + p.h, { count: 7, color: '#e2e8f0', speed: 120, angle: -Math.PI / 2, spread: 1.4, life: 0.3, size: 5 });
            } else if (p.climbing && ax === 0 && p.stamina > 12) {
              // Climb-jump straight up
              p.vy = -720; p.stamina -= 27.5; p.jumpBuf = 0; p.climbing = false;
              G.sfx('jump');
              parts.emit(p.x + (p.wallDir > 0 ? p.w : 0), p.y + p.h * 0.6, { count: 6, color: '#e2e8f0', speed: 110, life: 0.28, size: 5 });
            } else if (p.wallCoyote > 0 && p.wallDir !== 0) {
              // Wall kick!
              p.vx = -p.wallDir * 440;
              p.vy = -700;
              p.facing = -p.wallDir;
              p.wallJumpLock = 0.11;
              p.wallCoyote = 0; p.jumpBuf = 0; p.climbing = false;
              G.sfx('jump');
              parts.emit(p.x + (p.wallDir > 0 ? p.w : 0), p.y + p.h * 0.5, { count: 8, color: '#e2e8f0', speed: 150, life: 0.3, size: 6 });
            }
          }

          // Variable jump height
          if (I.released('jump') && p.vy < -220) p.vy *= 0.52;
        }

        movePlayer(rm, dt);
      }

      // Grounded refresh (and auto-refilling mid-air dashes & stamina in kidMode!)
      if (G.diff().kidMode && !p.inDream && p.dashT <= 0 && p.dashCd <= 0) {
        p.dashes = p.maxDashes;
        p.stamina = p.maxStamina;
      }
      if (p.onGround) {
        p.coyote = 0.10;
        p.stamina = p.maxStamina;
        if (p.dashT <= 0) p.dashes = p.maxDashes;
        p.safeGroundT += dt;
        if (p.safeGroundT > 0.12) {
          p.safeX = p.x; p.safeY = p.y;
          if (trailingRolls.length > 0) bankTrailingRolls();
        }
      } else {
        p.safeGroundT = 0;
        if (p.coyote > 0) p.coyote -= dt;
      }

      // ---- INTERACTABLES: Springs, Crystals, Spikes, Rolls
      const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;

      // Springs
      for (const sp of springs) {
        const sx = sp.c * T, sy = sp.r * T + 18, sw = T, sh = 22;
        if (p.x + p.w > sx && p.x < sx + sw && p.y + p.h > sy && p.y < sy + sh && p.vy >= -120) {
          p.vy = -1040; p.dashes = p.maxDashes; p.stamina = p.maxStamina; p.dashT = 0; p.inDream = false;
          sp.anim = 1; G.sfx('spring'); G.rumble(70, 0.25, 0.35);
          parts.emit(sx + T / 2, sy, { count: 12, color: ['#fde047', '#fff'], speed: 240, angle: -Math.PI / 2, spread: 1.1, life: 0.38, size: 6, glow: true });
        }
      }

      // Dash Crystals
      for (const cr of crystals) {
        if (cr.cd <= 0 && G.dist(pcx, pcy, cr.x, cr.y) < 38) {
          cr.cd = 2.2;
          p.dashes = Math.max(p.dashes, p.maxDashes);
          p.stamina = p.maxStamina;
          G.hitstop(0.04); G.sfx('roll'); G.rumble(60, 0.2, 0.3);
          parts.emit(cr.x, cr.y, { count: 16, color: ['#4ade80', '#bbf7d0', '#fff'], speed: 240, life: 0.45, size: 7, glow: true });
        }
      }

      // Spikes (forgiving inner hitbox!)
      if (!p.inDream) {
        const c0 = Math.floor((p.x + 5) / T), c1 = Math.floor((p.x + p.w - 5) / T);
        const r0 = Math.floor((p.y + 8) / T), r1 = Math.floor((p.y + p.h - 4) / T);
        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            if (isSpike(rm, c, r)) { killPlayer('spike'); break; }
          }
        }
      }

      // Super Easy safety-bounce clouds under every pit!
      if (G.diff().kidMode && rm.exits.down == null && !p.inDream && p.vy >= 0 && p.y + p.h >= 25.1 * T) {
        const midCol = G.clamp(Math.floor((p.x + p.w / 2) / T), 0, COLS - 1);
        if (!isSolid(rm, midCol, ROWS - 1, true)) {
          p.y = 25.1 * T - p.h;
          p.vy = -880;
          p.dashes = p.maxDashes;
          p.stamina = p.maxStamina;
          p.dashT = 0;
          G.sfx('spring');
          parts.emit(p.x + p.w / 2, p.y + p.h, { count: 16, color: ['#ffffff', '#ff8ad8', '#bae6fd'], speed: 240, angle: -Math.PI / 2, spread: 1.5, life: 0.45, size: 8, glow: true });
        }
      }

      // Trailing Rolls & Golden Roll
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = rm.grid[r][c];
          if (ch !== 'R' && ch !== 'W') continue;
          const key = `${roomIdx}_${c}_${r}`;
          if (ch === 'R' && collectedRolls.has(key)) continue;
          if (ch === 'W' && goldenGot) continue;
          if (trailingRolls.some((tr) => tr.key === key)) continue;
          const rx = c * T + T / 2, ry = r * T + T / 2;
          if (G.dist(pcx, pcy, rx, ry) < 42) {
            if (G.diff().kidMode) {
              if (ch === 'W') { goldenGot = true; G.addGolden(); }
              else { collectedRolls.add(key); G.addRoll(1); }
              parts.emit(rx, ry, { count: 16, color: ['#ffd23f', '#fff'], speed: 220, life: 0.5, size: 7, glow: true });
            } else {
              trailingRolls.push({ key, x: rx, y: ry, roomIdx, golden: ch === 'W' });
              G.sfx('select');
              parts.emit(rx, ry, { count: 10, color: ch === 'W' ? ['#ffd23f', '#fff'] : ['#f0c27a', '#fff'], speed: 160, life: 0.35, size: 6, glow: true });
            }
          }
        }
      }

      // Update trailing rolls follow chain
      trailingRolls.forEach((tr, idx) => {
        const tx = idx === 0 ? (p.x + p.w / 2 - p.facing * 42) : trailingRolls[idx - 1].x - p.facing * 32;
        const ty = idx === 0 ? (p.y + 18) : trailingRolls[idx - 1].y - 6;
        tr.x = G.lerp(tr.x, tx, Math.min(1, rawDt * 8));
        tr.y = G.lerp(tr.y, ty, Math.min(1, rawDt * 8));
      });

      // ---- PERSONAL TOUCHES (Aspen, Ice Cream, Pizza, Gift Card, Card Piece)
      if (rm.aspen) {
        const axp = rm.aspen.c * T, ayp = rm.aspen.r * T;
        if (!aspenMeowed && G.dist(pcx, pcy, axp, ayp - 24) < 170) {
          aspenMeowed = true; G.sfx('meow');
        }
      }
      if (rm.iceCream && !iceCreamGot) {
        const ix = rm.iceCream.c * T, iy = rm.iceCream.r * T;
        if (G.dist(pcx, pcy, ix, iy) < 48) {
          iceCreamGot = true; G.sfx('heal'); G.addRoll(1);
          G.toast('Chocolate Ice Cream! Peak cozy!', 2.4, '#f0c27a');
          parts.emit(ix, iy, { count: 20, color: ['#7c4824', '#f8e6ca', '#ff8ad8'], speed: 240, life: 0.6, size: 7, glow: true });
        }
      }
      if (rm.pizza && !pizzaGot) {
        const pxp = rm.pizza.c * T, pyp = rm.pizza.r * T;
        if (G.dist(pcx, pcy, pxp, pyp) < 52) {
          pizzaGot = true; G.sfx('heal'); G.rumble(100, 0.3, 0.4);
          G.toast("Hot Domino's Pizza! Thanks Dad!", 2.5, '#fb923c');
          parts.emit(pxp, pyp, { count: 22, color: ['#ffd147', '#ef4444', '#fb923c'], speed: 240, life: 0.6, size: 7, glow: true });
        }
      }
      if (rm.giftCard && !giftCardGot) {
        const gx = rm.giftCard.c * T, gy = rm.giftCard.r * T;
        if (G.dist(pcx, pcy, gx, gy) < 52) {
          giftCardGot = true;
          G.addGiftCard("DOMINO'S GIFT CARD! Summit treat!");
          parts.emit(gx, gy, { count: 24, color: ['#38bdf8', '#e31837', '#fff'], speed: 260, life: 0.65, size: 8, glow: true });
        }
      }
      if (rm.cardPiece && !completed) {
        const cx = rm.cardPiece.c * T, cy = rm.cardPiece.r * T;
        if (G.dist(pcx, pcy, cx, cy) < 58) {
          completed = true;
          bankTrailingRolls();
          G.sfx('piece'); G.rumble(220, 0.5, 0.7);
          parts.emit(cx, cy, { count: 40, color: ['#ffd23f', '#e84a5f', '#fff'], speed: 340, life: 0.85, size: 9, glow: true });
          G.completeWorld();
          return;
        }
      }

      // ---- SHADOW RYAN (Room 6 Chase & Room 7 Boss Duel)
      updateShadow(dt, pcx, pcy);

      // ---- ROOM EXITS & PIT CHECK
      if (p.x + p.w > W - 6 && rm.exits.right != null && !(rm.shadowBoss && !bossCalmed)) {
        let nextRight = rm.exits.right;
        if (G.diff().kidMode) {
          if (roomIdx === 1) nextRight = 3;      // Skip straight to Mirror Lake (Aspen)
          else if (roomIdx === 3) nextRight = 7; // Skip straight to 1-hit Shadow Ryan
        }
        startTransition(nextRight, 'right');
      } else if (p.x < 6 && rm.exits.left != null) {
        let nextLeft = rm.exits.left;
        if (G.diff().kidMode) {
          if (roomIdx === 3) nextLeft = 1;
          else if (roomIdx === 7) nextLeft = 3;
        }
        startTransition(nextLeft, 'left');
      } else if (p.y < -12 && rm.exits.up != null) {
        startTransition(rm.exits.up, 'up');
      } else if (p.y > H + 12) {
        if (rm.exits.down != null) startTransition(rm.exits.down, 'down');
        else killPlayer('pit');
      }
    }

    function updateShadow(dt, pcx, pcy) {
      if (!shadow) return;
      const d = G.diff();
      if (shadow.speechT > 0) shadow.speechT -= dt;
      if (shadow.invuln > 0) shadow.invuln -= dt;
      if (shadow.flash > 0) shadow.flash -= dt;

      if (shadow.mode === 'chase') {
        if (!shadow.active && p.x > 7.5 * T) {
          shadow.active = true;
          shadow.speech = "You can't climb this alone, Ryan!";
          shadow.speechT = 3.0;
          G.sfx('boss'); G.shake(10, 0.25);
        }
        if (shadow.active) {
          const speed = d.kidMode ? 175 : d.id === 'easy' ? 230 : 285;
          const dx = pcx - shadow.x, dy = (pcy - 20) - shadow.y;
          const dist = Math.hypot(dx, dy) || 1;
          shadow.facing = dx >= 0 ? 1 : -1;
          shadow.x += (dx / dist) * speed * dt;
          shadow.y += (dy / dist) * speed * dt;
          if (Math.random() < 0.35) {
            parts.emit(shadow.x, shadow.y - 36, { count: 1, color: ['#a855f7', '#e879f9'], speed: 60, life: 0.4, size: 7, glow: true });
          }
          // Contact hazard
          if (dist < 42) killPlayer('shadow');

          // Shoot star-orbs
          shadow.orbT -= dt;
          if (shadow.orbT <= 0) {
            shadow.orbT = d.kidMode ? 3.2 : d.id === 'easy' ? 2.4 : 1.75;
            const ang = Math.atan2(pcy - (shadow.y - 36), pcx - shadow.x);
            const sp = d.kidMode ? 260 : 380;
            orbs.push({ x: shadow.x, y: shadow.y - 36, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 5 });
            G.sfx('slash');
          }
        }
      } else if (shadow.mode === 'boss' && !bossCalmed) {
        shadow.facing = pcx >= shadow.x ? 1 : -1;
        shadow.y += Math.sin(time * 3.2) * 18 * dt;
        if (Math.random() < 0.35) {
          parts.emit(shadow.x + G.rand(-18, 18), shadow.y - 40 + G.rand(-18, 18), { count: 1, color: ['#a855f7', '#e879f9'], speed: 50, life: 0.45, size: 7, glow: true });
        }

        // Check if Ryan dashes into Shadow Ryan!
        const dist = G.dist(pcx, pcy, shadow.x, shadow.y - 40);
        if (dist < 72 && (p.dashT > 0 || p.inDream) && shadow.invuln <= 0) {
          shadow.hits++;
          shadow.invuln = 0.55;
          shadow.flash = 0.25;
          p.dashes = p.maxDashes;
          p.stamina = p.maxStamina;
          p.dashT = 0; p.inDream = false;
          p.vy = -520; p.vx = (pcx < shadow.x ? -1 : 1) * 260;
          G.hitstop(0.08); G.shake(18, 0.28); G.rumble(200, 0.6, 0.85);
          G.sfx('hit'); G.sfx('boss');
          parts.emit(shadow.x, shadow.y - 40, { count: 34, color: ['#e879f9', '#38bdf8', '#fff'], speed: 380, life: 0.65, size: 9, glow: true });

          if (shadow.hits >= shadow.hitsNeeded) {
            bossCalmed = true;
            orbs = []; lasers = [];
            shadow.speech = "Okay... let's reach the summit together.";
            shadow.speechT = 4.5;
            G.sfx('piece'); G.shake(14, 0.32);
            G.toast('SUMMIT GATE OPENED!', 2.8, '#ffd23f');
            // Burst at gate
            parts.emit(45.5 * T, 18 * T, { count: 36, color: ['#ffd23f', '#e879f9', '#fff'], speed: 320, life: 0.75, size: 9, glow: true });
            G.music.play('summit_peak');
          } else {
            shadow.perchIdx = (shadow.perchIdx + 1) % shadow.perches.length;
            const np = shadow.perches[shadow.perchIdx];
            shadow.x = np.x; shadow.y = np.y;
            shadow.orbT = 1.1; shadow.laserT = 2.6;
            const lines = ['Whoa— nice dash!', "Wait... you're not giving up?!"];
            shadow.speech = lines[(shadow.hits - 1) % lines.length];
            shadow.speechT = 2.4;
            G.toast(`Shadow Ryan calmed (${shadow.hits}/${shadow.hitsNeeded})!`, 1.8, '#e879f9');
          }
        }

        // Boss attacks
        if (!bossCalmed) {
          shadow.orbT -= dt;
          if (shadow.orbT <= 0) {
            shadow.orbT = d.kidMode ? 2.9 : d.id === 'easy' ? 2.1 : 1.55;
            const base = Math.atan2(pcy - (shadow.y - 40), pcx - shadow.x);
            const spread = d.id === 'hard' || d.id === 'steel' ? [-0.26, 0, 0.26] : (d.kidMode ? [0] : [-0.18, 0.18]);
            const sp = d.kidMode ? 250 : 370;
            for (const off of spread) {
              orbs.push({ x: shadow.x, y: shadow.y - 40, vx: Math.cos(base + off) * sp, vy: Math.sin(base + off) * sp, life: 5 });
            }
            G.sfx('slash');
          }
          shadow.laserT -= dt;
          if (shadow.laserT <= 0) {
            shadow.laserT = d.kidMode ? 5.0 : d.id === 'easy' ? 3.8 : 3.0;
            const ang = Math.atan2(pcy - (shadow.y - 40), pcx - shadow.x);
            lasers.push({ x: shadow.x, y: shadow.y - 40, ang, t: 0, warn: 0.95, fire: 0.35 });
          }
        }
      }

      // Update orbs
      for (const o of orbs) {
        o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
        if (G.dist(pcx, pcy, o.x, o.y) < 26) {
          o.life = 0; killPlayer('orb');
        }
      }
      orbs = orbs.filter((o) => o.life > 0 && o.x > -40 && o.x < W + 40 && o.y > -40 && o.y < H + 40);

      // Update telegraphed lasers
      for (const l of lasers) {
        l.t += dt;
        if (l.t >= l.warn && !l.fired) {
          l.fired = true; G.sfx('laser'); G.shake(8, 0.18); G.rumble(110, 0.35, 0.45);
        }
        if (l.t >= l.warn && l.t < l.warn + l.fire) {
          // Point-to-ray distance
          const dx = pcx - l.x, dy = pcy - l.y;
          const proj = dx * Math.cos(l.ang) + dy * Math.sin(l.ang);
          if (proj > 0) {
            const perp = Math.abs(-dx * Math.sin(l.ang) + dy * Math.cos(l.ang));
            if (perp < 22) killPlayer('laser');
          }
        }
      }
      lasers = lasers.filter((l) => l.t < l.warn + l.fire);
    }

    // ------------------------------------------------------------ DRAWING
    function drawBackdrop(c, alt) {
      const scaled = G.clamp(alt, 0, 1) * 3;
      const i0 = Math.min(2, Math.floor(scaled));
      const i1 = i0 + 1;
      const frac = scaled - i0;
      c.drawImage(backdrops[i0], 0, 0);
      if (frac > 0.01) {
        c.save(); c.globalAlpha = frac;
        c.drawImage(backdrops[i1], 0, 0);
        c.restore();
      }
      // Milky Way & Orion constellation shines bright at high altitudes (0.45..0.95)
      const spaceAlpha = alt < 0.42 ? 0 : alt < 0.72 ? (alt - 0.42) / 0.30 : alt < 0.94 ? 1 : Math.max(0, 1 - (alt - 0.94) / 0.06);
      if (spaceAlpha > 0.02) {
        G.drawSpaceSky(c, time, { alpha: spaceAlpha * 0.92, ox: 1260, oy: 210, scale: 1.05 });
      }
    }

    function drawPineTree(c, x, y, sc) {
      const s = sc || 1;
      c.fillStyle = '#4a3222';
      c.fillRect(Math.round(x - 8 * s), Math.round(y - 26 * s), Math.round(16 * s), Math.round(26 * s));
      for (let i = 0; i < 4; i++) {
        const w = (54 - i * 10) * s;
        const ty = y - 24 * s - i * 24 * s;
        c.fillStyle = i % 2 ? '#164e3a' : '#1b5e46';
        c.beginPath(); c.moveTo(x - w, ty); c.lineTo(x + w, ty); c.lineTo(x, ty - 34 * s); c.closePath(); c.fill();
        // Snow cap
        c.fillStyle = '#e2e8f0';
        c.beginPath(); c.moveTo(x - w * 0.48, ty - 18 * s); c.lineTo(x + w * 0.48, ty - 18 * s); c.lineTo(x, ty - 34 * s); c.closePath(); c.fill();
      }
    }

    function drawRoom(c, idx, ox, oy) {
      const rm = rooms[idx];
      c.save();
      c.translate(Math.round(ox), Math.round(oy));

      // Background trees
      for (const tr of rm.trees) drawPineTree(c, tr.c * T, tr.r * T, tr.s);

      // Signs (posts behind tiles; speech bubbles drawn after tiles)
      for (const sg of rm.signs) {
        const sx = sg.c * T, sy = sg.r * T;
        c.fillStyle = '#6b4423'; c.fillRect(sx - 4, sy - 42, 8, 42);
        c.fillStyle = '#8b5a2b'; c.fillRect(sx - 24, sy - 58, 48, 24);
        c.fillStyle = '#d4a373'; c.fillRect(sx - 20, sy - 54, 40, 16);
      }

      // Tiles
      for (let r = 0; r < ROWS; r++) {
        for (let col = 0; col < COLS; col++) {
          const ch = tileAt(rm, col, r);
          if (ch === '.') continue;
          const x = col * T, y = r * T;

          if (ch === '#' || ch === 'B') {
            const airAbove = r > 0 && tileAt(rm, col, r - 1) !== '#' && tileAt(rm, col, r - 1) !== 'B';
            c.fillStyle = rm.alt > 0.75 ? '#26234a' : '#263452';
            c.fillRect(x, y, T, T);
            c.fillStyle = rm.alt > 0.75 ? '#353166' : '#33466b';
            c.fillRect(x + 3, y + 3, T - 6, T - 6);
            // Subtle rock brick highlight
            if ((col + r) % 3 === 0) {
              c.fillStyle = 'rgba(255,255,255,0.06)';
              c.fillRect(x + 6, y + 8, 16, 8);
            }
            if (airAbove) {
              c.fillStyle = rm.summit ? '#fef3c7' : '#e2e8f0';
              c.fillRect(x, y, T, 10);
              c.fillStyle = rm.summit ? '#fde68a' : '#94a3b8';
              c.fillRect(x, y + 10, T, 4);
            }
          } else if (ch === '=') {
            c.fillStyle = '#7c4d2b'; c.fillRect(x, y, T, 12);
            c.fillStyle = '#e2e8f0'; c.fillRect(x, y, T, 5);
            c.fillStyle = '#4a2c16'; c.fillRect(x + 4, y + 12, 6, 8); c.fillRect(x + T - 10, y + 12, 6, 8);
          } else if (ch === 'c') {
            const cb = idx === roomIdx ? crumbles.find((k) => k.c === col && k.r === r) : null;
            if (cb && cb.state === 'gone') {
              c.strokeStyle = 'rgba(148,163,184,0.28)'; c.lineWidth = 2; c.strokeRect(x + 4, y + 4, T - 8, T - 8);
            } else {
              const jx = cb && cb.state === 'shake' ? G.rand(-4, 4) : 0;
              c.fillStyle = '#64748b'; c.fillRect(x + jx, y, T, T * 0.65);
              c.fillStyle = '#f1f5f9'; c.fillRect(x + jx, y, T, 8);
              c.fillStyle = '#334155'; c.fillRect(x + jx + 8, y + 12, 10, 4); c.fillRect(x + jx + 22, y + 16, 10, 4);
            }
          } else if (ch === 'D') {
            // Dream / Space Block!
            c.fillStyle = '#09071a'; c.fillRect(x, y, T, T);
            // Twinkling stars inside
            const s1 = (col * 17 + r * 31) % 30;
            const s2 = (col * 29 + r * 13) % 28;
            const tw = 0.5 + 0.5 * Math.sin(time * 4 + col + r);
            c.fillStyle = (col + r) % 2 === 0 ? '#38bdf8' : '#e879f9';
            c.globalAlpha = 0.5 + tw * 0.5;
            c.fillRect(x + 5 + (s1 % 26), y + 5 + (s2 % 26), 4, 4);
            c.fillStyle = '#fde047';
            c.fillRect(x + 6 + ((s2 * 2) % 26), y + 6 + ((s1 * 2) % 26), 3, 3);
            c.globalAlpha = 1;
            // Glowing cosmic border on exposed edges
            c.fillStyle = '#7dd3fc';
            if (tileAt(rm, col, r - 1) !== 'D') c.fillRect(x, y, T, 3);
            if (tileAt(rm, col, r + 1) !== 'D') c.fillRect(x, y + T - 3, T, 3);
            if (tileAt(rm, col - 1, r) !== 'D') c.fillRect(x, y, 3, T);
            if (tileAt(rm, col + 1, r) !== 'D') c.fillRect(x + T - 3, y, 3, T);
          } else if (ch === 'G') {
            // Summit Gate
            G.glow(c, x + T / 2, y + T / 2, 46, '#e879f9', 0.35);
            c.fillStyle = '#4c1d95'; c.fillRect(x + 4, y, T - 8, T);
            c.fillStyle = '#e879f9'; c.fillRect(x + 14, y, 12, T);
          } else if (ch === '^' || ch === 'e') {
            c.fillStyle = G.diff().kidMode ? '#f472b6' : '#cbd5e1';
            for (let i = 0; i < 3; i++) {
              const bx = x + i * 13 + 1;
              c.beginPath(); c.moveTo(bx, y + T); c.lineTo(bx + 6, y + 14); c.lineTo(bx + 12, y + T); c.closePath(); c.fill();
            }
          } else if (ch === 'S') {
            const sp = idx === roomIdx ? springs.find((k) => k.c === col && k.r === r) : null;
            const lift = sp ? sp.anim * 12 : 0;
            c.fillStyle = '#94a3b8'; c.fillRect(x + 6, y + T - 10, T - 12, 10);
            c.fillStyle = '#fbbf24'; c.fillRect(x + 12, y + T - 18 - lift, T - 24, 10 + lift);
            c.fillStyle = '#ef4444'; c.fillRect(x + 2, y + T - 24 - lift, T - 4, 8);
          } else if (ch === 'R' || ch === 'W') {
            const key = `${idx}_${col}_${r}`;
            const gone = (ch === 'R' && collectedRolls.has(key)) || (ch === 'W' && goldenGot) || trailingRolls.some((tr) => tr.key === key);
            if (!gone) G.drawRoll(c, x + T / 2, y + T / 2, { scale: 4, t: time + col, golden: ch === 'W' });
          }
        }
      }

      // Crystals (room-local)
      if (idx === roomIdx) {
        for (const cr of crystals) {
          const bob = Math.sin(time * 4 + cr.c) * 5;
          if (cr.cd > 0) {
            c.strokeStyle = 'rgba(74,222,128,0.35)'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(cr.x, cr.y - 16 + bob); c.lineTo(cr.x + 13, cr.y + bob); c.lineTo(cr.x, cr.y + 16 + bob); c.lineTo(cr.x - 13, cr.y + bob); c.closePath(); c.stroke();
          } else {
            G.glow(c, cr.x, cr.y + bob, 44, '#4ade80', 0.4);
            c.fillStyle = '#22c55e';
            c.beginPath(); c.moveTo(cr.x, cr.y - 18 + bob); c.lineTo(cr.x + 14, cr.y + bob); c.lineTo(cr.x, cr.y + 18 + bob); c.lineTo(cr.x - 14, cr.y + bob); c.closePath(); c.fill();
            c.fillStyle = '#bbf7d0';
            c.beginPath(); c.moveTo(cr.x, cr.y - 12 + bob); c.lineTo(cr.x + 6, cr.y - 2 + bob); c.lineTo(cr.x, cr.y + 4 + bob); c.lineTo(cr.x - 6, cr.y - 2 + bob); c.closePath(); c.fill();
          }
        }
      }

      // Penguins
      for (const pg of rm.penguins) {
        G.drawPenguin(c, pg.c * T, pg.r * T, { scale: 4, t: time + pg.c, facing: pg.facing, cheer: pg.cheer });
      }

      // Aspen & Chocolate Ice Cream (Room 3)
      if (rm.aspen) {
        const axp = rm.aspen.c * T, ayp = rm.aspen.r * T;
        // Cozy lantern next to Aspen
        G.glow(c, axp - 54, ayp - 22, 95, '#fbbf24', 0.32 + 0.06 * Math.sin(time * 6));
        c.fillStyle = '#475569'; c.fillRect(axp - 62, ayp - 34, 16, 34);
        c.fillStyle = '#fde047'; c.fillRect(axp - 58, ayp - 28, 8, 16);
        G.drawCat(c, axp, ayp, { who: 'aspen', pose: 'sit', scale: 4.5, t: time, facing: -1 });
        if (idx === roomIdx && G.dist(p.x + p.w / 2, p.y + p.h / 2, axp, ayp - 20) < 200) {
          G.drawSpeech(c, axp, ayp - 66, 'mrrp.', { size: 18 });
        }
      }
      if (rm.iceCream && !iceCreamGot) {
        G.drawIceCream(c, rm.iceCream.c * T, rm.iceCream.r * T, { scale: 4.2, t: time });
      }

      // Summit Mt. Whitney Sign, Campfire, Dad, Ellen, Pizza, Gift Card, Flag & Card Piece (Room 8)
      if (rm.whitneySign) {
        const sx = rm.whitneySign.c * T, sy = rm.whitneySign.r * T;
        c.fillStyle = '#5a381e'; c.fillRect(sx - 68, sy - 92, 10, 92); c.fillRect(sx + 58, sy - 92, 10, 92);
        c.fillStyle = '#6b4226'; c.fillRect(sx - 120, sy - 116, 240, 58);
        c.strokeStyle = '#d4a373'; c.lineWidth = 3; c.strokeRect(sx - 118, sy - 114, 236, 54);
        G.text('MT. WHITNEY', sx, sy - 106, { size: 14, align: 'center', color: '#fef3c7' });
        G.text('ELEV. 14,505 FT', sx, sy - 82, { size: 12, align: 'center', color: '#fde047' });
      }
      if (rm.campfire) {
        const fx = rm.campfire.c * T, fy = rm.campfire.r * T;
        G.glow(c, fx, fy - 18, 140, '#f97316', 0.36 + 0.08 * Math.sin(time * 9));
        c.fillStyle = '#5a3a1e'; c.fillRect(fx - 26, fy - 10, 52, 10);
        const fh = 26 + Math.sin(time * 12) * 8;
        c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(fx - 18, fy - 8); c.lineTo(fx, fy - 8 - fh); c.lineTo(fx + 18, fy - 8); c.closePath(); c.fill();
        c.fillStyle = '#fde047'; c.beginPath(); c.moveTo(fx - 9, fy - 8); c.lineTo(fx, fy - 8 - fh * 0.65); c.lineTo(fx + 9, fy - 8); c.closePath(); c.fill();
      }
      if (rm.dad) {
        const dx = rm.dad.c * T, dy = rm.dad.r * T;
        G.drawPerson(c, dx, dy, { who: 'dad', cheer: true, facing: -1, scale: 4.5, t: time, label: 'Dad' });
        G.drawSpeech(c, dx, dy - 138, '14,505 ft \u2014 we did it together, buddy!', { size: 15, maxWidth: 380 });
      }
      if (rm.ellen) {
        const ex = rm.ellen.c * T, ey = rm.ellen.r * T;
        G.drawPerson(c, ex, ey, { who: 'ellen', wave: true, facing: rm.ellen.facing || -1, scale: 4.5, t: time, label: 'Ellen' });
        if (idx === roomIdx && G.dist(p.x + p.w / 2, p.y + p.h / 2, ex, ey - 30) < 170) {
          G.drawSpeech(c, ex + 20, ey - 98, rm.ellen.msg || 'Good luck on Mt. Whitney, Ryan!', { size: 14, maxWidth: 320 });
        }
      }
      if (rm.pizza && !pizzaGot) {
        G.drawPizza(c, rm.pizza.c * T, rm.pizza.r * T, { scale: 4.2, t: time });
      }
      if (rm.giftCard && !giftCardGot) {
        G.drawGiftCard(c, rm.giftCard.c * T, rm.giftCard.r * T, { scale: 4.2, t: time });
      }
      if (rm.cardPiece) {
        // Summit Flag
        const flx = 44.5 * T, fly = 18 * T;
        c.fillStyle = '#e2e8f0'; c.fillRect(flx, fly - 130, 6, 130);
        c.fillStyle = '#e84a5f';
        c.beginPath(); c.moveTo(flx + 6, fly - 126); c.lineTo(flx + 68, fly - 106 + Math.sin(time * 6) * 6); c.lineTo(flx + 6, fly - 86); c.closePath(); c.fill();
        // Glowing Card Piece
        if (!completed) {
          const cx = rm.cardPiece.c * T, cy = rm.cardPiece.r * T + Math.sin(time * 3.5) * 8;
          G.glow(c, cx, cy, 85, '#ffd23f', 0.45 + 0.15 * Math.sin(time * 5));
          c.fillStyle = '#c0392b'; c.fillRect(cx - 22, cy - 30, 44, 60);
          c.fillStyle = '#ffd23f'; c.fillRect(cx - 22, cy - 5, 44, 10); c.fillRect(cx - 5, cy - 30, 10, 60);
          c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(cx - 22, cy - 30, 44, 60);
        }
      }

      // Sign speech bubbles (always on top of tiles)
      if (idx === roomIdx) {
        for (const sg of rm.signs) {
          const sx = sg.c * T, sy = sg.r * T;
          if (Math.abs(p.x + p.w / 2 - sx) < 150) {
            const msg = typeof sg.text === 'function' ? sg.text() : sg.text;
            G.drawSpeech(c, sx, sy - 66, msg, { size: 15, maxWidth: 460 });
          }
        }
      }

      // Super Easy fluffy safety-bounce clouds under every pit
      if (G.diff().kidMode && rm.exits.down == null) {
        for (let col = 1; col < COLS - 1; col++) {
          if (!isSolid(rm, col, ROWS - 1, true)) {
            const cx = col * T + T / 2;
            const cy = 25.6 * T + Math.sin(time * 3 + col * 0.7) * 4;
            c.fillStyle = 'rgba(255, 228, 246, 0.92)';
            c.beginPath(); c.arc(cx, cy, 24, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(cx - 6, cy - 6, 15, 0, Math.PI * 2); c.fill();
          }
        }
      }

      c.restore();
    }

    function drawShadowAndAttacks(c) {
      // Lasers
      for (const l of lasers) {
        const ex = l.x + Math.cos(l.ang) * 2400, ey = l.y + Math.sin(l.ang) * 2400;
        c.save();
        if (l.t < l.warn) {
          const pulse = 0.35 + 0.45 * Math.sin(l.t * 28);
          c.strokeStyle = `rgba(232,121,249,${pulse})`;
          c.lineWidth = 4; c.setLineDash([16, 12]);
          c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(ex, ey); c.stroke();
        } else {
          c.strokeStyle = 'rgba(232,121,249,0.55)'; c.lineWidth = 38;
          c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(ex, ey); c.stroke();
          c.strokeStyle = '#ffffff'; c.lineWidth = 14;
          c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(ex, ey); c.stroke();
        }
        c.restore();
      }
      // Orbs
      for (const o of orbs) {
        G.glow(c, o.x, o.y, 40, '#e879f9', 0.55);
        c.fillStyle = '#d946ef'; c.beginPath(); c.arc(o.x, o.y, 14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(o.x, o.y, 6, 0, Math.PI * 2); c.fill();
      }
      // Shadow Ryan
      if (shadow && (shadow.active || shadow.mode === 'boss')) {
        const auraCol = bossCalmed ? '#38bdf8' : '#a855f7';
        G.glow(c, shadow.x, shadow.y - 42, 95, auraCol, 0.45 + 0.12 * Math.sin(time * 6));
        if (shadow.mode === 'boss' && !bossCalmed) {
          // Dashed target ring inviting Ryan to dash into Shadow Ryan
          c.save();
          c.strokeStyle = 'rgba(232,121,249,0.55)'; c.lineWidth = 3; c.setLineDash([10, 8]);
          c.beginPath(); c.arc(shadow.x, shadow.y - 42, 54 + Math.sin(time * 5) * 4, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
        G.drawRyan(c, shadow.x, shadow.y, {
          facing: shadow.facing, state: 'jump', t: time, scale: 4,
          shadowMode: !bossCalmed, flash: shadow.flash > 0, noShadow: true
        });
        if (shadow.speechT > 0 && shadow.speech) {
          G.drawSpeech(c, shadow.x, shadow.y - 102, shadow.speech, { size: 15, bg: '#1e1038', color: '#f5d0fe', border: '#e879f9' });
        }
      }
    }

    function draw(c) {
      const rm = rooms[roomIdx];
      let alt = rm.alt;
      if (trans) {
        const k = 1 - Math.pow(1 - trans.t / trans.dur, 3);
        alt = G.lerp(rooms[trans.fromIdx].alt, rooms[trans.toIdx].alt, k);
      }
      drawBackdrop(c, alt);

      // Far snow layer
      c.fillStyle = rm.summit ? '#fef3c7' : '#ffffff';
      for (const f of snow) {
        if (f.layer !== 0) continue;
        c.globalAlpha = 0.35; c.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz);
      }
      c.globalAlpha = 1;

      if (trans) {
        const k = 1 - Math.pow(1 - trans.t / trans.dur, 3);
        drawRoom(c, trans.fromIdx, -trans.dx * W * k, -trans.dy * H * k);
        drawRoom(c, trans.toIdx, trans.dx * W * (1 - k), trans.dy * H * (1 - k));
      } else {
        drawRoom(c, roomIdx, 0, 0);
        drawShadowAndAttacks(c);

        // Trailing Rolls
        for (const tr of trailingRolls) {
          G.drawRoll(c, tr.x, tr.y, { scale: 3.4, t: time * 1.4, golden: tr.golden });
        }

        // Dash afterimages
        for (const a of afterimages) {
          G.drawRyan(c, a.x, a.y, { facing: a.facing, state: a.state, t: time, scale: 4, hairColor: a.color, alpha: a.alpha * 0.55, noShadow: true });
        }

        // Player Ryan
        if (p.deadT <= 0) {
          const hairCol = p.dashes >= 2 ? '#ff6ec7' : p.dashes === 1 ? '#c8a866' : '#7dd3fc';
          const hairDark = p.dashes >= 2 ? '#b83280' : p.dashes === 1 ? '#8c6f3b' : '#0284c7';
          const st = p.inDream || p.dashT > 0 ? 'dash' : p.climbing ? 'climb' : !p.onGround ? (p.vy < 0 ? 'jump' : 'fall') : Math.abs(p.vx) > 25 ? 'run' : 'idle';
          if (p.inDream) G.glow(c, p.x + p.w / 2, p.y + p.h / 2, 54, '#38bdf8', 0.45);
          G.drawRyan(c, p.x + p.w / 2, p.y + p.h, {
            facing: p.facing, state: st, t: time, scale: 4,
            hairColor: hairCol, hairDark: hairDark,
            flash: (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) || (p.climbing && p.stamina < p.maxStamina * 0.25 && Math.floor(time * 12) % 2 === 0)
          });

          // Subtle stamina bar when climbing
          if (p.climbing || p.stamina < p.maxStamina * 0.98) {
            const frac = G.clamp(p.stamina / p.maxStamina, 0, 1);
            const bx = p.x + p.w / 2 - 22, by = p.y - 22;
            c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(bx - 2, by - 2, 48, 10);
            c.fillStyle = frac > 0.3 ? '#4ade80' : '#f43f5e'; c.fillRect(bx, by, Math.round(44 * frac), 6);
          }
        }
      }

      parts.draw(c);

      // Mid + Near snow layers
      c.fillStyle = rm.summit ? '#fef3c7' : '#ffffff';
      for (const f of snow) {
        if (f.layer === 0) continue;
        c.globalAlpha = f.layer === 1 ? 0.6 : 0.85;
        c.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz);
      }
      c.globalAlpha = 1;
    }

    function drawUI(c) {
      const rm = rooms[roomIdx];
      // Elevation (Mt. Whitney: 8,360 ft -> 14,505 ft) & Room indicator (top center)
      const elevFt = Math.round(8360 + rm.alt * (14505 - 8360));
      G.text(`${elevFt.toLocaleString()} FT  \u2022  ${rm.name.toUpperCase()}`, W / 2, 24, { size: 18, align: 'center', color: '#e2e8f0' });

      // Dash pips indicator under HUD
      for (let i = 0; i < p.maxDashes; i++) {
        const filled = i < p.dashes;
        const dx = 412 + i * 32, dy = 46;
        c.fillStyle = filled ? (p.maxDashes >= 2 ? '#ff6ec7' : '#ffd23f') : 'rgba(255,255,255,0.18)';
        c.beginPath(); c.moveTo(dx, dy - 12); c.lineTo(dx + 10, dy); c.lineTo(dx, dy + 12); c.lineTo(dx - 10, dy); c.closePath(); c.fill();
      }

      // Boss health / calm meter in Room 7
      if (rm.shadowBoss && shadow && !bossCalmed) {
        const bw = 420, bx = W / 2 - bw / 2, by = 64;
        c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(bx - 4, by - 4, bw + 8, 28);
        const rem = Math.max(0, shadow.hitsNeeded - shadow.hits) / shadow.hitsNeeded;
        c.fillStyle = '#c026d3'; c.fillRect(bx, by, Math.round(bw * rem), 20);
        G.text(`SHADOW RYAN  (${shadow.hits}/${shadow.hitsNeeded} DASH HITS)`, W / 2, by + 3, { size: 12, align: 'center', color: '#fff' });
      }

      // Room intro banner
      if (roomBannerT > 0) {
        const a = Math.min(1, roomBannerT * 1.6);
        G.text(rm.sub, W / 2, 108, { size: 20, align: 'center', color: '#bae6fd', alpha: a });
      }

      // Super Easy Kid-Mode Guidance Overlay
      if (G.diff().kidMode && !completed) {
        if (rm.summit && rm.cardPiece) {
          G.drawKidGuide(
            c,
            'You made it to Dad! Walk RIGHT -> to grab the red Card Piece!',
            rm.cardPiece.c * T, rm.cardPiece.r * T, 0, 0
          );
        } else if (rm.shadowBoss && shadow && !bossCalmed) {
          G.drawKidGuide(
            c,
            'Press ' + G.btn('dash') + ' to DASH into Shadow Ryan!',
            shadow.x, shadow.y - 40, 0, 0
          );
        } else if (rm.shadowBoss && bossCalmed) {
          G.drawKidGuide(
            c,
            'Summit Gate open! Go RIGHT -> to meet Dad!',
            W - 60, 19 * T, 0, 0
          );
        } else if (rm.aspen && !iceCreamGot && p.x < rm.iceCream.c * T) {
          G.drawKidGuide(
            c,
            'Say hi to Aspen & grab the Ice Cream, then go RIGHT ->!',
            rm.aspen.c * T, rm.aspen.r * T - 24, 0, 0
          );
        } else if (rm.exits.right != null) {
          const exitY = roomIdx === 0 ? 13 * T : roomIdx === 1 ? 8 * T : roomIdx === 3 ? 17 * T : 13 * T;
          G.drawKidGuide(
            c,
            'Go RIGHT -> press ' + G.btn('jump') + ' to jump & ' + G.btn('dash') + ' to dash!',
            W - 60, exitY, 0, 0
          );
        } else if (rm.exits.down != null) {
          G.drawKidGuide(
            c,
            'Drop down the gap to return to the mountain!',
            35 * T, 24 * T, 0, 0
          );
        }
      }
    }

    function enter() {
      loadRoom(0);
      G.debug = {
        warp: (n) => { if (rooms[n]) { trans = null; loadRoom(n); } },
        godMode: (on) => { godMode = on !== false; G.toast('God Mode: ' + (godMode ? 'ON' : 'OFF'), 1.5, '#ffd23f'); },
        complete: () => { if (!completed) { completed = true; G.completeWorld(); } }
      };
    }

    function exit() {
      G.music.stop();
    }

    return { enter, exit, update, draw, drawUI };
  }

  G.registerWorld({
    index: 1,
    id: 'summit',
    name: 'Mt. Whitney',
    subtitle: 'Whitney Portal (8,360 ft) to the Summit (14,505 ft).',
    controls: () => [
      G.btn('move') + ' : Move & 360\u00B0 Aim Dash',
      G.btn('jump') + ' : Jump / Wall-Jump',
      G.btn('action') + ' : Grab & Climb Walls',
      G.btn('dash') + ' : Air Dash (phase through Star Blocks!)'
    ],
    create
  });
})();
