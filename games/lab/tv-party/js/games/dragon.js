/* 小龍飛行學校 Dragon Hatchery & Flight School: wave to hatch, raise/lower arms (and flap) to fly, collect star crystals. 2P = two dragons, linked pairs. */
(function () {
  var TV = window.TV, g = { id: 'dragon', score: 0 }, I = {};
  g.zh = [['小', 'ㄒㄧㄠˇ'], ['龍', 'ㄌㄨㄥˊ'], ['飛', 'ㄈㄟ'], ['行', 'ㄒㄧㄥˊ'], ['學', 'ㄒㄩㄝˊ'], ['校', 'ㄒㄧㄠˋ']]; g.en = 'Dragon Flight School';
  g.thumb = { key: 'dragon-baby', anim: 'flap' }; g.target = { 3: 11, 6: 19, 9: 30 };
  var PCOL = TV.PCOL;
  var SLOW = .62; // global pace reduction (v1.1): playtest said Lucas tier was too fast
  g.stats = function () { return I.st; };
  g.hold = function () { return I.phase === 'hatch'; };
  g.setMode = function (n) {
    I.mode = n; var xs = [[.5], [.27, .73], [.2, .5, .8]][n - 1], W = TV.W, H = TV.H;
    while (I.eggs.length < n) I.eggs.push({ x: 0, prog: I.phase === 'fly' ? 1 : 0, spr: TV.sprite('dragon-egg', { anim: 'wobble' }), burst: 0, done: I.phase === 'fly', hatchT: 9 }); I.eggs.length = n; I.eggs.forEach(function (e, i) { e.x = W * xs[i]; });
    if (I.phase === 'fly') { while (I.dr.length < n) I.dr.push({ i: I.dr.length, x: 0, y: H * .55, tx: 0, vy: 0, spr: TV.sprite('dragon-baby', { anim: 'flap' }), dizzy: 0, spin: 0 }); I.dr.length = n; I.dr.forEach(function (r, i) { r.tx = W * flightLane(n, i); if (!r.x) r.x = r.tx; r.i = i; }); }
  };
  g.init = function (cfg, mode) {
    I = { st: { crystals: 0, rings: 0, zaps: 0, coop: 0, sec: 0 }, ready: 0, cfg: cfg, mode: mode, phase: 'hatch', eggs: [], dr: [], items: [], spawnT: 1, cloudT: 4, scroll: 0, speed: 0, pairs: 0, ringT: 9, said: {}, hatchedT: 0 };
    for (var i = 0; i < mode; i++) I.eggs.push({ x: TV.W * [[.5], [.27, .73], [.2, .5, .8]][mode - 1][i], prog: 0, spr: TV.sprite('dragon-egg', { anim: 'wobble' }), burst: 0, done: false });
    g.score = 0; TV.setMask(false); TV.say('揮揮手，把小龍蛋孵出來！', { force: true });
  };
  function flightLane(mode, i) { return mode === 3 ? .15 + .11 * i : mode === 2 ? .2 + .14 * i : .24; }
  function startFly() {
    I.phase = 'fly'; I.dr = I.eggs.map(function (e, i) { return { i: i, x: e.x, y: TV.H * .55, tx: TV.W * flightLane(I.mode, i), vy: 0, spr: TV.sprite('dragon-baby', { anim: 'flap' }), dizzy: 0, spin: 0 }; });
    I.ready = 4; TV.say('張開翅膀，飛起來！手舉高飛高，手放低飛低！', { force: true });
  }
  g.update = function (dt) {
    var W = TV.W, H = TV.H, cfg = I.cfg;
    if (I.phase === 'hatch') {
      var allDone = true;
      I.eggs.forEach(function (e, i) {
        var p = TV.players[i]; e.x = W * [[.5], [.27, .73], [.2, .5, .8]][I.mode - 1][i]; e.spr.update(dt);
        if (!e.done) {
          var act = p.present ? p.act : 0.06; e.prog += Math.min(1.5, act) * cfg.hatch * dt * .42 + dt * .01;
          e.spr.t += dt * e.prog * 2;
          if (e.prog > .35 && e.spr.pname === 'wobble') { e.spr.setAnim('crack'); TV.audio.sfx('hatch'); TV.doShake(5); }
          if (e.prog >= 1) { e.done = true; e.spr.setAnim('burst'); TV.burst(e.x, H * .55, 50, { shape: 'star', size: 11, speed: 520, life: 1.3 }); TV.audio.sfx('hatch'); TV.cheer(); TV.doHit(.08); TV.doShake(10); e.hatchT = 0; }
        } else { e.hatchT += dt; }
        if (!e.done || e.hatchT < 1.3) allDone = false;
      });
      if (allDone) startFly();
      return;
    }
    // fly
    I.hatchedT += dt; var bonus = 0;
    I.dr.forEach(function (d) {
      var p = TV.players[d.i], present = p.present, ty;
      d.tx = W * flightLane(I.mode, d.i);
      d.x += (d.tx - d.x) * Math.min(1, dt * 4);
      if (present) ty = H * (.52 - .34 * TV.clamp(p.raised / .8, -1, 1)); else ty = H * .5 + Math.sin(TV.t) * 30;
      d.vy += ((ty - d.y) * 90 - d.vy * 19) * dt; d.y += d.vy * dt; d.y = TV.clamp(d.y, H * .1, H * .9);
      d.dizzy = Math.max(0, d.dizzy - dt); d.spin += d.dizzy > 0 ? dt * 14 : -d.spin * .2;
      var act = present ? TV.clamp(p.act, 0, 1.2) : .1; bonus = Math.max(bonus, act); d.spr.update(dt * (.8 + act * 1.3));
      d.spr.setAnim(d.dizzy > 0 ? 'dizzy' : (act > .25 ? 'flap' : 'glide'));
      if (present && Math.random() < dt * 18) TV.burst(d.x - 40, d.y, 1, { colors: ['#ff8787', '#ffd43b', '#8ce99a', '#74c0fc', '#da77f2'], g: 0, speed: 40, size: 8, life: .9, shape: 'star' });
    });
    I.ready = Math.max(0, I.ready - dt); I.st.sec += dt; var ramp = I.ready > 0 ? .35 + .65 * (1 - I.ready / 4) : 1;
    I.speed = (H * .5 * cfg.speed + bonus * H * .2) * SLOW * ramp; I.scroll += I.speed * dt;
    // spawn crystals
    I.spawnT -= dt;
    if (I.spawnT <= 0) {
      I.spawnT = (2.0 / (cfg.speed * SLOW + .25)) * [1, .85, .75][I.mode - 1] * (I.ready > 0 ? 1.6 : 1); var base = TV.rnd(H * .2, H * .8), n = 3 + Math.floor(Math.random() * 3), col = Math.floor(Math.random() * 4);
      if (I.mode >= 2 && Math.random() < .55) { var pid = ++I.pairs; (I.mode === 3 ? [H * .2, H * .5, H * .8] : [H * .27, H * .73]).forEach(function (yy, k) { I.items.push({ t: 'star', x: W + 60, y: yy, pair: pid, spr: TV.sprite('dragon-crystal', { anim: 'c' + (I.mode === 3 ? [2, 1, 0][k] : (k ? 1 : 2)), row: 0 }), taken: false }); }); }
      else for (var k = 0; k < n; k++) I.items.push({ t: 'star', x: W + 60 + k * H * .17, y: TV.clamp(base + Math.sin(k * .9) * H * .12, H * .1, H * .88), spr: TV.sprite('dragon-crystal', { anim: 'c' + col, row: 0 }) });
    }
    I.cloudT -= dt;
    if (I.cloudT <= 0) { I.cloudT = TV.rnd(4, 7) / (cfg.speed * SLOW + .25) * (I.ready > 0 ? 2 : 1); I.items.push({ t: 'cloud', x: W + 100, y: TV.rnd(H * .2, H * .8), spr: TV.sprite('dragon-cloud', { anim: 'float' }) }); if (!I.said.c) { I.said.c = 1; TV.say(cfg.fail ? '小心，閃躲雷雲！' : '雷雲不可怕，穿過去也沒關係！'); } }
    I.ringT -= dt;
    if (I.ringT <= 0 && cfg.id !== '3') { I.ringT = TV.rnd(10, 16); I.items.push({ t: 'ring', x: W + 100, y: TV.rnd(H * .25, H * .75), spr: TV.sprite('dragon-ring', { anim: 'spin' }) }); }
    for (var i = I.items.length - 1; i >= 0; i--) {
      var it = I.items[i]; it.x -= I.speed * dt * (it.t === 'cloud' ? 1.1 : 1); it.spr.update(dt);
      var rad = H * (it.t === 'star' ? .11 : it.t === 'ring' ? .1 : .1) * cfg.hit;
      for (var j = 0; j < I.dr.length; j++) {
        var d = I.dr[j]; if (d.dizzy > 0 || it.taken) continue; if (Math.hypot(d.x - it.x, d.y - it.y) > rad + H * .05) continue;
        if (it.t === 'star') { it.taken = true; g.score += 1; I.st.crystals++; TV.audio.sfx('star'); TV.burst(it.x, it.y, 14, { shape: 'star', size: 9, speed: 320 }); TV.text(it.x, it.y - 30, '+1', '#ffd43b'); d.spr.sq.hit(1.15, .85); TV.hit(j, it.x, it.y);
          if (it.pair) { var mates = I.items.filter(function (o) { return o.pair === it.pair && o !== it; }); if (mates.length && mates.every(function (o) { return o.taken; })) { g.score += 4; I.st.coop++; TV.burst(W * .5, H * .5, 50, { shape: 'star', size: 12, speed: 600, colors: ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#da77f2'] }); TV.text(W * .5, H * .45, '🌈 +4 合作！', '#fff', 60); TV.audio.sfx('win'); TV.cheer(); } } I.items.splice(i, 1); break; }
        else if (it.t === 'ring') { it.taken = true; g.score += 3; I.st.rings++; TV.audio.sfx('win'); TV.burst(it.x, it.y, 30, { shape: 'ring', size: 14, speed: 300 }); TV.text(it.x, it.y, '+3', '#74c0fc'); TV.hit(j, it.x, it.y, { big: 1 }); I.items.splice(i, 1); break; }
        else if (it.t === 'cloud' && !it.hit) { it.hit = true; I.st.zaps++; TV.breakCombo(j); it.spr.setAnim('zap'); d.dizzy = cfg.fail ? 1.2 : .7; TV.audio.sfx('bad'); TV.doShake(cfg.fail ? 12 : 4); TV.burst(d.x, d.y, 12, { colors: ['#fff59d', '#fff'], speed: 300 }); if (cfg.fail) { g.score = Math.max(0, g.score - (cfg.id === '9' ? 3 : 2)); TV.text(d.x, d.y - 60, cfg.id === '9' ? '-3' : '-2', '#ff6b6b'); } else TV.text(d.x, d.y - 60, '噗！', '#ffd43b'); }
      }
      if (it && I.items[i] === it && it.x < -200) I.items.splice(i, 1);
    }
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H;
    if (I.phase === 'hatch') {
      TV.drawBG(c, 'bg-dragon'); TV.drawCam(c, .12); TV.drawAura(c);
      I.eggs.forEach(function (e) { var shake = e.done ? 0 : Math.sin(TV.t * 25) * e.prog * .16; var eggH = Math.min(H * .42, W * .72 / I.mode / e.spr.ratio()), meter = Math.min(220, W * .77 / I.mode);
      e.spr.draw(c, e.x, H * .7, eggH, { bottom: true, rot: shake }); if (!e.done) { c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; TV.rr(c, e.x - meter / 2, H * .78, meter, 16, 8); c.fill(); c.fillStyle = '#ffd43b'; TV.rr(c, e.x - meter / 2, H * .78, Math.max(10, meter * Math.min(1, e.prog)), 16, 8); c.fill(); c.restore(); } });
      TV.prompt(c, '👋 揮手孵小龍！ · Wave to hatch!', H * .18, .043); return;
    }
    // parallax: sky image drifting, procedural cliffs front
    var E = TVAssets.get('bg-dragon');
    if (E && E.img) { var s = Math.max(W / E.w, H / E.h) * 1.18, w = E.w * s, h = E.h * s, ox = -((I.scroll * .06) % (w - W)); c.drawImage(E.img, -(w - W) / 2 + Math.sin(I.scroll * .0008) * (w - W) / 2.2, (H - h) / 2, w, h); } else TV.drawBG(c, 'bg-dragon');
    c.save(); c.globalAlpha = .75; c.fillStyle = '#fff'; for (var k = 0; k < 6; k++) { var cxp = ((k * 340 - I.scroll * (.3 + k * .05)) % (W + 400) + (W + 400)) % (W + 400) - 200; c.beginPath(); c.ellipse(cxp, H * (.15 + (k % 3) * .2), 120, 26, 0, 0, 7); c.fill(); } c.restore();
    TV.drawLayer(c, '__x', I.scroll * .9, H * .86, H * .2, 'rgba(120,60,40,.85)');
    TV.drawCam(c, .1); TV.drawAura(c);
    I.items.forEach(function (it) { var hh = H * (it.t === 'star' ? .14 : it.t === 'ring' ? .26 : .2); it.spr.draw(c, it.x, it.y, hh, { rot: it.t === 'star' ? Math.sin(TV.t * 3 + it.x) * .15 : 0 }); });
    I.dr.forEach(function (d, i) {
      var hh = H * .22, p = TV.players[i], col = PCOL[i]; c.save(); c.globalAlpha = 1; d.spr.draw(c, d.x, d.y, hh, { rot: d.spin * .3 + d.vy * .0006, flip: false });
      c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(d.x, d.y - hh * .62, H * .03, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', d.x, d.y - hh * .62 + 2);
      // hand-height guide on the left edge: shows what the game reads from your hands
      var gx = W * (I.mode >= 2 ? .035 + i * .05 : .045), gt = H * .22, gb = H * .9; c.fillStyle = 'rgba(0,0,0,.35)'; TV.rr(c, gx - 14, gt, 28, gb - gt, 14); c.fill();
      if (p.present) { var gy = gt + (d.y - H * .1) / (H * .8) * (gb - gt); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(gx, gy, 20, 0, 7); c.fill(); c.stroke(); c.font = '900 ' + Math.round(H * .03) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.fillText('✋', gx, gy - 34); }
      else { c.font = '900 ' + Math.round(H * .03) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.fillText('❓', gx, H * .5); }
      c.restore();
    });
    if (I.ready > 0) { var cd = Math.ceil(I.ready); TV.prompt(c, '準備起飛！ ' + cd, H * .12); }
    if (I.hatchedT < 8) { TV.prompt(c, '舉手飛高，放手飛低 · Arms up to rise, down to glide', H * .2); }
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.dragon = g;
})();
