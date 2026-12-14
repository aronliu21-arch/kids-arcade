/* 泡泡彩繪牆 Giant Bubble Pop & Paint: pop bubbles to splash paint that reveals a hidden storybook scene; shoo the mischievous cloud puffs. */
(function () {
  var TV = window.TV, g = { id: 'bubbles', score: 0 }, I = {};
  g.zh = [['泡', 'ㄆㄠˋ'], ['泡', 'ㄆㄠˋ'], ['彩', 'ㄘㄞˇ'], ['繪', 'ㄏㄨㄟˋ'], ['牆', 'ㄑㄧㄤˊ']]; g.en = 'Bubble Paint Wall';
  g.thumb = { key: 'bubble-puff', anim: 'tease' }; g.target = { 3: 25, 6: 40, 9: 60 };
  var SCENES = ['bg-story-forest', 'bg-dragon', 'bg-jungle'], GX = 32, GY = 18;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function newScene() {
    I.mask = mk(480, 270); I.mx = I.mask.getContext('2d'); I.dec = mk(TV.W, TV.H); I.dx = I.dec.getContext('2d'); I.rev = mk(TV.W, TV.H); I.rx = I.rev.getContext('2d');
    I.cells = new Uint8Array(GX * GY); I.cov = 0; I.complete = 0;
  }
  g.split = function () { return I.pops; }; g.splitU = '顆';
  g.setMode = function (n) { I.mode = n; };
  g.init = function (cfg, mode) {
    I = { cfg: cfg, mode: mode, scene: 0, bubbles: [], puffs: [], spawnT: .3, puffT: 8, cueT: 0, pops: [0, 0, 0], said: {} }; newScene();
    g.score = 0; TV.setMask(false); TV.say('戳破泡泡，畫出秘密的圖畫！', { force: true });
  };
  function paint(x, y, r, col) {
    var W = TV.W, H = TV.H, mx = I.mx, sx = x / W * 480, sy = y / H * 270, sr = r / W * 480;
    var gr = mx.createRadialGradient(sx, sy, sr * .2, sx, sy, sr); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.75, 'rgba(0,0,0,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    mx.fillStyle = gr; mx.beginPath(); mx.arc(sx, sy, sr, 0, 7); mx.fill();
    for (var j = 0; j < GY; j++) for (var i = 0; i < GX; i++) { var cxp = (i + .5) / GX * W, cyp = (j + .5) / GY * H; if (!I.cells[j * GX + i] && Math.hypot(cxp - x, cyp - y) < r * .8) { I.cells[j * GX + i] = 1; I.cov++; } }
    var sp = TV.sprite('bubble-splat', { anim: 's' + col }); sp.draw(I.dx, x, y, r * 1.5, { rot: TV.rnd(-.5, .5), alpha: .9 });
  }
  g.update = function (dt) {
    var W = TV.W, H = TV.H, cfg = I.cfg, hands = TV.hands().filter(function (hand) { return hand.p < I.mode; }), big = cfg.id === '3' ? 1.35 : 1;
    I.cueT += dt; I.spawnT -= dt;
    if (I.spawnT <= 0 && !I.complete) { I.spawnT = (.55 / cfg.speed) * [1, .7, .55][I.mode - 1] * TV.rnd(.7, 1.3); var r = Math.min(H, W * .9) * TV.rnd(.06, .1) * big; var side = Math.floor(Math.random() * 4), sp0 = H * TV.rnd(.1, .2) * cfg.speed, bx0, by0, bvx, bvy, tgx = TV.rnd(W * .2, W * .8), tgy = TV.rnd(H * .2, H * .8);
      if (side === 0) { bx0 = -r; by0 = TV.rnd(r, H - r); } else if (side === 1) { bx0 = W + r; by0 = TV.rnd(r, H - r); } else if (side === 2) { bx0 = TV.rnd(r, W - r); by0 = -r; } else { bx0 = TV.rnd(r, W - r); by0 = H + r; }
      var ddx = tgx - bx0, ddy = tgy - by0, dl = Math.hypot(ddx, ddy) || 1; bvx = ddx / dl * sp0; bvy = ddy / dl * sp0;
      I.bubbles.push({ x: bx0, y: by0, r: r, age: 0, vx: bvx, vy: bvy, ph: TV.rnd(0, 6), spr: TV.sprite('bubble-pop', { anim: 'float' }), pop: 0, col: Math.floor(Math.random() * 6) }); }
    I.puffT -= dt;
    if (I.puffT <= 0 && !I.complete) { I.puffT = TV.rnd(9, 14) / cfg.speed; var dir = Math.random() < .5 ? 1 : -1; I.puffs.push({ x: dir > 0 ? -150 : W + 150, y: TV.rnd(H * .25, H * .6), vx: dir * W * .08 * cfg.speed, spr: TV.sprite('bubble-puff', { anim: 'tease' }), hit: 0, blow: 0 }); if (!I.said.p) { I.said.p = 1; TV.say('搗蛋雲來了，把牠趕走！'); } }
    for (var i = I.bubbles.length - 1; i >= 0; i--) {
      var b = I.bubbles[i]; b.spr.update(dt);
      if (b.pop) { b.pop += dt; if (b.pop > .5) I.bubbles.splice(i, 1); continue; }
      b.age += dt; b.y += b.vy * dt; b.x += (b.vx || 0) * dt; b.x += Math.sin(TV.t * 1.6 + b.ph) * 22 * dt;
      var popper = -1; for (var h = 0; h < hands.length && b.age > .45; h++) if (Math.hypot(hands[h].x - b.x, hands[h].y - b.y) < b.r * cfg.hit + 18) { popper = hands[h].p; break; }
      if (popper >= 0) {
        b.pop = .001; b.spr.setAnim('pop'); I.pops[popper]++; g.score += 1; var col = I.mode >= 2 ? [4, 0, 2][popper] : b.col;
        paint(b.x, b.y, H * (cfg.id === '3' ? .24 : cfg.id === '6' ? .2 : .17), col); TV.audio.sfx('pop'); TV.audio.sfx('splash');
        TV.burst(b.x, b.y, 14, { colors: ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#da77f2'], size: 9, speed: 340 }); TV.doHit(.02); TV.hit(popper, b.x, b.y); TV.text(b.x, b.y - b.r, '+1', '#fff', 34);
      } else if (b.age > 1.5 && (b.y < -b.r * 2.5 || b.y > H + b.r * 2.5 || b.x < -b.r * 2.5 || b.x > W + b.r * 2.5) || b.age > 20) I.bubbles.splice(i, 1);
    }
    for (var k = I.puffs.length - 1; k >= 0; k--) {
      var p = I.puffs[k]; p.spr.update(dt); p.x += p.vx * dt;
      if (p.hit) { p.hit += dt; p.y -= H * .35 * dt; if (p.hit > .7) I.puffs.splice(k, 1); continue; }
      if (cfg.fail && !I.complete) { p.blow += dt; var ms = I.mx; ms.save(); ms.globalCompositeOperation = 'destination-out'; ms.fillStyle = 'rgba(0,0,0,.12)'; ms.beginPath(); ms.arc(p.x / W * 480, p.y / H * 270, H * .13 / H * 270, 0, 7); ms.fill(); ms.restore(); }
      for (var h2 = 0; h2 < hands.length; h2++) if (Math.hypot(hands[h2].x - p.x, hands[h2].y - p.y) < H * .13 * cfg.hit) { p.hit = .001; p.spr.setAnim('poof'); g.score += 2; TV.text(p.x, p.y - 60, '+2 趕走了！', '#fff', 40); TV.audio.sfx('boom'); TV.burst(p.x, p.y, 30, { colors: ['#fff', '#dee2e6', '#a5d8ff'], speed: 380, size: 14 }); TV.doShake(5); TV.hit(hands[h2].p, p.x, p.y, { big: 1 }); break; }
      if (p.x < -300 || p.x > W + 300) I.puffs.splice(k, 1);
    }
    if (!I.complete && I.cov / (GX * GY) >= (cfg.id === '3' ? .7 : .84)) { I.complete = .001; g.score += 10; TV.audio.sfx('win'); TV.cheer(); TV.burst(W / 2, H / 2, 90, { shape: 'star', size: 13, speed: 700, life: 1.6 }); TV.text(W / 2, H * .35, '🎨 完成！+10', '#ffd43b', 64); I.mx.clearRect(0, 0, 480, 270); I.mx.fillStyle = '#000'; I.mx.fillRect(0, 0, 480, 270); }
    if (I.complete) { I.complete += dt; if (I.complete > 3.2) { I.scene = (I.scene + 1) % SCENES.length; I.bubbles = []; newScene(); TV.say('下一張圖畫！'); } }
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H;
    // paper
    var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f6efdc'); gr.addColorStop(1, '#e6d8b8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .1; c.fillStyle = '#8a6a3a'; for (var q = 0; q < 14; q++) { c.beginPath(); c.arc((q * 197) % W, (q * 131) % H, 60 + (q % 4) * 30, 0, 7); c.fill(); } c.restore();
    c.drawImage(I.dec, 0, 0);
    // reveal
    var rx = I.rx; rx.globalCompositeOperation = 'source-over'; rx.clearRect(0, 0, W, H);
    var E = TVAssets.get(SCENES[I.scene]);
    if (E && E.img) { var s = Math.max(W / E.w, H / E.h); rx.drawImage(E.img, (W - E.w * s) / 2, (H - E.h * s) / 2, E.w * s, E.h * s); }
    else { var g2 = rx.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, E ? E.c1 : '#7bd'); g2.addColorStop(1, E ? E.c2 : '#385'); rx.fillStyle = g2; rx.fillRect(0, 0, W, H); }
    rx.globalCompositeOperation = 'destination-in'; rx.drawImage(I.mask, 0, 0, W, H); c.drawImage(I.rev, 0, 0);
    // coverage bar
    c.save(); c.fillStyle = 'rgba(0,0,0,.3)'; TV.rr(c, W * .03, H * .94, W * .2, 14, 7); c.fill(); c.fillStyle = '#ff8787'; TV.rr(c, W * .03, H * .94, Math.max(10, W * .2 * Math.min(1, I.cov / (GX * GY * .84))), 14, 7); c.fill(); c.restore();
    I.puffs.forEach(function (p) { p.spr.draw(c, p.x, p.y, H * .24, { flip: p.vx < 0 }); });
    I.bubbles.forEach(function (b) { b.spr.draw(c, b.x, b.y, b.r * 2.2 * Math.min(1, .25 + b.age * 1.7)); });
    TV.drawCam(c, .1); TV.drawAura(c);
    if (I.mode >= 2) { c.save(); c.font = '900 ' + (H * .05) + 'px ' + TV.FONT; c.textAlign = 'center'; for (var pi = 0; pi < I.mode; pi++) { c.fillStyle = TV.PCOL[pi]; c.fillText('🫧 ' + I.pops[pi], W * (I.mode === 3 ? [.2, .5, .8][pi] : [.27, .73][pi]), H * .975); } c.restore(); }
    if (I.cueT % 20 < 6 && !I.complete) TV.prompt(c, '🫧 伸手戳泡泡 · Reach to pop and paint!', H * .2);
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.bubbles = g;
})();
