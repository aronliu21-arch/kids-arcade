/* TV Party engine: profile tiers, audio+voice, camera/pose (1P/2P zones), sim input, sprites, particles, juice, gestures. */
(function () {
  'use strict';
  var TV = window.TV = { games: {}, state: 'boot', t: 0 };
  var $ = function (id) { return document.getElementById(id); };
  TV.$ = $;
  var clamp = TV.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = TV.lerp = function (a, b, t) { return a + (b - a) * t; };
  var rnd = TV.rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = TV.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  TV.dist = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); };

  /* ---------- profile / tiers (?kid=) ---------- */
  var TIERS = TV.TIERS = {
    '3': { id: '3', name: 'Milo', badge: 1, speed: .62, hit: 1.7, fail: false, round: 50, spawn: 1.5, tol: 62, poseNeed: .4, recipe: 1, timed: false, stirT: 1.2, hatch: .5 },
    '6': { id: '6', name: 'Lucas', badge: 2, speed: 1, hit: 1.25, fail: true, round: 60, spawn: 1.05, tol: 44, poseNeed: .66, recipe: 2, timed: false, stirT: 1.8, hatch: 1 },
    '9': { id: '9', name: 'Nora', badge: 3, speed: 1.45, hit: 1, fail: true, round: 75, spawn: .7, tol: 30, poseNeed: .8, recipe: 3, timed: true, stirT: 2.4, hatch: 1.4 }
  };
  var KIDMAP = { milo: '3', lucas: '6', nora: '9', tester: '6', '3': '3', '6': '6', '9': '9' };
  TV.store = { mode: 1, tier: '6' };
  try { var sv = JSON.parse(localStorage.getItem('tvparty.v1') || '{}'); if (sv.mode) TV.store.mode = sv.mode; if (sv.tier) TV.store.tier = sv.tier; } catch (e) { }
  (function () {
    var q = (new URLSearchParams(location.search).get('kid') || '').toLowerCase().replace(/[^0-9a-z]/g, '');
    // note: "?kid=3+" arrives as "3 " -> "3"
    if (KIDMAP[q]) TV.store.tier = KIDMAP[q];
  })();
  TV.save = function () { try { localStorage.setItem('tvparty.v1', JSON.stringify(TV.store)); } catch (e) { } };
  TV.cfg = function () { return TIERS[TV.store.tier] || TIERS['6']; };
  TV.setTier = function (t) { TV.store.tier = t; TV.save(); };
  TV.setMode = function (m) { TV.store.mode = m; TV.save(); };

  /* ---------- canvas ---------- */
  var cv = TV.cv = $('cv'), cx = TV.cx = cv.getContext('2d');
  var fxc = TV.fxc = $('fx'), fx = TV.fx2 = fxc.getContext('2d');
  TV.W = 1280; TV.H = 720; TV.DPR = 1;
  TV.resize = function () {
    var d = TV.DPR = Math.min(window.devicePixelRatio || 1, 1.5), w = TV.W = innerWidth, h = TV.H = innerHeight;
    [cv, fxc].forEach(function (c) { c.width = w * d; c.height = h * d; });
    cx.setTransform(d, 0, 0, d, 0, 0); fx.setTransform(d, 0, 0, d, 0, 0);
  };
  addEventListener('resize', TV.resize); TV.resize();
  var FONT = '"PingFang TC","Noto Sans TC",-apple-system,system-ui,sans-serif';
  TV.FONT = FONT;

  /* ---------- audio (Web Audio synth) ---------- */
  var ac = null, master = null;
  var AU = TV.audio = { muted: false };
  AU.unlock = function () {
    try {
      if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = .85; master.connect(ac.destination); }
      if (ac.state === 'suspended') { ac.resume().then(function () { AU.confirm(); }, function () { }); } else AU.confirm();
      AU.loadClips();
      if (!AU.spoke && 'speechSynthesis' in window) { AU.spoke = true; try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } }
    } catch (e) { }
  };
  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach(function (ev) { addEventListener(ev, AU.unlock, { passive: true }); });
  AU.running = function () { return !!ac && ac.state === 'running'; };
  AU.confirm = function () { if (AU.confirmed || !AU.running()) return; AU.confirmed = true; try { AU.sfx('chime'); } catch (e) { } };
  AU.ok = function () { return ac && ac.state === 'running' && !AU.muted; };
  /* recorded voice clips (assets/voice/*.mp3, map in js/voice-map.js): played through Web Audio so a casted tab carries them to the TV */
  var clipBuf = {}, clipSrc = null, clipLoaded = false;
  AU.loadClips = function () {
    if (clipLoaded || !ac || !TV.VOICE) return; clipLoaded = true;
    Object.keys(TV.VOICE).forEach(function (k) { var f = TV.VOICE[k]; if (clipBuf[f]) return; clipBuf[f] = 1; fetch('assets/voice/' + f + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); }).then(function (buf) { clipBuf[f] = buf; }).catch(function () { delete clipBuf[f]; }); });
  };
  AU.playClip = function (f) {
    var b = clipBuf[f]; if (!b || b === 1 || !AU.ok()) return false;
    try { if (clipSrc) clipSrc.stop(); } catch (e) { }
    var s = ac.createBufferSource(), gn = ac.createGain(); gn.gain.value = 1.15; s.buffer = b; s.connect(gn); gn.connect(master); s.start(); clipSrc = s; return true;
  };
  AU.tone = function (f, d, type, v, slide, delay) {
    if (!AU.ok()) return; d = d || .2; v = v == null ? .2 : v;
    var t0 = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .05);
  };
  AU.noise = function (d, v, hp) {
    if (!AU.ok()) return; var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 600;
    g.gain.value = v || .2; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start();
  };
  var SFX = {
    pop: function () { AU.tone(520, .12, 'sine', .22, 1.9); AU.noise(.06, .12, 2000); },
    chime: function () { [784, 988, 1175].forEach(function (f, i) { AU.tone(f, .35, 'triangle', .16, 0, i * .08); }); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { AU.tone(f, .4, 'triangle', .18, 0, i * .1); }); },
    bad: function () { AU.tone(220, .25, 'sawtooth', .12, .6); },
    boom: function () { AU.noise(.3, .3, 120); AU.tone(110, .3, 'sine', .3, .4); },
    whoosh: function () { AU.noise(.25, .12, 900); },
    munch: function () { AU.tone(180, .08, 'square', .12, .6); AU.tone(160, .08, 'square', .12, .6, .1); },
    star: function () { AU.tone(1047, .15, 'triangle', .18); AU.tone(1568, .25, 'triangle', .14, 0, .07); },
    flap: function () { AU.noise(.1, .08, 500); },
    hatch: function () { AU.tone(300, .2, 'square', .14, 2); AU.noise(.2, .2, 400); AU.tone(880, .4, 'triangle', .16, 0, .2); },
    splash: function () { AU.noise(.12, .14, 700); AU.tone(300, .1, 'sine', .12, 1.6); },
    tick: function () { AU.tone(900, .05, 'square', .08); }
  };
  AU.sfx = function (n) { try { (SFX[n] || SFX.chime)(); } catch (e) { } };
  var PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
  var INST = { frog: ['sine', .5, .35], toucan: ['triangle', 1, .3], monkey: ['square', 1, .18], sloth: ['sine', .5, .5] };
  AU.note = function (col, animal) {
    var i = INST[animal] || INST.frog, f = PENTA[col] * i[1] * (animal === 'toucan' ? 2 : 1);
    AU.tone(f, i[2] + .25, i[0], .2); AU.tone(f * 2, .2, 'sine', .05);
  };

  /* ---------- voice (zh-TW) ---------- */
  var lastSay = 0;
  TV.say = function (zh, o) {
    var now = performance.now(); if (AU.muted || (!(o && o.force) && now - lastSay < 1500)) return; lastSay = now;
    try {
      var clip = TV.VOICE && TV.VOICE[zh]; if (clip) { if (!AU.playClip(clip)) AU.sfx('chime'); return; }
      if (window.KAVoice && KAVoice.say) { KAVoice.stop && KAVoice.stop(); KAVoice.say(zh, o); return; }
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(zh); u.lang = 'zh-TW'; u.rate = .9; u.pitch = 1.15;
        var vs = speechSynthesis.getVoices(); var v = vs.filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0] || vs.filter(function (x) { return /^zh/i.test(x.lang); })[0];
        if (v) u.voice = v; speechSynthesis.speak(u); return;
      }
    } catch (e) { }
    AU.sfx('chime');
  };
  var CHEERS = ['太棒了！', '好厲害！', '做得好！', '哇，真強！', '耶！成功了！'];
  TV.cheer = function () { TV.say(pick(CHEERS)); };

  /* ---------- springs / squash ---------- */
  TV.Squash = function () { this.sx = 1; this.sy = 1; this.vx = 0; this.vy = 0; };
  TV.Squash.prototype.hit = function (sx, sy) { this.sx = sx || 1.3; this.sy = sy || .72; this.vx = 0; this.vy = 0; };
  TV.Squash.prototype.update = function (dt) {
    var k = 160, d = 9; this.vx += ((1 - this.sx) * k - this.vx * d) * dt; this.vy += ((1 - this.sy) * k - this.vy * d) * dt;
    this.sx += this.vx * dt; this.sy += this.vy * dt;
  };
  TV.Spring = function (x, k, d) { this.x = x; this.v = 0; this.k = k || 120; this.d = d || 12; this.target = x; };
  TV.Spring.prototype.update = function (dt) { this.v += ((this.target - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; };

  /* ---------- sprites ---------- */
  function proc(n, t) {
    var r = { sx: 1, sy: 1, rot: 0, dx: 0, dy: 0 };
    if (/chomp|eat/.test(n)) { r.sx = 1 + .14 * Math.abs(Math.sin(t * 10)); r.sy = 1 - .08 * Math.abs(Math.sin(t * 10)); }
    else if (/dance|cheer|wave/.test(n)) { r.rot = .2 * Math.sin(t * 8); r.dy = -.07 * Math.abs(Math.sin(t * 8)); }
    else if (/dizzy/.test(n)) { r.rot = .28 * Math.sin(t * 6); r.dx = .04 * Math.sin(t * 9); r.sy = 1 + .04 * Math.sin(t * 12); }
    else if (/flap/.test(n)) { r.sy = 1 + .13 * Math.sin(t * 14); r.dy = -.04 * Math.sin(t * 14); r.rot = .05 * Math.sin(t * 7); }
    else if (/glide/.test(n)) { r.rot = .06 * Math.sin(t * 3); r.dy = .02 * Math.sin(t * 3); }
    else if (/wobble|^r\d|^f\d|toast|bug|play/.test(n)) { r.rot = .12 * Math.sin(t * 9); r.sy = 1 + .04 * Math.sin(t * 9); }
    else if (/spin|crystal/.test(n)) { r.sx = Math.cos(t * 4); }
    else if (/crack/.test(n)) { r.rot = .3 * Math.sin(t * 22); }
    else if (/burst|hatch|pop/.test(n)) { var s = 1 + t * 2.4; r.sx = s; r.sy = s; }
    else { r.sy = 1 + .035 * Math.sin(t * 3); r.sx = 1 - .02 * Math.sin(t * 3); }
    return r;
  }
  TV.Sprite = function (key, opt) {
    this.key = key; this.A = TVAssets.get(key); this.t = rnd(0, 2); this.sq = new TV.Squash(); this.done = false;
    this.row = opt && opt.row; this.setAnim((opt && opt.anim) || Object.keys(this.A.anims)[0], true);
  };
  TV.Sprite.prototype.setAnim = function (n, force) {
    if (this.pname === n && !force) return; this.pname = n; this.name = this.A.anims[n] ? n : Object.keys(this.A.anims)[0]; this.t = 0; this.done = false;
  };
  TV.Sprite.prototype.update = function (dt) { this.t += dt; this.sq.update(dt); };
  TV.Sprite.prototype.frame = function () {
    var a = this.A.anims[this.name], n = a.frames.length, f = Math.floor(this.t * a.fps);
    if (a.loop) f %= n; else if (f >= n) { f = n - 1; this.done = true; }
    return a.frames[f];
  };
  /* draw centered at x,y with height h (o.bottom: y is the bottom edge) */
  TV.Sprite.prototype.draw = function (c, x, y, h, o) {
    o = o || {}; var A = this.A, fb = !A.img, sx = (o.sx || 1) * this.sq.sx, sy = (o.sy || 1) * this.sq.sy, rot = o.rot || 0, dx = 0, dy = 0;
    if (fb) { var f = proc(this.pname, this.t); sx *= f.sx; sy *= f.sy; rot += f.rot; dx = f.dx * h; dy = f.dy * h; }
    c.save(); c.translate(x + dx, y + dy - (o.bottom ? h / 2 : 0)); c.rotate(rot); c.scale((o.flip ? -1 : 1) * sx, sy);
    if (o.alpha != null) c.globalAlpha *= o.alpha;
    if (fb) {
      c.font = Math.round(h * .82) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var em = (A.emojis && A.emojis[this.row != null ? this.row : 0]) || A.emoji; c.fillText(em, 0, h * .04);
    } else {
      var r = this.frame(), w = h * r[2] / r[3]; c.drawImage(A.img, r[0], r[1], r[2], r[3], -w / 2, -h / 2, w, h);
    }
    c.restore();
  };
  /* ratio of the current cell (w/h), handy for layout */
  TV.Sprite.prototype.ratio = function () { if (!this.A.img) return 1; var r = this.frame(); return r[2] / r[3]; };
  TV.sprite = function (k, o) { return new TV.Sprite(k, o); };

  /* ---------- backgrounds ---------- */
  var blobs = []; for (var bi = 0; bi < 26; bi++) blobs.push({ x: Math.random(), y: Math.random(), r: rnd(3, 11), s: rnd(.01, .04), p: rnd(0, 6) });
  TV.drawBG = function (c, key, dim) {
    var E = TVAssets.get(key), W = TV.W, H = TV.H;
    if (E && E.img) {
      var s = Math.max(W / E.w, H / E.h), w = E.w * s, h = E.h * s; c.drawImage(E.img, (W - w) / 2, (H - h) / 2, w, h);
    } else {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, E ? E.c1 : '#223'); g.addColorStop(1, E ? E.c2 : '#445'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.save(); c.globalAlpha = .18; c.fillStyle = '#fff';
      blobs.forEach(function (b) { var y = ((b.y - TV.t * b.s) % 1 + 1) % 1; c.beginPath(); c.arc(b.x * W + Math.sin(TV.t + b.p) * 12, y * H, b.r * (1 + .3 * Math.sin(TV.t * 2 + b.p)), 0, 7); c.fill(); });
      c.restore();
    }
    if (dim) { c.fillStyle = 'rgba(0,0,0,' + dim + ')'; c.fillRect(0, 0, W, H); }
  };
  TV.drawLayer = function (c, key, scroll, y0, h, color) {
    var E = TVAssets.get(key), W = TV.W;
    if (E && E.img) {
      var hh = h, ww = E.w * hh / E.h, off = -((scroll % ww) + ww) % ww;
      for (var x = off; x < W; x += ww) c.drawImage(E.img, x, y0, ww + 1, hh);
    } else {
      c.fillStyle = color || (E && E.c2) || '#a55'; c.beginPath(); c.moveTo(0, y0 + h);
      for (var x2 = 0; x2 <= W; x2 += 24) c.lineTo(x2, y0 + h * .35 + Math.sin((x2 + scroll) * .006 + y0) * h * .18 + Math.sin((x2 + scroll) * .017) * h * .08);
      c.lineTo(W, y0 + h); c.closePath(); c.fill();
    }
  };

  /* ---------- particles / juice ---------- */
  var P = TV.parts = [];
  TV.shake = 0; TV.hitstop = 0;
  TV.burst = function (x, y, n, o) {
    o = o || {}; var cols = o.colors || ['#ffd43b', '#ff8787', '#74c0fc', '#8ce99a', '#fff'];
    for (var i = 0; i < n && P.length < 600; i++) {
      var a = o.dir != null ? o.dir + rnd(-(o.spread || .6), o.spread || .6) : rnd(0, 6.283), sp = rnd(.3, 1) * (o.speed || 300);
      P.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rnd(.5, 1) * (o.life || 1), size: rnd(.6, 1) * (o.size || 8), col: pick(cols), g: o.g == null ? 500 : o.g, shape: o.shape || 'dot', rot: rnd(0, 6), vr: rnd(-6, 6), txt: o.txt });
    }
  };
  TV.text = function (x, y, txt, col, size) { P.push({ x: x, y: y, vx: 0, vy: -70, life: 0, max: 1.1, size: size || 40, col: col || '#fff', g: 0, shape: 'txt', txt: txt, rot: 0, vr: 0 }); };
  TV.doShake = function (m) { TV.shake = Math.max(TV.shake, m); };
  TV.doHit = function (sec) { TV.hitstop = Math.max(TV.hitstop, sec || .06); };
  /* v1.3 combo + hit juice. slot 0/1 = P1/P2; TV.hit(-1, ...) = team combo (shown in slot 0). */
  var CMBW = 2.6, CMB = TV.cmb = [{ n: 0, t: 0, pop: 0, team: 0, hits: 0, best: 0, nm: -9 }, { n: 0, t: 0, pop: 0, team: 0, hits: 0, best: 0, nm: -9 }, { n: 0, t: 0, pop: 0, team: 0, hits: 0, best: 0, nm: -9 }];
  TV.cmbReset = function () { CMB.forEach(function (c) { c.n = 0; c.t = 0; c.pop = 0; c.team = 0; c.hits = 0; c.best = 0; c.nm = -9; }); };
  var LAD = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  AU.comboSfx = function (n) { var f = 523 * Math.pow(2, LAD[Math.min(n, LAD.length) - 1] / 12); AU.tone(f, .16, 'triangle', .2); AU.tone(f * 1.5, .22, 'sine', .1, 0, .05); if (n >= 5) AU.tone(f * 2, .3, 'sine', .08, 0, .1); };
  AU.softFail = function () { AU.tone(392, .22, 'sine', .1, .72); AU.tone(330, .25, 'sine', .08, .8, .12); };
  TV.hit = function (i, x, y, o) {
    o = o || {}; var team = i == null || i < 0, c = CMB[team || i > 2 ? 0 : i]; if (team) c.team = 1;
    c.n = (c.t > 0 ? c.n : 0) + 1; c.t = c.w = o.win || CMBW; c.pop = 1; c.hits++; if (c.n > c.best) c.best = c.n;
    AU.comboSfx(c.n);
    var big = !!o.big, ms = c.n >= 3 && (c.n === 3 || c.n % 5 === 0);
    TV.doShake(big ? 7 : ms ? 5 : 1.4 + Math.min(c.n, 8) * .2); TV.doHit(big ? .07 : .035);
    TV.burst(x, y, (big ? 34 : 14) + Math.min(c.n, 10) * 2, { shape: 'star', size: big ? 13 : 10, speed: big ? 560 : 420, life: 1.1, colors: ['#ffd43b', '#ff922b', '#ff6b9d', '#74c0fc', '#fff'] });
    if (ms) TV.text(x, Math.max(y - 90, TV.H * .22), (c.n >= 5 ? '🔥 ' : '') + '連擊 ×' + c.n + '！', c.n >= 10 ? '#ff6b9d' : c.n >= 5 ? '#ff922b' : '#ffd43b', Math.min(44 + c.n * 2, 72));
    return c.n;
  };
  TV.breakCombo = function (i) { var c = CMB[i === 1 || i === 2 ? i : 0]; c.n = 0; c.t = 0; };
  TV.miss = function (i, x, y, o) { /* near-miss: soft "almost" text + soft sound; o.keep leaves the combo alone */
    o = o || {}; var c = CMB[i === 1 || i === 2 ? i : 0]; if (!o.keep) { c.n = 0; c.t = 0; }
    if (TV.t - c.nm < .9) return; c.nm = TV.t;
    TV.text(x, y, o.txt || '差一點！', '#ffa94d', 52); AU.softFail(); TV.burst(x, y + 20, 8, { colors: ['#ffd8a8', '#fff'], g: -40, speed: 120, size: 7, life: .8 });
  };
  function drawCombo(c) {
    var W = TV.W, H = TV.H, two = TV.store && TV.store.mode >= 2;
    CMB.forEach(function (m, k) {
      if (m.n < 2 || m.t <= 0) return;
      var col = m.n >= 10 ? '#ff6b9d' : m.n >= 5 ? '#ff922b' : '#ffd43b', pc = m.team || !two ? col : TV.PCOL[k], w = W * .17, h = H * .1;
      c.save(); c.translate(W * [.19, .81, .5][k], H * (k === 2 ? (TV.comboY2 || .2) : .085)); var s = 1 + .35 * m.pop; c.scale(s, s);
      c.fillStyle = 'rgba(20,20,60,.6)'; rr(c, -w / 2, -h / 2, w, h, h * .3); c.fill(); c.lineWidth = 4; c.strokeStyle = pc; c.stroke();
      c.font = '900 ' + Math.round(H * .04) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      c.fillText((m.team && two ? '團隊 ' : '') + '連擊 ×' + m.n, 0, -h * .12);
      c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, -w * .4, h * .2, w * .8, h * .14, h * .07); c.fill();
      c.fillStyle = col; rr(c, -w * .4, h * .2, Math.max(h * .14, w * .8 * clamp(m.t / (m.w || CMBW), 0, 1)), h * .14, h * .07); c.fill(); c.restore();
    });
  }
  function starPath(c, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); }
  TV.updateParts = function (dt) {
    CMB.forEach(function (m) { if (m.t > 0) { m.t -= dt; if (m.t <= 0) m.n = 0; } m.pop = Math.max(0, m.pop - dt * 4); });
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.life += dt; if (p.life >= p.max) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
  };
  TV.drawParts = function (c) {
    P.forEach(function (p) {
      var k = 1 - p.life / p.max; c.save(); c.globalAlpha = Math.min(1, k * 1.6); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
      if (p.shape === 'star') { starPath(c, p.size * (.5 + k * .6)); c.fill(); }
      else if (p.shape === 'note') { c.font = Math.round(p.size * 2.2) + 'px ' + FONT; c.textAlign = 'center'; c.fillText(p.txt || '♪', 0, 0); }
      else if (p.shape === 'ring') { c.strokeStyle = p.col; c.lineWidth = 4 * k + 1; c.beginPath(); c.arc(0, 0, p.size * (2 - k) * 2, 0, 7); c.stroke(); }
      else if (p.shape === 'txt') { c.rotate(-p.rot); c.font = '900 ' + p.size + 'px ' + FONT; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeText(p.txt, 0, 0); c.fillText(p.txt, 0, 0); }
      else { c.beginPath(); c.arc(0, 0, p.size * (.4 + k * .6), 0, 7); c.fill(); }
      c.restore();
    });
  };

  /* ---------- skeleton model (sim input, target poses, aura) ---------- */
  // arm angle: 0 = down, 90 = sideways, 180 = straight up (degrees)
  var POSES = TV.POSES = {
    stand: { l: 8, r: 8, leg: 1.0 },
    star: { l: 140, r: 140, leg: 2.2, zh: '大字', en: 'Star' },
    tpose: { l: 90, r: 90, leg: 1.0, zh: '飛機', en: 'Plane' },
    yay: { l: 155, r: 155, leg: 1.1, zh: '歡呼', en: 'Cheer' },
    tree: { l: 172, r: 172, leg: 0.9, zh: '大樹', en: 'Tree' },
    leftup: { l: 172, r: 10, leg: 1.0, zh: '左手舉高', en: 'Left up' },
    rightup: { l: 10, r: 172, leg: 1.0, zh: '右手舉高', en: 'Right up' },
    wide: { l: 50, r: 50, leg: 2.3, zh: '寬腿', en: 'Wide' }
  };
  var ROT = function (a, side) { var r = a * Math.PI / 180; return { x: (side < 0 ? -1 : 1) * Math.sin(r), y: Math.cos(r) }; };
  /* build 33 landmark points (screen px). o: {cx (px), top (px), h (body height px), pose, lw:{x,y}, rw:{x,y}} */
  TV.skel = function (o) {
    var pz = typeof o.pose === 'string' ? POSES[o.pose] || POSES.stand : (o.pose || POSES.stand), h = o.h, hw = .1 * h, top = o.top, cxp = o.cx;
    var pts = []; for (var i = 0; i < 33; i++) pts.push({ x: cxp, y: top + .05 * h, v: 1 });
    var shY = top + .17 * h, hipY = shY + .33 * h, ankY = top + h * .98, kneeY = (hipY + ankY) / 2;
    function set(i, x, y) { pts[i] = { x: x, y: y, v: 1 }; }
    set(0, cxp, top + .07 * h); set(11, cxp - hw, shY); set(12, cxp + hw, shY); set(23, cxp - hw * .8, hipY); set(24, cxp + hw * .8, hipY);
    var lg = pz.leg * hw * .9; set(25, cxp - lg * .7, kneeY); set(26, cxp + lg * .7, kneeY); set(27, cxp - lg, ankY); set(28, cxp + lg, ankY);
    var arm = .32 * h, dl = ROT(pz.l, -1), dr = ROT(pz.r, 1);
    var le = { x: cxp - hw + dl.x * arm * .5, y: shY + dl.y * arm * .5 }, re = { x: cxp + hw + dr.x * arm * .5, y: shY + dr.y * arm * .5 };
    var lwp = o.lw || { x: cxp - hw + dl.x * arm, y: shY + dl.y * arm }, rwp = o.rw || { x: cxp + hw + dr.x * arm, y: shY + dr.y * arm };
    set(13, le.x, le.y); set(14, re.x, re.y); set(15, lwp.x, lwp.y); set(16, rwp.x, rwp.y);
    set(19, lwp.x, lwp.y); set(20, rwp.x, rwp.y); set(17, lwp.x, lwp.y); set(18, rwp.x, rwp.y);
    for (var j = 1; j <= 10; j++) set(j, cxp, top + .07 * h);
    return pts;
  };
  var LIMBS = [[11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  TV.drawFigure = function (c, pts, thick, col, headR) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = thick;
    LIMBS.forEach(function (l) { c.beginPath(); c.moveTo(pts[l[0]].x, pts[l[0]].y); c.lineTo(pts[l[1]].x, pts[l[1]].y); c.stroke(); });
    c.lineWidth = thick * 1.6; c.beginPath(); var m1 = { x: (pts[11].x + pts[12].x) / 2, y: (pts[11].y + pts[12].y) / 2 }, m2 = { x: (pts[23].x + pts[24].x) / 2, y: (pts[23].y + pts[24].y) / 2 }; c.moveTo(m1.x, m1.y); c.lineTo(m2.x, m2.y); c.stroke();
    c.beginPath(); c.arc(pts[0].x, pts[0].y, headR || thick * .9, 0, 7); c.fill(); c.restore();
  };
  function armAngle(pts, side) { // degrees, 0 down .. 180 up, per side (-1 left on screen)
    var s = pts[side < 0 ? 11 : 12], w = pts[side < 0 ? 15 : 16], vx = w.x - s.x, vy = w.y - s.y, len = Math.hypot(vx, vy) || 1;
    return Math.atan2((side < 0 ? -vx : vx) / len, vy / len) * 180 / Math.PI;
  }
  TV.armAngle = armAngle;
  /* 0..1 how well live landmarks match a named pose */
  TV.poseScore = function (pts, name, tol) {
    var pz = POSES[name]; if (!pts || !pz) return 0; var ok = 0, n = 2;
    /* v1.9: a pose only counts when the shoulders and wrists are really seen, and the person is not so close that the body fills the frame (junk tracking used to match by luck) */
    function seen(a, b) { return pts[a] && pts[b] && pts[a].v >= .5 && pts[b].v >= .5; }
    if (Math.abs(pts[11].x - pts[12].x) > TV.W * .6) return 0;
    if (seen(11, 15) && Math.abs(armAngle(pts, -1) - pz.l) <= tol) ok++;
    if (seen(12, 16) && Math.abs(armAngle(pts, 1) - pz.r) <= tol) ok++;
    if (pz.leg > 1.8 || pz.leg < 1.0 && false) { n++; var sh = Math.max(30, Math.abs(pts[12].x - pts[11].x)), sp = Math.abs(pts[28].x - pts[27].x) / sh; if (sp > 1.0 + (pz.leg - 1) * .45) ok++; }
    return ok / n;
  };

  /* ---------- players ---------- */
  TV.PCOL = ['#5adcff', '#ff78be', '#8ce99a']; /* v3.8: P1 blue, P2 pink, P3 green */
  TV.players = [0, 1, 2].map(function (i) { return { id: i, present: false, lm: null, seen: -9, cx: TV.W * [.25, .75, .5][i], sh: 80, act: 0, wave: 0, raised: 0, handsUp: false, oneUp: false, spd: [0, 0], hip: { x: 0, y: 0 }, head: { x: 0, y: 0 }, mask: null, dummy: false }; });
  function derive(p, dt) {
    var lm = p.lm; if (!lm) return;
    var sh = Math.max(40, Math.hypot(lm[11].x - lm[12].x, lm[11].y - lm[12].y)); p.sh = lerp(p.sh, sh, .3);
    var shy = (lm[11].y + lm[12].y) / 2; p.cx = (lm[11].x + lm[12].x) / 2; p.shy = shy; p.head = lm[0];
    p.hip = { x: (lm[23].x + lm[24].x) / 2, y: (lm[23].y + lm[24].y) / 2 };
    if (lm[23].v < .3) p.hip = { x: p.cx, y: shy + p.sh * 1.7 };
    var wl = lm[15], wr = lm[16], pv = p.prevW || [wl, wr];
    var sl = Math.hypot(wl.x - pv[0].x, wl.y - pv[0].y) / dt, sr = Math.hypot(wr.x - pv[1].x, wr.y - pv[1].y) / dt;
    p.spd[0] = lerp(p.spd[0], clamp(sl, 0, 4000), .35); p.spd[1] = lerp(p.spd[1], clamp(sr, 0, 4000), .35); p.prevW = [{ x: wl.x, y: wl.y }, { x: wr.x, y: wr.y }];
    var hv = Math.abs(p.hip.x - (p.prevHipX == null ? p.hip.x : p.prevHipX)) / dt; p.prevHipX = p.hip.x;
    p.act = lerp(p.act, clamp((Math.max(p.spd[0], p.spd[1]) + hv * .8) / TV.H, 0, 3), .15);
    p.wave = Math.max(p.spd[0], p.spd[1]) > TV.H * .55;
    p.raised = clamp((shy - (wl.y + wr.y) / 2) / (p.sh * 1.5) + .0, -1.2, 1.2);
    p.handsUp = wl.y < lm[0].y && wr.y < lm[0].y; p.oneUp = wl.y < lm[0].y || wr.y < lm[0].y;
  }
  TV.camOK = false; TV.simOn = true; TV.demo = new URLSearchParams(location.search).get('sim') === '1'; TV.forceSim = TV.demo;
  var sim = TV.sim = { px: TV.W / 2, py: TV.H / 2, down: false, keys: {}, pose: [null, null, null], x: [.3, .7, .5], tx: [.3, .7, .5] };
  addEventListener('pointermove', function (e) { sim.px = e.clientX; sim.py = e.clientY; });
  addEventListener('pointerdown', function (e) { sim.px = e.clientX; sim.py = e.clientY; sim.down = true; });
  addEventListener('pointerup', function () { sim.down = false; });
  addEventListener('keydown', function (e) {
    sim.keys[e.key] = true;
    var n = parseInt(e.key, 10); if (n >= 1 && n <= 8) { var names = ['stand', 'star', 'tpose', 'yay', 'tree', 'leftup', 'rightup', 'wide']; sim.pose[e.shiftKey ? 1 : 0] = names[n - 1]; }
    if (e.key === '0') sim.pose = [null, null];
  });
  addEventListener('keyup', function (e) { sim.keys[e.key] = false; });
  function simPlayers(dt) {
    var n = TV.store.mode, H = TV.H, W = TV.W;
    for (var i = 0; i < 3; i++) {
      var p = TV.players[i];
      if (i >= n) { p.present = false; continue; }
      var h = H * .62, top = H * .16, targetX;
      if (i === 0) {
        if (sim.keys.a || sim.keys.A) sim.x[0] -= dt * .6; if (sim.keys.d || sim.keys.D) sim.x[0] += dt * .6;
        sim.x[0] = lerp(sim.x[0], clamp(sim.px / W, .06, .94), n >= 2 ? 0 : .12);
        if (n === 2) sim.x[0] = clamp(sim.x[0], .06, .46); if (n === 3) sim.x[0] = clamp(sim.x[0], .06, .3);
        targetX = sim.x[0];
      } else if (n === 3) { targetX = i === 1 ? .5 : (sim.x[2] = clamp(sim.x[2] + ((sim.keys.ArrowRight ? 1 : 0) - (sim.keys.ArrowLeft ? 1 : 0)) * dt * .6, .7, .94)); /* v3.8: 3P without a camera: P2 stays in the middle */
      } else {
        if (sim.keys.ArrowLeft) sim.x[1] -= dt * .6; if (sim.keys.ArrowRight) sim.x[1] += dt * .6; sim.x[1] = clamp(sim.x[1], .54, .94); targetX = sim.x[1];
      }
      var up = i === 0 ? (sim.down || sim.keys[' ']) : sim.keys.ArrowUp;
      var pose = sim.pose[i] || (up ? 'tree' : 'stand');
      var o = { cx: targetX * W, top: top, h: h, pose: pose };
      if (i === 0 && !sim.pose[0]) { o.rw = { x: sim.px, y: sim.py }; if (up) { o.lw = { x: targetX * W - h * .1, y: top - h * .02 }; } }
      p.dummy = true; setLandmarks(p, TV.skel(o), dt, true);
    }
  }
  function setLandmarks(p, pts, dt, raw) {
    if (p.lm && !raw) { for (var i = 0; i < 33; i++) { p.lm[i].x = lerp(p.lm[i].x, pts[i].x, .6); p.lm[i].y = lerp(p.lm[i].y, pts[i].y, .6); p.lm[i].v = pts[i].v; } }
    else p.lm = pts;
    p.present = true; p.seen = TV.t; derive(p, Math.max(.008, dt));
  }
  TV.setLandmarks = setLandmarks;
  TV.resetPlayerMotion = function (p) {
    p.lm = null; p.prevW = null; p.prevHipX = null; p.spd = [0, 0]; p.act = 0;
    p.present = false; p.mask = null;
  };
  /* real camera: list of 33-pt arrays in screen px; assign to zones */
  function assign(list, masks, dt) {
    var n = TV.store.mode;
    var items = list.map(function (pts, k) { return { pts: pts, m: masks ? masks[k] : null, x: (pts[11].x + pts[12].x) / 2, w: Math.abs(pts[11].x - pts[12].x) }; });
    var slots;
    if (n === 1 && TV.state !== 'game') { items.sort(function (a, b) { return a.x - b.x; }); slots = items[0] ? [[0, items[0]]] : []; } /* v4.1: in the menu the person on the left is the controller */
    else if (n === 1) { items.sort(function (a, b) { return Math.abs(a.x - TV.W / 2) - Math.abs(b.x - TV.W / 2) - (b.w - a.w) * .5; }); slots = items[0] ? [[0, items[0]]] : []; }
    else if (n === 3) {
      /* v3.8: three players, left to right: P1 leftmost, P3 rightmost, P2 between; with fewer people, the screen thirds decide */
      items.sort(function (a, b) { return a.x - b.x; }); slots = [];
      if (items.length >= 3) { slots.push([0, items[0]]); slots.push([1, items[Math.floor(items.length / 2)]]); slots.push([2, items[items.length - 1]]); }
      else { var used = {}; items.forEach(function (it) { var z = it.x < TV.W / 3 ? 0 : it.x < TV.W * 2 / 3 ? 1 : 2; while (used[z] && z < 2) z++; if (used[z]) { z = 0; while (used[z]) z++; } used[z] = 1; slots.push([z, it]); }); }
    }
    else {
      items.sort(function (a, b) { return a.x - b.x; }); slots = [];
      if (items.length >= 2) { slots.push([0, items[0]]); slots.push([1, items[items.length - 1]]); }
      else if (items.length === 1) slots.push([items[0].x < TV.W / 2 ? 0 : 1, items[0]]);
    }
    slots.forEach(function (s) { var p = TV.players[s[0]]; p.dummy = false; p.mask = s[1].m; setLandmarks(p, s[1].pts, dt); });
  }

  /* ---------- camera + MediaPipe (same CDN/model as move-party) ---------- */
  var vid = TV.vid = $('vid'), landmarker = null, lastVT = -1, maskC = [null, null];
  var MP_VER = '0.10.14', MP_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + MP_VER;
  var MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  TV.camState = 'off'; TV.camMsg = '';
  var camGeneration = 0;
  TV.startCamera = async function () {
    if (TV.demo || TV.forceSim || TV.camState === 'loading' || TV.camState === 'ok') return;
    var generation = ++camGeneration;
    TV.camState = 'loading';
    try {
      var stream = window.KACam ? await KACam.open(vid, function () { return generation === camGeneration; }) : await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      if (!stream) return;
      if (generation !== camGeneration) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      if (vid.srcObject !== stream) { vid.srcObject = stream; await vid.play(); }
      var mod = await import(MP_URL + '/vision_bundle.mjs'), fs = await mod.FilesetResolver.forVisionTasks(MP_URL + '/wasm');
      if (generation !== camGeneration) return;
      var opts = { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numPoses: 3, minPoseDetectionConfidence: .4, minPosePresenceConfidence: .4, minTrackingConfidence: .4, outputSegmentationMasks: !!TV.wantMask };
      var model;
      try { model = await mod.PoseLandmarker.createFromOptions(fs, opts); } catch (e) { if (generation !== camGeneration) return; opts.baseOptions.delegate = 'CPU'; model = await mod.PoseLandmarker.createFromOptions(fs, opts); }
      if (generation !== camGeneration) { model.close(); return; }
      landmarker = model;
      TV.players.forEach(function (p) { p.present = false; p.mask = null; p.lm = null; });
      TV.camState = 'ok'; TV.camOK = true;
    } catch (e) {
      if (generation !== camGeneration) return;
      TV.stopCamera(); TV.camState = 'fail'; TV.camMsg = String(e && e.message || e).slice(0, 80);
    }
  };
  TV.stopCamera = function () {
    camGeneration++;
    if (vid.srcObject) { vid.srcObject.getTracks().forEach(function (t) { t.stop(); }); vid.srcObject = null; }
    if (landmarker) { try { landmarker.close(); } catch (e) { } landmarker = null; }
    TV.camOK = false; TV.camState = 'off'; lastVT = -1; TV.rawCount = 0; TV.resetDwell();
  };
  addEventListener('pagehide', TV.stopCamera);
  addEventListener('pageshow', function (event) { if (event.persisted && !TV.forceSim) TV.startCamera(); });
  TV.wantMask = true; /* v2.4: masks always on (the v1.8 theory that masks slow tracking was wrong: the cursor problem was gain). Kid cut-out is used in games and in front of the menu. */
  TV.setMask = function () { TV.wantMask = true; };
  function maskToCanvas(m, idx) {
    var w = m.width, h = m.height, arr, f32 = true;
    try { arr = m.getAsFloat32Array(); } catch (e) { arr = m.getAsUint8Array(); f32 = false; }
    var st = Math.max(1, Math.floor(Math.max(w, h) / 192)), mw = Math.floor(w / st), mh = Math.floor(h / st), c = maskC[idx];
    if (!c || c.width !== mw || c.height !== mh) { c = document.createElement('canvas'); c.width = mw; c.height = mh; c._d = c.getContext('2d').createImageData(mw, mh); maskC[idx] = c; }
    var d = c._d.data, col = idx ? [255, 120, 190] : [90, 220, 255];
    for (var y = 0; y < mh; y++) { var row = y * st * w; for (var x = 0; x < mw; x++) { var v = arr[row + x * st], a = f32 ? clamp((v - .3) * 3.3, 0, 1) : (v > 0 ? 1 : 0), o = (y * mw + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = a * 255; } }
    c.getContext('2d').putImageData(c._d, 0, 0); return c;
  }
  var lastDetection = -Infinity;
  TV.detectedCount = function () { return TV.camOK && TV.t - lastDetection < .65 ? Math.min(3, TV.rawCount || 0) : 0; };
  function detect(dt) {
    if (!landmarker || !TV.camOK || vid.readyState < 2 || vid.currentTime === lastVT) return; lastVT = vid.currentTime;
    try {
      landmarker.detectForVideo(window.KACam ? KACam.input(vid) : vid, performance.now(), function (r) {
        var W = TV.W, H = TV.H, list = (r.landmarks || []).map(function (p) { return p.map(function (l) { return { x: (1 - l.x) * W, y: l.y * H, v: l.visibility == null ? 1 : l.visibility }; }); });
        var masks = null;
        if (r.segmentationMasks && r.segmentationMasks.length) { masks = r.segmentationMasks.map(function (m, k) { var c = maskToCanvas(m, k); try { m.close(); } catch (e) { } return c; }); }
        lastDetection = TV.t; TV.rawCount = list.length; assign(list, masks, dt);
      });
    } catch (e) { }
  }
  /* mirrored camera ghost + aura */
  TV.drawCam = function (c, alpha) {
    if (!TV.camOK || vid.readyState < 2) return;
    if (TV.forceSim) return;
    /* v3.5: like Spell Battle, the live camera picture is the layer behind the game objects (the user asked to see themselves); the calibration screen keeps its own alpha */
    if (alpha == null || alpha < .8) alpha = .3;
    c.save(); c.globalAlpha = alpha; c.translate(TV.W, 0); c.scale(-1, 1); c.drawImage(vid, 0, 0, TV.W, TV.H); c.restore();
  };
  /* v1.5: the kids themselves (camera cut-out through the segmentation mask, or a cartoon kid when there is no camera) wearing a costume, never a stick figure */
  var cutC = [null, null];
  function cutout(p, i) {
    var m = p.mask, hd = vid.videoHeight > 600, w = hd ? 960 : 480, h = hd ? 720 : 360, k = cutC[i];
    if (!k) { k = cutC[i] = document.createElement('canvas'); k._x = k.getContext('2d'); }
    if (k.width !== w || k.height !== h) { k.width = w; k.height = h; }
    var x = k._x; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h);
    if (vid.readyState < 2) return null;
    /* v3.1: measure how much of the mask is filled (twice a second); an empty mask means no cut-out, so the caller shows the live picture instead */
    if (!k._s) { k._s = document.createElement('canvas'); k._s.width = 48; k._s.height = 36; k._sx = k._s.getContext('2d', { willReadFrequently: true }); k._n = 0; k._cov = 1; }
    if (TV.t - (k._n || 0) > .5) { k._n = TV.t; try { k._sx.clearRect(0, 0, 48, 36); k._sx.drawImage(m, 0, 0, 48, 36); var d = k._sx.getImageData(0, 0, 48, 36).data, a = 0; for (var q = 3; q < d.length; q += 4) if (d[q] > 40) a++; k._cov = a / (48 * 36); } catch (e) { k._cov = 1; } }
    if (k._cov < .015) return null;
    x.drawImage(vid, 0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, w, h); x.globalCompositeOperation = 'source-over'; return k;
  }
  function star4(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (var j = 0; j < 8; j++) { var rr = j % 2 ? r * .3 : r, a = j * Math.PI / 4; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
  TV.drawCostume = function (c, p, i) {
    var lm = p.lm; if (!lm) return; var sh = Math.min(Math.max(40, p.sh), TV.H * .16), col = TV.PCOL[i], t = TV.t, hx = lm[0].x, hy = lm[0].y, a = lm[7], b = lm[8], tilt = 0;
    if (a && b && a.v > .4 && b.v > .4 && Math.abs(a.x - b.x) > 2) { if (a.x > b.x) { var q = a; a = b; b = q; } tilt = clamp(Math.atan2(b.y - a.y, b.x - a.x), -.5, .5); }
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    // scarf (neck) with a swinging tail
    var nx = p.cx, ny = p.shy - sh * .06; c.fillStyle = '#e03131'; c.strokeStyle = 'rgba(60,20,20,.8)'; c.lineWidth = Math.max(2, sh * .02);
    c.beginPath(); c.ellipse(nx, ny, sh * .36, sh * .1, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fff'; for (var k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(nx + k * sh * .13, ny, sh * .03, sh * .09, 0, 0, 7); c.fill(); }
    c.save(); c.translate(nx + sh * .22, ny + sh * .05); c.rotate(.15 + Math.sin(t * 3 + i) * .12); c.fillStyle = '#e03131'; c.beginPath(); c.rect(-sh * .06, 0, sh * .12, sh * .3); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(-sh * .06, sh * .2, sh * .12, sh * .05); c.restore();
    // Santa hat
    c.save(); c.translate(hx, hy); c.rotate(tilt); var bob = Math.sin(t * 4 + i) * sh * .03;
    c.fillStyle = '#e03131'; c.beginPath(); c.moveTo(-sh * .36, -sh * .3); c.quadraticCurveTo(-sh * .3, -sh * .85, sh * .28 + bob, -sh * .78); c.quadraticCurveTo(sh * .24, -sh * .5, sh * .36, -sh * .3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; TV.rr(c, -sh * .4, -sh * .38, sh * .8, sh * .15, sh * .07); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(-sh * .34, -sh * .33, sh * .68, sh * .035);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(sh * .28 + bob, -sh * .78, sh * .1, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffd43b'; star4(c, -sh * .1, -sh * .55, sh * .06, t * 2); c.restore();
    // jingle-bell bracelets on both wrists + twinkles on the shoulders
    [15, 16].forEach(function (k, j) { var w = lm[k]; if (!w || w.v < .3) return; var wob = Math.sin(t * 14 + j) * sh * .02 * Math.min(1, p.spd[j] / 600 + .3); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(w.x + wob, w.y, sh * .09, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(w.x + wob - sh * .03, w.y - sh * .03, sh * .025, 0, 7); c.fill(); c.strokeStyle = '#a61e1e'; c.beginPath(); c.moveTo(w.x + wob - sh * .07, w.y); c.lineTo(w.x + wob + sh * .07, w.y); c.stroke(); c.strokeStyle = 'rgba(60,20,20,.8)'; });
    c.fillStyle = '#fff8c4'; [11, 12].forEach(function (k, j) { var w = lm[k]; star4(c, w.x + (j ? 1 : -1) * sh * .12, w.y - sh * .12, sh * (.06 + .03 * Math.sin(t * 5 + j * 2)), t + j); });
    c.restore();
  };
  /* cartoon kid used when there is no camera cut-out (mouse/keys mode, or before the first mask arrives) */
  TV.drawKid = function (c, p, i) {
    var lm0 = p.lm, sh = Math.min(Math.max(40, p.sh), TV.H * .16), col = TV.PCOL[i], shirt = i ? '#e64980' : '#1c7ed6', pants = '#3b4a6b', skin = '#ffd8a8', t = TV.t;
    /* chibi proportions: keep head, shoulders and hands where the player is, but compact torso and legs so it reads as a kid, not a tall stick */
    var lm = lm0.slice(), mx = (lm0[11].x + lm0[12].x) / 2, sy = (lm0[11].y + lm0[12].y) / 2, hw = Math.abs(lm0[11].x - lm0[12].x) / 2 || sh * .4, by = sy + sh * 1.15;
    lm[23] = { x: mx - hw * .55, y: by, v: 1 }; lm[24] = { x: mx + hw * .55, y: by, v: 1 };
    lm[25] = { x: mx - hw * .6, y: by + sh * .55, v: 1 }; lm[26] = { x: mx + hw * .6, y: by + sh * .55, v: 1 };
    lm[27] = { x: mx - hw * .65, y: by + sh * 1.05, v: 1 }; lm[28] = { x: mx + hw * .65, y: by + sh * 1.05, v: 1 };
    function L(a, b, w, cl) { if (!lm[a] || !lm[b]) return; c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(lm[a].x, lm[a].y); c.lineTo(lm[b].x, lm[b].y); c.stroke(); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = sh * .18;
    // legs, shoes
    L(23, 25, sh * .19, pants); L(25, 27, sh * .17, pants); L(24, 26, sh * .19, pants); L(26, 28, sh * .17, pants);
    c.shadowBlur = 0; c.fillStyle = '#f1f3f5'; [27, 28].forEach(function (k) { if (!lm[k]) return; c.beginPath(); c.ellipse(lm[k].x, lm[k].y + sh * .04, sh * .17, sh * .09, 0, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = sh * .02; c.stroke(); });
    // torso (rounded shirt) with player-colour belt
    var s1 = lm[11], s2 = lm[12], h1 = lm[23], h2 = lm[24];
    c.fillStyle = shirt; c.strokeStyle = col; c.lineWidth = sh * .03; c.beginPath(); c.moveTo(s1.x, s1.y); c.lineTo(s2.x, s2.y); c.lineTo(h2.x + sh * .06, h2.y); c.lineTo(h1.x - sh * .06, h1.y); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = col; c.lineWidth = sh * .05; c.beginPath(); c.moveTo(h1.x - sh * .05, h1.y - sh * .03); c.lineTo(h2.x + sh * .05, h2.y - sh * .03); c.stroke();
    c.fillStyle = '#fff'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc((s1.x + s2.x + h1.x + h2.x) / 4, (s1.y + h1.y) / 2 - sh * .1 + k * sh * .12, sh * .025, 0, 7); c.fill(); }
    // arms (sleeves) and mitten hands
    L(11, 13, sh * .15, shirt); L(13, 15, sh * .13, shirt); L(12, 14, sh * .15, shirt); L(14, 16, sh * .13, shirt);
    c.fillStyle = skin; [15, 16].forEach(function (k) { if (!lm[k]) return; c.beginPath(); c.arc(lm[k].x, lm[k].y, sh * .11, 0, 7); c.fill(); });
    // head: hair, face, eyes, cheeks, smile (blinks now and then)
    var hx = lm[0].x, hy = lm[0].y, hr = sh * .42, bl = (t * .9 + i * .4) % 3 < .12;
    c.fillStyle = '#2b2118'; c.beginPath(); c.arc(hx, hy - hr * .1, hr * 1.02, Math.PI * .95, Math.PI * 2.05); c.fill();
    c.fillStyle = skin; c.beginPath(); c.ellipse(hx, hy + hr * .12, hr * .9, hr, 0, 0, 7); c.fill();
    c.fillStyle = '#2b2118'; c.beginPath(); c.moveTo(hx - hr * .92, hy - hr * .1); c.quadraticCurveTo(hx, hy - hr * 1.0, hx + hr * .92, hy - hr * .1); c.quadraticCurveTo(hx, hy - hr * .5, hx - hr * .92, hy - hr * .1); c.fill();
    c.fillStyle = '#2d1a10'; if (bl) { c.fillRect(hx - hr * .42, hy + hr * .05, hr * .26, hr * .05); c.fillRect(hx + hr * .16, hy + hr * .05, hr * .26, hr * .05); } else { c.beginPath(); c.ellipse(hx - hr * .3, hy + hr * .08, hr * .09, hr * .13, 0, 0, 7); c.ellipse(hx + hr * .3, hy + hr * .08, hr * .09, hr * .13, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,100,100,.45)'; c.beginPath(); c.arc(hx - hr * .55, hy + hr * .32, hr * .16, 0, 7); c.arc(hx + hr * .55, hy + hr * .32, hr * .16, 0, 7); c.fill();
    c.strokeStyle = '#2d1a10'; c.lineWidth = Math.max(2, sh * .025); c.beginPath(); c.arc(hx, hy + hr * .32, hr * .28, .2, Math.PI - .2); c.stroke();
    c.restore();
  };
  TV.drawAura = function (c) {
    var cutAny = false, hasP = false, AD = TV.auraDim == null ? 1 : TV.auraDim;
    TV.players.forEach(function (p, i) {
      if (!p.present || !p.lm) return; var col = TV.PCOL[i], done = false;
      if (p.mask && TV.camOK) {
        c.save(); c.translate(TV.W, 0); c.scale(-1, 1); c.shadowColor = col; c.shadowBlur = 26; c.globalAlpha = .7 * AD; c.drawImage(p.mask, 0, 0, TV.W, TV.H); c.restore();
        var k = cutout(p, i); if (k) { c.save(); c.globalAlpha = AD; c.translate(TV.W, 0); c.scale(-1, 1); c.drawImage(k, 0, 0, TV.W, TV.H); c.restore(); done = true; }
      }
      /* v2.1: with a real camera show only the kid (cut-out or the camera picture), nothing drawn on top; the cartoon kid + costume is only for no-camera play */
      if (TV.camOK && !TV.forceSim) { hasP = true; if (done) cutAny = true; return; }
      c.save(); c.globalAlpha = AD; if (!done) TV.drawKid(c, p, i);
      TV.drawCostume(c, p, i); c.restore();
    });
    /* v2.5: if no kid cut-out is available (mask missing), show the live camera picture so the kids always see themselves */
    if (false && TV.camOK && !TV.forceSim && !cutAny) { c.save(); c.translate(TV.W, 0); c.scale(-1, 1); c.globalAlpha = .6; if (vid.readyState >= 2) c.drawImage(vid, 0, 0, TV.W, TV.H); c.restore(); }
    /* v1.9: too close to the camera (or arms lost) -> tell them to step back */
    var close = TV.camOK && !TV.forceSim && TV.players.some(function (p) { return p.present && !p.dummy && p.lm && Math.abs(p.lm[11].x - p.lm[12].x) > TV.W * .45; });
    if (close && TV.state === 'game') { var W = TV.W, H = TV.H, bw = Math.min(W * .53, 440), bh = H * .045, bx = (W - bw) / 2, by = H * .14; c.save(); c.globalAlpha = .93; c.fillStyle = '#e8590c'; TV.rr(c, bx, by, bw, bh, bh / 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.max(12, Math.round(bh * .55)) + 'px ' + TV.FONT; c.fillText('👣 往後站一點！Step back!', W / 2, by + bh * .5, bw - 16); c.restore(); }
  };
  /* v3.2: a see-through copy of the real kids drawn in FRONT of a wall/scene (Shadow Sculptor), so they can always see where they stand */
  TV.drawKidsOver = function (c, alpha) {
    if (!TV.camOK || TV.forceSim) return; var any = false;
    TV.players.forEach(function (p, i) { if (!p.present || p.dummy || !p.mask) return; var k = cutout(p, i); if (!k) return; any = true; c.save(); c.globalAlpha = alpha; c.translate(TV.W, 0); c.scale(-1, 1); c.drawImage(k, 0, 0, TV.W, TV.H); c.restore(); });
    if (!any && TV.players.some(function (p) { return p.present && !p.dummy; }) && vid.readyState >= 2) { c.save(); c.globalAlpha = alpha * .6; c.translate(TV.W, 0); c.scale(-1, 1); c.drawImage(vid, 0, 0, TV.W, TV.H); c.restore(); }
  };
  /* sparkles trailing moving hands */
  TV.handSparkles = function (dt) {
    TV.players.forEach(function (p, i) {
      if (!p.present || !p.lm) return;
      [15, 16].forEach(function (k, j) {
        var s = p.spd[j]; if (s > TV.H * .25 && Math.random() < dt * 40) TV.burst(p.lm[k].x, p.lm[k].y, 1, { colors: i ? ['#ffb3e0', '#fff'] : ['#bff2ff', '#fff'], speed: 60, size: 6, life: .6, g: 30, shape: Math.random() < .3 ? 'star' : 'dot' });
      });
    });
  };
  TV.hands = function () { // all hand points of present players (wrists + fingertips)
    var out = []; TV.players.forEach(function (p, i) { if (p.present && p.lm) [15, 16, 19, 20].forEach(function (k) { var hand = p.lm[k]; if (hand && hand.v >= .4) out.push({ x: hand.x, y: hand.y, p: i, k: k }); }); }); return out;
  };

  /* ---------- hub dwell + corner exit gesture ---------- */
  var dwell = { el: null, t: 0, lock: false, skip: 0, cursor: null };
  function clearTarget() {
    if (dwell.el) { dwell.el.style.setProperty('--p', 0); dwell.el.classList.remove('hot'); }
    dwell.el = null; dwell.t = 0;
  }
  TV.resetDwell = function () { clearTarget(); dwell.lock = true; dwell.cursor = null; TV.cursorsNow = []; };
  // A real click wins if it overlaps a hand selection. Mouse hover never clicks.
  addEventListener('pointerdown', function () { TV.resetDwell(); dwell.skip = TV.t + .25; }, true);
  TV.cursors = function () {
    if (!TV.camOK || TV.forceSim) return [];
    var best = null, W = TV.W, H = TV.H;
    var leftI = -1, leftX = 1e9; if (TV.state !== 'game') TV.players.forEach(function (p, i) { if (p.present && !p.dummy && p.lm && TV.t - p.seen <= .18) { var x0 = (p.lm[11].x + p.lm[12].x) / 2; if (x0 < leftX) { leftX = x0; leftI = i; } } });
    TV.players.forEach(function (p, i) {
      if (!p.present || p.dummy || !p.lm || TV.t - p.seen > .18) return;
      if (leftI >= 0 && i !== leftI) return; /* v4.1: menu = leftmost player only */
      var l = p.lm[11], r = p.lm[12], sh = Math.abs(l.x - r.x);
      if (Math.min(l.v, r.v) < .5) return;
      [15, 16].forEach(function (k) {
        var hand = p.lm[k], hip = p.lm[k + 8], reach = (hip.y - hand.y) / H;
        if (hand.v < .55 || reach <= .03 || (best && reach <= best.reach)) return;
        /* v3.5: the cursor sits ON the palm (wrist + fingertips averaged), exactly where the kid sees their own hand on the screen */
        var f1 = p.lm[k + 4], f2 = p.lm[k + 2], px = hand.x, py = hand.y, n = 1;
        if (f1 && f1.v > .3) { px += f1.x; py += f1.y; n++; } if (f2 && f2.v > .3) { px += f2.x; py += f2.y; n++; }
        best = { x: clamp(px / n, 0, W - 1), y: clamp(py / n, 0, H - 1), p: i, k: k, reach: reach };
      });
    });
    return best ? [best] : [];
  };
  function updateDwell(dt) {
    if (TV.state === 'game' || !TV.camOK || TV.forceSim) { TV.resetDwell(); return; }
    var hand = TV.cursors()[0], prev = dwell.cursor;
    if (!hand) { dwell.miss = (dwell.miss || 0) + dt; if (dwell.el && dwell.miss < .4) return; clearTarget(); dwell.cursor = null; dwell.lock = false; TV.cursorsNow = []; return; }
    dwell.miss = 0;
    if (prev && prev.p === hand.p && prev.k === hand.k) { hand.x = lerp(prev.x, hand.x, .55); hand.y = lerp(prev.y, hand.y, .55); } else clearTarget();
    dwell.cursor = hand; TV.cursorsNow = [hand];
    if (dwell.lock || TV.t < dwell.skip) return;
    var node = document.elementFromPoint(hand.x, hand.y), hot = node && node.closest('.scr.on button.dw:not(:disabled)');
    if (!hot) { var bd = 1e9, bl = document.querySelectorAll('.scr.on button.dw:not(:disabled)'), rad = bl.length <= 3 ? 150 : 50; bl.forEach(function (b) { var rc = b.getBoundingClientRect(), dx = Math.max(rc.left - hand.x, 0, hand.x - rc.right), dy = Math.max(rc.top - hand.y, 0, hand.y - rc.bottom), d = Math.hypot(dx, dy); if (d < rad && d < bd) { bd = d; hot = b; } }); }
    if (dwell.el !== hot) { clearTarget(); dwell.el = hot; }
    if (!hot) return;
    dwell.t += dt; var pct = clamp(dwell.t / 1.05, 0, 1);
    hot.style.setProperty('--p', pct); hot.classList.add('hot'); hand.pct = pct;
    if (pct >= 1) { TV.resetDwell(); AU.sfx('tick'); hot.click(); }
  }
  var ex = { p: 0 };
  TV.exitCb = null;
  function updateExit(dt) {
    var inC = false, W = TV.W, H = TV.H;
    if (TV.state === 'game' || TV.state === 'result') (TV.camOK ? TV.hands() : []).concat(sim.down ? [{ x: sim.px, y: sim.py }] : []).forEach(function (h) { if (Math.hypot(h.x - W * .06, h.y - H * .08) < 70 || Math.hypot(h.x - W * .94, h.y - H * .08) < 70) inC = true; /* v4.5: only right on a home button, held longer, so waving in the corner no longer quits */ });
    ex.p = clamp(ex.p + (inC ? dt / 3 : -dt * 3), 0, 1);
    if (ex.p >= 1) { ex.p = 0; if (TV.exitCb) TV.exitCb(); }
  }
  /* v3.1: the two home buttons also work with a mouse click or a touch (they used to need the hold-your-hand-in-the-corner gesture) */
  addEventListener('pointerdown', function (e) {
    if (TV.state !== 'game' && TV.state !== 'result') return; var r = fx.canvas.getBoundingClientRect(), W = TV.W, H = TV.H;
    var x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height, hit = false;
    [[W * .06, H * .08], [W * .94, H * .08]].forEach(function (c) { if (Math.hypot(x - c[0], y - c[1]) < 56) hit = true; });
    if (hit && TV.exitCb) { e.preventDefault(); TV.exitCb(); }
  }, true);
  TV.drawOverlay = function () {
    var W = TV.W, H = TV.H; fx.clearRect(0, 0, W, H);
    /* v2.4: on the menu the real kid is drawn in FRONT of the buttons (this layer sits above the HTML menu) so they can see themselves reach for a game */
    if (TV.state !== 'game' && TV.state !== 'result' && TV.camOK && !TV.forceSim) {
      /* v3.5: like Spell Battle: the live camera picture over the menu, with the glowing kid cut-out on top */
      if (vid.readyState >= 2) { fx.save(); fx.globalAlpha = .4; fx.translate(W, 0); fx.scale(-1, 1); fx.drawImage(vid, 0, 0, W, H); fx.restore(); }
      TV.players.forEach(function (p, i) {
        if (!p.present || p.dummy || !p.mask) return; var k = cutout(p, i); if (!k) return;
        fx.save(); fx.globalAlpha = .85; fx.translate(W, 0); fx.scale(-1, 1); fx.drawImage(k, 0, 0, W, H); fx.restore();
      });
    }
    if (TV.state === 'game' || TV.state === 'result') {
      [[W * .06, H * .08], [W * .94, H * .08]].forEach(function (c) {
        fx.save(); fx.translate(c[0], c[1]); fx.globalAlpha = .55 + ex.p * .45; fx.fillStyle = 'rgba(0,0,0,.35)'; fx.beginPath(); fx.arc(0, 0, 44, 0, 7); fx.fill();
        fx.font = '36px ' + FONT; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillStyle = '#fff'; fx.fillText('🏠', 0, 2);
        if (ex.p > 0) { fx.strokeStyle = '#ffd43b'; fx.lineWidth = 7; fx.beginPath(); fx.arc(0, 0, 40, -Math.PI / 2, -Math.PI / 2 + ex.p * 6.283); fx.stroke(); }
        fx.restore();
      });
    }
    /* v3.2: camera status so it is obvious whether the camera and the body tracking work */
    if (TV.state && TV.state !== 'game' && TV.state !== 'result') { var np = TV.players.filter(function (p) { return p.present && !p.dummy; }).length, ok = TV.camOK && !TV.forceSim, ready = ok && vid.readyState >= 2;
      var txt = !ok ? '📷 沒有相機 No camera (模擬 simulated)' : !ready ? '📷 相機啟動中… starting' : !landmarker ? '📷 相機OK · 偵測載入中… loading tracker' : '📷 相機OK · 看到 ' + np + ' 人 sees ' + np + ' · ' + vid.videoWidth + 'x' + vid.videoHeight + (vid.paused ? ' PAUSED' : '');
      fx.save(); fx.font = '800 ' + Math.round(H * .026) + 'px ' + FONT; fx.textAlign = 'right'; fx.textBaseline = 'middle'; var tw = fx.measureText(txt).width + 24; fx.fillStyle = 'rgba(0,0,0,.55)'; rr(fx, W - tw - 10, H - H * .05 - 8, tw, H * .045, H * .022); fx.fill(); fx.fillStyle = np ? '#8ce99a' : '#ffd43b'; fx.fillText(txt, W - 22, H - H * .05 - 8 + H * .0225); fx.restore(); }
    if (TV.state && !AU.running() && !AU.muted) {
      var pulse = .8 + .2 * Math.sin(TV.t * 5), big = TV.state !== 'game' && TV.state !== 'result', bw = Math.min(W * .86, 1100), bh = big ? H * .13 : H * .065, bx = (W - bw) / 2, by = big ? H * .8 : H * .93;
      fx.save(); fx.globalAlpha = pulse * (big ? 1 : .9); fx.fillStyle = '#e03131'; rr(fx, bx, by, bw, bh, bh / 2); fx.fill(); fx.strokeStyle = '#fff'; fx.lineWidth = big ? 6 : 4; fx.stroke(); fx.globalAlpha = 1; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillStyle = '#fff';
      if (big) { fx.font = '900 ' + Math.round(H * .055) + 'px ' + FONT; fx.fillText('🔇 電視沒有聲音！按空白鍵或點一下滑鼠', W / 2, by + bh * .38); fx.font = '800 ' + Math.round(H * .035) + 'px ' + FONT; fx.fillText('Press SPACE or click once to turn the sound on', W / 2, by + bh * .75); }
      else { fx.font = '900 ' + Math.round(H * .034) + 'px ' + FONT; fx.fillText('🔇 沒有聲音！按空白鍵或點一下 · Press SPACE for sound', W / 2, by + bh / 2 + 1); }
      fx.restore();
    }
    /* v3.1: in a game, show where each player's hands are (a glowing ball on each wrist) so they can see what the game reads */
    if (TV.state === 'game' && TV.camOK && !TV.forceSim) TV.players.forEach(function (p, i) {
      if (!p.present || p.dummy || !p.lm) return; var col = TV.PCOL[i];
      [15, 16].forEach(function (k) { var h = p.lm[k]; if (!h || h.v < .4) return; fx.save(); fx.globalAlpha = .9; fx.fillStyle = col; fx.strokeStyle = '#fff'; fx.lineWidth = 5; fx.shadowColor = col; fx.shadowBlur = 22; fx.beginPath(); fx.arc(h.x, h.y, 22, 0, 7); fx.fill(); fx.stroke(); fx.restore(); });
    });
    (TV.cursorsNow || []).forEach(function (c) {
      /* v2.5: ONE cursor, always gold: a big gold ball with a white rim; the white ring fills while you hold still on a button */
      fx.save(); fx.translate(c.x, c.y); var pr = 30 + Math.sin(TV.t * 8) * 2;
      fx.fillStyle = 'rgba(255,196,0,.95)'; fx.beginPath(); fx.arc(0, 0, pr, 0, 7); fx.fill();
      fx.strokeStyle = '#fff'; fx.lineWidth = 6; fx.stroke(); fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(0, 0, 7, 0, 7); fx.fill();
      if (c.pct) { fx.strokeStyle = '#fff'; fx.lineWidth = 9; fx.beginPath(); fx.arc(0, 0, pr + 12, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * c.pct); fx.stroke(); } fx.restore();
    });
    if (TV.state !== 'game') TV.cursorsNow = TV.cursorsNow || [];
  };

  /* ---------- HUD ---------- */
  TV.hud = function (c, score, left, total, tag) {
    var W = TV.W, H = TV.H; c.save();
    var bw = Math.min(W * .4, 520), bx = (W - bw) / 2, by = H * .035;
    c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, bx, by, bw, 20, 10); c.fill();
    c.fillStyle = left < 10 ? '#ff6b6b' : '#ffd43b'; rr(c, bx, by, Math.max(14, bw * clamp(left / total, 0, 1)), 20, 10); c.fill();
    c.font = '900 ' + Math.round(H * .075) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.5)'; c.fillStyle = '#fff';
    var s = '⭐ ' + score; c.strokeText(s, W / 2, by + 30); c.fillText(s, W / 2, by + 30);
    if (tag) { c.font = '800 ' + Math.round(H * .04) + 'px ' + FONT; c.fillStyle = '#e7f5ff'; c.strokeText(tag, W / 2, by + 30 + H * .08); c.fillText(tag, W / 2, by + 30 + H * .08); }
    c.restore(); drawCombo(c);
  };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  TV.rr = rr;
  TV.prompt = function (c, txt, y, scale) { // big readable prompt banner
    var H = TV.H, W = TV.W; c.save(); c.font = '900 ' + Math.max(12, Math.round(H * (scale || .06))) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    var w = Math.min(W * .94, c.measureText(txt).width + 28), h = H * (scale ? scale * 1.35 : .1), x = W / 2 - w / 2, yy = y == null ? H * .86 : y;
    c.fillStyle = 'rgba(20,20,60,.55)'; rr(c, x, yy - h / 2, w, h, h / 2); c.fill(); c.fillStyle = '#fff'; c.fillText(txt, W / 2, yy + 2, w - 20); c.restore();
  };

  /* ---------- main loop ---------- */
  TV.cur = null; TV.onFrame = null;
  var last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now; TV.step(dt);
  }
  TV.step = function (dt) {
    TV.t += dt; var gdt = TV.hitstop > 0 ? dt * .04 : dt; TV.hitstop = Math.max(0, TV.hitstop - dt);
    if (TV.camOK && !TV.forceSim) { if (window.KACam) KACam.tick(vid); detect(dt); } else if (TV.simOn || TV.forceSim) simPlayers(dt);
    TV.players.forEach(function (p) { if (p.present && TV.t - p.seen > .7 && !p.dummy) { p.present = false; p.mask = null; } });
    updateDwell(dt); updateExit(dt);
    TV.handSparkles(dt); TV.updateParts(gdt);
    TV.shake = Math.max(0, TV.shake - dt * 40);
    cx.setTransform(TV.DPR, 0, 0, TV.DPR, 0, 0); cx.save();
    if (TV.shake > .3) cx.translate(rnd(-TV.shake, TV.shake), rnd(-TV.shake, TV.shake));
    if (TV.onFrame) TV.onFrame(gdt, cx, dt);
    TV.drawParts(cx); cx.restore();
    TV.drawOverlay();
  };
  TV.start = function () { requestAnimationFrame(frame); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && TV.exitCb) TV.exitCb(); });
})();
