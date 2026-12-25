// =====================================================================
//  ROLLS & RECKONING HD (v2) — 1080p Menus, Story, Flow, 2P Versus
// =====================================================================
(function () {
  const W = G.W, H = G.H;
  const CFG = G.CONFIG;
  const I = G.input;

  function makeSnow(n = 180) { return Array.from({ length: n }, () => ({ x: G.rand(0, W), y: G.rand(0, H), s: G.rand(2, 6), v: G.rand(35, 110), w: G.rand(0, 6) })); }
  function updSnow(snow, dt) { for (const f of snow) { f.y += f.v * dt; f.x += Math.sin(G.time + f.w) * 18 * dt; if (f.y > H) { f.y = -8; f.x = G.rand(0, W); } } }
  function drawSnow(c, snow) { c.fillStyle = '#fff'; for (const f of snow) { c.globalAlpha = f.s > 4 ? 0.9 : 0.6; c.fillRect(Math.round(f.x), Math.round(f.y), Math.ceil(f.s), Math.ceil(f.s)); } c.globalAlpha = 1; }
  function nightSky(c, top = '#080c28', bot = '#262b66') {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  G.ui = { makeSnow, updSnow, drawSnow, nightSky };

  function menuList(c, items, sel, x, y, o = {}) {
    items.forEach((it, i) => {
      const on = i === sel; const size = o.size || 28;
      if (on) {
        const w = G.measure(it, size) + 90;
        c.fillStyle = 'rgba(255,224,102,0.14)'; c.fillRect(x - w / 2, y + i * (size + 26) - 8, w, size + 16);
      }
      G.text((on ? '\u25B6 ' : '  ') + it, x, y + i * (size + 26), { size, align: o.align || 'center', color: on ? '#ffe066' : '#c8cde8' });
    });
  }

  // ======================================================= TITLE
  function TitleScene() {
    const snow = makeSnow(); let sel = 0; let t = 0;
    const save = G.loadSave();
    const items = () => {
      const a = ['New Game'];
      if (save && !save.beaten && save.worldIndex > 0) a.unshift('Continue');
      a.push('2P Rocket League');
      if (save && save.beaten) a.push('World Select');
      a.push('Sound: ' + (G.audio.muted ? 'OFF' : 'ON'));
      return a;
    };
    return {
      enter() { G.music.play('title'); },
      update(dt) {
        t += dt; updSnow(snow, dt);
        const it = items();
        if (I.pressed('up')) { sel = (sel + it.length - 1) % it.length; G.sfx('select'); }
        if (I.pressed('down')) { sel = (sel + 1) % it.length; G.sfx('select'); }
        if (I.pressed('confirm')) {
          const ch = it[sel];
          if (ch.startsWith('Sound')) { G.audio.toggleMute(); G.sfx('confirm'); return; }
          G.sfx('confirm');
          if (ch === 'New Game') G.fade(() => G.setScene(DifficultyScene()));
          if (ch === 'Continue') { G.state = save; G.fade(() => G.flow.startWorld(G.state.worldIndex)); }
          if (ch === '2P Rocket League') G.fade(() => G.flow.startVersus2P());
          if (ch === 'World Select') { G.state = save; G.fade(() => G.setScene(WorldSelectScene())); }
        }
      },
      draw(c) {
        nightSky(c);
        G.drawSpaceSky(c, t, { ox: 1220, oy: 250, scale: 1.15 });
        // Aurora ribbon
        c.save(); c.globalAlpha = 0.14;
        const ag = c.createLinearGradient(0, 120, W, 380);
        ag.addColorStop(0, '#38bdf8'); ag.addColorStop(0.5, '#34d399'); ag.addColorStop(1, '#a855f7');
        c.fillStyle = ag;
        c.beginPath(); c.moveTo(0, 220);
        for (let x = 0; x <= W; x += 80) c.lineTo(x, 220 + Math.sin(x * 0.004 + t * 0.7) * 50);
        c.lineTo(W, 380); c.lineTo(0, 380); c.closePath(); c.fill(); c.restore();

        // Moon with soft halo
        G.glow(c, 1640, 180, 180, '#fff7cc', 0.25);
        c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(1640, 180, 74, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0d1234'; c.beginPath(); c.arc(1672, 162, 66, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 90; i++) {
          const sx = (i * 211) % W, sy = (i * 113) % 520;
          c.fillStyle = Math.sin(t * 2 + i) > 0.55 ? '#fff' : '#8890c0';
          c.fillRect(sx, sy, i % 3 === 0 ? 4 : 3, i % 3 === 0 ? 4 : 3);
        }
        // Distant mountains
        c.fillStyle = '#181e48';
        c.beginPath(); c.moveTo(0, 880); c.lineTo(320, 620); c.lineTo(640, 820); c.lineTo(1060, 560); c.lineTo(1480, 800); c.lineTo(1920, 610); c.lineTo(1920, 880); c.closePath(); c.fill();
        // Snowy ground
        c.fillStyle = '#dfe8ff'; c.fillRect(0, 880, W, 200);
        c.fillStyle = '#b8c6ee'; c.fillRect(0, 880, W, 12);
        // Decorated Christmas tree
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#1a5c32' : '#1f6e3c'; c.fillRect(300 - (95 - i * 14), 560 + i * 50, (95 - i * 14) * 2, 56); }
        c.fillStyle = '#5a3a1e'; c.fillRect(282, 860, 36, 24);
        G.glow(c, 300, 545, 70, '#ffe066', 0.45);
        c.fillStyle = '#ffe066'; c.fillRect(286, 530, 28, 28);
        [[255, 640, '#e84a5f'], [335, 690, '#5fb8e8'], [275, 760, '#ffe066'], [350, 800, '#e84a5f'], [240, 815, '#5fb8e8']].forEach(([x, y, col]) => {
          const lit = Math.sin(t * 3 + x) > 0;
          if (lit) G.glow(c, x + 6, y + 6, 26, col, 0.35);
          c.fillStyle = lit ? col : '#fff'; c.fillRect(x, y, 12, 12);
        });
        // Ryan, Circe, Aspen, Roll & Pizza
        G.drawRyan(c, 1520, 884, { scale: 6, t, state: 'idle', facing: -1 });
        G.drawCat(c, 1400, 884, { who: 'circe', pose: 'sit', scale: 6, t });
        G.drawCat(c, 1660, 884, { who: 'aspen', pose: 'sit', scale: 6, t: t + 1.7, facing: -1 });
        G.drawRoll(c, 1270, 850, { scale: 4.5, t });
        G.drawPizza(c, 1180, 854, { scale: 4, t: t + 1 });
        drawSnow(c, snow);
        // Title
        const ty = 120 + Math.sin(t * 1.5) * 8;
        G.glow(c, W / 2, ty + 60, 360, '#ffd23f', 0.14);
        G.text('ROLLS', W / 2, ty, { size: 88, align: 'center', color: '#ffd23f', shadowColor: '#7a3b00' });
        G.text('& RECKONING HD', W / 2, ty + 108, { size: 54, align: 'center', color: '#ffffff', shadowColor: '#2a2f6b' });
        G.text('A 1080p Christmas quest for ' + CFG.playerName + '  (TV, Controller & Phone)', W / 2, ty + 186, { size: 18, align: 'center', color: '#c8cde8' });
        menuList(c, items(), sel, W / 2, 430, { size: 28 });

        const padMsg = G.connectedPads > 0
          ? (G.connectedPads + ' Controller' + (G.connectedPads > 1 ? 's' : '') + ' Connected — ' + G.btn('move') + ' Move  ' + G.btn('confirm') + ' Select  ' + G.btn('pause') + ' Pause')
          : (G.btn('move') + ' Move   ' + G.btn('jump') + ' Jump   ' + G.btn('action') + ' Action   ' + G.btn('dash') + ' Dash   ' + G.btn('pause') + ' Pause');
        G.text(padMsg, W / 2, 1024, { size: 16, align: 'center', color: '#9aa4d4' });
      }
    };
  }

  // ======================================================= DIFFICULTY (5 tiers incl. Super Easy)
  const DIFF_INFO = [
    ['supereasy', ['Made for 6-year-olds!', 'Super slow &', 'forgiving.', 'Hard to lose.', 'Skip anytime!']],
    ['easy',      ['Relaxed and fun.', 'Lots of checkpoints,', 'extra health.', 'Skip after', '3 deaths.']],
    ['normal',    ['Genuinely', 'challenging.', 'The way it was', 'meant to be', 'played.']],
    ['hard',      ['For a real gamer.', 'Fewer checkpoints,', 'faster, smarter', 'enemies & bosses.']],
    ['steel',     ['Brutal.', 'Die once and the', 'WHOLE WORLD', 'restarts.', 'Good luck.']]
  ];
  function DifficultyScene() {
    let sel = 2; const snow = makeSnow(90); let t = 0;
    return {
      update(dt) {
        t += dt; updSnow(snow, dt);
        if (I.pressed('left')) { sel = (sel + 4) % 5; G.sfx('select'); }
        if (I.pressed('right')) { sel = (sel + 1) % 5; G.sfx('select'); }
        if (I.pressed('back')) { G.sfx('back'); G.fade(() => G.setScene(TitleScene())); return; }
        if (I.pressed('confirm')) {
          G.sfx('confirm'); G.state = G.newState(DIFF_INFO[sel][0]); G.save();
          G.fade(() => G.setScene(StoryScene()));
        }
      },
      draw(c) {
        nightSky(c); drawSnow(c, snow);
        G.text('CHOOSE YOUR DIFFICULTY', W / 2, 95, { size: 42, align: 'center', color: '#ffffff' });
        const cw = 344, gap = 24, startX = Math.round((W - (cw * 5 + gap * 4)) / 2);
        DIFF_INFO.forEach(([id, lines], i) => {
          const d = G.DIFFS[id]; const x = startX + i * (cw + gap), y = 230, h = 600; const on = i === sel;
          const yy = y - (on ? 18 : 0);
          c.fillStyle = on ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.38)'; c.fillRect(x, yy, cw, h);
          c.fillStyle = d.color; c.fillRect(x, yy, cw, 12);
          if (on) { G.glow(c, x + cw / 2, yy + h / 2, 220, d.color, 0.14); c.strokeStyle = d.color; c.lineWidth = 6; c.strokeRect(x, yy, cw, h); }
          G.text(d.label.toUpperCase(), x + cw / 2, yy + 52, { size: d.label.length > 8 ? 22 : 28, align: 'center', color: d.color });
          lines.forEach((l, j) => G.text(l, x + cw / 2, yy + 165 + j * 46, { size: 16, align: 'center', color: '#e4e8fa' }));
        });
        G.text(G.btn('move') + ' Choose    ' + G.btn('confirm') + ' Select    ' + G.btn('back') + ' Back', W / 2, 930, { size: 18, align: 'center', color: '#9aa4d4' });
      }
    };
  }

  // ======================================================= STORY INTRO
  function StoryScene() {
    const panels = [
      'Christmas Eve. The house is quiet. Everyone is asleep...',
      '...everyone except Circe and Aspen.',
      "On the table sits Dad's Christmas card for " + CFG.playerName + " — and a Domino's gift card!",
      'CRASH! The cats knock it flying. The card tears into FIVE glowing pieces...',
      '...that tumble into five bigger, wilder worlds.',
      CFG.playerName + ' zips up his fleece, grabs a roll for the road, and heads out to get them back.'
    ];
    let p = 0, chars = 0, t = 0; const pieces = []; const parts = new G.Particles();
    return {
      enter() { G.music.play('story'); },
      update(dt) {
        t += dt; chars += dt * 42; parts.update(dt);
        if (p === 3 && pieces.length === 0) {
          G.sfx('break'); G.shake(12, 0.35); G.rumble(200, 0.5, 0.6);
          for (let i = 0; i < 5; i++) pieces.push({ x: 960, y: 600, vx: G.rand(-520, 520), vy: G.rand(-760, -380), r: 0 });
          parts.emit(960, 600, { count: 60, color: ['#ffd23f', '#fff', '#e84a5f'], speed: 580, gravity: 780, glow: true });
        }
        for (const pc of pieces) { pc.vy += 960 * dt; pc.x += pc.vx * dt; pc.y += pc.vy * dt; pc.r += dt * 6; }
        if (I.pressed('confirm') || I.pressed('action')) {
          const full = panels[p].length;
          if (chars < full) chars = full;
          else { p++; chars = 0; G.sfx('select'); if (p >= panels.length) { G.fade(() => G.flow.startWorld(0)); p = panels.length - 1; } }
        }
        if (I.pressed('pause')) G.fade(() => G.flow.startWorld(0));
      },
      draw(c) {
        c.fillStyle = '#1a1530'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#2b2348'; c.fillRect(0, 0, W, 720);
        c.fillStyle = '#3b2a20'; c.fillRect(0, 720, W, 360);
        // Window with falling snow
        c.fillStyle = '#0b1030'; c.fillRect(1240, 150, 400, 320);
        c.fillStyle = '#5a4a3a'; c.fillRect(1230, 140, 420, 12); c.fillRect(1230, 470, 420, 12); c.fillRect(1434, 150, 12, 320);
        c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) c.fillRect(1250 + ((i * 79 + t * 40) % 380), 160 + ((i * 53 + t * 60) % 300), 4, 4);
        // Tree
        for (let i = 0; i < 6; i++) { c.fillStyle = '#1f6b3a'; c.fillRect(340 - (120 - i * 18), 300 + i * 72, (120 - i * 18) * 2, 80); }
        for (let i = 0; i < 18; i++) {
          const lx = 240 + (i * 67) % 200, ly = 340 + (i * 97) % 360;
          const col = ['#e84a5f', '#ffd23f', '#5fb8e8'][i % 3];
          if (Math.sin(t * 3 + i) > 0) G.glow(c, lx + 6, ly + 6, 24, col, 0.35);
          c.fillStyle = Math.sin(t * 3 + i) > 0 ? col : '#fff'; c.fillRect(lx, ly, 12, 12);
        }
        G.glow(c, 340, 284, 60, '#ffd23f', 0.4);
        c.fillStyle = '#ffd23f'; c.fillRect(324, 268, 32, 32);
        // Table
        c.fillStyle = '#6b4a2b'; c.fillRect(760, 660, 400, 28); c.fillRect(790, 688, 24, 120); c.fillRect(1106, 688, 24, 120);
        if (p < 3) { c.fillStyle = '#c0392b'; c.fillRect(910, 600, 100, 60); c.fillStyle = '#ffd23f'; c.fillRect(952, 600, 16, 60); }
        // Cats
        if (p === 0) { G.drawCat(c, 600, 840, { who: 'circe', pose: 'sleep', t, scale: 6 }); G.drawCat(c, 1360, 840, { who: 'aspen', pose: 'sleep', t: t + 1, scale: 6 }); }
        else if (p < 3) { G.drawCat(c, 840, 660, { who: 'circe', pose: 'sit', t, scale: 6 }); G.drawCat(c, 1090, 660, { who: 'aspen', pose: 'sit', t, scale: 6, facing: -1 }); }
        else { G.drawCat(c, 600, 840, { who: 'circe', pose: 'sit', t, scale: 6 }); G.drawCat(c, 1380, 840, { who: 'aspen', pose: 'sit', t, scale: 6, facing: -1 }); }
        for (const pc of pieces) {
          c.save(); c.translate(pc.x, pc.y); c.rotate(pc.r);
          G.glow(c, 0, 0, 50, '#ffd23f', 0.5);
          c.fillStyle = '#c0392b'; c.fillRect(-18, -24, 36, 48); c.restore();
        }
        if (p === 5) G.drawRyan(c, 960, 860, { scale: 6, t, state: 'idle' });
        parts.draw(c);
        c.fillStyle = 'rgba(0,0,0,0.82)'; c.fillRect(80, 875, W - 160, 165);
        c.strokeStyle = 'rgba(255,210,63,0.35)'; c.lineWidth = 3; c.strokeRect(80, 875, W - 160, 165);
        const txt = panels[p].slice(0, Math.floor(chars));
        G.wrapText(txt, W - 240, 24).forEach((l, i) => G.text(l, 120, 908 + i * 42, { size: 24 }));
        G.text(G.btn('confirm') + ' \u25B6   (' + G.btn('pause') + ' skip)', W - 120, 1004, { size: 15, align: 'right', color: '#8890c0' });
      }
    };
  }

  // ======================================================= WORLD INTRO CARD
  function WorldIntroScene(i) {
    const def = G.worlds[i]; let t = 0;
    return {
      update(dt) {
        t += dt;
        if (t > 0.4 && I.pressed('confirm')) { G.sfx('confirm'); G.fade(() => G.flow.enterWorld(i)); }
        if (I.pressed('back')) G.fade(() => G.setScene(TitleScene()));
      },
      draw(c) {
        c.fillStyle = (def && def.color) || '#101020'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(0,0,0,0.38)'; c.fillRect(0, 0, W, H);
        G.text(i < 5 ? ('WORLD ' + (i + 1) + ' / 5') : 'BONUS FINALE — SKI HOME!', W / 2, 115, { size: 26, align: 'center', color: '#ffd23f' });
        G.text(def ? def.name.toUpperCase() : 'WORLD ' + (i + 1), W / 2, 190, { size: 60, align: 'center' });
        if (def && def.subtitle) G.text(def.subtitle, W / 2, 285, { size: 22, align: 'center', color: '#c8cde8' });
        G.text('CONTROLS (' + G.inputMode.toUpperCase() + ')', W / 2, 410, { size: 22, align: 'center', color: '#ffd23f' });
        const ctrls = typeof (def && def.controls) === 'function' ? def.controls() : ((def && def.controls) || []);
        ctrls.forEach((l, j) => G.text(l, W / 2, 470 + j * 50, { size: 20, align: 'center', color: '#ffffff' }));
        if (Math.floor(t * 2) % 2 === 0) G.text('Press ' + G.btn('confirm') + ' to begin', W / 2, 945, { size: 24, align: 'center', color: '#ffe066' });
        for (let k = 0; k < 5; k++) { c.fillStyle = k < i ? '#c0392b' : 'rgba(255,255,255,0.15)'; c.fillRect(W / 2 - 150 + k * 62, 865, 52, 36); }
      }
    };
  }

  // ======================================================= WORLD WRAPPER
  function WorldRunScene(i) {
    const def = G.worlds[i]; let inner = null;
    return {
      enter() { if (G.setTouchLayout) G.setTouchLayout(def && def.id); inner = def.create(); if (inner.enter) inner.enter(); },
      exit() { if (G.setTouchLayout) G.setTouchLayout(null); if (inner && inner.exit) inner.exit(); },
      update(dt) {
        if (I.pressed('pause')) { G.sfx('pause'); G.overlay = PauseOverlay(i); return; }
        G.world.time += dt; G.state.elapsed += dt;
        inner.update(dt);
      },
      draw(c) { inner.draw(c); },
      drawUI(c) { if (inner.drawUI) inner.drawUI(c); if (def.hud !== false) G.drawHUD(c); }
    };
  }

  function placeholderWorld(i) {
    return { index: i, id: 'todo' + i, name: 'World ' + (i + 1), subtitle: 'Under construction', controls: () => [G.btn('confirm') + ': finish world'],
      create: () => ({ update() { if (I.pressed('confirm')) G.completeWorld(); }, draw(c) { c.fillStyle = '#222'; c.fillRect(0, 0, W, H); G.text('Under construction - press ' + G.btn('confirm'), W / 2, H / 2, { size: 26, align: 'center' }); } }) };
  }

  // ======================================================= PAUSE
  function PauseOverlay(i) {
    let sel = 0;
    const items = () => { const a = ['Resume', 'Restart World']; if (G.canSkip()) a.push('Skip World'); a.push('Sound: ' + (G.audio.muted ? 'OFF' : 'ON')); a.push('Quit to Title'); return a; };
    return {
      update() {
        const it = items();
        if (I.pressed('pause') || I.pressed('back')) { G.overlay = null; return; }
        if (I.pressed('up')) { sel = (sel + it.length - 1) % it.length; G.sfx('select'); }
        if (I.pressed('down')) { sel = (sel + 1) % it.length; G.sfx('select'); }
        if (I.pressed('confirm') || I.pressed('action')) {
          const ch = it[sel]; G.sfx('confirm');
          if (ch === 'Resume') G.overlay = null;
          else if (ch === 'Restart World') G.flow.restartWorld();
          else if (ch === 'Skip World') { G.overlay = null; G.flow.completeWorld(true); }
          else if (ch.startsWith('Sound')) G.audio.toggleMute();
          else if (ch === 'Quit to Title') { G.save(); G.fade(() => G.setScene(TitleScene())); }
          I.consume();
        }
      },
      draw(c) {
        c.fillStyle = 'rgba(0,0,0,0.74)'; c.fillRect(0, 0, W, H);
        G.text('PAUSED', W / 2, 210, { size: 54, align: 'center', color: '#ffd23f' });
        menuList(c, items(), sel, W / 2, 360, { size: 28 });
        const def = G.worlds[i];
        const ctrls = typeof (def && def.controls) === 'function' ? def.controls() : ((def && def.controls) || []);
        ctrls.forEach((l, j) => G.text(l, W / 2, 790 + j * 36, { size: 16, align: 'center', color: '#9aa4d4' }));
      }
    };
  }

  // ======================================================= PIECE RECOVERED
  function PieceScene(i, skipped) {
    let t = 0; const parts = new G.Particles();
    return {
      enter() { G.music.stop(); G.sfx('piece'); },
      update(dt) {
        t += dt; parts.update(dt);
        if (Math.random() < 0.35) parts.emit(G.rand(0, W), -20, { count: 1, color: ['#ffd23f', '#e84a5f', '#5fb8e8', '#6fd36f'], speed: 120, angle: Math.PI / 2, spread: 0.6, gravity: 110, life: 6, size: 10, shrink: false });
        if (t > 1 && I.pressed('confirm')) { G.sfx('confirm'); G.fade(() => (i + 1 < 6 ? G.flow.startWorld(i + 1) : G.flow.startCard())); }
      },
      draw(c) {
        nightSky(c, '#1a0b2e', '#3b1f5c'); parts.draw(c);
        G.text(skipped ? 'WORLD SKIPPED' : 'CARD PIECE RECOVERED!', W / 2, 110, { size: 46, align: 'center', color: '#ffd23f' });
        const cx = W / 2 - 300, cy = 230;
        for (let k = 0; k < 5; k++) {
          const got = k <= i; const pop = k === i ? Math.max(0, 1 - t * 2) * 60 : 0;
          c.fillStyle = got ? '#c0392b' : 'rgba(255,255,255,0.1)'; c.fillRect(cx + k * 120, cy - pop, 116, 310);
          if (got) { c.fillStyle = '#ffd23f'; c.fillRect(cx + k * 120, cy + 140 - pop, 116, 20); }
        }
        G.text((i + 1) + ' / 5', W / 2, 580, { size: 32, align: 'center' });
        const w = G.world;
        const lines = ['Rolls found: ' + w.rolls, 'Golden roll: ' + (w.golden ? 'YES!' : 'not found'), 'Deaths: ' + w.deaths, 'Time: ' + fmtTime(w.time)];
        lines.forEach((l, j) => G.text(l, W / 2, 665 + j * 50, { size: 22, align: 'center', color: '#e0e4f8' }));
        if (t > 1 && Math.floor(t * 2) % 2 === 0) G.text(i < 4 ? 'Press ' + G.btn('confirm') + ' for the next world' : (i === 4 ? 'Press ' + G.btn('confirm') + ' for the Ski Run Home!' : 'Press ' + G.btn('confirm') + ' to open your card...'), W / 2, 960, { size: 24, align: 'center', color: '#ffe066' });
      }
    };
  }
  function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  G.fmtTime = fmtTime;

  // ======================================================= WORLD SELECT
  function WorldSelectScene() {
    let sel = 0; const snow = makeSnow(90);
    const items = () => [...[0, 1, 2, 3, 4, 5].map((k) => (k < 5 ? (k + 1) + '. ' : 'Bonus: ') + (G.worlds[k] ? G.worlds[k].name : '?')), '2P Rocket League', 'The Christmas Card', 'Back'];
    return {
      update(dt) {
        updSnow(snow, dt); const it = items();
        if (I.pressed('up')) { sel = (sel + it.length - 1) % it.length; G.sfx('select'); }
        if (I.pressed('down')) { sel = (sel + 1) % it.length; G.sfx('select'); }
        if (I.pressed('back')) G.fade(() => G.setScene(TitleScene()));
        if (I.pressed('confirm')) {
          G.sfx('confirm');
          if (sel < 6) { G.flow.singleWorld = true; G.fade(() => G.flow.startWorld(sel)); }
          else if (sel === 6) G.fade(() => G.flow.startVersus2P());
          else if (sel === 7) G.fade(() => G.flow.startCard());
          else G.fade(() => G.setScene(TitleScene()));
        }
      },
      draw(c) { nightSky(c); drawSnow(c, snow); G.text('WORLD SELECT', W / 2, 75, { size: 44, align: 'center', color: '#ffd23f' }); menuList(c, items(), sel, W / 2, 185, { size: 24 }); }
    };
  }

  // ======================================================= FLOW
  G.flow = {
    singleWorld: false,
    startWorld(i) {
      if (!G.worlds[i]) G.worlds[i] = placeholderWorld(i);
      G.state.worldIndex = i; G.save();
      G.setScene(WorldIntroScene(i));
    },
    enterWorld(i) {
      G.world = { index: i, rolls: 0, giftCards: 0, deaths: G.world.index === i ? G.world.deaths : 0, golden: false, time: G.world.index === i ? G.world.time : 0 };
      G.overlay = null;
      G.setScene(WorldRunScene(i));
    },
    restartWorld() {
      const i = G.world.index;
      G.fade(() => { G.world.rolls = 0; G.world.giftCards = 0; G.world.golden = false; G.overlay = null; G.setScene(WorldRunScene(i)); }, 0.3);
    },
    completeWorld(skipped) {
      const i = G.world.index;
      G.state.rolls += G.world.rolls;
      G.state.giftCards = (G.state.giftCards || 0) + (G.world.giftCards || 0);
      if (G.world.golden) G.state.golden[i] = true;
      G.state.worldStats[i] = { rolls: G.world.rolls, deaths: G.world.deaths, time: G.world.time, skipped: !!skipped };
      G.state.worldIndex = i + 1; G.save();
      if (G.flow.singleWorld) { G.flow.singleWorld = false; G.fade(() => G.setScene(WorldSelectScene())); return; }
      G.fade(() => G.setScene(PieceScene(i, skipped)), 0.6, '#ffffff');
    },
    startVersus2P() {
      G.overlay = null;
      if (G.versus2PCreate) G.setScene(G.versus2PCreate());
      else { G.toast('2P Rocket League coming right up!', 2); G.setScene(TitleScene()); }
    },
    startCard() {
      G.state.beaten = true; G.save(); G.music.stop();
      if (G.cardCreate) G.setScene(G.cardCreate());
      else G.setScene({ update() { if (I.pressed('confirm')) G.fade(() => G.setScene(TitleScene())); }, draw(c) { c.fillStyle = '#300'; c.fillRect(0, 0, W, H); G.text('Merry Christmas, ' + CFG.playerName + '!', W / 2, H / 2, { size: 40, align: 'center' }); } });
    },
    toTitle() { G.fade(() => G.setScene(TitleScene())); }
  };
  G.scenes = { TitleScene, DifficultyScene, StoryScene, WorldSelectScene };

  // ======================================================= MUSIC (title + story)
  G.music.define('title', { bpm: 96, channels: [
    { wave: 'triangle', vol: 0.09, notes: 'E5 - D5 C5 D5 - E5 - G5 - E5 - D5 - - - C5 - D5 E5 G5 - A5 - G5 - E5 - D5 - - - E5 - D5 C5 D5 - E5 - G5 - A5 - C6 - B5 A5 G5 - E5 - D5 - C5 - - - - -' },
    { wave: 'square', vol: 0.035, notes: 'C4 . G4 . E4 . G4 . A3 . E4 . C4 . E4 . F3 . C4 . A3 . C4 . G3 . D4 . B3 . D4 .' },
    { wave: 'noise', vol: 0.03, notes: 'h . h . h . h h' }
  ] });
  G.music.define('story', { bpm: 72, channels: [
    { wave: 'sine', vol: 0.09, notes: 'G4 - - A4 G4 - E4 - - - - - G4 - - A4 G4 - E4 - - - - - D5 - - - D5 - B4 - - - - - C5 - - - C5 - G4 - - - - -' },
    { wave: 'triangle', vol: 0.06, notes: 'C3 - - - - - C3 - - - - - C3 - - - - - C3 - - - - - G2 - - - - - G2 - - - - - C3 - - - - - C3 - - - - -' }
  ] });

  function boot() {
    const q = new URLSearchParams(location.search);
    if (q.get('diff')) G.state = G.newState(q.get('diff'));
    if (q.get('vs')) G.flow.startVersus2P();
    else if (q.get('world')) { const i = parseInt(q.get('world')) - 1; G.world.index = -1; G.flow.startWorld(i); if (q.get('skipintro')) G.flow.enterWorld(i); }
    else if (q.get('card')) G.flow.startCard();
    else G.setScene(TitleScene());
    G.start();
  }
  const go = () => (document.fonts && document.fonts.load ? document.fonts.load('24px "Press Start 2P"').then(boot, boot) : boot());
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
