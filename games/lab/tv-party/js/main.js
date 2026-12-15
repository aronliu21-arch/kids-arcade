/* TV Party — screen flow: boot -> calibration -> hub -> (mode) -> game -> result */
(function () {
  var TV = window.TV, $ = function (id) { return document.getElementById(id); };
  var ORDER = ['kitchen', 'shadow', 'dragon', 'bubbles', 'sports', 'workshop'], cur = null, curMode = null, left = 0, total = 60, over = 0;
  function zyIn(z) { var m = /^(.*?)([ˊˇˋ˙])$/.exec(z); return m ? '<span class="zl">' + m[1] + '</span><span class="zt">' + m[2] + '</span>' : '<span class="zl">' + z + '</span>'; }
  function zhHTML(a) { return a.map(function (c) { return '<span class="zh">' + c[0] + '<span class="zy">' + zyIn(c[1]) + '</span></span>'; }).join(''); }
  var TITLE = [['電', 'ㄉㄧㄢˋ'], ['視', 'ㄕˋ'], ['派', 'ㄆㄞˋ'], ['對', 'ㄉㄨㄟˋ']];
  $('hubTitle').innerHTML = '📺 ' + zhHTML(TITLE); $('calTitle').innerHTML = '📺 ' + zhHTML(TITLE);
  function show(id) { var kv = document.getElementById('kaVer'); if (kv) kv.style.display = id === 'calib' ? '' : 'none'; TV.resetDwell(); TV.state = id === 'game' ? 'game' : id === 'result' ? 'result' : id; ['calib', 'hub', 'mode', 'result'].forEach(function (s) { $('scr-' + s).classList.toggle('on', s === id); }); }

  /* ---------- hub ---------- */
  var thumbs = [];
  function buildHub() {
    var box = $('cards'); box.innerHTML = ''; thumbs = [];
    ORDER.forEach(function (id) {
      var g = TV.games[id], b = document.createElement('button'); b.className = 'card dw'; b.dataset.g = id;
      b.innerHTML = '<canvas width="200" height="200"></canvas><div class="t">' + zhHTML(g.zh) + '</div><div class="e">' + g.en + '</div><div class="stars" id="st-' + id + '"></div>';
      b.addEventListener('click', function () { TV.audio.unlock(); pick(id); }); box.appendChild(b);
      thumbs.push({ cv: b.querySelector('canvas'), g: g, sp: TV.sprite(g.thumb.key, { anim: g.thumb.anim, row: g.thumb.row }) });
    });
    refreshHub();
  }
  function best(id) { try { return (JSON.parse(localStorage.getItem('tvparty.best') || '{}')[TV.store.tier + id]) || 0; } catch (e) { return 0; } }
  function setBest(id, s) { try { var o = JSON.parse(localStorage.getItem('tvparty.best') || '{}'), k = TV.store.tier + id; if ((o[k] || 0) < s) { o[k] = s; localStorage.setItem('tvparty.best', JSON.stringify(o)); } } catch (e) { } }
  function refreshHub() {
    Array.prototype.forEach.call($('pBadges').children, function (b) { b.classList.toggle('on', +b.dataset.p === TV.store.mode); });
    Array.prototype.forEach.call($('kBadges').children, function (b) { b.classList.toggle('on', b.dataset.t === TV.store.tier); });
    ORDER.forEach(function (id) { var n = best(id); $('st-' + id).textContent = n ? '⭐'.repeat(n) + '☆'.repeat(3 - n) : '☆☆☆'; });
  }
  Array.prototype.forEach.call($('pBadges').children, function (b) { b.addEventListener('click', function () { TV.audio.unlock(); TV.setMode(+b.dataset.p); TV.audio.sfx('pop'); refreshHub(); }); });
  Array.prototype.forEach.call($('kBadges').children, function (b) { b.addEventListener('click', function () { TV.audio.unlock(); TV.setTier(b.dataset.t); TV.audio.sfx('pop'); refreshHub(); }); });
  $('hubSnd').addEventListener('click', function () { TV.audio.muted = !TV.audio.muted; $('hubSnd').textContent = TV.audio.muted ? '🔇' : '🔊'; });
  $('hubVoice').addEventListener('click', function () { if (window.KAVoice && KAVoice.picker) KAVoice.picker(); else TV.say('你好！', { force: true }); });
  $('hubCal').addEventListener('click', function () { TV.forceSim = TV.demo; goCalib(); TV.startCamera(); });

  /* ---------- calibration (hands-free) ---------- */
  function goCalib() { show('calib'); TV.onFrame = frameCalib; TV.say('請站到畫面中間，讓全身入鏡', { force: true }); }
  function startPlay() { TV.audio.unlock(); goHub(); }
  $('calGo').addEventListener('click', startPlay);
  $('calSkip').addEventListener('click', function () { TV.forceSim = true; TV.stopCamera(); startPlay(); });
  function frameCalib(dt, c) {
    var W = TV.W, H = TV.H; TV.drawBG(c, 'bg-hub');
    if (TV.camOK && !TV.forceSim) TV.drawCam(c, .9);
    var n = TV.players.filter(function (p) { return p.present; }).length, full = TV.players.some(function (p) { return p.present && p.lm && p.lm[0].y > H * .05 && p.lm[27].y < H * .98 && p.lm[28].y < H * .98; });
    $('calChk').innerHTML = '<span class="' + (TV.camOK ? 'ok' : '') + '">📷 ' + (TV.camState === 'loading' ? '載入中…' : TV.camOK ? '攝影機 OK' : '沒有攝影機') + '</span><span class="' + (n ? 'ok' : '') + '">🧍 ' + n + '</span><span class="' + (full ? 'ok' : '') + '">📏 全身</span>';
    $('calMsg').textContent = TV.camOK ? (n ? '舉手停住或點選 · Raise and hold, or click' : '站到中間… · Step into view') : '允許攝影機，或直接點選 · Allow camera, or click to continue';
    TV.drawAura(c); if (n) TV.handSparkles(0);
  }

  /* ---------- hub frame ---------- */
  function frameHub(dt, c) {
    TV.drawBG(c, 'bg-hub'); if (TV.camOK) TV.drawCam(c, .35);
    thumbs.forEach(function (t) { t.sp.update(dt); var x = t.cv.getContext('2d'); x.clearRect(0, 0, 200, 200); t.sp.draw(x, 100, 190, 170, { bottom: true }); });
    TV.drawAura(c);
  }
  function goHub() { if (cur && TV.state === 'game' && !over) record(cur, 'quit', 0); cur = null; if (TV.userMode) { TV.store.mode = TV.userMode; TV.userMode = 0; } show('hub'); TV.setMask(false); buildHub(); TV.onFrame = frameHub; TV.exitCb = null; if (!goHub.said) { goHub.said = 1; TV.say('選一個遊戲，用手指一指！', { force: true }); } }

  /* ---------- game ---------- */
  function pick(id) {
    var g = TV.games[id]; cur = id;
    if (g.modes) { $('modeTitle').innerHTML = zhHTML(g.zh); var bx = $('modeBtns'); bx.innerHTML = ''; g.modes.forEach(function (m) { var b = document.createElement('button'); b.className = 'big dw'; b.innerHTML = m.icon + ' ' + m.zh + '<br><small style="font-size:.5em">' + m.en + '</small>'; b.onclick = function () { launch(id, m.id); }; bx.appendChild(b); }); show('mode'); TV.onFrame = frameHub; return; }
    launch(id);
  }
  var t0 = 0;
  function record(id, how, stars) { /* auto play record for the next update: sent to the tracker sheet (Progress tab) after each game */
    if (TV.demo) return;
    try { var g = TV.games[id], cfg = TV.cfg(), o = { v: '4.17', how: how, tier: cfg.name, p: TV.store.mode, sc: g.score, st: stars || 0, sec: Math.round((performance.now() - t0) / 1000), cam: TV.camOK ? 1 : 0, ac: TV.audio.running() ? 1 : 0 }; if (g.stats) { var x = g.stats(), y = {}; for (var k in x) if (k.charAt(0) !== '_') y[k] = x[k]; o.g = y; }
      var d = JSON.stringify(o); if (d.length > 480) d = d.slice(0, 480); if (window.KA && KA.progress) KA.progress({ where: 'tv-party/' + id, pct: (stars || 0) * 33, detail: d }); } catch (e) { }
  }
  TV.record = record;
  function launch(id, mid) {
    var g = TV.games[id]; cur = id; curMode = mid; TV.userMode = TV.userMode || TV.store.mode;
    if (!TV.camOK || TV.forceSim) { startGame(id, mid); return; }
    /* v4.2: count the people in front of the TV before the game starts */
    TV.parts && (TV.parts.length = 0); TV.store.mode = 3; TV.state = 'game'; show('game'); TV.exitCb = goHub;
    var dt0 = 0, stable = 0, lastN = 0, said = 0;
    TV.onFrame = function (dt, c) {
      dt0 += dt; var n = TV.detectedCount();
      if (n === lastN && n > 0) stable += dt; else { stable = 0; lastN = n; }
      c.fillStyle = '#10163a'; c.fillRect(0, 0, TV.W, TV.H); TV.drawCam(c, 1); TV.drawAura && TV.drawAura(c);
      TV.prompt(c, '👥 站好位置，正在數人數… 看到 ' + n + ' 人 Counting players: ' + n, TV.H * .14);
      TV.prompt(c, '一起揮揮手！ Wave hello!', TV.H * .86);
      if (!said) { said = 1; TV.say('大家站好，我來數數有幾個人！', { force: true }); }
      if ((stable > 1.2 && dt0 > 2.2) || dt0 > 7) { var cnt = Math.max(1, Math.min(3, lastN || 1)); TV.store.mode = cnt; startGame(id, mid); }
    };
  }
  /* v4.17: every game opens with a "do this first" + "how you score" card (Sports has its own intro scene) */
  var INTRO = {
    kitchen: { icon: '🍳', first: '看你的食譜卡，左右移動鍋子接食材！', fe: 'Read YOUR recipe card, move your pot to catch the food', how: '接對食材 +2 · 做菜：湯=舉手轉 披薩=拍手 拉麵=跳 · 完成 +5 · 焦焦的揮手趕走', he: 'Right food +2 · Cook: soup=stir, pizza=clap, noodles=jump · Dish +5 · Wave burnt food away' },
    shadow: { icon: '💃', first: '跟著舞蹈朋友擺一樣的姿勢！', fe: 'Copy the dancer’s pose', how: '圈圈合起來前擺對 +3 · 完美 +5 · 連續三步都對 +3', he: 'Match before the ring closes: +3 · Perfect: +5 · 3 in a row: +3' },
    dragon: { icon: '🐲', first: '照蛋下的卡片做：拍手、跳、舉手，孵出小龍！', fe: 'Hatch it: clap, jump, hands up. Then fly!', how: '手舉高飛高、放低飛低 · 水果寶石 +1 · 金環 +3 · 躲開雷雲', he: 'Arms up = fly up · Gems +1 · Rings +3 · Dodge storm clouds' },
    bubbles: { icon: '🫧', first: '戳破泡泡，畫出圖畫，找出藏起來的小動物！', fe: 'Pop bubbles to reveal the picture and find hidden animals', how: '泡泡 +1 · 找到小動物 +5 · 趕走搗蛋雲 +2 · 畫完 +10', he: 'Bubble +1 · Hidden animal +5 · Cloud +2 · Finish picture +10' },
    workshop: { icon: '🎄', first: '看訂單，一步一步做動作！', fe: 'Read the order and do each move', how: '每做完一步 +1 · 玩具完成 +5', he: 'Each step +1 · Finished toy +5' }
  };
  function introThen(id, go) {
    var I0 = INTRO[id]; if (!I0) { go(); return; }
    var t = 0, done = 0, g = TV.games[id], dur = 5.5; TV.setMask(false); TV.state = 'game'; show('game'); TV.exitCb = goHub;
    var self = null, skip = function () { if (done) return; done = 1; removeEventListener('pointerdown', skip); if (TV.onFrame === self) go(); }; setTimeout(function () { addEventListener('pointerdown', skip); }, 600);
    TV.say(I0.first, { force: true });
    TV.onFrame = self = function (dt, c) {
      t += dt; var W = TV.W, H = TV.H; c.fillStyle = '#10163a'; c.fillRect(0, 0, W, H); TV.drawCam(c, .35);
      c.fillStyle = 'rgba(10,15,50,.62)'; c.fillRect(0, 0, W, H); c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      var T = function (txt, y, fs, col, lw) { var px0 = Math.round(H * fs); c.font = '900 ' + px0 + 'px ' + TV.FONT; var mw = c.measureText(txt).width; if (mw > W * .92) px0 = Math.floor(px0 * W * .92 / mw); c.font = '900 ' + px0 + 'px ' + TV.FONT; c.lineWidth = lw || 9; c.strokeStyle = 'rgba(0,0,0,.65)'; c.fillStyle = col; c.strokeText(txt, W / 2, y); c.fillText(txt, W / 2, y); };
      c.font = Math.round(H * .2) + 'px ' + TV.FONT; c.fillText(I0.icon, W / 2, H * .2 + Math.sin(t * 5) * H * .012);
      T(g.zh.map(function (z) { return z[0]; }).join(''), H * .38, .085, '#ffd43b', 11);
      T('① 先做這個 First', H * .5, .045, '#74c0fc'); T(I0.first, H * .58, .06, '#fff'); T(I0.fe, H * .645, .035, '#e7f5ff', 6);
      T('② 怎麼得分 How to score', H * .75, .045, '#74f0a0'); T(I0.how, H * .82, .045, '#fff', 7); T(I0.he, H * .88, .03, '#e7f5ff', 5);
      c.font = '900 ' + Math.round(H * .08) + 'px ' + TV.FONT; var cd = Math.max(1, Math.ceil(dur - t)); c.fillStyle = '#ffd43b'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 8; c.strokeText(String(cd), W * .9, H * .2); c.fillText(String(cd), W * .9, H * .2);
      T('點一下螢幕跳過 Tap to skip', H * .955, .028, 'rgba(255,255,255,.8)', 5); c.restore();
      if (t >= dur) skip();
    };
  }
  function startGame(id, mid) { if (INTRO[id] && !startGame.skipIntro && !TV.demo) { introThen(id, function () { startGame.skipIntro = 1; startGame(id, mid); startGame.skipIntro = 0; }); return; }
    startGame2(id, mid); }
  function startGame2(id, mid) {
    var g = TV.games[id], cfg = TV.cfg(); TV.parts && (TV.parts.length = 0); TV.cmbReset(); var want = TV.store.mode;
    /* v3.8: a game that does not support 3 players yet plays as 2P, then the chosen mode comes back at the hub */
    TV.store.mode = Math.min(want, g.maxP || 3); if (TV.store.mode < want) setTimeout(function () { TV.say('這個遊戲先讓兩個人玩！'); }, 2500);
    TV.say && TV.camOK && !TV.forceSim && setTimeout(function () { TV.say('這次有 ' + TV.store.mode + ' 個人玩！'); }, 300);
    if (TV.camOK && !TV.forceSim) TV.players.forEach(TV.resetPlayerMotion);
    t0 = performance.now(); total = cfg.round; left = total; over = 0; maxMode = TV.store.mode; lc = { n: -1, t: 0 }; TV.comboY2 = null; g.init(cfg, TV.store.mode, mid); TV.setMask(true); TV.state = 'game'; show('game'); TV.exitCb = goHub; TV.onFrame = frameGame;
  }
  // A brief tracking loss must not rebuild the playfield.
  var lc = { n: -1, t: 0 }, maxMode = 1;
  function applyMode(g, count) {
    var mode = Math.max(1, Math.min(count, g.maxP || 3));
    if (mode === TV.store.mode) return;
    TV.store.mode = mode;
    maxMode = Math.max(maxMode, mode);
    TV.players.forEach(TV.resetPlayerMotion);
    g.setMode(mode);
    TV.modeVeil = .7; if (TV.camOK) TV.say('現在有 ' + mode + ' 個人玩！', { force: true });
  }
  function liveCount(dt, g, count) { /* v4.17: add players fast (1 s), drop them slowly (3 s), ignore one-frame flicker */
    var smp = lc.s = lc.s || []; smp.push({ t: TV.t, n: count }); while (smp.length && TV.t - smp[0].t > .7) smp.shift();
    var hi = 0; smp.forEach(function (q) { hi = Math.max(hi, q.n); });
    var candidate = Math.min(hi, g.maxP || 3), cur = TV.store.mode;
    if (candidate !== lc.n) { lc.n = candidate; lc.t = 0; }
    lc.t += dt;
    if (candidate > 0 && candidate !== cur && lc.t >= (candidate > cur ? 1 : 3)) applyMode(g, candidate);
    return candidate === 0 && lc.t >= 1.5;
  }
  function frameGame(dt, c, elapsed) {
    var g = TV.games[cur], count = TV.demo ? demoCount : TV.camOK && !TV.forceSim ? TV.detectedCount() : null;
    var waiting = count !== null && liveCount(elapsed, g, count);
    if (!waiting) {
      if (!(g.hold && g.hold())) left -= dt;
      g.update(dt);
    }
    g.draw(c); TV.hud(c, g.score, left, total, g.tag ? g.tag() : '');
    if (TV.modeVeil > 0) { var va = Math.min(1, TV.modeVeil / .7); c.save(); c.globalAlpha = va * .55; c.fillStyle = '#10163a'; c.fillRect(0, 0, TV.W, TV.H); c.globalAlpha = Math.min(1, va * 1.6); TV.prompt(c, '👥 ' + TV.store.mode + ' 人一起玩！ ' + TV.store.mode + ' players', TV.H * .5); c.restore(); TV.modeVeil -= dt; }
    if (waiting) TV.prompt(c, '站進畫面繼續！ · Step into view!', TV.H * .43);
    if (left <= 0 && !over) { over = 1; finish(); }
  }
  function splitHTML(g) { /* v1.3: who scored what */
    var cm = TV.cmb, nP = maxMode, two = nP >= 2, u = g.splitU || '次', v = g.split ? g.split() : [cm[0].hits, cm[1].hits, cm[2].hits], bst = Math.max(cm[0].best, cm[1].best, cm[2].best);
    var chip = function (cls, name, n, b) { return '<span class="sp ' + cls + '"><b>' + name + '</b> ' + n + ' ' + u + (b > 1 ? ' · 🔥×' + b : '') + '</span>'; };
    if (!two) return bst > 1 ? '<span class="sp t">🔥 最高連擊 ×' + bst + '</span>' : '';
    if (cm[0].team && !g.split) return '<span class="sp t"><b>👥 團隊 Team</b> ' + cm[0].hits + ' 次' + (bst > 1 ? ' · 🔥×' + bst : '') + '</span>';
    return chip('p1', 'P1', v[0], cm[0].best) + chip('p2', 'P2', v[1], cm[1].best) + (nP === 3 ? chip('p3', 'P3', v[2] || 0, cm[2].best) : '') + '<span class="sp t"><b>👥 團隊 Team</b> ⭐ ' + g.score + '</span>';
  }
  function finish() {
    var g = TV.games[cur], cfg = TV.cfg(), s = g.stars(g.score, cfg); if (!TV.demo) setBest(cur, s);
    TV.audio.sfx('win'); TV.cheer(); TV.burst(TV.W / 2, TV.H / 2, 80, { shape: 'star', size: 14, speed: 650, life: 1.6 });
    $('resTitle').innerHTML = zhHTML(g.zh); $('resStars').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < s ? '' : 'off') + '">⭐</i>'; }).join('');
    $('resScore').textContent = '⭐ ' + g.score; $('resSplit').innerHTML = splitHTML(g); show('result'); TV.state = 'result'; TV.exitCb = goHub; buildMore();
    record(cur, 'done', s);
    TV.onFrame = function (dt, c) { g.draw(c); };
  }
  /* v2.7: after a game offer the other games; if nobody picks within 15 s a random other game starts */
  var NAMES = { kitchen: '🍳 廚房', shadow: '💃 舞蹈', dragon: '🐲 小龍', bubbles: '🫧 泡泡', sports: '🏅 運動', workshop: '🎄 工坊' }, nextT = 0, nextOn = false;
  function playOther(id) { nextOn = false; var g = TV.games[id]; cur = id; if (g.modes && g.modes[0]) { curMode = g.modes[0].id; launch(id, curMode); } else launch(id); }
  function buildMore() {
    var bx = $('resMore'); bx.innerHTML = ''; ORDER.forEach(function (id) { if (id === cur || !TV.games[id]) return; var b = document.createElement('button'); b.className = 'alt dw'; b.style.minHeight = '56px'; b.style.fontWeight = '900'; b.textContent = NAMES[id] || id; b.onclick = function () { playOther(id); }; bx.appendChild(b); });
    nextT = 15; nextOn = true; $('resNextT').textContent = '';
  }
  setInterval(function () { if (!nextOn) return; if (TV.state !== 'result') { nextOn = false; return; } nextT -= .25; var n = Math.max(0, Math.ceil(nextT)); $('resNextT').textContent = '👇 選別的遊戲，或 ' + n + ' 秒後自動換一個 · Pick another, or a random one starts in ' + n + 's'; if (nextT <= 0) { nextOn = false; var o = ORDER.filter(function (id) { return id !== cur && TV.games[id]; }); playOther(o[Math.floor(Math.random() * o.length)]); } }, 250);
  $('resAgain').addEventListener('click', function () { nextOn = false; launch(cur, curMode); });
  $('resHub').addEventListener('click', function () { nextOn = false; goHub(); });

  /* ---------- boot ---------- */
  function boot() {
    TV.resize(); addEventListener('resize', TV.resize);
    var done = function () { TV.start(); goCalib(); var u = TV.startCamera && TV.startCamera(); if (u && u.catch) u.catch(function () { }); };
    TVAssets.load('assets/', 6000).then(done, done);
    document.addEventListener('pointerdown', function () { TV.audio.unlock(); }, { once: true });
  }
  var demoCount = null;
  window.__test = {
    state: function () { return { screen: TV.state, game: cur, left: left, score: cur ? TV.games[cur].score : 0, tier: TV.store.tier, mode: TV.store.mode }; },
    solve: function () { if (TV.state === 'calib') startPlay(); else if (TV.state === 'hub') pick(ORDER[0]); else if (TV.state === 'game') left = 0; else if (TV.state === 'result') goHub(); },
    pick: function (id, mid) { goHub(); if (TV.games[id].modes) launch(id, mid || 'jam'); else launch(id); }, hub: goHub, TV: TV, setTier: function (t) { if (TV.demo) TV.store.tier = t; else TV.setTier(t); }, setMode: function (m) { if (TV.demo && TV.state === 'game' && cur) applyMode(TV.games[cur], m); else if (TV.demo) TV.store.mode = m; else TV.setMode(m); },
    setDetectedCount: function (n) { if (TV.demo && Number.isInteger(n) && n >= 0 && n <= 3) demoCount = n; }
  };
  boot();
})();
