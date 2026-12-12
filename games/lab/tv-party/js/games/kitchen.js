/* 怪獸大廚房 Monster Kitchen: slide the pot to catch food, raise hands to stir, wave to swat burnt food. 2P = one giant co-op pot. */
(function () {
  var TV = window.TV, g = { id: 'kitchen', score: 0 }, I = {};
  g.zh = [['怪', 'ㄍㄨㄞˋ'], ['獸', 'ㄕㄡˋ'], ['大', 'ㄉㄚˋ'], ['廚', 'ㄔㄨˊ'], ['房', 'ㄈㄤˊ']]; g.en = 'Monster Kitchen';
  g.thumb = { key: 'kitchen-chef', anim: 'dance' }; g.target = { 3: 12, 6: 20, 9: 32 };
  var FOODS = 8, NAMES = ['紅蘿蔔', '番茄', '蘑菇', '青菜', '起司', '小魚', '麵包', '胡椒'];
  g.init = function (cfg, mode) {
    I = { cfg: cfg, mode: mode, items: [], spawnT: 1, potX: TV.W / 2, potV: 0, ing: [], need: [], stir: 0, stirReady: false, chefT: 0, chef: TV.sprite('kitchen-chef', { anim: 'idle' }), caul: TV.sprite('kitchen-cauldron', { anim: 'bubble' }), potSq: new TV.Squash(), said: {}, soups: 0, hint: 6 };
    g.score = 0; newRecipe(); TV.say('左右移動，接住掉下來的食物！', { force: true }); TV.setMask(false);
  };
  function newRecipe() {
    var c = I.cfg; I.ing = []; I.stirReady = false; I.stir = 0;
    if (c.id === '3') I.need = []; else { var a = []; while (a.length < (c.id === '6' ? 2 : 3)) { var t = Math.floor(Math.random() * 7); if (a.indexOf(t) < 0) a.push(t); } I.need = a; }
  }
  function recipeDone() { return I.cfg.id === '3' ? I.ing.length >= 3 : I.need.every(function (t) { return I.ing.indexOf(t) >= 0; }); }
  function potH() { return TV.H * .26 * (I.mode === 2 ? 1.35 : 1) * (1 + (I.cfg.hit - 1) * .35); }
  function potW() { return potH() * .95 * I.cfg.hit; }
  function who() { return TV.players.filter(function (p, i) { return p.present && (I.mode === 2 || i === 0); }); }
  g.update = function (dt) {
    var W = TV.W, H = TV.H, cfg = I.cfg, ps = who();
    if (ps.length) { var tx = ps.reduce(function (a, p) { return a + p.hip.x; }, 0) / ps.length; I.potX += (tx - I.potX) * Math.min(1, dt * 9); }
    I.chef.update(dt); I.caul.update(dt); I.potSq.update(dt); I.chefT = Math.max(0, I.chefT - dt); I.hint -= dt;
    if (I.chefT <= 0 && I.chef.pname !== 'idle') I.chef.setAnim('idle');
    // spawn
    I.spawnT -= dt;
    if (I.spawnT <= 0) {
      I.spawnT = cfg.spawn * (I.mode === 2 ? .75 : 1) * TV.rnd(.8, 1.2);
      var hz = Math.random() < (cfg.id === '3' ? .12 : cfg.id === '6' ? .18 : .26), type;
      if (hz) type = Math.random() < .5 ? 'toast' : 'bug';
      else { type = (I.need.length && Math.random() < .55) ? I.need[Math.floor(Math.random() * I.need.length)] : Math.floor(Math.random() * FOODS); }
      var spr = hz ? TV.sprite('kitchen-hazard', { anim: type, row: type === 'toast' ? 0 : 1 }) : TV.sprite('kitchen-food', { anim: 'f' + type, row: type });
      I.items.push({ x: TV.rnd(W * .08, W * .92), y: -40, vy: H * .3 * cfg.speed * TV.rnd(.85, 1.2), hz: hz, type: type, spr: spr, rot: 0, vr: TV.rnd(-2, 2), vx: 0 });
      if (hz && !I.said.hz) { I.said.hz = 1; TV.say('焦焦的東西，揮手趕走！'); }
    }
    var mouthY = H * .74, hands = TV.hands();
    for (var i = I.items.length - 1; i >= 0; i--) {
      var it = I.items[i]; it.spr.update(dt); it.y += it.vy * dt; it.x += it.vx * dt; it.rot += it.vr * dt;
      // swat hazards
      if (it.hz && !it.gone) for (var h = 0; h < hands.length; h++) {
        var hd = hands[h], p = TV.players[hd.p], fast = cfg.id === '3' || p.spd[hd.k === 15 || hd.k === 19 ? 0 : 1] > H * .3;
        if (fast && Math.hypot(hd.x - it.x, hd.y - it.y) < H * .13 * cfg.hit) { it.gone = true; it.vx = (it.x < hd.x ? -1 : 1) * W * .9; it.vy = -H * .5; TV.burst(it.x, it.y, 14, { colors: ['#fff', '#ffd43b', '#adb5bd'], shape: 'star', size: 9 }); TV.audio.sfx('whoosh'); g.score += 1; TV.text(it.x, it.y, '+1', '#ffd43b'); I.chef.setAnim('dance'); I.chefT = .5; TV.doHit(.04); break; }
      }
      // catch
      if (!it.gone && it.y > mouthY - 20 && it.y < mouthY + 50 && Math.abs(it.x - I.potX) < potW() / 2) {
        I.items.splice(i, 1); I.potSq.hit(1.18, .8);
        if (it.hz) {
          TV.burst(it.x, it.y, 12, { colors: ['#555', '#888', '#ff8787'], g: -80, size: 10 }); TV.doShake(cfg.fail ? 10 : 4); I.chef.setAnim('dizzy'); I.chefT = 1; TV.audio.sfx('bad');
          if (cfg.fail) { g.score = Math.max(0, g.score - 1); TV.text(it.x, mouthY - 30, '-1', '#ff6b6b'); } else TV.text(it.x, mouthY - 30, '噗！', '#ffd43b');
        } else {
          var good = I.need.indexOf(it.type) >= 0 && I.ing.indexOf(it.type) < 0; if (!I.stirReady) { if (cfg.id === '3' || good) I.ing.push(it.type); }
          g.score += good ? 2 : 1; TV.burst(it.x, mouthY - 20, good ? 22 : 12, { colors: ['#ffd43b', '#ff8787', '#8ce99a', '#74c0fc'], shape: 'star', size: 9, dir: -1.57, spread: .9, speed: 380 });
          TV.text(it.x, mouthY - 50, good ? '+2' : '+1', good ? '#ffd43b' : '#fff'); TV.audio.sfx('munch'); TV.audio.sfx('star'); I.chef.setAnim('chomp'); I.chefT = .55; TV.doHit(.03);
          if (!I.stirReady && recipeDone()) { I.stirReady = true; I.stir = 0; TV.say('湯料夠了！舉高雙手，攪一攪！', { force: true }); }
        }
        continue;
      }
      if (it.y > H + 80 || it.x < -200 || it.x > W + 200) I.items.splice(i, 1);
    }
    // stir: raise both hands & move them
    if (I.stirReady) {
      var okAll = ps.length && ps.every(function (p) { return (p.handsUp || p.raised > .45) && p.act > (cfg.id === '3' ? .06 : .14); });
      if (okAll) { I.stir += dt; I.chef.setAnim('stir'); I.chefT = .2; if (Math.random() < dt * 25) TV.burst(I.potX + TV.rnd(-30, 30), mouthY - 30, 1, { colors: ['#fff', '#ffe066'], g: -120, speed: 80, size: 9, life: 1.2 }); }
      else I.stir = Math.max(0, I.stir - dt * .5);
      if (I.stir >= cfg.stirT) { g.score += 5; I.soups++; TV.burst(I.potX, mouthY - 40, 50, { shape: 'star', size: 11, speed: 520, dir: -1.57, spread: 1.2 }); TV.text(I.potX, mouthY - 90, '+5 好湯！', '#ffd43b', 54); TV.audio.sfx('win'); TV.cheer(); I.chef.setAnim('dance'); I.chefT = 1.8; TV.doShake(6); newRecipe(); }
    }
    if (I.hint > 0 && I.hint < 5.9) I.hintShow = true;
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H, cfg = I.cfg; TV.drawBG(c, 'bg-kitchen'); TV.drawCam(c, .14);
    // chef
    I.chef.draw(c, W * .1, H * .985, H * .3, { bottom: true }); 
    // items
    I.items.forEach(function (it) { it.spr.draw(c, it.x, it.y, H * .12, { rot: it.rot * .25 }); });
    // pot
    var mouthY = H * .74, ph = potH(), pw = potW();
    I.caul.draw(c, I.potX, H * .98, ph, { bottom: true, sx: I.potSq.sx, sy: I.potSq.sy });
    // recipe card
    var rx = W * .03, ry = H * .13;
    c.save(); c.fillStyle = 'rgba(255,248,230,.88)'; TV.rr(c, rx, ry, W * .22, H * .15, 18); c.fill();
    if (cfg.id === '3') { for (var k = 0; k < 3; k++) { c.globalAlpha = I.ing.length > k ? 1 : .3; c.font = (H * .08) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText(I.ing.length > k ? '🥣' : '⚪', rx + W * .04 + k * W * .06, ry + H * .1); } }
    else I.need.forEach(function (t, k) { c.globalAlpha = I.ing.indexOf(t) >= 0 ? .35 : 1; var s = TV.sprite('kitchen-food', { anim: 'f' + t, row: t }); s.draw(c, rx + W * .04 + k * W * .06, ry + H * .075, H * .09); if (I.ing.indexOf(t) >= 0) { c.globalAlpha = 1; c.font = (H * .06) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillStyle = '#2f9e44'; c.fillText('✔', rx + W * .04 + k * W * .06, ry + H * .1); } });
    c.restore();
    if (I.stirReady) { var pr = I.stir / cfg.stirT; c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; TV.rr(c, I.potX - pw / 2, mouthY - H * .2, pw, 18, 9); c.fill(); c.fillStyle = '#ffd43b'; TV.rr(c, I.potX - pw / 2, mouthY - H * .2, Math.max(12, pw * pr), 18, 9); c.fill(); c.restore(); TV.prompt(c, '🙌 舉高雙手，攪一攪！', H * .22); }
    else if (I.hint > 0) TV.prompt(c, '↔ 左右移動，接食物！', H * .22);
    TV.drawAura(c);
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.kitchen = g;
})();
