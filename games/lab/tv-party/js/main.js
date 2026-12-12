/* TV Party — screen flow: boot -> calibration -> hub -> (mode) -> game -> result */
(function () {
  var TV = window.TV, $ = function (id) { return document.getElementById(id); };
  var ORDER = ['kitchen', 'shadow', 'dragon', 'bubbles', 'jungle'], cur = null, curMode = null, left = 0, total = 60, over = 0, calT = 0, calOK = 0;
  function zyIn(z) { var m = /^(.*?)([ˊˇˋ˙])$/.exec(z); return m ? '<span class="zl">' + m[1] + '</span><span class="zt">' + m[2] + '</span>' : '<span class="zl">' + z + '</span>'; }
  function zhHTML(a) { return a.map(function (c) { return '<span class="zh">' + c[0] + '<span class="zy">' + zyIn(c[1]) + '</span></span>'; }).join(''); }
  var TITLE = [['電', 'ㄉㄧㄢˋ'], ['視', 'ㄕˋ'], ['派', 'ㄆㄞˋ'], ['對', 'ㄉㄨㄟˋ']];
  $('hubTitle').innerHTML = '📺 ' + zhHTML(TITLE); $('calTitle').innerHTML = '📺 ' + zhHTML(TITLE);
  function show(id) { TV.state = id === 'game' ? 'game' : id === 'result' ? 'result' : id; ['calib', 'hub', 'mode', 'result'].forEach(function (s) { $('scr-' + s).classList.toggle('on', s === id); }); }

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
  $('hubCal').addEventListener('click', function () { goCalib(); });

  /* ---------- calibration (hands-free) ---------- */
  function goCalib() { calT = 0; calOK = 0; show('calib'); TV.onFrame = frameCalib; TV.say('請站到畫面中間，讓全身入鏡', { force: true }); }
  function startPlay() { TV.audio.unlock(); goHub(); }
  $('calGo').addEventListener('click', startPlay);
  $('calSkip').addEventListener('click', function () { TV.forceSim = true; TV.camOK = false; startPlay(); });
  function frameCalib(dt, c) {
    var W = TV.W, H = TV.H; calT += dt; TV.drawBG(c, 'bg-hub');
    if (TV.camOK && !TV.forceSim) TV.drawCam(c, .9);
    var n = TV.players.filter(function (p) { return p.present; }).length, full = TV.players.some(function (p) { return p.present && p.lm && p.lm[0].y > H * .05 && p.lm[27].y < H * .98 && p.lm[28].y < H * .98; });
    $('calChk').innerHTML = '<span class="' + (TV.camOK ? 'ok' : '') + '">📷 ' + (TV.camState === 'loading' ? '載入中…' : TV.camOK ? '攝影機 OK' : '沒有攝影機') + '</span><span class="' + (n ? 'ok' : '') + '">🧍 ' + n + '</span><span class="' + (full ? 'ok' : '') + '">📏 全身</span>';
    $('calMsg').textContent = TV.camOK ? (n ? '舉起手來揮一揮就開始！ · Wave to start!' : '站到中間… · Step into view') : (TV.camState === "fail" ? '❌ ' + (TV.camMsg || '') : '允許攝影機，或按「滑鼠」· Allow camera, or use mouse');
    if (TV.camOK && n && TV.players.some(function (p) { return p.present && p.wave; })) { calOK += dt; if (calOK > .8) { startPlay(); return; } } else calOK = Math.max(0, calOK - dt);
    if (TV.camOK) TV.drawAura(c); if (n) TV.handSparkles(0);
  }

  /* ---------- hub frame ---------- */
  function frameHub(dt, c) {
    TV.drawBG(c, 'bg-hub'); if (TV.camOK) TV.drawCam(c, .35);
    thumbs.forEach(function (t) { t.sp.update(dt); var x = t.cv.getContext('2d'); x.clearRect(0, 0, 200, 200); t.sp.draw(x, 100, 190, 170, { bottom: true }); });
    if (TV.camOK) TV.drawAura(c);
  }
  function goHub() { cur = null; show('hub'); TV.setMask(false); buildHub(); TV.onFrame = frameHub; TV.exitCb = null; if (!goHub.said) { goHub.said = 1; TV.say('選一個遊戲，用手指一指！', { force: true }); } }

  /* ---------- game ---------- */
  function pick(id) {
    var g = TV.games[id]; cur = id;
    if (g.modes) { $('modeTitle').innerHTML = zhHTML(g.zh); var bx = $('modeBtns'); bx.innerHTML = ''; g.modes.forEach(function (m) { var b = document.createElement('button'); b.className = 'big dw'; b.innerHTML = m.icon + ' ' + m.zh + '<br><small style="font-size:.5em">' + m.en + '</small>'; b.onclick = function () { launch(id, m.id); }; bx.appendChild(b); }); show('mode'); TV.onFrame = frameHub; return; }
    launch(id);
  }
  function launch(id, mid) {
    var g = TV.games[id], cfg = TV.cfg(); cur = id; curMode = mid; TV.parts && (TV.parts.length = 0);
    total = cfg.round; left = total; over = 0; g.init(cfg, TV.store.mode, mid); TV.state = 'game'; show('game'); TV.exitCb = goHub; TV.onFrame = frameGame;
    try { KA && KA.progress && KA.progress({ where: id, pct: 0, detail: cfg.name }); } catch (e) { }
  }
  function frameGame(dt, c) {
    var g = TV.games[cur], cfg = TV.cfg();
    if (!(g.hold && g.hold())) left -= dt;
    g.update(dt); g.draw(c); TV.hud(c, g.score, left, total, '');
    if (left <= 0 && !over) { over = 1; finish(); }
  }
  function finish() {
    var g = TV.games[cur], cfg = TV.cfg(), s = g.stars(g.score, cfg); setBest(cur, s);
    TV.audio.sfx('win'); TV.cheer(); TV.burst(TV.W / 2, TV.H / 2, 80, { shape: 'star', size: 14, speed: 650, life: 1.6 });
    $('resTitle').innerHTML = zhHTML(g.zh); $('resStars').innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < s ? '' : 'off') + '">⭐</i>'; }).join('');
    $('resScore').textContent = '⭐ ' + g.score; show('result'); TV.state = 'result'; TV.exitCb = goHub;
    try { KA && KA.progress && KA.progress({ where: cur, pct: s * 33, detail: 'score ' + g.score }); } catch (e) { }
    TV.onFrame = function (dt, c) { g.draw(c); };
  }
  $('resAgain').addEventListener('click', function () { launch(cur, curMode); });
  $('resHub').addEventListener('click', goHub);

  /* ---------- boot ---------- */
  function boot() {
    TV.resize(); addEventListener('resize', TV.resize);
    var done = function () { TV.start(); goCalib(); var u = TV.startCamera && TV.startCamera(); if (u && u.catch) u.catch(function () { }); };
    TVAssets.load('assets/', 6000).then(done, done);
    document.addEventListener('pointerdown', function () { TV.audio.unlock(); }, { once: true });
  }
  window.__test = {
    state: function () { return { screen: TV.state, game: cur, left: left, score: cur ? TV.games[cur].score : 0, tier: TV.store.tier, mode: TV.store.mode }; },
    solve: function () { if (TV.state === 'calib') startPlay(); else if (TV.state === 'hub') pick(ORDER[0]); else if (TV.state === 'game') left = 0.01; else if (TV.state === 'result') goHub(); },
    pick: function (id, mid) { goHub(); if (TV.games[id].modes) launch(id, mid || 'jam'); else launch(id); }, hub: goHub, TV: TV, setTier: function (t) { TV.setTier(t); }, setMode: function (m) { TV.setMode(m); }
  };
  boot();
})();
