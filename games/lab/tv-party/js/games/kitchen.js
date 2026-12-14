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
    g.score = 0; newRecipe(); TV.say('左右移動，接住掉下來的食物！', { force: true }); TV.setMask(false);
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
  g.update = function (dt) {
    var stations = [[.5], [.3, .7], [.2, .5, .8]][I.mode - 1];
    var W = TV.W, H = TV.H, cfg = I.cfg, ps = who();
    I.pots.forEach(function (pt, i) { var p = TV.players[i]; var targetX = p.present ? TV.clamp(p.hip.x, potW() / 2, W - potW() / 2) : W * stations[i]; pt.x += (targetX - pt.x) * Math.min(1, dt * 9); pt.caul.update(dt); pt.sq.update(dt); });
    I.chef.update(dt); I.chefT = Math.max(0, I.chefT - dt); I.hint -= dt; I.flash = Math.max(0, I.flash - dt);
    if (I.chefT <= 0 && I.chef.pname !== 'idle') I.chef.setAnim('idle');
    // spawn
    I.spawnT -= dt;
    if (I.spawnT <= 0) {
      I.spawnT = cfg.spawn * [1, .75, .6][I.mode - 1] * TV.rnd(.8, 1.2);
      var hz = Math.random() < (cfg.id === '3' ? .12 : cfg.id === '6' ? .18 : .26), type;
      if (hz) type = Math.random() < .5 ? 'toast' : 'bug';
      else { type = (I.need.length && Math.random() < .55) ? I.need[Math.floor(Math.random() * I.need.length)] : Math.floor(Math.random() * FOODS); }
      var spr = hz ? TV.sprite('kitchen-hazard', { anim: type, row: type === 'toast' ? 0 : 1 }) : TV.sprite('kitchen-food', { anim: 'f' + type, row: type });
      I.items.push({ x: TV.rnd(W * .08, W * .92), y: -40, vy: H * .3 * cfg.speed * TV.rnd(.85, 1.2), hz: hz, type: type, spr: spr, rot: 0, vr: TV.rnd(-2, 2), vx: 0 });
      if (hz && !I.said.hz) { I.said.hz = 1; TV.say('焦焦的東西，揮手趕走！'); }
    }
    var mouthY = H * .98 - potH() * .9, hands = TV.hands();
    for (var i = I.items.length - 1; i >= 0; i--) {
      var it = I.items[i]; it.spr.update(dt); it.y += it.vy * dt; it.x += it.vx * dt; it.rot += it.vr * dt;
      // swat hazards
      if (it.hz && !it.gone) for (var h = 0; h < hands.length; h++) {
        var hd = hands[h], p = TV.players[hd.p], fast = cfg.id === '3' || p.spd[hd.k === 15 || hd.k === 19 ? 0 : 1] > H * .3;
        if (fast && Math.hypot(hd.x - it.x, hd.y - it.y) < H * .13 * cfg.hit) { it.gone = true; it.vx = (it.x < hd.x ? -1 : 1) * W * .9; it.vy = -H * .5; TV.burst(it.x, it.y, 14, { colors: ['#fff', '#ffd43b', '#adb5bd'], shape: 'star', size: 9 }); TV.audio.sfx('whoosh'); g.score += 1; I.st.swat++; TV.text(it.x, it.y, '+1', '#ffd43b'); I.chef.setAnim('dance'); I.chefT = .5; TV.doHit(.04); TV.hit(hd.p, it.x, it.y); break; }
      }
      // catch (any player's pot)
      var pi = -1; if (!it.gone && it.y > mouthY - 20 && it.y < mouthY + 50) for (var q = 0; q < I.pots.length; q++) if (Math.abs(it.x - I.pots[q].x) < potW() / 2) { pi = q; break; }
      if (pi >= 0) {
        var pot = I.pots[pi]; I.items.splice(i, 1); pot.sq.hit(1.18, .8); I.st.caught++;
        if (it.hz) {
          I.st.burnt++; TV.burst(it.x, it.y, 12, { colors: ['#555', '#888', '#ff8787'], g: -80, size: 10 }); TV.doShake(cfg.fail ? 10 : 4); I.chef.setAnim('dizzy'); I.chefT = 1; TV.audio.sfx('bad'); TV.breakCombo(pi);
          if (cfg.fail) { g.score = Math.max(0, g.score - 1); TV.text(it.x, mouthY - 30, '-1', '#ff6b6b'); } else TV.text(it.x, mouthY - 30, '噗！', '#ffd43b');
        } else {
          var good = I.need.indexOf(it.type) >= 0 && I.ing.indexOf(it.type) < 0; if (good) I.st.good++; if (!I.stirReady) { if (cfg.id === '3' || good) I.ing.push(it.type); }
          g.score += good ? 2 : 1; TV.burst(it.x, mouthY - 20, good ? 22 : 12, { colors: ['#ffd43b', '#ff8787', '#8ce99a', '#74c0fc'], shape: 'star', size: 9, dir: -1.57, spread: .9, speed: 380 });
          TV.text(it.x, mouthY - 50, good ? '+2' : '+1', good ? '#ffd43b' : '#fff'); TV.audio.sfx('munch'); TV.audio.sfx('star'); I.chef.setAnim('chomp'); I.chefT = .55; TV.doHit(.03); TV.hit(pi, it.x, mouthY - 20, { big: good });
          if (!I.stirReady && recipeDone()) { I.stirReady = true; I.stir = [0, 0, 0]; I.flash = 1.2; TV.say(I.mode >= 2 ? '每個人都舉高雙手，一起攪一攪！' : '湯料夠了！舉高雙手，攪一攪！', { force: true }); }
        }
        continue;
      }
      if (it.y > H + 80 || it.x < -200 || it.x > W + 200) I.items.splice(i, 1);
    }
    // stir: every player raises both hands and moves them (own progress each)
    if (I.stirReady) {
      var thr = cfg.id === '3' ? .06 : .14, act = [];
      for (var k = 0; k < I.mode; k++) { var p = TV.players[k]; if (!p.present) { act.push(false); continue; } act.push(true); var ok = (p.handsUp || p.raised > .45) && p.act > thr; p.stirOK = ok; if (ok) { I.stir[k] = Math.min(cfg.stirT, I.stir[k] + dt); I.st.stirSec += dt; if (Math.random() < dt * 25) TV.burst(I.pots[k].x + TV.rnd(-30, 30), mouthY - 30, 1, { colors: ['#fff', '#ffe066'], g: -120, speed: 80, size: 9, life: 1.2 }); } else I.stir[k] = Math.max(0, I.stir[k] - dt * .5); }
      var anyOK = false, allDone = ps.length > 0; for (var m = 0; m < I.mode; m++) if (act[m]) { if (TV.players[m].stirOK) anyOK = true; if (I.stir[m] < cfg.stirT) allDone = false; }
      if (anyOK) { I.chef.setAnim('stir'); I.chefT = .2; }
      if (allDone) { var mx = I.pots.reduce(function (a, pt) { return a + pt.x; }, 0) / I.pots.length; g.score += 5; I.soups++; I.st.soups++; TV.burst(mx, mouthY - 40, 50, { shape: 'star', size: 11, speed: 520, dir: -1.57, spread: 1.2 }); TV.text(mx, mouthY - 90, '+5 好湯！', '#ffd43b', 54); TV.audio.sfx('win'); TV.cheer(); I.chef.setAnim('dance'); I.chefT = 1.8; TV.doShake(6); I.flash = 1.6; newRecipe(); }
    }
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H, cfg = I.cfg; TV.drawBG(c, 'bg-kitchen'); TV.drawCam(c, .14); TV.drawAura(c);
    // chef
    I.chef.draw(c, W * .1, H * .985, H * .3, { bottom: true }); 
    // items
    I.items.forEach(function (it) { it.spr.draw(c, it.x, it.y, H * .12, { rot: it.rot * .25 }); });
    // pots (one per player, in the player's color)
    var mouthY = H * .98 - potH() * .9, ph = potH(), pw = potW();
    I.pots.forEach(function (pt, i) {
      pt.caul.draw(c, pt.x, H * .98, ph, { bottom: true, sx: pt.sq.sx, sy: pt.sq.sy });
      var col = PCOL[i], ty = H * .98 - ph - H * .035;
      c.save(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(pt.x, ty, H * .032, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', pt.x, ty + 2); c.restore();
      if (I.stirReady) {
        var pr = I.stir[i] / cfg.stirT, p = TV.players[i], by = mouthY - H * .2, done = pr >= 1;
        c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; TV.rr(c, pt.x - pw / 2, by, pw, 20, 10); c.fill(); c.fillStyle = done ? '#69db7c' : col; TV.rr(c, pt.x - pw / 2, by, Math.max(14, pw * pr), 20, 10); c.fill();
        c.font = '900 ' + Math.round(H * .045) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff';
        var msg = !p.present ? '❓ 站進畫面' : done ? '✔ 好了！' : p.stirOK ? '🌀 很好！繼續' : '🙌 雙手舉高，轉一轉';
        c.strokeText(msg, pt.x, by - 6); c.fillText(msg, pt.x, by - 6); c.restore();
      }
    });
    // recipe card + steps
    var rx = W * .03, ry = H * .21;
    c.save(); c.fillStyle = 'rgba(255,248,230,.9)'; TV.rr(c, rx, ry, W * .22, H * .2, 18); c.fill();
    c.fillStyle = '#7a4b12'; c.font = '900 ' + Math.round(H * .035) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('今日湯料 Recipe', rx + W * .11, ry + H * .03, W * .21);
    if (cfg.id === '3') { for (var k = 0; k < 3; k++) { c.globalAlpha = I.ing.length > k ? 1 : .3; c.font = (H * .08) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText(I.ing.length > k ? '🥣' : '⚪', rx + W * .04 + k * W * .06, ry + H * .13); } }
    else I.need.forEach(function (t, k) { c.globalAlpha = I.ing.indexOf(t) >= 0 ? .35 : 1; var s = TV.sprite('kitchen-food', { anim: 'f' + t, row: t }); s.draw(c, rx + W * .04 + k * W * .06, ry + H * .115, H * .09); if (I.ing.indexOf(t) >= 0) { c.globalAlpha = 1; c.font = (H * .07) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillStyle = '#2f9e44'; c.fillText('✔', rx + W * .04 + k * W * .06, ry + H * .14); } });
    c.restore();
    var steps = ['① 接食物', '② 攪一攪', '③ 好湯！'], cs = I.stirReady ? 1 : 0;
    c.save(); c.font = '900 ' + Math.round(H * .027) + 'px ' + TV.FONT; c.textBaseline = 'middle'; c.textAlign = 'center';
    steps.forEach(function (t, k) { var x = W * .03 + k * W * .075, w = W * .072, y = H * .135; c.fillStyle = k < cs ? '#69db7c' : k === cs ? '#ffd43b' : 'rgba(0,0,0,.4)'; TV.rr(c, x, y, w, H * .06, 14); c.fill(); c.fillStyle = k === cs ? '#3b2a00' : '#fff'; c.fillText(t, x + w / 2, y + H * .03, w - 4); });
    c.restore();
    if (I.stirReady) TV.prompt(c, I.mode >= 2 ? '🙌 舉高雙手一起攪！ · Stir together!' : '🙌 舉高雙手攪一攪！ · Hands up to stir!', H * .16, .037);
    else if (I.hint > 0) TV.prompt(c, '↔ 左右移動接食物 · Step sideways to catch!', H * .16, .037);
    if (I.flash > 0) { c.save(); c.globalAlpha = Math.min(1, I.flash) * .25; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.kitchen = g;
})();
