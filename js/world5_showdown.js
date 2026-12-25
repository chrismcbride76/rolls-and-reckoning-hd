// =====================================================================
//  WORLD 5 HD: "SIDEPIECE SHOWDOWN" + 2-PLAYER COUCH VERSUS MODE
//  Rocket League x Seahawks Football x Mario Kart (1920x1080)
// =====================================================================
(function () {
  const W = G.W, H = G.H;

  // Arena bounds (1920x1080)
  const ARENA_L = 112;
  const ARENA_R = 1808;
  const ARENA_T = 158;
  const ARENA_B = 928;
  const CORNER_R = 136;
  const GOAL_TOP = 642;
  const GOAL_DEPTH = 94;
  const BALL_R = 40;
  const CAR_W = 104;
  const CAR_H = 44;
  const CAR_R = 38;

  // ------------------------------------------------------- MUSIC (148 BPM)
  G.music.define('showdown', {
    bpm: 148,
    div: 2,
    channels: [
      {
        wave: 'square',
        vol: 0.065,
        notes:
          'E5 . E5 G5 A5 . G5 E5 D5 . D5 E5 G5 . E5 D5 ' +
          'C5 . C5 E5 G5 . A5 G5 B5 . A5 G5 E5 . . . ' +
          'E5 . G5 A5 B5 . A5 G5 A5 . G5 E5 D5 . E5 G5 ' +
          'A5 . G5 E5 D5 . B4 D5 E5 - - - . . . .'
      },
      {
        wave: 'sawtooth',
        vol: 0.045,
        notes:
          'E3 E3 . E3 E3 . G3 . D3 D3 . D3 D3 . F#3 . ' +
          'C3 C3 . C3 C3 . E3 . B2 B2 . B2 B2 . D3 . ' +
          'E3 E3 . E3 G3 . A3 . D3 D3 . D3 F#3 . G3 . ' +
          'C3 C3 . D3 D3 . B2 . E3 - - - . . . .'
      },
      {
        wave: 'triangle',
        vol: 0.055,
        notes:
          'E4 G4 B4 E5 D4 F#4 A4 D5 C4 E4 G4 C5 B3 D4 F#4 B4 ' +
          'E4 G4 B4 E5 D4 F#4 A4 D5 C4 E4 G4 A4 B4 A4 G4 E4'
      },
      {
        wave: 'noise',
        vol: 0.055,
        notes: 'k h s h k k s h k h s h k h s s'
      }
    ]
  });

  // ------------------------------------------------------- CACHED STADIUM BG
  const stadiumCache = {};
  function getStadiumCanvas(twoPlayer) {
    const key = twoPlayer ? '2p' : '1p';
    if (stadiumCache[key]) return stadiumCache[key];

    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d');

    // Distant Seattle skyline silhouette
    c.fillStyle = '#0d1733';
    const bldgs = [
      [130, 410, 62, 160], [202, 370, 56, 200], [270, 420, 74, 150],
      [356, 390, 52, 180], [420, 430, 68, 140], [1410, 400, 66, 170],
      [1490, 360, 58, 210], [1565, 415, 76, 155], [1655, 385, 62, 185],
      [1728, 425, 58, 145]
    ];
    for (const [bx, by, bw, bh] of bldgs) {
      c.fillRect(bx, by, bw, bh);
      c.fillStyle = 'rgba(186,230,253,0.16)';
      for (let wy = by + 12; wy < by + bh - 20; wy += 18) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
          if ((wx + wy) % 3 !== 0) c.fillRect(wx, wy, 6, 8);
        }
      }
      c.fillStyle = '#0d1733';
    }

    // Stadium floodlight towers (left & right)
    const drawTower = (tx, dir) => {
      c.fillStyle = '#1e293b';
      c.fillRect(tx - 14, 155, 28, 450);
      c.fillStyle = '#334155';
      c.fillRect(tx - 6, 155, 12, 450);
      // Cross braces
      c.strokeStyle = '#475569';
      c.lineWidth = 4;
      for (let y = 190; y < 560; y += 52) {
        c.beginPath();
        c.moveTo(tx - 14, y);
        c.lineTo(tx + 14, y + 40);
        c.moveTo(tx + 14, y);
        c.lineTo(tx - 14, y + 40);
        c.stroke();
      }
      // Light bank housing
      const bx = dir > 0 ? tx - 26 : tx - 92;
      c.fillStyle = '#0f172a';
      c.fillRect(bx, 118, 118, 54);
      c.strokeStyle = '#69be28';
      c.lineWidth = 3;
      c.strokeRect(bx, 118, 118, 54);
      for (let r = 0; r < 2; r++) {
        for (let col = 0; col < 5; col++) {
          c.fillStyle = '#fef9c3';
          c.fillRect(bx + 10 + col * 21, 127 + r * 22, 14, 14);
        }
      }
    };
    drawTower(178, 1);
    drawTower(1742, -1);

    // Upper stadium roof truss / rafters
    c.fillStyle = '#0b132b';
    c.fillRect(112, 126, W - 224, 32);
    c.strokeStyle = '#1e3a5f';
    c.lineWidth = 4;
    for (let x = 130; x < W - 150; x += 64) {
      c.beginPath();
      c.moveTo(x, 126);
      c.lineTo(x + 32, 158);
      c.lineTo(x + 64, 126);
      c.stroke();
    }
    // Action green LED strip along rafters
    c.fillStyle = '#69be28';
    c.fillRect(112, 155, W - 224, 4);

    // Hanging JSN #11 Championship Banner in the rafters (center-left so Orion shines right)
    const banX = 480, banY = 160, banW = 196, banH = 152;
    c.fillStyle = '#002244';
    c.beginPath();
    c.moveTo(banX, banY);
    c.lineTo(banX + banW, banY);
    c.lineTo(banX + banW, banY + banH - 26);
    c.lineTo(banX + banW / 2, banY + banH);
    c.lineTo(banX, banY + banH - 26);
    c.closePath();
    c.fill();
    c.strokeStyle = '#69be28';
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = '#a5acaf';
    c.fillRect(banX + 12, banY + 12, banW - 24, 6);
    G.text('SEATTLE', banX + banW / 2, banY + 28, { ctx: c, size: 14, align: 'center', color: '#a5acaf' });
    G.text('JSN #11', banX + banW / 2, banY + 56, { ctx: c, size: 24, align: 'center', color: '#69be28' });
    G.text('CHAMPS', banX + banW / 2, banY + 94, { ctx: c, size: 13, align: 'center', color: '#ffd23f' });

    // Second rafters pennant on right ("12TH MAN" / "ROLLS CUP")
    const ban2X = 1244, ban2Y = 160, ban2W = 196, ban2H = 140;
    c.fillStyle = '#002244';
    c.beginPath();
    c.moveTo(ban2X, ban2Y);
    c.lineTo(ban2X + ban2W, ban2Y);
    c.lineTo(ban2X + ban2W, ban2Y + ban2H - 24);
    c.lineTo(ban2X + ban2W / 2, ban2Y + ban2H);
    c.lineTo(ban2X, ban2Y + ban2H - 24);
    c.closePath();
    c.fill();
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 4;
    c.stroke();
    G.text('ROLLS', ban2X + ban2W / 2, ban2Y + 30, { ctx: c, size: 18, align: 'center', color: '#ffd23f' });
    G.text('BOWL', ban2X + ban2W / 2, ban2Y + 62, { ctx: c, size: 20, align: 'center', color: '#ffffff' });
    G.text('HD LIVE', ban2X + ban2W / 2, ban2Y + 94, { ctx: c, size: 12, align: 'center', color: '#69be28' });

    // Upper & lower stadium stands (bleachers + cheering crowd dots)
    const standG = c.createLinearGradient(0, 490, 0, 928);
    standG.addColorStop(0, '#101b36');
    standG.addColorStop(0.45, '#162447');
    standG.addColorStop(1, '#0c152c');
    c.fillStyle = standG;
    c.fillRect(0, 520, W, 410);

    // Bleacher tiers + colorful Seahawks/Orange fans in background
    const fanCols = ['#002244', '#69be28', '#a5acaf', '#ffffff', '#ea580c', '#38bdf8', '#ffd23f'];
    for (let row = 0; row < 5; row++) {
      const ry = 638 + row * 46;
      c.fillStyle = row % 2 === 0 ? '#18284d' : '#13203e';
      c.fillRect(ARENA_L, ry, ARENA_R - ARENA_L, 42);
      c.fillStyle = 'rgba(255,255,255,0.06)';
      c.fillRect(ARENA_L, ry, ARENA_R - ARENA_L, 3);
      for (let fx = ARENA_L + 26; fx < ARENA_R - 20; fx += 34) {
        const col = fanCols[(fx * 7 + row * 13) % fanCols.length];
        c.fillStyle = col;
        c.fillRect(fx, ry + 14, 16, 18);
        c.fillStyle = '#e8c4a2';
        c.fillRect(fx + 3, ry + 6, 10, 9);
      }
    }

    // VIP Front-Row Balcony (where Family, Cats, & Penguin cheer!)
    c.fillStyle = '#0f1f3d';
    c.fillRect(390, 505, 1140, 128);
    c.fillStyle = '#1e3a5f';
    c.fillRect(390, 594, 1140, 38);
    c.fillStyle = '#69be28';
    c.fillRect(390, 592, 1140, 5);
    c.fillStyle = '#002244';
    c.fillRect(390, 602, 1140, 26);
    G.text('★  VIP FAMILY BALCONY  •  GO RYAN #11!  ★', W / 2, 608, {
      ctx: c, size: 13, align: 'center', color: '#e2e8f0'
    });
    // Balcony side pillars
    c.fillStyle = '#334155';
    c.fillRect(384, 498, 14, 136);
    c.fillRect(1522, 498, 14, 136);

    // Subtle stadium wall glass tint inside arena
    c.fillStyle = 'rgba(15, 32, 65, 0.24)';
    c.fillRect(ARENA_L, ARENA_T, ARENA_R - ARENA_L, ARENA_B - ARENA_T);

    // Mowed Seahawks Turf & End Zones (bottom strip + playable floor)
    const fieldY = ARENA_B;
    const fieldH = H - fieldY;
    // Base mowed stripes across entire width
    const stripeW = 85;
    for (let sx = 0; sx < W; sx += stripeW) {
      c.fillStyle = Math.floor(sx / stripeW) % 2 === 0 ? '#1b6e34' : '#21803e';
      c.fillRect(sx, fieldY, stripeW + 1, fieldH);
    }

    // Left End Zone: RYAN #11 (Seahawks Navy + Action Green)
    c.fillStyle = '#002244';
    c.fillRect(0, fieldY, ARENA_L + 118, fieldH);
    c.fillStyle = '#69be28';
    c.fillRect(ARENA_L + 112, fieldY, 6, fieldH);
    c.fillRect(0, fieldY, ARENA_L + 118, 6);
    G.text('RYAN #11', (ARENA_L + 112) / 2, fieldY + 20, {
      ctx: c, size: 19, align: 'center', color: '#69be28', shadowColor: '#000'
    });

    // Right End Zone: SIDEPIECE (or P2) Orange + Gold
    const rightEZ = ARENA_R - 118;
    c.fillStyle = '#b43c08';
    c.fillRect(rightEZ, fieldY, W - rightEZ, fieldH);
    c.fillStyle = '#fbbf24';
    c.fillRect(rightEZ, fieldY, 6, fieldH);
    c.fillRect(rightEZ, fieldY, W - rightEZ, 6);
    G.text(twoPlayer ? 'P2' : 'SIDEPIECE', rightEZ + (W - rightEZ) / 2, fieldY + 20, {
      ctx: c, size: twoPlayer ? 24 : 17, align: 'center', color: '#fde68a', shadowColor: '#000'
    });

    // Crisp white turf top border & yard lines (10..50..10)
    c.fillStyle = '#ffffff';
    c.fillRect(ARENA_L + 118, fieldY, rightEZ - (ARENA_L + 118), 6);
    const playL = ARENA_L + 118;
    const playR = rightEZ;
    const playSpan = playR - playL;
    const yards = ['10', '20', '30', '40', '50', '40', '30', '20', '10'];
    for (let i = 1; i <= 9; i++) {
      const yx = Math.round(playL + (playSpan * i) / 10);
      c.fillStyle = i === 5 ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.55)';
      c.fillRect(yx - (i === 5 ? 3 : 2), fieldY + 4, i === 5 ? 6 : 4, fieldH - 8);
      // Hash marks
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.fillRect(yx - 14, fieldY + 26, 28, 3);
      G.text(yards[i - 1], yx, fieldY + 36, {
        ctx: c, size: 15, align: 'center', color: i === 5 ? '#ffe066' : 'rgba(255,255,255,0.75)', shadow: false
      });
    }
    // 50-yard line glowing midfield emblem
    c.strokeStyle = 'rgba(105,190,40,0.45)';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(W / 2, fieldY + 76, 36, 0, Math.PI * 2);
    c.stroke();

    // Arena glass & steel curved wall border
    c.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    c.lineWidth = 6;
    c.beginPath();
    // Left wall up to corner
    c.moveTo(ARENA_L, GOAL_TOP);
    c.lineTo(ARENA_L, ARENA_T + CORNER_R);
    c.arc(ARENA_L + CORNER_R, ARENA_T + CORNER_R, CORNER_R, Math.PI, Math.PI * 1.5);
    c.lineTo(ARENA_R - CORNER_R, ARENA_T);
    c.arc(ARENA_R - CORNER_R, ARENA_T + CORNER_R, CORNER_R, Math.PI * 1.5, Math.PI * 2);
    c.lineTo(ARENA_R, GOAL_TOP);
    c.stroke();

    // Goal Boxes (RL Nets)
    const drawGoal = (gx, gw, col, accent) => {
      c.fillStyle = 'rgba(8, 15, 34, 0.84)';
      c.fillRect(gx, GOAL_TOP, gw, ARENA_B - GOAL_TOP);
      // Net mesh
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 2;
      for (let nx = gx + 14; nx < gx + gw; nx += 18) {
        c.beginPath(); c.moveTo(nx, GOAL_TOP); c.lineTo(nx, ARENA_B); c.stroke();
      }
      for (let ny = GOAL_TOP + 16; ny < ARENA_B; ny += 20) {
        c.beginPath(); c.moveTo(gx, ny); c.lineTo(gx + gw, ny); c.stroke();
      }
      // Goal frame & glowing crossbar
      c.strokeStyle = col;
      c.lineWidth = 8;
      c.strokeRect(gx + 2, GOAL_TOP + 2, gw - 4, ARENA_B - GOAL_TOP - 4);
      c.fillStyle = accent;
      c.fillRect(gx, GOAL_TOP - 6, gw, 10);
    };
    // Left goal (Ryan's net - Navy/Action Green)
    drawGoal(ARENA_L - GOAL_DEPTH, GOAL_DEPTH, '#003566', '#69be28');
    // Right goal (Sidepiece/P2 net - Orange/Gold)
    drawGoal(ARENA_R, GOAL_DEPTH, '#c2410c', '#fbbf24');

    // Yellow Football Goal Posts (Uprights) above BOTH RL nets!
    const drawGoalPost = (px) => {
      // Base stanchion
      c.fillStyle = '#eab308';
      c.fillRect(px - 6, GOAL_TOP - 46, 12, 46);
      // Crossbar
      c.fillRect(px - 36, GOAL_TOP - 54, 72, 10);
      // Left & right uprights
      c.fillRect(px - 36, GOAL_TOP - 216, 9, 168);
      c.fillRect(px + 27, GOAL_TOP - 216, 9, 168);
      // Highlights
      c.fillStyle = '#fef08a';
      c.fillRect(px - 34, GOAL_TOP - 216, 3, 166);
      c.fillRect(px + 29, GOAL_TOP - 216, 3, 166);
      // Little orange wind flags on top
      c.fillStyle = '#ef4444';
      c.fillRect(px - 32, GOAL_TOP - 226, 14, 7);
      c.fillRect(px + 31, GOAL_TOP - 226, 14, 7);
    };
    drawGoalPost(ARENA_L - 44);
    drawGoalPost(ARENA_R + 44);

    stadiumCache[key] = cv;
    return cv;
  }

  // ------------------------------------------------------- OCTANE CAR ART
  function drawOctaneCar(c, car, t) {
    c.save();
    c.translate(Math.round(car.x), Math.round(car.y));

    // Domino's Turbo golden aura
    if (car.turboT > 0) {
      G.glow(c, 0, 0, 96, '#fbbf24', 0.35 + 0.12 * Math.sin(t * 16));
      G.glow(c, 0, 0, 62, '#38bdf8', 0.25);
    }

    const isSpin = car.spinoutT > 0;
    const baseAngle = car.angle;
    const flipY = Math.cos(baseAngle) < 0 ? -1 : 1;

    c.rotate(baseAngle);
    c.scale(1, flipY);
    if (car.flipT > 0) c.rotate(car.flipAngle);
    if (isSpin) c.rotate(Math.sin(t * 28) * 0.5 + car.spinoutT * 12);

    const isRyan = car.id === 'p1';
    const primary = isRyan ? '#002244' : '#ea580c';
    const primaryLight = isRyan ? '#0a3d73' : '#f97316';
    const trim = isRyan ? '#69be28' : '#fbbf24';
    const dark = isRyan ? '#001529' : '#7c2d12';

    // Boost flame out the back when boosting
    if (car.boosting && !isSpin) {
      const fl = 38 + Math.sin(t * 60) * 14 + (car.turboT > 0 ? 22 : 0);
      const flameCol = car.turboT > 0 ? '#38bdf8' : (isRyan ? '#69be28' : '#fbbf24');
      G.glow(c, -64, 4, 42, flameCol, 0.55);
      c.fillStyle = flameCol;
      c.beginPath();
      c.moveTo(-48, -6);
      c.lineTo(-48 - fl, 4);
      c.lineTo(-48, 14);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(-48, -1);
      c.lineTo(-48 - fl * 0.55, 4);
      c.lineTo(-48, 9);
      c.closePath();
      c.fill();
    }

    // Rear spoiler
    c.fillStyle = dark;
    c.fillRect(-54, -22, 10, 16);
    c.fillStyle = trim;
    c.fillRect(-60, -26, 22, 7);

    // Exhaust pipe
    c.fillStyle = '#64748b';
    c.fillRect(-52, 0, 10, 9);

    // Main Octane chassis body
    c.fillStyle = primary;
    c.beginPath();
    c.moveTo(-48, 12);
    c.lineTo(-48, -6);
    c.lineTo(-24, -14);
    c.lineTo(10, -14);
    c.lineTo(44, -2);
    c.lineTo(52, 6);
    c.lineTo(50, 14);
    c.lineTo(-46, 14);
    c.closePath();
    c.fill();

    // Upper highlight & hood slope
    c.fillStyle = primaryLight;
    c.beginPath();
    c.moveTo(-44, -5);
    c.lineTo(-22, -12);
    c.lineTo(10, -12);
    c.lineTo(42, -1);
    c.lineTo(42, 3);
    c.lineTo(-44, 3);
    c.closePath();
    c.fill();

    // Trim stripe along side & nose
    c.fillStyle = trim;
    c.fillRect(-46, 4, 94, 5);
    c.fillRect(40, -1, 10, 6);

    // Cabin / Windshield frame
    c.fillStyle = '#0f172a';
    c.beginPath();
    c.moveTo(-26, -12);
    c.lineTo(-14, -26);
    c.lineTo(14, -26);
    c.lineTo(28, -10);
    c.closePath();
    c.fill();

    // Window glass
    c.fillStyle = '#bae6fd';
    c.beginPath();
    c.moveTo(-21, -12);
    c.lineTo(-12, -23);
    c.lineTo(12, -23);
    c.lineTo(22, -11);
    c.closePath();
    c.fill();

    // Driver head in window!
    if (isRyan) {
      // Ryan's dirty-blonde head peeking out
      c.fillStyle = '#f4cba5';
      c.fillRect(-5, -20, 11, 9);
      c.fillStyle = '#c8a866'; // dirty-blonde hair
      c.fillRect(-7, -23, 15, 5);
      c.fillRect(-7, -21, 4, 7);
      c.fillStyle = '#1e293b'; // eye
      c.fillRect(3, -17, 2, 3);
    } else {
      // Sidepiece / P2 head
      c.fillStyle = '#e8b88f';
      c.fillRect(-5, -20, 11, 9);
      c.fillStyle = '#3b2a1e';
      c.fillRect(-7, -23, 14, 5);
      c.fillStyle = '#1e293b';
      c.fillRect(3, -17, 2, 3);
    }

    // Door number ("11" on Ryan's car, "P2" or "SP" on opponent)
    c.save();
    c.translate(-6, 1);
    if (flipY < 0) c.scale(1, -1);
    c.fillStyle = '#ffffff';
    c.font = 'bold 12px "Press Start 2P", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(isRyan ? '11' : (car.is2P ? 'P2' : 'SP'), 0, 0);
    c.restore();

    // Headlight glow
    c.fillStyle = '#fef9c3';
    c.fillRect(46, 0, 6, 6);

    // Wheels (front & back with spinning rims)
    const drawWheel = (wx, wy, r) => {
      c.save();
      c.translate(wx, wy);
      c.rotate(car.wheelRot);
      c.fillStyle = '#111827';
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#374151';
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = trim;
      c.beginPath();
      c.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#111827';
      c.fillRect(-r * 0.45, -2, r * 0.9, 4);
      c.fillRect(-2, -r * 0.45, 4, r * 0.9);
      c.restore();
    };
    drawWheel(-28, 14, 15);
    drawWheel(28, 14, 15);

    c.restore();

    // Dizzy stars when spun out
    if (isSpin) {
      for (let i = 0; i < 3; i++) {
        const a = t * 8 + (i * Math.PI * 2) / 3;
        const sx = car.x + Math.cos(a) * 32;
        const sy = car.y - 42 + Math.sin(a) * 10;
        G.glow(c, sx, sy, 14, '#ffe066', 0.55);
        c.fillStyle = '#ffe066';
        c.fillRect(sx - 4, sy - 4, 8, 8);
      }
    }

    // Overhead tag (P1 / P2 or Held Item badge)
    if (car.item) {
      drawItemBadge(c, car.x, car.y - 54, car.item, t, 0.72);
    }
  }

  // ------------------------------------------------------- ITEM BADGE ART
  function drawItemBadge(c, x, y, item, t, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);

    c.fillStyle = 'rgba(10, 18, 38, 0.85)';
    c.beginPath();
    c.arc(0, 0, 26, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = item === 'shell' ? '#38bdf8' : item === 'banana' ? '#facc15' : '#e31837';
    c.lineWidth = 3;
    c.stroke();

    if (item === 'shell') {
      // Winged Blue Shell icon
      G.glow(c, 0, 0, 28, '#38bdf8', 0.35);
      c.fillStyle = '#0284c7';
      c.beginPath(); c.arc(0, 2, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.arc(-2, -1, 8, 0, Math.PI * 2); c.fill();
      // White spikes + wings
      c.fillStyle = '#ffffff';
      c.fillRect(-3, -15, 6, 6);
      c.fillRect(-16, -2, 6, 5);
      c.fillRect(10, -2, 6, 5);
    } else if (item === 'banana') {
      // Banana Peel icon
      c.fillStyle = '#facc15';
      c.beginPath();
      c.arc(0, 4, 13, Math.PI * 1.05, Math.PI * 1.95);
      c.lineTo(15, 11);
      c.lineTo(5, 6);
      c.lineTo(0, 12);
      c.lineTo(-5, 6);
      c.lineTo(-15, 11);
      c.closePath();
      c.fill();
      c.fillStyle = '#713f12';
      c.fillRect(-2, -12, 4, 6);
    } else if (item === 'dominos') {
      // Domino's Gift Card / Pizza icon
      if (Math.floor(t * 2.5) % 2 === 0) {
        G.drawGiftCard(c, 0, 0, { scale: 2.5, t });
      } else {
        G.drawPizza(c, 0, 0, { scale: 2.8, t });
      }
    }
    c.restore();
  }

  // ------------------------------------------------------- MAIN SCENE FACTORY
  function createShowdown(opts = {}) {
    const twoPlayer = !!opts.twoPlayer;
    const diff = twoPlayer ? G.DIFFS.normal : G.diff();
    const targetGoals = twoPlayer ? 3 : diff.rlGoals;
    const matchDuration = twoPlayer ? 180 : diff.rlTime;
    const aiSkill = diff.rlAI;
    const kidMode = !twoPlayer && !!diff.kidMode;

    const stadiumCV = getStadiumCanvas(twoPlayer);
    const parts = new G.Particles();

    // Falling snow across the stadium
    const snow = Array.from({ length: 105 }, () => ({
      x: G.rand(0, W),
      y: G.rand(0, H),
      s: G.rand(2.5, 5.5),
      v: G.rand(42, 105),
      w: G.rand(0, 6.28)
    }));

    // Boost pads: 2 big corners (+100), 4 midfield small (+15)
    const boostPads = [
      { x: ARENA_L + 74, y: ARENA_B - 18, big: true, amount: 100, cd: 0, maxCd: 10 },
      { x: ARENA_R - 74, y: ARENA_B - 18, big: true, amount: 100, cd: 0, maxCd: 10 },
      { x: 560, y: ARENA_B - 12, big: false, amount: 15, cd: 0, maxCd: 4 },
      { x: 820, y: ARENA_B - 12, big: false, amount: 15, cd: 0, maxCd: 4 },
      { x: 1100, y: ARENA_B - 12, big: false, amount: 15, cd: 0, maxCd: 4 },
      { x: 1360, y: ARENA_B - 12, big: false, amount: 15, cd: 0, maxCd: 4 }
    ];

    // Collectibles (1P Story Mode only)
    const aerialRolls = twoPlayer ? [] : [
      { x: 430, y: 495, got: false },
      { x: 690, y: 350, got: false },
      { x: 960, y: 300, got: false },
      { x: 1230, y: 350, got: false },
      { x: 1490, y: 495, got: false }
    ];
    const goldenRoll = { x: W / 2, y: 230, active: false, got: false };
    const giftCard = { x: W / 2, y: 418, active: !twoPlayer, got: false };

    // Match state
    let t = 0;
    let phase = 'kickoff'; // 'kickoff' | 'play' | 'goal' | 'win_celebrate' | 'lose_reset' | 'vs_end'
    let phaseT = 2.6;
    let lastCount = 4;
    let score1 = 0;
    let score2 = 0;
    let clock = matchDuration;
    let overtime = false;
    let otClock = 0;
    let lastScorer = null;
    let bannerText = '';
    let bannerSub = '';
    let bannerCol = '#69be28';
    let cheerBoostT = 0;

    // 2P Pause & Post-Match menu state
    let versusPaused = false;
    let pauseSel = 0;
    let endSel = 0;

    // Final Card Piece (1P Story Victory)
    let cardPiece = null;
    let completed = false;

    // Speech bubble (1P Sidepiece trash talk)
    let speech = { text: '', t: 0, who: 'p2' };
    let openingBubbleDone = false;
    let saveBubbleCd = 0;

    // Mario Kart x Domino's Items
    const itemBox = {
      x: W / 2,
      y: 695,
      active: false,
      timer: kidMode ? 6 : 11
    };
    const shells = [];
    const bananas = [];
    const shockwaves = [];

    function makeCar(id, x, facing) {
      return {
        id,
        is2P: twoPlayer,
        x,
        y: ARENA_B - 28,
        vx: 0,
        vy: 0,
        facing,
        angle: facing > 0 ? 0 : Math.PI,
        grounded: true,
        hasDoubleJump: true,
        flipT: 0,
        flipAngle: 0,
        flipDir: 1,
        boost: 50,
        boosting: false,
        turboT: 0,
        spinoutT: 0,
        item: null,
        aiItemCd: 2.0,
        wheelRot: 0,
        lastHitBallT: -9
      };
    }

    const p1 = makeCar('p1', 420, 1);
    const p2 = makeCar('p2', 1500, -1);

    const ball = {
      x: W / 2,
      y: ARENA_B - BALL_R - 8,
      vx: 0,
      vy: 0,
      rot: 0,
      trail: [],
      lastTouch: null
    };

    function say(text, dur = 3.2, who = 'p2') {
      if (twoPlayer) return;
      speech = { text, t: dur, who };
    }

    function resetKickoff(keepItems = false) {
      p1.x = 420; p1.y = ARENA_B - 28; p1.vx = 0; p1.vy = 0;
      p1.facing = 1; p1.angle = 0; p1.grounded = true; p1.hasDoubleJump = true;
      p1.flipT = 0; p1.flipAngle = 0; p1.boosting = false; p1.spinoutT = 0;
      p1.boost = Math.max(p1.boost, 45);
      if (!keepItems) { p1.item = null; p1.turboT = 0; }

      p2.x = 1500; p2.y = ARENA_B - 28; p2.vx = 0; p2.vy = 0;
      p2.facing = -1; p2.angle = Math.PI; p2.grounded = true; p2.hasDoubleJump = true;
      p2.flipT = 0; p2.flipAngle = 0; p2.boosting = false; p2.spinoutT = 0;
      p2.boost = Math.max(p2.boost, 45);
      if (!keepItems) { p2.item = null; p2.turboT = 0; }

      ball.x = W / 2;
      ball.y = ARENA_B - BALL_R - 2;
      ball.vx = 0;
      ball.vy = 0;
      ball.rot = 0;
      ball.trail = [];
      ball.lastTouch = null;

      shells.length = 0;
      phase = 'kickoff';
      phaseT = 2.4;
      lastCount = 4;
    }

    function resetFullMatch() {
      score1 = 0;
      score2 = 0;
      clock = matchDuration;
      overtime = false;
      otClock = 0;
      bananas.length = 0;
      shells.length = 0;
      shockwaves.length = 0;
      itemBox.active = false;
      itemBox.timer = kidMode ? 6 : 11;
      for (const pad of boostPads) pad.cd = 0;
      versusPaused = false;
      endSel = 0;
      p1.boost = 50;
      p2.boost = 50;
      resetKickoff(false);
    }

    // ------------------------------------------------------- ITEM USE
    function pickRandomItem(car) {
      if (kidMode && car.id === 'p1') {
        return G.choice(['dominos', 'dominos', 'shell', 'shell', 'banana']);
      }
      return G.choice(['shell', 'banana', 'dominos']);
    }

    function useItem(car, opp) {
      if (!car.item || car.spinoutT > 0) return;
      const it = car.item;
      car.item = null;

      if (it === 'shell') {
        G.sfx('laser');
        G.rumble(80, 0.3, 0.4, car.id === 'p1' ? 0 : 1);
        shells.push({
          owner: car.id,
          target: opp,
          x: car.x + Math.cos(car.angle) * 52,
          y: car.y + Math.sin(car.angle) * 28 - 10,
          vx: Math.cos(car.angle) * 620,
          vy: -160,
          life: 7.5
        });
        G.toast(car.id === 'p1' ? 'BLUE SHELL LAUNCHED!' : (twoPlayer ? 'P2 BLUE SHELL!' : 'INCOMING BLUE SHELL!'), 1.5, '#38bdf8');
      } else if (it === 'banana') {
        G.sfx('bounce');
        bananas.push({
          x: G.clamp(car.x - car.facing * 64, ARENA_L + 40, ARENA_R - 40),
          y: Math.min(car.y + 10, ARENA_B - 14),
          vy: 120,
          graceOwner: car.id,
          graceT: 0.7
        });
        if (bananas.length > 4) bananas.shift();
        G.toast('BANANA PEEL DROPPED!', 1.3, '#facc15');
      } else if (it === 'dominos') {
        car.boost = 100;
        car.turboT = 3.0;
        G.sfx('craft');
        G.rumble(140, 0.4, 0.5, car.id === 'p1' ? 0 : 1);
        parts.emit(car.x, car.y, {
          count: 34, color: ['#006491', '#e31837', '#fbbf24', '#ffffff'],
          speed: 380, gravity: 240, size: 8, glow: true
        });
        G.toast("DOMINO'S DELIVERY TURBO!", 1.8, '#38bdf8');
      }
    }

    // ------------------------------------------------------- CAR PHYSICS
    function updateCar(car, ctrl, dt, opp) {
      car.turboT = Math.max(0, car.turboT - dt);
      car.spinoutT = Math.max(0, car.spinoutT - dt);
      car.boosting = false;

      if (car.turboT > 0) {
        car.boost = 100;
        if (Math.random() < 0.65) {
          parts.emit(car.x - Math.cos(car.angle) * 44, car.y - Math.sin(car.angle) * 20, {
            count: 2, color: ['#fbbf24', '#38bdf8', '#e31837'], speed: 90, life: 0.35, size: 7, glow: true
          });
        }
      }

      // Spinout disables steering/boosting
      const ax = car.spinoutT > 0 ? 0 : ctrl.ax;
      const ay = car.spinoutT > 0 ? 0 : ctrl.ay;
      const jumpPressed = car.spinoutT > 0 ? false : ctrl.jumpPressed;
      const boostDown = car.spinoutT > 0 ? false : ctrl.boostDown;
      const actionPressed = car.spinoutT > 0 ? false : ctrl.actionPressed;

      if (actionPressed && car.item) useItem(car, opp);

      const speedMult = (car.turboT > 0 ? 1.32 : 1.0) * (kidMode && car.id === 'p1' ? 1.08 : 1.0);
      const maxGroundSpeed = 740 * speedMult;
      const maxBoostSpeed = 1120 * speedMult;

      // Ground driving
      if (car.grounded) {
        if (Math.abs(ax) > 0.12) {
          car.vx += ax * 2100 * speedMult * dt;
          car.facing = ax > 0 ? 1 : -1;
        } else {
          car.vx = G.approach(car.vx, 0, 1550 * dt);
        }
        car.angle = car.facing > 0 ? 0 : Math.PI;
        car.hasDoubleJump = true;
        car.flipT = 0;
        car.flipAngle = 0;
      } else {
        // 360-degree smooth analog aerial pitch rotation
        if (car.flipT <= 0) {
          const mag = Math.hypot(ax, ay);
          if (mag > 0.18) {
            const target = Math.atan2(ay, ax);
            const diffA = Math.atan2(Math.sin(target - car.angle), Math.cos(target - car.angle));
            car.angle += G.clamp(diffA, -10.5 * dt, 10.5 * dt);
            if (Math.abs(ax) > 0.25) car.facing = ax > 0 ? 1 : -1;
          }
          // Subtle air drift control
          car.vx += ax * 540 * dt;
        } else {
          car.flipT -= dt;
          car.flipAngle += car.flipDir * 21.0 * dt;
          if (car.flipT <= 0) car.flipAngle = 0;
        }
      }

      // Jump & Double-Jump / Directional Power-Flip
      if (jumpPressed) {
        if (car.grounded) {
          car.vy = -650;
          car.grounded = false;
          G.sfx('jump');
          parts.emit(car.x, car.y + 22, { count: 8, color: '#cbd5e1', speed: 150, angle: Math.PI / 2, spread: 1.4, life: 0.28, size: 5 });
        } else if (car.hasDoubleJump) {
          car.hasDoubleJump = false;
          const mag = Math.hypot(ax, ay);
          if (mag > 0.25) {
            // Directional Power-Flip!
            const nx = ax / mag, ny = ay / mag;
            car.vx += nx * 500 * speedMult;
            car.vy = Math.min(car.vy, 120) + ny * 320 - 190;
            car.flipT = 0.30;
            car.flipAngle = 0;
            car.flipDir = nx >= 0 ? 1 : -1;
            G.sfx('dash');
            G.rumble(85, 0.32, 0.45, car.id === 'p1' ? 0 : 1);
            parts.emit(car.x, car.y, {
              count: 16,
              color: car.id === 'p1' ? ['#69be28', '#ffffff'] : ['#fbbf24', '#ffffff'],
              speed: 280, life: 0.32, size: 6, glow: true
            });
          } else {
            // Straight double-jump
            car.vy = Math.min(car.vy, 0) - 540;
            G.sfx('doublejump');
            parts.emit(car.x, car.y + 16, { count: 10, color: '#e2e8f0', speed: 170, life: 0.25, size: 5 });
          }
        }
      }

      // Directional Boost
      if (boostDown && car.boost > 0) {
        car.boosting = true;
        if (car.turboT <= 0) car.boost = Math.max(0, car.boost - 34 * dt);
        const thrust = car.grounded ? 1480 * speedMult : 1440 * speedMult;
        const bx = car.grounded ? car.facing : Math.cos(car.angle);
        const by = car.grounded ? 0 : Math.sin(car.angle);
        car.vx += bx * thrust * dt;
        car.vy += by * thrust * dt;
        if (Math.random() < 0.7) {
          const fc = car.turboT > 0 ? '#38bdf8' : (car.id === 'p1' ? '#69be28' : '#fbbf24');
          parts.emit(car.x - bx * 48, car.y - by * 24 + 4, {
            count: 2, color: [fc, '#ffffff', '#f97316'], speed: 160, life: 0.24, size: 7, glow: true
          });
        }
      } else if (car.grounded && car.boost < 28 && kidMode && car.id === 'p1') {
        // Gentle passive boost regen in kidMode so 6yo Ellen always has boost to play with
        car.boost = Math.min(28, car.boost + 14 * dt);
      }

      // Gravity & speed clamps
      if (!car.grounded) car.vy += 1280 * dt;
      const spdLimit = car.boosting ? maxBoostSpeed : (car.grounded ? maxGroundSpeed : 1080 * speedMult);
      const curSpd = Math.hypot(car.vx, car.vy);
      if (curSpd > spdLimit) {
        const s = spdLimit / curSpd;
        car.vx *= s;
        car.vy *= s;
      }

      // Integrate position
      car.x += car.vx * dt;
      car.y += car.vy * dt;
      car.wheelRot += car.vx * dt * 0.04;

      // Floor collision
      const floorLimit = ARENA_B - 28;
      if (car.y >= floorLimit) {
        if (!car.grounded && car.vy > 280) G.sfx('land');
        car.y = floorLimit;
        car.vy = 0;
        car.grounded = true;
      } else {
        car.grounded = false;
      }

      // Ceiling collision
      if (car.y < ARENA_T + 28) {
        car.y = ARENA_T + 28;
        car.vy = Math.abs(car.vy) * 0.35;
      }

      // Side walls (allow slight entry into goals)
      const inGoalY = car.y > GOAL_TOP + 22;
      const minX = inGoalY ? ARENA_L - GOAL_DEPTH + 44 : ARENA_L + 46;
      const maxX = inGoalY ? ARENA_R + GOAL_DEPTH - 44 : ARENA_R - 46;
      if (car.x < minX) { car.x = minX; car.vx = Math.abs(car.vx) * 0.4; }
      if (car.x > maxX) { car.x = maxX; car.vx = -Math.abs(car.vx) * 0.4; }

      // Curved upper corners for cars
      collideUpperCorners(car, 34, 0.45);
    }

    function collideUpperCorners(obj, rad, bounce) {
      // Top-left corner arc center
      const lx = ARENA_L + CORNER_R, ly = ARENA_T + CORNER_R;
      if (obj.x < lx && obj.y < ly) {
        const dx = obj.x - lx, dy = obj.y - ly;
        const d = Math.hypot(dx, dy);
        const maxD = CORNER_R - rad;
        if (d > maxD && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          obj.x = lx + nx * maxD;
          obj.y = ly + ny * maxD;
          const vn = obj.vx * nx + obj.vy * ny;
          if (vn > 0) {
            obj.vx -= (1 + bounce) * vn * nx;
            obj.vy -= (1 + bounce) * vn * ny;
          }
        }
      }
      // Top-right corner arc center
      const rx = ARENA_R - CORNER_R, ry = ARENA_T + CORNER_R;
      if (obj.x > rx && obj.y < ry) {
        const dx = obj.x - rx, dy = obj.y - ry;
        const d = Math.hypot(dx, dy);
        const maxD = CORNER_R - rad;
        if (d > maxD && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          obj.x = rx + nx * maxD;
          obj.y = ry + ny * maxD;
          const vn = obj.vx * nx + obj.vy * ny;
          if (vn > 0) {
            obj.vx -= (1 + bounce) * vn * nx;
            obj.vy -= (1 + bounce) * vn * ny;
          }
        }
      }
    }

    // ------------------------------------------------------- SIDEPIECE AI (1P)
    let kidCheerCd = 2.6;
    function computeAI(dt) {
      const ctrl = { ax: 0, ay: 0, jumpPressed: false, boostDown: false, actionPressed: false };
      if (p2.spinoutT > 0) return ctrl;

      // Super Easy Kid-Mode: Sidepiece sits cheerily near his goal cheering Ryan on!
      if (kidMode) {
        const homeX = ARENA_R - 140;
        const dx = homeX - p2.x;
        if (Math.abs(dx) > 26) {
          ctrl.ax = G.clamp(dx / 95, -0.55, 0.55);
        } else {
          p2.facing = -1;
          p2.angle = Math.PI;
        }
        // Cheerful little encouragement bubble & hop
        kidCheerCd -= dt;
        if (kidCheerCd <= 0) {
          kidCheerCd = 4.6;
          if (speech.t <= 0) say('You got this!!', 3.0);
          if (p2.grounded && G.dist(p2.x, p2.y, ball.x, ball.y) > 200) {
            ctrl.jumpPressed = true;
          }
        }
        return ctrl;
      }

      // Use item smartly
      if (p2.item) {
        p2.aiItemCd -= dt;
        if (p2.aiItemCd <= 0) {
          ctrl.actionPressed = true;
          p2.aiItemCd = G.rand(1.6, 3.0);
        }
      }

      // Predict ball slightly ahead based on skill
      const lead = aiSkill * 0.28;
      const bx = G.clamp(ball.x + ball.vx * lead, ARENA_L + 40, ARENA_R - 40);
      const by = G.clamp(ball.y + ball.vy * lead, ARENA_T + 40, ARENA_B - 40);

      // Desired x: position slightly to the right of ball to knock it LEFT into Ryan's goal
      let targetX = bx + 54;

      // Defensive recovery if ball is between Sidepiece and Sidepiece's own goal
      if (ball.x > p2.x + 25 && ball.x > 1100) {
        targetX = Math.min(ARENA_R - 70, ball.x + 120);
      }

      const dx = targetX - p2.x;
      const moveScale = 0.42 + aiSkill * 0.58;
      if (Math.abs(dx) > 22) {
        ctrl.ax = G.clamp(dx / 90, -1, 1) * moveScale;
      }

      // Boost when chasing or attacking
      const distBall = G.dist(p2.x, p2.y, bx, by);
      if (p2.boost > 18 && Math.abs(dx) > 220 && Math.random() < aiSkill * 0.55) {
        ctrl.boostDown = true;
      }

      // Jump / aerial / power-flip at ball
      const closeX = Math.abs(bx - p2.x) < 170;
      if (closeX && by < p2.y - 52 && p2.grounded && Math.random() < (0.04 + aiSkill * 0.14)) {
        ctrl.jumpPressed = true;
      }
      // Aerial steering & boost on normal/hard/steel
      if (!p2.grounded && aiSkill >= 0.55 && distBall < 320) {
        const ang = Math.atan2(by - p2.y, bx - p2.x);
        ctrl.ax = Math.cos(ang);
        ctrl.ay = Math.sin(ang);
        if (p2.boost > 10 && by < p2.y) ctrl.boostDown = true;
        if (p2.hasDoubleJump && distBall < 135 && Math.random() < aiSkill * 0.16) {
          ctrl.jumpPressed = true;
        }
      }

      return ctrl;
    }

    // ------------------------------------------------------- BALL PHYSICS
    function updateBall(dt) {
      ball.vy += 760 * dt;
      ball.vx *= 1 - 0.12 * dt;
      ball.vy *= 1 - 0.06 * dt;

      const maxBallSpd = 1480;
      const spd = Math.hypot(ball.vx, ball.vy);
      if (spd > maxBallSpd) {
        ball.vx = (ball.vx / spd) * maxBallSpd;
        ball.vy = (ball.vy / spd) * maxBallSpd;
      }

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.rot += ball.vx * dt * 0.022;

      // Speed trail
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 14) ball.trail.shift();

      // Floor
      if (ball.y > ARENA_B - BALL_R) {
        ball.y = ARENA_B - BALL_R;
        if (Math.abs(ball.vy) > 120) G.sfx('bounce');
        ball.vy = -Math.abs(ball.vy) * 0.80;
      }
      // Ceiling
      if (ball.y < ARENA_T + BALL_R) {
        ball.y = ARENA_T + BALL_R;
        ball.vy = Math.abs(ball.vy) * 0.80;
      }
      // Curved upper corners
      collideUpperCorners(ball, BALL_R, 0.82);

      // Crossbar posts
      const posts = [
        { x: ARENA_L, y: GOAL_TOP },
        { x: ARENA_R, y: GOAL_TOP }
      ];
      for (const post of posts) {
        const dx = ball.x - post.x, dy = ball.y - post.y;
        const d = Math.hypot(dx, dy);
        if (d < BALL_R + 8 && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          ball.x = post.x + nx * (BALL_R + 8);
          ball.y = post.y + ny * (BALL_R + 8);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.82 * vn * nx;
            ball.vy -= 1.82 * vn * ny;
            G.sfx('hit');
          }
        }
      }

      // Side walls above goal
      if (ball.y < GOAL_TOP) {
        if (ball.x < ARENA_L + BALL_R) {
          ball.x = ARENA_L + BALL_R;
          ball.vx = Math.abs(ball.vx) * 0.82;
          G.sfx('bounce');
        }
        if (ball.x > ARENA_R - BALL_R) {
          ball.x = ARENA_R - BALL_R;
          ball.vx = -Math.abs(ball.vx) * 0.82;
          G.sfx('bounce');
        }
      } else {
        // Super Easy Kid-Mode: Left-goal safety shield so Sidepiece never scores on Ryan!
        if (kidMode && ball.x < ARENA_L + BALL_R) {
          ball.x = ARENA_L + BALL_R;
          ball.vx = Math.max(280, Math.abs(ball.vx) * 0.88);
          ball.vy -= 90;
          G.sfx('bounce');
          parts.emit(ARENA_L + 8, ball.y, { count: 14, color: ['#69be28', '#38bdf8', '#ffffff'], speed: 240, life: 0.35, size: 6, glow: true });
        }
        // Check GOAL SCORED!
        if (phase === 'play') {
          if (ball.x > ARENA_R + BALL_R * 0.55) {
            triggerGoal('p1');
            return;
          }
          if (!kidMode && ball.x < ARENA_L - BALL_R * 0.55) {
            triggerGoal('p2');
            return;
          }
        }
        // Back of goal net clamp during celebration
        if (ball.x < ARENA_L - GOAL_DEPTH + BALL_R) {
          ball.x = ARENA_L - GOAL_DEPTH + BALL_R;
          ball.vx = Math.abs(ball.vx) * 0.35;
        }
        if (ball.x > ARENA_R + GOAL_DEPTH - BALL_R) {
          ball.x = ARENA_R + GOAL_DEPTH - BALL_R;
          ball.vx = -Math.abs(ball.vx) * 0.35;
        }
      }

      // Car-to-Ball collisions
      for (const car of [p1, p2]) {
        const dx = ball.x - car.x;
        const dy = ball.y - car.y;
        const d = Math.hypot(dx, dy);
        const minD = BALL_R + CAR_R;
        if (d < minD && d > 0.001) {
          const nx = dx / d, ny = dy / d;
          const overlap = minD - d;
          ball.x += nx * overlap;
          ball.y += ny * overlap;

          const isPowerFlip = car.flipT > 0;
          const power = isPowerFlip ? 1.48 : (car.boosting ? 1.24 : 1.08);
          const relVx = ball.vx - car.vx;
          const relVy = ball.vy - car.vy;
          const vn = relVx * nx + relVy * ny;

          if (vn < 0) {
            ball.vx = car.vx * 1.12 + nx * Math.max(380, Math.abs(vn) * 1.22) * power;
            ball.vy = car.vy * 0.95 + ny * Math.max(300, Math.abs(vn) * 1.15) * power - (isPowerFlip ? 140 : 65);
          } else {
            ball.vx += nx * 280 * power + car.vx * 0.4;
            ball.vy += ny * 220 * power - 60;
          }

          // Super Easy Kid-Mode: gentle rightward aim-assist toward the orange goal when Ryan hits the ball!
          if (kidMode && car.id === 'p1') {
            const gdx = (ARENA_R + 24) - ball.x;
            const gdy = ((GOAL_TOP + ARENA_B) / 2) - ball.y;
            const gd = Math.max(1, Math.hypot(gdx, gdy));
            const curSpd = Math.max(480, Math.hypot(ball.vx, ball.vy));
            ball.vx = G.lerp(ball.vx, (gdx / gd) * curSpd, 0.38);
            ball.vy = G.lerp(ball.vy, (gdy / gd) * curSpd - 85, 0.24);
            if (ball.vx < 240) ball.vx = 240;
          }

          // Check for Sidepiece "What a save!"
          if (!twoPlayer && car.id === 'p2' && ball.x > 1440 && ball.lastTouch === 'p1' && saveBubbleCd <= 0) {
            say('What a save!', 2.6);
            saveBubbleCd = 7;
          }

          ball.lastTouch = car.id;
          car.lastHitBallT = t;

          if (isPowerFlip) {
            G.sfx('hit');
            G.hitstop(0.04);
            G.shake(9, 0.16);
            G.rumble(140, 0.5, 0.7, car.id === 'p1' ? 0 : 1);
            parts.emit(ball.x - nx * BALL_R, ball.y - ny * BALL_R, {
              count: 24, color: ['#ffe066', '#ffffff', '#69be28'], speed: 460, life: 0.4, size: 8, glow: true
            });
          } else {
            G.sfx('bounce');
            G.rumble(55, 0.25, 0.3, car.id === 'p1' ? 0 : 1);
            parts.emit(ball.x - nx * BALL_R, ball.y - ny * BALL_R, {
              count: 10, color: ['#ffffff', '#bae6fd'], speed: 240, life: 0.25, size: 5
            });
          }
        }
      }

      // Car-to-Car bump
      const cdx = p2.x - p1.x, cdy = p2.y - p1.y;
      const cd = Math.hypot(cdx, cdy);
      if (cd < CAR_R * 1.9 && cd > 0.001) {
        const nx = cdx / cd, ny = cdy / cd;
        const ov = (CAR_R * 1.9 - cd) * 0.5;
        p1.x -= nx * ov; p1.y -= ny * ov;
        p2.x += nx * ov; p2.y += ny * ov;
        const kick = 220;
        p1.vx -= nx * kick; p1.vy -= ny * 80;
        p2.vx += nx * kick; p2.vy += ny * 80;
        G.sfx('hit');
        G.rumble(70, 0.3, 0.4);
        parts.emit((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, { count: 12, color: '#ffe066', speed: 260, life: 0.25, size: 5 });
      }
    }

    // ------------------------------------------------------- GOAL & VICTORY FLOW
    function triggerGoal(who) {
      if (phase !== 'play') return;
      lastScorer = who;
      if (who === 'p1') score1++;
      else score2++;

      const gx = who === 'p1' ? ARENA_R : ARENA_L;
      const gy = (GOAL_TOP + ARENA_B) / 2;

      // Massive Goal Explosion
      G.sfx('goal');
      G.shake(16, 0.45);
      G.hitstop(0.06);
      G.rumble(320, 0.8, 1.0, 0);
      if (twoPlayer) G.rumble(320, 0.8, 1.0, 1);

      const expCols = who === 'p1'
        ? ['#69be28', '#38bdf8', '#ffd23f', '#ffffff']
        : ['#f97316', '#fbbf24', '#ef4444', '#ffffff'];
      shockwaves.push({ x: gx, y: gy, r: 20, maxR: 540, color: expCols[0], alpha: 1 });
      shockwaves.push({ x: gx, y: gy, r: 10, maxR: 360, color: '#ffffff', alpha: 0.9 });
      parts.emit(gx, gy, { count: 95, color: expCols, speed: 780, gravity: 420, life: 1.5, size: 11, glow: true });

      // Blast cars away from the goal explosion
      for (const car of [p1, p2]) {
        const dx = car.x - gx, dy = car.y - gy;
        const d = Math.max(80, Math.hypot(dx, dy));
        car.vx += (dx / d) * 680;
        car.vy += (dy / d) * 420 - 240;
        car.grounded = false;
      }

      cheerBoostT = 3.2;

      // Spawn Golden Roll high at midfield after Ryan's first goal (1P Story)
      if (!twoPlayer && who === 'p1' && !goldenRoll.active && !goldenRoll.got) {
        goldenRoll.active = true;
        parts.emit(goldenRoll.x, goldenRoll.y, { count: 35, color: ['#ffd23f', '#ffffff'], speed: 320, life: 0.9, size: 8, glow: true });
        G.toast('GOLDEN ROLL SPAWNED AT MIDFIELD!', 2.8, '#ffd23f');
      }

      // Check win conditions
      const p1Wins = (score1 >= targetGoals) || (overtime && who === 'p1');
      const p2Wins = (score2 >= targetGoals) || (overtime && who === 'p2');

      if (twoPlayer) {
        if (p1Wins || p2Wins) {
          phase = 'vs_end';
          phaseT = 0;
          endSel = 0;
          bannerText = p1Wins ? 'P1 RYAN #11 WINS!' : 'P2 CHALLENGER WINS!';
          bannerSub = score1 + ' - ' + score2 + '  •  GG!';
          bannerCol = p1Wins ? '#69be28' : '#fbbf24';
        } else {
          phase = 'goal';
          phaseT = 2.6;
          bannerText = who === 'p1' ? 'P1 RYAN SCORES!' : 'P2 CHALLENGER SCORES!';
          bannerSub = score1 + ' - ' + score2;
          bannerCol = who === 'p1' ? '#69be28' : '#fbbf24';
        }
        return;
      }

      // 1P Story Mode
      if (p1Wins) {
        phase = 'win_celebrate';
        phaseT = 0;
        bannerText = 'TOUCHDOWN — JUST LIKE JSN #11!';
        bannerSub = "DOMINO'S IS ON SIDEPIECE!";
        bannerCol = '#69be28';
        say('Okay okay, JSN moves.', 4.5);
        cardPiece = { x: W / 2, y: 120, targetY: 755, collected: false };
      } else if (p2Wins) {
        phase = 'lose_reset';
        phaseT = 3.0;
        bannerText = 'SIDEPIECE TAKES THE MATCH!';
        bannerSub = 'REMATCH INCOMING...';
        bannerCol = '#f97316';
        say("Domino's is on you, Ryan!", 2.8);
        G.die();
      } else {
        phase = 'goal';
        phaseT = 2.7;
        if (who === 'p1') {
          bannerText = 'RYAN #11 SCORES!';
          bannerSub = score1 + ' - ' + score2;
          bannerCol = '#69be28';
          say(kidMode ? 'Whoa! Awesome goal, Ryan!' : G.choice(['Okay okay, JSN moves.', 'No way you hit that!', 'Okay that was clean.']), 3.0);
        } else {
          bannerText = 'SIDEPIECE SCORES!';
          bannerSub = score1 + ' - ' + score2;
          bannerCol = '#f97316';
          say(kidMode ? 'Good try! You got the next one!' : G.choice(['Calculated.', "Winner buys Domino's!", 'Too fast, Ryan!']), 3.0);
        }
      }
    }

    // ------------------------------------------------------- UPDATE
    function update(dt) {
      t += dt;

      // 2P Pause menu handling
      if (twoPlayer) {
        if (versusPaused) {
          updateVersusPause();
          return;
        }
        if ((G.input.pressed('pause') || G.input2.pressed('pause')) && phase !== 'vs_end') {
          G.sfx('pause');
          versusPaused = true;
          pauseSel = 0;
          return;
        }
      }

      // Snow & particles
      for (const f of snow) {
        f.y += f.v * dt;
        f.x += Math.sin(t + f.w) * 20 * dt;
        if (f.y > H) { f.y = -8; f.x = G.rand(0, W); }
      }
      parts.update(dt);
      for (const sw of shockwaves) {
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 6.5);
        sw.alpha -= dt * 1.4;
      }
      while (shockwaves.length && shockwaves[0].alpha <= 0) shockwaves.shift();

      if (cheerBoostT > 0) cheerBoostT -= dt;
      if (saveBubbleCd > 0) saveBubbleCd -= dt;
      if (speech.t > 0) speech.t -= dt;

      // 2P Post-Match Overlay
      if (phase === 'vs_end') {
        phaseT += dt;
        if (Math.random() < 0.35) {
          parts.emit(G.rand(180, W - 180), 120, {
            count: 2, color: ['#69be28', '#ffd23f', '#38bdf8', '#f97316'],
            speed: 180, angle: Math.PI / 2, spread: 0.9, gravity: 180, life: 3.5, size: 10, shrink: false
          });
        }
        if (phaseT > 0.6) {
          if (G.input.pressed('up') || G.input.pressed('down') || G.input2.pressed('up') || G.input2.pressed('down')) {
            endSel = 1 - endSel;
            G.sfx('select');
          }
          if (G.input.pressed('confirm') || G.input.pressed('jump') || G.input2.pressed('confirm') || G.input2.pressed('jump')) {
            G.sfx('confirm');
            if (endSel === 0) resetFullMatch();
            else G.flow.toTitle();
          }
        }
        return;
      }

      // Opening trash talk on kickoff
      if (!openingBubbleDone && !twoPlayer && t > 0.45) {
        openingBubbleDone = true;
        say(kidMode ? "Let's have fun, Ryan! Kick the ball into my orange net!" : "Winner buys Domino's — bring your gift card!", 3.6);
      }

      // Kickoff countdown
      if (phase === 'kickoff') {
        phaseT -= dt;
        const cnt = Math.ceil(phaseT / 0.72);
        if (cnt < lastCount && cnt >= 1 && cnt <= 3) {
          lastCount = cnt;
          G.sfx('select');
        }
        if (phaseT <= 0) {
          phase = 'play';
          G.sfx('whistle');
          if (!twoPlayer && score1 === 0 && score2 === 0 && !kidMode) {
            say('Ready to lose, Ryan?', 2.4);
          }
        }
        return;
      }

      // Goal replay pause
      if (phase === 'goal') {
        phaseT -= dt;
        updateCar(p1, { ax: 0, ay: 0, jumpPressed: false, boostDown: false, actionPressed: false }, dt, p2);
        updateCar(p2, { ax: 0, ay: 0, jumpPressed: false, boostDown: false, actionPressed: false }, dt, p1);
        if (phaseT <= 0) resetKickoff(true);
        return;
      }

      // Lose reset (1P)
      if (phase === 'lose_reset') {
        phaseT -= dt;
        if (phaseT <= 0 && !G.diff().restartWorldOnDeath) {
          resetFullMatch();
        }
        return;
      }

      // P1 controls
      const p1Ctrl = {
        ax: G.input.analogX(),
        ay: G.input.analogY(),
        jumpPressed: G.input.pressed('jump'),
        boostDown: G.input.down('dash'),
        actionPressed: G.input.pressed('action')
      };

      // P2 controls (2P Couch or Sidepiece AI)
      const p2Ctrl = twoPlayer
        ? {
            ax: G.input2.analogX(),
            ay: G.input2.analogY(),
            jumpPressed: G.input2.pressed('jump'),
            boostDown: G.input2.down('dash'),
            actionPressed: G.input2.pressed('action')
          }
        : (phase === 'win_celebrate'
            ? { ax: 0, ay: 0, jumpPressed: false, boostDown: false, actionPressed: false }
            : computeAI(dt));

      updateCar(p1, p1Ctrl, dt, p2);
      updateCar(p2, p2Ctrl, dt, p1);

      // Win Celebration + Descending Final Card Piece (1P Story)
      if (phase === 'win_celebrate') {
        phaseT += dt;
        cheerBoostT = 2.0;
        if (Math.random() < 0.45) {
          parts.emit(G.rand(140, W - 140), 120, {
            count: 2, color: ['#69be28', '#ffd23f', '#38bdf8', '#ffffff'],
            speed: 190, angle: Math.PI / 2, spread: 0.9, gravity: 180, life: 3.4, size: 10, shrink: false
          });
        }
        if (cardPiece && !cardPiece.collected) {
          cardPiece.y = G.approach(cardPiece.y, cardPiece.targetY, 175 * dt);
          const distPiece = G.dist(p1.x, p1.y, cardPiece.x, cardPiece.y);
          if ((distPiece < 84 || phaseT > 6.0) && !completed) {
            cardPiece.collected = true;
            completed = true;
            G.sfx('piece');
            G.rumble(240, 0.6, 0.8);
            parts.emit(cardPiece.x, cardPiece.y, {
              count: 65, color: ['#ffd23f', '#e84a5f', '#69be28', '#ffffff'], speed: 520, life: 1.2, size: 10, glow: true
            });
            setTimeout(() => G.completeWorld(), 750);
          }
        }
        updateCollectibles();
        return;
      }

      // Active gameplay: ball, clock, pads, items, collectibles
      updateBall(dt);

      // Match Clock & Overtime
      if (!overtime) {
        clock -= dt;
        if (clock <= 0) {
          clock = 0;
          if (!twoPlayer) {
            if (score1 > score2) {
              // Ryan leads at 0:00 -> Instant Victory!
              phase = 'win_celebrate';
              phaseT = 0;
              bannerText = 'TOUCHDOWN — JUST LIKE JSN #11!';
              bannerSub = "TIME'S UP — RYAN WINS!";
              bannerCol = '#69be28';
              G.sfx('goal');
              say('Okay okay, JSN moves.', 4.5);
              cardPiece = { x: W / 2, y: 120, targetY: 755, collected: false };
              return;
            } else {
              // Tied or trailing at 0:00 -> Overtime!
              overtime = true;
              otClock = 0;
              G.sfx('whistle');
              G.toast(score1 === score2 ? 'OVERTIME! NEXT GOAL WINS!' : 'OVERTIME! CLUTCH COMEBACK!', 2.8, '#ffd23f');
              resetKickoff(true);
              return;
            }
          } else {
            if (score1 !== score2) {
              phase = 'vs_end';
              phaseT = 0;
              endSel = 0;
              bannerText = score1 > score2 ? 'P1 RYAN #11 WINS!' : 'P2 CHALLENGER WINS!';
              bannerSub = score1 + ' - ' + score2 + '  •  FULL TIME!';
              bannerCol = score1 > score2 ? '#69be28' : '#fbbf24';
              G.sfx('goal');
              return;
            } else {
              overtime = true;
              otClock = 0;
              G.sfx('whistle');
              G.toast('OVERTIME! GOLDEN GOAL!', 2.6, '#ffd23f');
              resetKickoff(true);
              return;
            }
          }
        }
      } else {
        otClock += dt;
      }

      // Boost Pads
      for (const pad of boostPads) {
        if (pad.cd > 0) {
          pad.cd = Math.max(0, pad.cd - dt);
          continue;
        }
        for (const car of [p1, p2]) {
          if (car.boost < 100 && G.dist(car.x, car.y, pad.x, pad.y) < (pad.big ? 58 : 44)) {
            car.boost = Math.min(100, car.boost + pad.amount);
            pad.cd = pad.maxCd;
            G.sfx('boost');
            parts.emit(pad.x, pad.y, { count: pad.big ? 18 : 9, color: '#fbbf24', speed: 240, life: 0.35, size: 6, glow: true });
            break;
          }
        }
      }

      // Rainbow ? Item Box
      if (!itemBox.active) {
        itemBox.timer -= dt;
        if (itemBox.timer <= 0) {
          itemBox.active = true;
          parts.emit(itemBox.x, itemBox.y, { count: 22, color: ['#38bdf8', '#fbbf24', '#f472b6', '#69be28'], speed: 240, life: 0.5, size: 7, glow: true });
        }
      } else {
        for (const car of [p1, p2]) {
          if (!car.item && G.dist(car.x, car.y, itemBox.x, itemBox.y) < 62) {
            car.item = pickRandomItem(car);
            itemBox.active = false;
            itemBox.timer = kidMode ? 10 : 16;
            G.sfx('craft');
            G.rumble(80, 0.3, 0.35, car.id === 'p1' ? 0 : 1);
            parts.emit(itemBox.x, itemBox.y, { count: 26, color: ['#38bdf8', '#fbbf24', '#ffffff'], speed: 320, life: 0.45, size: 7, glow: true });
            const lbl = car.item === 'shell' ? 'BLUE SHELL!' : car.item === 'banana' ? 'BANANA PEEL!' : "DOMINO'S TURBO!";
            if (car.id === 'p1' || twoPlayer) {
              G.toast((twoPlayer ? (car.id === 'p1' ? 'P1 GOT ' : 'P2 GOT ') : 'GOT ') + lbl + ' (' + (car.id === 'p1' ? G.btn('action') : 'O') + ')', 2.0, '#ffe066');
            }
            break;
          }
        }
      }

      // Homing Blue Shells
      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.life -= dt;
        const tgt = s.target;
        const dx = tgt.x - s.x, dy = tgt.y - s.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const desiredVx = (dx / d) * 860;
        const desiredVy = (dy / d) * 860;
        s.vx += (desiredVx - s.vx) * Math.min(1, dt * 6.5);
        s.vy += (desiredVy - s.vy) * Math.min(1, dt * 6.5);
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (Math.random() < 0.75) {
          parts.emit(s.x, s.y, { count: 1, color: ['#38bdf8', '#ffffff'], speed: 70, life: 0.28, size: 7, glow: true });
        }

        if (d < 54) {
          // BOOM!
          G.sfx('explode');
          G.shake(14, 0.35);
          G.hitstop(0.05);
          G.rumble(240, 0.7, 0.9, tgt.id === 'p1' ? 0 : 1);
          shockwaves.push({ x: tgt.x, y: tgt.y, r: 16, maxR: 220, color: '#38bdf8', alpha: 1 });
          parts.emit(tgt.x, tgt.y, { count: 48, color: ['#38bdf8', '#0284c7', '#ffffff', '#ffe066'], speed: 520, gravity: 240, life: 0.75, size: 9, glow: true });
          tgt.spinoutT = 1.5;
          tgt.vy = -440;
          tgt.vx *= 0.25;
          tgt.grounded = false;
          if (!twoPlayer && tgt.id === 'p2') {
            say('BRO. Not the shell.', 3.2);
          }
          shells.splice(i, 1);
        } else if (s.life <= 0) {
          shells.splice(i, 1);
        }
      }

      // Banana Peels
      for (let i = bananas.length - 1; i >= 0; i--) {
        const b = bananas[i];
        if (b.graceT > 0) b.graceT -= dt;
        if (b.y < ARENA_B - 14) {
          b.vy += 880 * dt;
          b.y = Math.min(ARENA_B - 14, b.y + b.vy * dt);
        }
        let hit = false;
        for (const car of [p1, p2]) {
          if (b.graceT > 0 && car.id === b.graceOwner) continue;
          if (car.spinoutT <= 0 && G.dist(car.x, car.y + 10, b.x, b.y) < 48) {
            car.spinoutT = 1.2;
            car.vy = -320;
            car.vx *= 0.3;
            car.grounded = false;
            G.sfx('bounce');
            G.rumble(140, 0.4, 0.5, car.id === 'p1' ? 0 : 1);
            parts.emit(b.x, b.y, { count: 18, color: ['#facc15', '#ffffff'], speed: 280, life: 0.45, size: 6 });
            if (!twoPlayer && car.id === 'p2') say('Whoa—banana peel?!', 2.4);
            hit = true;
            break;
          }
        }
        if (hit) bananas.splice(i, 1);
      }

      // Collectibles (1P Story Mode)
      if (!twoPlayer) updateCollectibles();
    }

    function updateCollectibles() {
      for (const r of aerialRolls) {
        if (!r.got && G.dist(p1.x, p1.y, r.x, r.y) < 62) {
          r.got = true;
          G.addRoll(1);
          parts.emit(r.x, r.y, { count: 16, color: ['#ffe9b0', '#ffd23f'], speed: 220, life: 0.45, size: 6, glow: true });
        }
      }
      if (goldenRoll.active && !goldenRoll.got && G.dist(p1.x, p1.y, goldenRoll.x, goldenRoll.y) < 68) {
        goldenRoll.got = true;
        G.addGolden();
        parts.emit(goldenRoll.x, goldenRoll.y, { count: 36, color: ['#ffd23f', '#ffffff'], speed: 360, life: 0.75, size: 8, glow: true });
      }
      if (giftCard.active && !giftCard.got && G.dist(p1.x, p1.y, giftCard.x, giftCard.y) < 66) {
        giftCard.got = true;
        G.addGiftCard("DOMINO'S GIFT CARD!");
        parts.emit(giftCard.x, giftCard.y, { count: 32, color: ['#006491', '#e31837', '#ffffff'], speed: 340, life: 0.7, size: 8, glow: true });
      }
    }

    function updateVersusPause() {
      const items = ['Resume', 'Rematch', 'Sound: ' + (G.audio.muted ? 'OFF' : 'ON'), 'Quit to Title'];
      if (G.input.pressed('pause') || G.input.pressed('back') || G.input2.pressed('pause')) {
        versusPaused = false;
        return;
      }
      if (G.input.pressed('up') || G.input2.pressed('up')) { pauseSel = (pauseSel + items.length - 1) % items.length; G.sfx('select'); }
      if (G.input.pressed('down') || G.input2.pressed('down')) { pauseSel = (pauseSel + 1) % items.length; G.sfx('select'); }
      if (G.input.pressed('confirm') || G.input.pressed('jump') || G.input2.pressed('confirm')) {
        const ch = items[pauseSel];
        G.sfx('confirm');
        if (ch === 'Resume') versusPaused = false;
        else if (ch === 'Rematch') resetFullMatch();
        else if (ch.startsWith('Sound')) G.audio.toggleMute();
        else if (ch === 'Quit to Title') G.flow.toTitle();
      }
    }

    // ------------------------------------------------------- DRAW WORLD
    function draw(c) {
      // 1. Deep night sky + Milky Way + Orion constellation
      const sky = c.createLinearGradient(0, 0, 0, 540);
      sky.addColorStop(0, '#040818');
      sky.addColorStop(0.6, '#0b1538');
      sky.addColorStop(1, '#162854');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, 560);

      G.drawSpaceSky(c, t, { ox: 1020, oy: 245, scale: 0.88, alpha: 0.92, showLines: true });

      // Floodlight volumetric glow beams
      G.glow(c, 210, 145, 290, '#fef9c3', 0.24);
      G.glow(c, 1710, 145, 290, '#fef9c3', 0.24);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(254, 249, 195, 0.045)';
      c.beginPath(); c.moveTo(210, 155); c.lineTo(780, ARENA_B); c.lineTo(360, ARENA_B); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(1710, 155); c.lineTo(1560, ARENA_B); c.lineTo(1140, ARENA_B); c.closePath(); c.fill();
      c.restore();

      // 2. Cached HD Stadium Layer
      c.drawImage(stadiumCV, 0, 0);

      // Super Easy Kid-Mode: glowing Seahawks Left-Goal Safety Shield!
      if (kidMode) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 6);
        c.save();
        G.glow(c, ARENA_L + 4, (GOAL_TOP + ARENA_B) / 2, 110, '#69be28', 0.25 * pulse);
        c.fillStyle = `rgba(105, 190, 40, ${0.22 * pulse})`;
        c.fillRect(ARENA_L - 4, GOAL_TOP + 4, 14, ARENA_B - GOAL_TOP - 8);
        c.fillStyle = '#a3e635';
        c.fillRect(ARENA_L, GOAL_TOP + 4, 6, ARENA_B - GOAL_TOP - 8);
        c.restore();
      }

      // 3. VIP Front-Row Balcony: Family, Cats, & Cheering Penguin!
      const vipY = 592;
      const cheering = cheerBoostT > 0 || phase === 'win_celebrate';
      const ct = cheering ? t * 1.85 : t;
      G.drawPerson(c, 535, vipY, { who: 'mom', scale: 2.55, t: ct, cheer: true, facing: 1 });
      G.drawPerson(c, 645, vipY, { who: 'dad', scale: 2.6, t: ct + 0.5, cheer: true, facing: 1 });
      G.drawPerson(c, 795, vipY, { who: 'lillian', scale: 2.55, t: ct + 1.1, cheer: true, facing: 1 });
      G.drawPerson(c, 895, vipY, { who: 'ellen', scale: 2.55, t: ct + 1.7, cheer: true, facing: 1 });
      G.drawPerson(c, 1025, vipY, { who: 'ashlynn', scale: 2.55, t: ct + 2.2, cheer: true, facing: -1 });
      G.drawCat(c, 1145, vipY, { who: 'circe', pose: 'sit', scale: 2.7, t: ct, facing: -1 });
      G.drawCat(c, 1245, vipY, { who: 'aspen', pose: 'sit', scale: 2.7, t: ct + 0.8, facing: -1 });
      G.drawPenguin(c, 1365, vipY, { scale: 2.8, t: ct, cheer: true, facing: -1 });

      // Handheld cheering signs above the VIP balcony
      const signs = [
        { x: 585, y: 506, txt: 'GO RYAN!', bg: '#002244', col: '#69be28', phase: 0 },
        { x: 755, y: 504, txt: 'JSN #11!', bg: '#69be28', col: '#002244', phase: 1.4 },
        { x: 965, y: 506, txt: 'ROLLS!', bg: '#ffd23f', col: '#1e1b4b', phase: 2.6 },
        { x: 1185, y: 506, txt: "DOMINO'S!", bg: '#006491', col: '#ffffff', phase: 3.8 }
      ];
      for (const s of signs) {
        const bob = Math.sin(ct * 5 + s.phase) * (cheering ? 8 : 3.5);
        const sw = G.measure(s.txt, 11) + 20;
        const sx = s.x - sw / 2, sy = s.y + bob;
        c.fillStyle = '#cbd5e1';
        c.fillRect(s.x - 2, sy + 22, 4, 24);
        c.fillStyle = s.bg;
        c.fillRect(sx, sy, sw, 24);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.strokeRect(sx, sy, sw, 24);
        G.text(s.txt, s.x, sy + 6, { ctx: c, size: 11, align: 'center', color: s.col, shadow: false });
      }

      // 4. Boost Pads
      for (const pad of boostPads) {
        c.fillStyle = '#1e293b';
        c.fillRect(pad.x - (pad.big ? 28 : 18), ARENA_B - 6, pad.big ? 56 : 36, 8);
        if (pad.cd <= 0) {
          const pulse = 0.85 + 0.15 * Math.sin(t * 7 + pad.x);
          const r = (pad.big ? 20 : 12) * pulse;
          G.glow(c, pad.x, pad.y - 6, r * 2.5, '#fbbf24', 0.45);
          c.fillStyle = '#fbbf24';
          c.beginPath(); c.arc(pad.x, pad.y - 6, r, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fef9c3';
          c.beginPath(); c.arc(pad.x - 3, pad.y - 9, r * 0.45, 0, Math.PI * 2); c.fill();
        } else {
          // Recharge progress bar
          const pct = 1 - pad.cd / pad.maxCd;
          c.fillStyle = 'rgba(251,191,36,0.45)';
          c.fillRect(pad.x - 16, ARENA_B - 5, 32 * pct, 5);
        }
      }

      // 5. Rainbow Mario Kart ? Item Box
      if (itemBox.active) {
        const iby = itemBox.y + Math.sin(t * 4) * 10;
        const hue = (t * 160) % 360;
        G.glow(c, itemBox.x, iby, 68, `hsl(${hue}, 90%, 60%)`, 0.42);
        c.save();
        c.translate(itemBox.x, iby);
        c.rotate(Math.sin(t * 2.6) * 0.16);
        const grad = c.createLinearGradient(-28, -28, 28, 28);
        grad.addColorStop(0, `hsl(${hue}, 92%, 58%)`);
        grad.addColorStop(0.5, `hsl(${(hue + 110) % 360}, 92%, 58%)`);
        grad.addColorStop(1, `hsl(${(hue + 220) % 360}, 92%, 58%)`);
        c.fillStyle = grad;
        c.fillRect(-28, -28, 56, 56);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.strokeRect(-28, -28, 56, 56);
        G.text('?', 0, -14, { ctx: c, size: 30, align: 'center', color: '#ffffff' });
        c.restore();
      }

      // 6. Collectibles (1P Story)
      if (!twoPlayer) {
        for (const r of aerialRolls) {
          if (!r.got) G.drawRoll(c, r.x, r.y, { scale: 4, t });
        }
        if (goldenRoll.active && !goldenRoll.got) {
          G.drawRoll(c, goldenRoll.x, goldenRoll.y, { scale: 4.8, t, golden: true });
        }
        if (giftCard.active && !giftCard.got) {
          G.drawGiftCard(c, giftCard.x, giftCard.y, { scale: 4.2, t });
        }
      }

      // 7. Active Banana Peels & Homing Blue Shells
      for (const b of bananas) {
        c.save();
        c.translate(b.x, b.y);
        c.fillStyle = '#facc15';
        c.beginPath();
        c.arc(0, 0, 16, Math.PI * 1.05, Math.PI * 1.95);
        c.lineTo(19, 10); c.lineTo(6, 4); c.lineTo(0, 11); c.lineTo(-6, 4); c.lineTo(-19, 10);
        c.closePath();
        c.fill();
        c.fillStyle = '#713f12';
        c.fillRect(-3, -17, 6, 7);
        c.restore();
      }
      for (const s of shells) {
        G.glow(c, s.x, s.y, 44, '#38bdf8', 0.55);
        c.save();
        c.translate(s.x, s.y);
        c.rotate(t * 14);
        c.fillStyle = '#0284c7';
        c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#38bdf8';
        c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          c.fillRect(Math.cos(a) * 16 - 4, Math.sin(a) * 16 - 4, 8, 8);
        }
        c.restore();
      }

      // 8. Soccer/RL Ball + Speed Trail
      for (let i = 0; i < ball.trail.length; i++) {
        const pt = ball.trail[i];
        const k = i / ball.trail.length;
        c.fillStyle = ball.lastTouch === 'p1' ? `rgba(105,190,40,${k * 0.25})` :
                      ball.lastTouch === 'p2' ? `rgba(251,191,36,${k * 0.25})` :
                      `rgba(255,255,255,${k * 0.16})`;
        c.beginPath();
        c.arc(pt.x, pt.y, BALL_R * k * 0.85, 0, Math.PI * 2);
        c.fill();
      }
      // Ground shadow under ball
      const bShadowScale = G.clamp(1 - (ARENA_B - ball.y) / 900, 0.25, 1);
      c.fillStyle = 'rgba(0,0,0,0.34)';
      c.beginPath();
      c.ellipse(ball.x, ARENA_B + 4, BALL_R * bShadowScale, 10 * bShadowScale, 0, 0, Math.PI * 2);
      c.fill();

      // Ball body
      c.save();
      c.translate(ball.x, ball.y);
      c.rotate(ball.rot);
      G.glow(c, 0, 0, BALL_R * 1.8, ball.lastTouch === 'p1' ? '#69be28' : ball.lastTouch === 'p2' ? '#fbbf24' : '#38bdf8', 0.28);
      const bg = c.createRadialGradient(-10, -10, 4, 0, 0, BALL_R);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.65, '#cbd5e1');
      bg.addColorStop(1, '#475569');
      c.fillStyle = bg;
      c.beginPath(); c.arc(0, 0, BALL_R, 0, Math.PI * 2); c.fill();
      // Rocket League metallic hex panels
      c.strokeStyle = '#1e293b';
      c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, BALL_R - 2, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#0f172a';
      c.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        const px = Math.cos(a) * 14, py = Math.sin(a) * 14;
        if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      // Glowing seam ring
      c.strokeStyle = ball.lastTouch === 'p1' ? '#69be28' : ball.lastTouch === 'p2' ? '#fbbf24' : '#38bdf8';
      c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.stroke();
      c.restore();

      // 9. Octane Cars
      drawOctaneCar(c, p1, t);
      drawOctaneCar(c, p2, t);

      // 10. Descending Final Card Piece (1P Story Victory)
      if (cardPiece && !cardPiece.collected) {
        const py = cardPiece.y + Math.sin(t * 4) * 10;
        G.glow(c, cardPiece.x, py, 120, '#ffd23f', 0.5 + 0.15 * Math.sin(t * 6));
        c.save();
        c.translate(cardPiece.x, py);
        c.rotate(Math.sin(t * 2.5) * 0.14);
        c.fillStyle = '#c0392b';
        c.fillRect(-34, -44, 68, 88);
        c.fillStyle = '#ffd23f';
        c.fillRect(-34, -8, 68, 16);
        c.fillRect(-8, -44, 16, 88);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 4;
        c.strokeRect(-34, -44, 68, 88);
        c.restore();
        G.text('FINAL CARD PIECE!', cardPiece.x, py - 78, { ctx: c, size: 18, align: 'center', color: '#ffd23f' });
      }

      // 11. Shockwaves, Particles & Falling Snow
      for (const sw of shockwaves) {
        c.save();
        c.globalAlpha = G.clamp(sw.alpha, 0, 1);
        c.strokeStyle = sw.color;
        c.lineWidth = 10;
        c.beginPath();
        c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
      parts.draw(c);

      c.fillStyle = '#ffffff';
      for (const f of snow) {
        c.globalAlpha = f.s > 4 ? 0.8 : 0.45;
        c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s));
      }
      c.globalAlpha = 1;

      // 12. Sidepiece Speech Bubble (1P)
      if (!twoPlayer && speech.t > 0 && speech.text) {
        const sp = speech.who === 'p1' ? p1 : p2;
        G.drawSpeech(c, sp.x, sp.y - 44, speech.text, { size: 15, maxWidth: 380 });
      }
    }

    // ------------------------------------------------------- HD ROCKET LEAGUE UI
    function drawBoostGauge(c, cx, cy, car, label, accent, actionKey) {
      const r = 56;
      c.save();
      c.fillStyle = 'rgba(8, 14, 30, 0.82)';
      c.beginPath(); c.arc(cx, cy, r + 8, 0, Math.PI * 2); c.fill();

      // Track ring
      c.strokeStyle = 'rgba(255,255,255,0.16)';
      c.lineWidth = 12;
      c.beginPath(); c.arc(cx, cy, r - 6, Math.PI * 0.75, Math.PI * 2.25); c.stroke();

      // Boost fill arc
      const pct = G.clamp(car.boost / 100, 0, 1);
      const col = car.turboT > 0 ? '#38bdf8' : accent;
      if (pct > 0.01) {
        c.strokeStyle = col;
        c.lineWidth = 12;
        c.beginPath();
        c.arc(cx, cy, r - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * pct);
        c.stroke();
      }

      G.text(String(Math.round(car.boost)), cx, cy - 16, { ctx: c, size: 24, align: 'center', color: '#ffffff' });
      G.text('BOOST', cx, cy + 16, { ctx: c, size: 10, align: 'center', color: col });
      G.text(label, cx, cy + 36, { ctx: c, size: 10, align: 'center', color: '#cbd5e1' });
      c.restore();

      // Held item slot next to gauge
      const ix = cx > W / 2 ? cx - 106 : cx + 106;
      const iy = cy + 6;
      c.fillStyle = 'rgba(8, 14, 30, 0.78)';
      c.fillRect(ix - 34, iy - 34, 68, 68);
      c.strokeStyle = car.item ? '#ffe066' : 'rgba(255,255,255,0.22)';
      c.lineWidth = 3;
      c.strokeRect(ix - 34, iy - 34, 68, 68);
      if (car.item) {
        drawItemBadge(c, ix, iy, car.item, t, 0.92);
        G.text(actionKey, ix, iy + 38, { ctx: c, size: 10, align: 'center', color: '#ffe066' });
      } else {
        G.text('ITEM', ix, iy - 6, { ctx: c, size: 10, align: 'center', color: 'rgba(255,255,255,0.35)', shadow: false });
      }
    }

    function drawUI(c) {
      // ---- Top-Center HD Rocket League Broadcast Scoreboard
      const sbW = 740, sbH = 82, sbX = (W - sbW) / 2, sbY = 14;
      c.fillStyle = 'rgba(6, 12, 28, 0.88)';
      c.fillRect(sbX, sbY, sbW, sbH);
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 3;
      c.strokeRect(sbX, sbY, sbW, sbH);

      // Left team wing (Ryan #11 - Seahawks Navy + Action Green)
      c.fillStyle = '#002244';
      c.fillRect(sbX + 3, sbY + 3, 275, sbH - 6);
      c.fillStyle = '#69be28';
      c.fillRect(sbX + 3, sbY + 3, 10, sbH - 6);
      G.text(twoPlayer ? 'P1 RYAN' : 'RYAN #11', sbX + 26, sbY + 30, { ctx: c, size: 20, color: '#69be28' });
      G.text(String(score1), sbX + 242, sbY + 20, { ctx: c, size: 42, align: 'center', color: '#ffffff' });

      // Right team wing (Sidepiece / P2 - Orange + Gold)
      c.fillStyle = '#9a3412';
      c.fillRect(sbX + sbW - 278, sbY + 3, 275, sbH - 6);
      c.fillStyle = '#fbbf24';
      c.fillRect(sbX + sbW - 13, sbY + 3, 10, sbH - 6);
      G.text(String(score2), sbX + sbW - 242, sbY + 20, { ctx: c, size: 42, align: 'center', color: '#ffffff' });
      G.text(twoPlayer ? 'P2' : 'SIDEPIECE', sbX + sbW - 26, sbY + 30, { ctx: c, size: 20, align: 'right', color: '#fde68a' });

      // Center Clock
      const timeStr = overtime ? ('+' + G.fmtTime(otClock)) : G.fmtTime(Math.ceil(clock));
      G.text(timeStr, W / 2, sbY + 14, {
        ctx: c, size: 30, align: 'center', color: overtime ? '#fbbf24' : (clock < 15 ? '#f87171' : '#ffffff')
      });
      G.text(overtime ? 'OVERTIME' : ('FIRST TO ' + targetGoals), W / 2, sbY + 54, {
        ctx: c, size: 12, align: 'center', color: overtime ? '#f87171' : '#94a3b8'
      });

      // ---- Top-Left Collectibles (1P Story Mode)
      if (!twoPlayer) {
        c.fillStyle = 'rgba(6, 12, 28, 0.72)';
        c.fillRect(18, 18, 320, 56);
        c.strokeStyle = 'rgba(255,255,255,0.16)';
        c.lineWidth = 2;
        c.strokeRect(18, 18, 320, 56);
        G.drawRoll(c, 52, 46, { scale: 3.6 });
        G.text('x ' + (G.state.rolls + G.world.rolls), 84, 34, { ctx: c, size: 20, color: '#ffe9b0' });
        if (G.world.golden) G.drawRoll(c, 224, 46, { scale: 2.8, golden: true });
        if (G.world.giftCards > 0) G.drawGiftCard(c, 290, 46, { scale: 2.8 });
      }

      // ---- Top-Right Mode / Difficulty Badge
      if (twoPlayer) {
        G.text('2P COUCH VERSUS', W - 24, 24, { ctx: c, size: 16, align: 'right', color: '#38bdf8' });
        G.text(G.connectedPads >= 2 ? '2 CONTROLLERS' : 'P1 WASD • P2 IJKL', W - 24, 48, { ctx: c, size: 11, align: 'right', color: '#94a3b8' });
      } else {
        G.text(diff.label.toUpperCase(), W - 24, 24, { ctx: c, size: 16, align: 'right', color: diff.color });
        const modeTag = G.inputMode === 'switch' ? 'SWITCH PRO' : G.inputMode === 'gamepad' ? 'CONTROLLER' : G.inputMode === 'touch' ? 'TOUCH' : '';
        if (modeTag) G.text(modeTag, W - 24, 48, { ctx: c, size: 11, align: 'right', color: '#94a3b8' });
      }

      // ---- Circular Boost Gauges
      drawBoostGauge(c, W - 94, H - 82, p1, 'RYAN #11', '#69be28', G.btn('action'));
      if (twoPlayer) {
        drawBoostGauge(c, 94, H - 82, p2, 'P2', '#fbbf24', G.connectedPads >= 2 ? 'Y / X' : 'O');
      }

      // ---- Bottom Controls Hint Strip (replaced by Kid Guide pill in kidMode)
      if (kidMode) {
        if (phase === 'win_celebrate' && cardPiece && !cardPiece.collected) {
          G.drawKidGuide(
            c,
            'Drive into the glowing Card Piece to win!',
            cardPiece.x,
            cardPiece.y,
            0,
            0
          );
        } else if (phase === 'play' || phase === 'kickoff') {
          const dribbling = G.dist(p1.x, p1.y, ball.x, ball.y) <= 220;
          const tgtX = dribbling ? ARENA_R - 20 : ball.x;
          const tgtY = dribbling ? (GOAL_TOP + ARENA_B) / 2 - 40 : ball.y - 12;
          G.drawKidGuide(
            c,
            'Drive into the ball -> push it into the ORANGE goal on the right!',
            tgtX,
            tgtY,
            0,
            0
          );
        }
      } else {
        const hint = twoPlayer
          ? 'P1: ' + G.btn('move') + ' Drive • ' + G.btn('jump') + ' Jump/Flip • ' + G.btn('dash') + ' Boost • ' + G.btn('action') + ' Item   |   P2: Pad 2 or IJKL / U / P / O'
          : G.btn('move') + ' Drive & Aerial Aim   •   ' + G.btn('jump') + ' Jump / Power-Flip   •   ' + G.btn('dash') + ' Boost   •   ' + G.btn('action') + ' Item';
        G.text(hint, W / 2, H - 24, { ctx: c, size: 12, align: 'center', color: 'rgba(255,255,255,0.62)' });
      }

      // ---- Kickoff 3-2-1 Countdown
      if (phase === 'kickoff') {
        const cnt = Math.ceil(phaseT / 0.72);
        const txt = cnt >= 1 ? String(Math.min(3, cnt)) : 'GO!';
        const col = cnt >= 1 ? '#ffd23f' : '#69be28';
        G.glow(c, W / 2, H / 2 - 40, 180, col, 0.35);
        G.text(txt, W / 2, H / 2 - 90, { ctx: c, size: 110, align: 'center', color: col });
      }

      // ---- Goal / Win Celebration Banner
      if (phase === 'goal' || phase === 'win_celebrate' || phase === 'lose_reset') {
        c.fillStyle = 'rgba(4, 10, 24, 0.72)';
        c.fillRect(0, 310, W, 156);
        c.fillStyle = bannerCol;
        c.fillRect(0, 310, W, 6);
        c.fillRect(0, 460, W, 6);
        G.text(bannerText, W / 2, 336, { ctx: c, size: bannerText.length > 24 ? 38 : 48, align: 'center', color: bannerCol });
        G.text(bannerSub, W / 2, 404, { ctx: c, size: 22, align: 'center', color: '#ffffff' });
      }

      // ---- 2P Pause Overlay
      if (twoPlayer && versusPaused) {
        c.fillStyle = 'rgba(0,0,0,0.78)';
        c.fillRect(0, 0, W, H);
        G.text('2P VERSUS PAUSED', W / 2, 220, { ctx: c, size: 46, align: 'center', color: '#ffd23f' });
        const items = ['Resume', 'Rematch', 'Sound: ' + (G.audio.muted ? 'OFF' : 'ON'), 'Quit to Title'];
        items.forEach((it, idx) => {
          const on = idx === pauseSel;
          G.text((on ? '▶ ' : '  ') + it, W / 2, 370 + idx * 64, {
            ctx: c, size: 28, align: 'center', color: on ? '#ffe066' : '#cbd5e1'
          });
        });
      }

      // ---- 2P Post-Match Overlay
      if (twoPlayer && phase === 'vs_end') {
        c.fillStyle = 'rgba(4, 10, 24, 0.80)';
        c.fillRect(0, 0, W, H);
        G.glow(c, W / 2, 310, 320, bannerCol, 0.25);
        G.text(bannerText, W / 2, 250, { ctx: c, size: 54, align: 'center', color: bannerCol });
        G.text(bannerSub, W / 2, 340, { ctx: c, size: 28, align: 'center', color: '#ffffff' });
        const opts = ['Rematch', 'Back to Title'];
        opts.forEach((it, idx) => {
          const on = idx === endSel;
          G.text((on ? '▶ ' : '  ') + it, W / 2, 470 + idx * 72, {
            ctx: c, size: 32, align: 'center', color: on ? '#ffe066' : '#cbd5e1'
          });
        });
      }
    }

    // ------------------------------------------------------- DEBUG HOOKS
    G.debug = {
      forceGoal(who = 'p1') {
        phase = 'play';
        triggerGoal(who);
      },
      setScore(s1, s2) {
        score1 = Number(s1) || 0;
        score2 = Number(s2) || 0;
      },
      giveShell(who = 'p1') {
        const car = who === 'p2' ? p2 : p1;
        car.item = 'shell';
      },
      spawnItem() {
        itemBox.active = true;
        itemBox.timer = 0;
      },
      state() {
        return {
          twoPlayer,
          phase,
          score1,
          score2,
          targetGoals,
          clock: Math.round(clock * 10) / 10,
          overtime,
          p1: { x: Math.round(p1.x), y: Math.round(p1.y), boost: Math.round(p1.boost), item: p1.item, turboT: p1.turboT },
          p2: { x: Math.round(p2.x), y: Math.round(p2.y), boost: Math.round(p2.boost), item: p2.item, spinoutT: p2.spinoutT },
          ball: { x: Math.round(ball.x), y: Math.round(ball.y) },
          itemBox: { active: itemBox.active },
          rollsCollected: aerialRolls.filter((r) => r.got).length,
          goldenSpawned: goldenRoll.active,
          goldenCollected: goldenRoll.got,
          giftCardCollected: giftCard.got,
          cardPiece: cardPiece ? { y: Math.round(cardPiece.y), collected: cardPiece.collected } : null
        };
      }
    };

    return {
      enter() { G.music.play('showdown', { restart: true }); },
      exit() { G.music.stop(); },
      update,
      draw,
      drawUI
    };
  }

  // ------------------------------------------------------- REGISTER WORLD 5 & 2P VERSUS
  G.registerWorld({
    index: 4,
    id: 'showdown',
    name: 'Sidepiece Showdown',
    subtitle: "Ryan #11 vs. Sidepiece. Winner buys Domino's!",
    color: '#002244',
    hud: false,
    controls: () => [
      G.btn('move') + ' — Drive & 360° Aerial Pitch',
      G.btn('jump') + ' — Jump / Double-Jump Power-Flip',
      G.btn('dash') + ' — Rocket Boost (grab glowing pads!)',
      G.btn('action') + " — Use Item Box (Blue Shell / Banana / Domino's Turbo)"
    ],
    create: () => createShowdown({ twoPlayer: false })
  });

  G.registerVersus2P(() => createShowdown({ twoPlayer: true }));
})();
