/* 怪獸大廚房 Monster Kitchen: slide the pot to catch food, raise hands to stir, wave to swat burnt food. 2P = one pot each, one shared recipe, both stir. */
(function () {
  var TV = window.TV, g = { id: 'kitchen', score: 0 }, I = {};
  g.zh = [['怪', 'ㄍㄨㄞˋ'], ['獸', 'ㄕㄡˋ'], ['大', 'ㄉㄚˋ'], ['廚', 'ㄔㄨˊ'], ['房', 'ㄈㄤˊ']]; g.en = 'Monster Kitchen';
  g.thumb = { key: 'kitchen-chef', anim: 'dance' }; g.target = { 3: 12, 6: 20, 9: 32 };
  var FOODS = 8, NAMES = ['紅蘿蔔', '番茄', '蘑菇', '青菜', '起司', '小魚', '麵包', '胡椒'];
  var PCOL = TV.PCOL;
  g.setMode = function (n) { var previous = I.mode; I.mode = n; var xs = [[.5], [.3, .7], [.2, .5, .8]][n - 1]; while (I.pots.length < n) I.pots.push({ x: 0, caul: TV.sprite('kitchen-cauldron', { anim: 'bubble' }), sq: new TV.Squash() }); I.pots.length = n; I.pots.forEach(function (p, i) { p.x = TV.W * xs[i]; }); for (var i = Math.min(previous, n); i < 3; i++) I.stir[i] = 0; };
  g.init = function (cfg, mode) {
    I = { cfg: cfg, mode: mode, items: [], spawnT: 1, pots: [], ing: [], need: [], stir: [0, 0, 0], stirReady: false, chefT: 0, chef: TV.sprite('kitchen-chef', { anim: 'idle' }), said: {}, soups: 0, hint: 7, flash: 0, st: { caught: 0, good: 0, burnt: 0, swat: 0, soups: 0, stirSec: 0 } };
    for (var i = 0; i < mode; i++) I.pots.push({ x: TV.W * [[.5], [.3, .7], [.2, .5, .8]][mode - 1][i], caul: TV.sprite('kitchen-cauldron', { anim: 'bubble' }), sq: new TV.Squash() });
    g.score = 0; TV.comboY2 = .46; newRecipe(); TV.say('左右移動，接住掉下來的食物！', { force: true }); TV.setMask(false);
  };
  g.stats = function () { return I.st; };
  function newRecipe() {
    var c = I.cfg; I.ing = []; I.stirReady = false; I.stir = [0, 0, 0];
    if (c.id === '3') I.need = []; else { var a = []; while (a.length < (c.id === '6' ? 2 : 3)) { var t = Math.floor(Math.random() * 7); if (a.indexOf(t) < 0) a.push(t); } I.need = a; }
  }
  function recipeDone() { return I.cfg.id === '3' ? I.ing.length >= 3 : I.need.every(function (t) { return I.ing.indexOf(t) >= 0; }); }
  function potH() { return Math.min(TV.H, TV.W * 1.3 / I.mode) * .26 * (I.mode >= 2 ? 1.1 : 1) * (1 + (I.cfg.hit - 1) * .35); }
  function potW() { return potH() * .95 * I.cfg.hit; }
  function who() { return TV.players.filter(function (p, i) { return p.present && (I.mode >= 2 || i === 0); }); }
  /* v4.17: every player cooks their OWN dish (own recipe card), with a different cooking move per dish: soup = stir, pizza = clap to chop, noodles = jump to toss */
  var KI = {}; ['ing1', 'ing2', 'dishes'].forEach(function (n) { var im = new Image(); im.onload = function () { KI[n] = im; }; im.src = 'assets/kitchen2/' + n + '.webp?v=4.17'; });
  var DISH = [{ zh: '蔬菜湯', en: 'Soup', mv: 'stir', how: '🙌 雙手舉高轉一轉', he: 'Hands up and stir!', ic: '🙌' }, { zh: '披薩', en: 'Pizza', mv: 'clap', how: '👏 拍手切一切', he: 'Clap to chop!', ic: '👏' }, { zh: '拉麵', en: 'Noodles', mv: 'jump', how: '⬆ 跳起來翻鍋', he: 'Jump to toss!', ic: '⬆' }];
  function frame(n, k, nf) { var im = KI[n]; if (!im) return null; var cw = im.width / nf; return { im: im, sx: k * cw, cw: cw }; }
  function drawIng(c, t, x, y, h, rot) { var f = frame(t < 4 ? 'ing1' : 'ing2', t % 4, 4); if (!f) { c.font = (h * .8) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText(['🥕', '🍅', '🍄', '🐟', '🥚', '🌽', '🥔', '🌶'][t], x, y); return; } var dw = f.cw * h / f.im.height; c.save(); c.translate(x, y); c.rotate(rot || 0); c.drawImage(f.im, f.sx, 0, f.cw, f.im.height, -dw / 2, -h / 2, dw, h); c.restore(); }
  function drawDish(c, d, x, y, h) { var f = frame('dishes', d, 3); if (!f) { c.font = (h * .8) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText(['🍲', '🍕', '🍜'][d], x, y); return; } var dw = f.cw * h / f.im.height; c.drawImage(f.im, f.sx, 0, f.cw, f.im.height, x - dw / 2, y - h / 2, dw, h); }
  function newDish(i) {
    var c = I.cfg, n = c.id === '9' ? 3 : 2, a = []; while (a.length < n) { var t = Math.floor(Math.random() * FOODS); if (a.indexOf(t) < 0) a.push(t); }
    var d = I.R[i] ? (I.R[i].dish + 1 + Math.floor(Math.random() * 2)) % 3 : Math.floor(Math.random() * 3);
    I.R[i] = { dish: d, need: a, ing: [], stage: 'catch', prog: 0, arm: false, base: null, jarm: true, flash: 0, done: I.R[i] ? I.R[i].done : 0 };
  }
  function cookNeed(r) { var c = I.cfg, mv = DISH[r.dish].mv; return mv === 'stir' ? c.stirT : mv === 'clap' ? (c.id === '3' ? 4 : 6) : (c.id === '3' ? 3 : 4); }
  g.update = function (dt) {
    var stations = [[.5], [.3, .7], [.2, .5, .8]][I.mode - 1];
    var W = TV.W, H = TV.H, cfg = I.cfg, ps = who();
    if (!I.R) I.R = [];
    for (var ri = 0; ri < I.mode; ri++) if (!I.R[ri]) newDish(ri);
    I.pots.forEach(function (pt, i) { var p = TV.players[i]; var targetX = p.present ? TV.clamp(p.hip.x, potW() / 2, W - potW() / 2) : W * stations[i]; pt.x += (targetX - pt.x) * Math.min(1, dt * 9); pt.caul.update(dt); pt.sq.update(dt); });
    I.chef.update(dt); I.chefT = Math.max(0, I.chefT - dt); I.hint -= dt; I.flash = Math.max(0, I.flash - dt);
    if (I.chefT <= 0 && I.chef.pname !== 'idle') I.chef.setAnim('idle');
    // spawn: food drops over a random player's pot and is biased toward THEIR recipe
    I.spawnT -= dt;
    if (I.spawnT <= 0) {
      I.spawnT = cfg.spawn * [1, .75, .6][I.mode - 1] * TV.rnd(.8, 1.2);
      var hz = Math.random() < (cfg.id === '3' ? .1 : cfg.id === '6' ? .16 : .24), type, ow = Math.floor(Math.random() * I.mode), r = I.R[ow], need = r.need.filter(function (t) { return r.ing.indexOf(t) < 0; });
      if (hz) type = Math.random() < .5 ? 'toast' : 'bug';
      else if (r.stage === 'catch') type = (need.length && Math.random() < (cfg.id === '3' ? .75 : .6)) ? need[Math.floor(Math.random() * need.length)] : Math.floor(Math.random() * FOODS); else type = Math.floor(Math.random() * FOODS);
      var spr = hz ? TV.sprite('kitchen-hazard', { anim: type, row: type === 'toast' ? 0 : 1 }) : { update: function () {}, draw: (function (t) { return function (c, x, y, h, o) { drawIng(c, t, x, y, h * 1.15, o && o.rot); }; })(type) };
      var spx = I.pots[ow].x + TV.rnd(-1, 1) * Math.min(W * .09, potW() * .6);
      I.items.push({ x: TV.clamp(spx, W * .05, W * .95), y: H * .4, vy: H * .3 * cfg.speed * TV.rnd(.85, 1.2), hz: hz, type: type, spr: spr, rot: 0, vr: TV.rnd(-2, 2), vx: 0 });
      if (hz && !I.said.hz) { I.said.hz = 1; TV.say('焦焦的東西，揮手趕走！'); }
    }
    I.goldT = (I.goldT == null ? 14 : I.goldT) - dt; if (I.goldT <= 0 && !I.items.some(function (q) { return q.gold; })) { I.goldT = TV.rnd(18, 26); I.items.push({ x: TV.rnd(W * .15, W * .85), y: H * .4, vy: H * .22, hz: false, gold: true, type: 'gold', spr: { update: function () {}, draw: function () {} }, rot: 0, vr: 0, vx: 0 }); TV.say('金星星！快搶！', { force: true }); }
    var mouthY = H * .98 - potH() * .9, hands = TV.hands();
    for (var i = I.items.length - 1; i >= 0; i--) {
      var it = I.items[i]; it.spr.update(dt); it.y += it.vy * dt; it.x += it.vx * dt; it.rot += it.vr * dt;
      if (it.hz && !it.gone) for (var h = 0; h < hands.length; h++) {
        var hd = hands[h], p = TV.players[hd.p], fast = cfg.id === '3' || p.spd[hd.k === 15 || hd.k === 19 ? 0 : 1] > H * .3;
        if (fast && Math.hypot(hd.x - it.x, hd.y - it.y) < H * .13 * cfg.hit) { it.gone = true; it.vx = (it.x < hd.x ? -1 : 1) * W * .9; it.vy = -H * .5; TV.burst(it.x, it.y, 14, { colors: ['#fff', '#ffd43b', '#adb5bd'], shape: 'star', size: 9 }); TV.audio.sfx('whoosh'); g.score += 1; I.st.swat++; TV.text(it.x, it.y, '+1', '#ffd43b'); I.chef.setAnim('dance'); I.chefT = .5; TV.doHit(.04); TV.hit(hd.p, it.x, it.y); break; }
      }
      var pi = -1; if (!it.gone && it.y > mouthY - 20 && it.y < mouthY + 50) for (var q = 0; q < I.pots.length; q++) if (Math.abs(it.x - I.pots[q].x) < potW() / 2) { pi = q; break; }
      if (pi >= 0) {
        var pot = I.pots[pi], R = I.R[pi]; I.items.splice(i, 1); pot.sq.hit(1.18, .8); I.st.caught++;
        if (it.hz) {
          I.st.burnt++; TV.burst(it.x, it.y, 12, { colors: ['#555', '#888', '#ff8787'], g: -80, size: 10 }); TV.doShake(cfg.fail ? 10 : 4); I.chef.setAnim('dizzy'); I.chefT = 1; TV.audio.sfx('bad'); TV.breakCombo(pi);
          if (cfg.fail) { g.score = Math.max(0, g.score - 1); TV.text(it.x, mouthY - 30, '-1', '#ff6b6b'); } else TV.text(it.x, mouthY - 30, '噗！', '#ffd43b');
        } else if (it.gold) {
          g.score += 3; I.st.gold = (I.st.gold || 0) + 1; TV.burst(it.x, mouthY - 20, 40, { shape: 'star', size: 12, speed: 520, dir: -1.57, spread: 1.2, colors: ['#ffd43b', '#fff3bf'] }); TV.text(it.x, mouthY - 60, '⭐ +3', '#ffd43b', 54); TV.audio.sfx('win'); TV.hit(pi, it.x, mouthY - 20, { big: true });
        } else {
          var good = R.stage === 'catch' && R.need.indexOf(it.type) >= 0 && R.ing.indexOf(it.type) < 0; if (good) { I.st.good++; R.ing.push(it.type); }
          g.score += good ? 2 : 1; TV.burst(it.x, mouthY - 20, good ? 22 : 12, { colors: ['#ffd43b', '#ff8787', '#8ce99a', '#74c0fc'], shape: 'star', size: 9, dir: -1.57, spread: .9, speed: 380 });
          TV.text(it.x, mouthY - 50, good ? '+2' : '+1', good ? '#ffd43b' : '#fff'); TV.audio.sfx('munch'); TV.audio.sfx('star'); I.chef.setAnim('chomp'); I.chefT = .55; TV.doHit(.03); TV.hit(pi, it.x, mouthY - 20, { big: good });
          if (R.stage === 'catch' && R.ing.length >= R.need.length) { R.stage = 'cook'; R.prog = 0; R.flash = 1.2; R.base = null; TV.say(DISH[R.dish].he.replace('!', '') + '！', { force: true }); }
        }
        continue;
      }
      if (it.y > H + 80 || it.x < -200 || it.x > W + 200) I.items.splice(i, 1);
    }
    // cooking: each player does their own dish's move, on their own time
    for (var k = 0; k < I.mode; k++) {
      var R2 = I.R[k], p2 = TV.players[k]; R2.flash = Math.max(0, R2.flash - dt); if (R2.stage !== 'cook') continue;
      if (!p2.present || !p2.lm) continue; var mv = DISH[R2.dish].mv, need2 = cookNeed(R2), ok = false, thr = cfg.id === '3' ? .06 : .14, lm = p2.lm, sh = Math.max(50, p2.sh);
      if (mv === 'stir') { ok = (p2.handsUp || p2.raised > .45) && p2.act > thr; p2.stirOK = ok; if (ok) { R2.prog = Math.min(need2, R2.prog + dt); I.st.stirSec += dt; if (Math.random() < dt * 25) TV.burst(I.pots[k].x + TV.rnd(-30, 30), mouthY - 30, 1, { colors: ['#fff', '#ffe066'], g: -120, speed: 80, size: 9, life: 1.2 }); } else R2.prog = Math.max(0, R2.prog - dt * .5); }
      else if (mv === 'clap') { var dist = Math.hypot(lm[15].x - lm[16].x, lm[15].y - lm[16].y), lowY = Math.max(lm[15].y, lm[16].y); if (dist > sh * 1.1 && lowY < p2.hip.y) R2.arm = true; if (R2.arm && dist < sh * .55 && lowY < p2.hip.y) { R2.arm = false; R2.prog++; TV.audio.sfx('star'); TV.burst(I.pots[k].x, mouthY - 60, 10, { shape: 'star', size: 8, dir: -1.57, spread: 1, speed: 300 }); } }
      else { if (R2.base == null) R2.base = p2.hip.y; var up = R2.base - p2.hip.y; if (up < sh * .1) R2.base += (p2.hip.y - R2.base) * Math.min(1, dt * 2.5); if (R2.jarm && up > sh * (cfg.id === '3' ? .15 : .24)) { R2.jarm = false; R2.prog++; TV.audio.sfx('star'); I.pots[k].sq.hit(1.2, .8); TV.burst(I.pots[k].x, mouthY - 60, 14, { shape: 'star', size: 9, dir: -1.57, spread: 1, speed: 360 }); } if (up < sh * .07) R2.jarm = true; }
      if (R2.prog >= need2) { var dd = DISH[R2.dish]; g.score += 5; I.soups++; I.st.soups++; var mx = I.pots[k].x; TV.burst(mx, mouthY - 40, 50, { shape: 'star', size: 11, speed: 520, dir: -1.57, spread: 1.2 }); TV.text(mx, mouthY - 90, '+5 ' + dd.zh + '！', '#ffd43b', 54); TV.audio.sfx('win'); TV.cheer(); I.chef.setAnim('dance'); I.chefT = 1.4; TV.doShake(4); R2.done++; var dn = R2.done; newDish(k); I.R[k].done = dn; I.R[k].flash = 1; }
    }
    var mvAny = I.R.some(function (r, q) { return q < I.mode && r.stage === 'cook' && TV.players[q].stirOK; }); if (mvAny) { I.chef.setAnim('stir'); I.chefT = .2; }
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H, cfg = I.cfg; TV.drawBG(c, 'bg-kitchen'); TV.drawCam(c, .14); TV.drawAura(c);
    I.chef.draw(c, W * .06, H * .985, H * .26, { bottom: true });
    var mouthY = H * .98 - potH() * .9, ph = potH(), pw = potW();
    // recipe cards first (items fall in front of them)
    I.pots.forEach(function (pt, i) {
      var R = I.R && I.R[i]; if (!R) return; var col = PCOL[i], cw = Math.min(W * (I.mode === 1 ? .3 : I.mode === 2 ? .27 : .215), H * .62), chh = H * .24, cx = W * [[.5], [.3, .7], [.2, .5, .8]][I.mode - 1][i], cy = H * .155, dd = DISH[R.dish], cook = R.stage === 'cook';
      cx = TV.clamp(cx, cw / 2 + 8, W - cw / 2 - 8);
      c.save(); c.globalAlpha = .93; c.fillStyle = '#fff8e6'; TV.rr(c, cx - cw / 2, cy, cw, chh, 16); c.fill(); c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 5; c.stroke();
      c.fillStyle = col; c.beginPath(); c.arc(cx - cw / 2 + 4, cy + 4, H * .028, 0, 7); c.fill(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .03) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', cx - cw / 2 + 4, cy + 6);
      drawDish(c, R.dish, cx - cw * .3, cy + chh * .46, chh * .62);
      c.fillStyle = '#7a4b12'; c.font = '900 ' + Math.round(H * .032) + 'px ' + TV.FONT; c.textAlign = 'left'; c.fillText('① 接 ' + dd.zh, cx - cw * .12, cy + chh * .16, cw * .58);
      R.need.forEach(function (t, k2) { var done = R.ing.indexOf(t) >= 0, ix = cx - cw * .02 + k2 * cw * .24, iy = cy + chh * .46; c.globalAlpha = done ? .35 : 1; drawIng(c, t, ix, iy, chh * .36, 0); c.globalAlpha = 1; if (done) { c.fillStyle = '#2f9e44'; c.font = '900 ' + Math.round(chh * .3) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText('✔', ix, iy); } });
      c.fillStyle = cook ? '#e8590c' : '#a58a64'; c.font = '900 ' + Math.round(H * .03) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText('② ' + dd.how, cx, cy + chh * .83, cw * .94);
      if (cook) { var pr = Math.min(1, R.prog / cookNeed(R)); c.fillStyle = 'rgba(0,0,0,.25)'; TV.rr(c, cx - cw * .45, cy + chh * .93, cw * .9, 10, 5); c.fill(); c.fillStyle = col; TV.rr(c, cx - cw * .45, cy + chh * .93, Math.max(10, cw * .9 * pr), 10, 5); c.fill(); }
      c.restore();
    });
    I.items.forEach(function (it) { c.save(); c.globalAlpha = Math.min(1, (it.y - H * .4) / (H * .05) + .15); if (it.gold) { var gp = 1 + .12 * Math.sin(TV.t * 9); c.shadowColor = '#ffd43b'; c.shadowBlur = 30; c.font = Math.round(H * .13 * gp) + 'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⭐', it.x, it.y); c.shadowBlur = 0; c.font = '900 ' + Math.round(H * .035) + 'px ' + TV.FONT; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#ffd43b'; c.strokeText('搶！+3', it.x, it.y - H * .09); c.fillText('搶！+3', it.x, it.y - H * .09); } else it.spr.draw(c, it.x, it.y, H * .12, { rot: it.rot * .25 }); c.restore(); });
    I.pots.forEach(function (pt, i) {
      pt.caul.draw(c, pt.x, H * .98, ph, { bottom: true, sx: pt.sq.sx, sy: pt.sq.sy });
      var col = PCOL[i], ty = H * .98 - ph - H * .035, R = I.R && I.R[i];
      c.save(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(pt.x, ty, H * .032, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', pt.x, ty + 2); c.restore();
      if (R && R.stage === 'cook') { var p = TV.players[i]; c.save(); c.font = '900 ' + Math.round(H * .045) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff'; var msg = !p.present ? '❓' : DISH[R.dish].ic + ['轉', '拍', '跳'][R.dish] + '！'; c.font = '900 ' + Math.round(H * .07) + 'px ' + TV.FONT; c.strokeText(msg, pt.x, mouthY - H * .1); c.fillText(msg, pt.x, mouthY - H * .1); c.restore(); }
      if (R && R.done > 0) { c.save(); c.font = '900 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillStyle = '#ffd43b'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 5; c.strokeText('🍽 ' + R.done, pt.x + pw * .4, ty); c.fillText('🍽 ' + R.done, pt.x + pw * .4, ty); c.restore(); }
    });
    if (I.hint > 2.5) TV.prompt(c, '↔ 左右移動，接你食譜上的食物 · Catch YOUR ingredients!', H * .5, .035);
    if (I.flash > 0) { c.save(); c.globalAlpha = Math.min(1, I.flash) * .25; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.kitchen = g;
})();
