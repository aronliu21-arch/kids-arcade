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

  /* v4.17: hatch = 3 clear moves per egg (clap, jump, hands up); fly = gather legend; Gemini egg + item art */
  var DI = {}; ['egg', 'items'].forEach(function (n) { var im = new Image(); im.onload = function () { DI[n] = im; }; im.src = 'assets/dragon2/' + n + '.webp?v=4.17'; });
  function dfr(n, k, nf, c, x, y, h, rot, bottom) { var im = DI[n]; if (!im) return false; var cw = im.width / nf, dw = cw * h / im.height; c.save(); c.translate(x, bottom ? y - h / 2 : y); if (rot) c.rotate(rot); c.drawImage(im, k * cw, 0, cw, im.height, -dw / 2, -h / 2, dw, h); c.restore(); return true; }
  function IT(k) { return { update: function () {}, draw: function (c, x, y, h, o) { var b = 1 + .06 * Math.sin(TV.t * 4 + x * .01); if (!dfr('items', k, 3, c, x, y, h * (k === 2 ? .8 : .72) * b, o && o.rot)) { c.font = (h * .7) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText(['🍓', '💎', '💍'][k], x, y); } } }; }
  function HSTEPS() { var e = I.cfg.id === '3'; return [{ mv: 'clap', n: e ? 3 : 4, zh: '👏 拍手暖蛋', en: 'Clap to warm the egg' }, { mv: 'jump', n: e ? 1 : 2, zh: '⬆ 跳一跳搖蛋', en: 'Jump to shake it' }, { mv: 'up', n: e ? 2 : 3, zh: '🙌 雙手舉高', en: 'Hands up!' }]; }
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
          var HS = HSTEPS(), st = HS[Math.min(2, e.step || 0)], lm = p.lm, sh = Math.max(50, p.sh); e.step = e.step || 0; e.cnt = e.cnt || 0;
          if (!p.present || !lm) e.cnt += dt * .22;
          else if (st.mv === 'clap') { var dist = Math.hypot(lm[15].x - lm[16].x, lm[15].y - lm[16].y), lowY = Math.max(lm[15].y, lm[16].y); if (dist > sh * 1.1 && lowY < p.hip.y) e.arm = true; if (e.arm && dist < sh * .55 && lowY < p.hip.y) { e.arm = false; e.cnt++; e.pop = .3; TV.audio.sfx('star'); } }
          else if (st.mv === 'jump') { var sy0 = p.shy != null ? p.shy : p.hip.y - sh * 1.6; if (e.base == null) { e.base = p.hip.y; e.bs = sy0; } var up = Math.max(e.base - p.hip.y, e.bs - sy0); if (up < sh * .1) { e.base += (p.hip.y - e.base) * Math.min(1, dt * 2.5); e.bs += (sy0 - e.bs) * Math.min(1, dt * 2.5); } if (e.jarm !== false && up > sh * (cfg.id === '3' ? .14 : .22)) { e.jarm = false; e.cnt++; e.pop = .3; TV.audio.sfx('star'); } if (up < sh * .07) e.jarm = true; }
          else { if (p.handsUp || p.raised > .45) e.cnt += dt; else e.cnt = Math.max(0, e.cnt - dt * .4); }
          e.pop = Math.max(0, (e.pop || 0) - dt);
          if (e.cnt >= st.n) { e.step++; e.cnt = 0; e.arm = false; e.pop = .5; TV.burst(e.x, H * .5, 14, { shape: 'star', size: 9, speed: 320 }); if (e.step < 3) { TV.audio.sfx('hatch'); TV.doShake(5); e.spr.setAnim(e.step === 1 ? 'wobble' : 'crack'); } }
          e.prog = Math.min(1, (e.step + Math.min(1, e.cnt / st.n)) / 3);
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
      if (I.mode >= 2 && Math.random() < .55) { var pid = ++I.pairs; (I.mode === 3 ? [H * .2, H * .5, H * .8] : [H * .27, H * .73]).forEach(function (yy, k) { I.items.push({ t: 'star', x: W + 60, y: yy, pair: pid, spr: IT(1), taken: false }); }); }
      else for (var k = 0; k < n; k++) I.items.push({ t: 'star', x: W + 60 + k * H * .17, y: TV.clamp(base + Math.sin(k * .9) * H * .12, H * .1, H * .88), spr: IT(col % 2) });
    }
    I.cloudT -= dt;
    if (I.cloudT <= 0) { I.cloudT = TV.rnd(4, 7) / (cfg.speed * SLOW + .25) * (I.ready > 0 ? 2 : 1); I.items.push({ t: 'cloud', x: W + 100, y: TV.rnd(H * .2, H * .8), spr: TV.sprite('dragon-cloud', { anim: 'float' }) }); if (!I.said.c) { I.said.c = 1; TV.say(cfg.fail ? '小心，閃躲雷雲！' : '雷雲不可怕，穿過去也沒關係！'); } }
    I.ringT -= dt;
    if (I.ringT <= 0 && cfg.id !== '3') { I.ringT = TV.rnd(10, 16); I.items.push({ t: 'ring', x: W + 100, y: TV.rnd(H * .25, H * .75), spr: IT(2) }); }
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
      I.eggs.forEach(function (e, i) {
        var HS = HSTEPS(), stp = Math.min(2, e.step || 0), st = HS[stp], shake = e.done ? 0 : Math.sin(TV.t * 25) * (e.prog || 0) * .1 + Math.sin(TV.t * 9) * .03, eggH = Math.min(H * .4, W * .6 / I.mode), col = PCOL[i], cw = Math.min(W * .29, H * .72);
        var fr = e.done ? 3 : Math.min(2, e.step || 0), pop = 1 + (e.pop || 0) * .5; if (!dfr('egg', fr, 4, c, e.x, H * .7, eggH * pop, shake, true)) e.spr.draw(c, e.x, H * .7, eggH, { bottom: true, rot: shake });
        if (!e.done) {
          c.save(); c.fillStyle = 'rgba(20,16,60,.72)'; TV.rr(c, e.x - cw / 2, H * .72, cw, H * .24, 18); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
          c.fillStyle = col; c.beginPath(); c.arc(e.x - cw / 2 + 6, H * .72 + 6, H * .03, 0, 7); c.fill(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .032) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', e.x - cw / 2 + 6, H * .72 + 8);
          for (var q = 0; q < 3; q++) { c.fillStyle = q < (e.step || 0) ? '#69db7c' : q === (e.step || 0) ? col : 'rgba(255,255,255,.25)'; TV.rr(c, e.x - cw * .4 + q * cw * .28, H * .745, cw * .24, 12, 6); c.fill(); }
          c.fillStyle = '#fff'; c.font = '900 ' + Math.round(H * .042) + 'px ' + TV.FONT; c.fillText(st.zh, e.x, H * .81, cw * .94); c.fillStyle = '#d0ebff'; c.font = '700 ' + Math.round(H * .026) + 'px ' + TV.FONT; c.fillText(st.en, e.x, H * .85, cw * .94);
          var cnt = st.mv === 'up' ? Math.min(st.n, Math.floor(e.cnt || 0)) : Math.floor(e.cnt || 0); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 5; c.font = '900 ' + Math.round(H * .055) + 'px ' + TV.FONT; c.strokeText(cnt + ' / ' + st.n, e.x, H * .91); c.fillText(cnt + ' / ' + st.n, e.x, H * .91);
          c.restore();
        }
      });
      TV.prompt(c, '🥚 照著卡片做動作，孵小龍！ · Follow your card to hatch!', H * .17, .038); return;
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
    c.save(); c.fillStyle = 'rgba(20,16,60,.7)'; var lw2 = Math.min(W * .62, 760), lx = W / 2 - lw2 / 2, ly = H * .925; TV.rr(c, lx, ly, lw2, H * .065, 16); c.fill(); c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .03) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.textAlign = 'left';
    IT(0).draw(c, lx + lw2 * .05, ly + H * .033, H * .05); IT(1).draw(c, lx + lw2 * .11, ly + H * .033, H * .05); c.fillText('+1', lx + lw2 * .15, ly + H * .035); IT(2).draw(c, lx + lw2 * .3, ly + H * .033, H * .055); c.fillText('+3', lx + lw2 * .345, ly + H * .035); c.fillText('⚡ 躲開雷雲 Dodge', lx + lw2 * .5, ly + H * .035, lw2 * .48); c.restore();
    if (I.ready > 0) { var cd = Math.ceil(I.ready); TV.prompt(c, '準備起飛！ ' + cd, H * .12); }
    if (I.hatchedT < 8) { TV.prompt(c, '舉手飛高，放手飛低 · Arms up to rise, down to glide', H * .2); }
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.dragon = g;
})();
