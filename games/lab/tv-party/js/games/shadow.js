/* 影子變變變 Shadow Sculptor: match the cutout wall with your body. 1P solo poses, 2P twin walls + hand-bridge walls. */
(function () {
  var TV = window.TV, g = { id: 'shadow', score: 0 }, I = {};
  g.zh = [['跟', 'ㄍㄣ'], ['著', 'ㄓㄜ˙'], ['跳', 'ㄊㄧㄠˋ'], ['跳', 'ㄊㄧㄠˋ'], ['跳', 'ㄊㄧㄠˋ']]; g.en = 'Dance Buddies';
  g.thumb = { key: 'ui-mascot', anim: 'cheer' }; g.target = { 3: 15, 6: 24, 9: 36 };
  var ART = { star: 'w0', rightup: 'w2', tpose: 'w3', bridge: 'w4' };
  var SAY = { star: '像大字一樣！', tpose: '張開手臂，變飛機！', leftup: '舉起左手！', rightup: '舉起右手！', yay: '雙手高高，歡呼！', tree: '雙手舉高，變大樹！', wide: '雙腳張開！', bridge: '兩個人，手牽手搭橋！' };
  var PCOL = TV.PCOL;
  var SAY2 = { star: '兩個人一起，像大字一樣！', tpose: '兩個人一起，張開手臂，變飛機！', tree: '兩個人一起，雙手舉高，變大樹！' };
  g.stats = function () { return I.st; };
  var cache = {};
  function procWall(pose, w, h) {
    var k = pose + w + 'x' + h; if (cache[k]) return cache[k];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d');
    var gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a968c'); gr.addColorStop(1, '#6c685f'); x.fillStyle = gr; TV.rr(x, 0, 0, w, h, 18); x.fill();
    x.strokeStyle = 'rgba(40,35,30,.45)'; x.lineWidth = 3; for (var r = 0; r < 8; r++) { var y = r * h / 8; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (var q = (r % 2) * .5; q < 6; q++) { x.beginPath(); x.moveTo(q * w / 5, y); x.lineTo(q * w / 5, y + h / 8); x.stroke(); } }
    x.globalCompositeOperation = 'destination-out';
    var pts = TV.skel({ cx: w / 2, top: h * .06, h: h * .88, pose: pose }); TV.drawFigure(x, pts, h * .055, '#000', h * .07);
    x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(255,225,120,.8)'; x.lineWidth = 4; x.globalCompositeOperation = 'source-atop';
    cache[k] = c; return c;
  }
  var CH = ['banana', 'monster', 'robot', 'llama'], DK = { tree: 'up', tpose: 'leg', wide: 'squat' }, DSAY = { tree: '雙手高高舉起，跟我一起！', tpose: '手張開，像我一樣！', wide: '蹲下來，手放膝蓋！' }, DN = { tree: '雙手舉高', tpose: '手張開', wide: '蹲下，手放膝蓋' }, DIM = {};
  function dimg(ch, k) { var n = ch + '_' + k; if (!DIM[n]) { var im = new Image(); im.src = 'assets/dance/' + n + '.webp?v=4.17'; DIM[n] = im; } return DIM[n]; }
  CH.forEach(function (c) { ['up', 'leg', 'squat'].forEach(function (k) { dimg(c, k); }); });
  function pool(cfg, mode) {
    var r = ['tree', 'tpose']; if (cfg.id !== '3') r.push('wide');
    if (mode >= 2) { r.push('twin:tree'); r.push('twin:tpose'); } return r;
  }
  g.setMode = function (n) { I.mode = n; I.seq = pool(I.cfg, n); if (I.wall && !I.wall.done && (I.wall.kind === 'bridge' || I.wall.who >= n || I.wall.kind === 'twin')) { I.wall = null; I.gap = .6; } };
  g.init = function (cfg, mode) {
    I = { st: { walls: 0, ok: 0, perfect: 0, solo: 0, twin: 0, bridge: 0, bestAvg: 0, _n: 0 }, cfg: cfg, mode: mode, wall: null, gap: 1.2, seq: pool(cfg, mode), n: 0, spirits: [], match: 0, torch: TV.sprite('shadow-fx', { anim: 'torch' }), tl: 0 };
    g.score = 0; TV.setMask(true); TV.say('跟著舞蹈朋友，擺一樣的姿勢！', { force: true });
  };
  function spawn() {
    var opts = I.seq.filter(function (q) { return q !== I.lastId; }); if (!opts.length) opts = I.seq; var id = opts[Math.floor(Math.random() * opts.length)], kind = 'solo', pose = id; I.lastId = id;
    if (id.indexOf('twin:') === 0) { kind = 'twin'; pose = id.slice(5); } else if (id === 'bridge') { kind = 'bridge'; }
    var T = I.cfg.id === '3' ? 9 : I.cfg.id === '6' ? 7 : 5;
    var who = I.mode >= 2 && kind === 'solo' ? Math.floor(Math.random() * I.mode) : 0;
    I.wall = { who: who, m: [0, 0, 0], kind: kind, pose: pose, z: 0, T: T, best: 0, done: false, out: 0, ok: false, sp: pose === 'rightup' && Math.random() < .5 ? 'leftup' : pose, flip: false };
    if (pose === 'rightup' && I.wall.sp === 'leftup') { I.wall.pose = 'leftup'; I.wall.flip = true; }
    I.wall.spr = ART[pose] || (kind === 'bridge' ? ART.bridge : null) ? TV.sprite('shadow-wall', { anim: ART[kind === 'bridge' ? 'bridge' : pose] || 'w0' }) : null;
    if (kind === 'bridge') I.wall.spr = TV.sprite('shadow-wall', { anim: 'w4' });
    if (kind === 'solo' && !ART[pose] && !(pose === 'leftup')) I.wall.spr = null;
    if (!TVAssets.ok('shadow-wall')) I.wall.spr = null;
    var nc = Math.floor(Math.random() * CH.length); if (nc === I.chi) nc = (nc + 1 + Math.floor(Math.random() * (CH.length - 1))) % CH.length; I.chi = nc; I.cn = (I.cn || 0) % 3 + 1; I.wall.cn = I.cn; I.wall.fl = Math.random() < .5; I.wall.dance = true; I.wall.ch = CH[I.chi]; I.wall.dimg = DK[pose] || 'up'; I.wall.spr = null; I.wall.flip = false;
    TV.say(DSAY[pose] || '跟著我跳！'); if (0) TV.say(kind === 'bridge' ? SAY.bridge : kind === 'twin' ? (SAY2[pose] || '兩個人一起，擺姿勢！') : SAY[pose] || '擺姿勢！');
    I.n++; I.st.walls++; I.st[kind]++;
  }
  function matchNow(w) {
    var H = TV.H, W = TV.W, P = TV.players, cfg = I.cfg;
    if (w.kind === 'bridge') { if (!P[0].present || !P[1].present) return 0; var a = P[0].lm[16], b = P[1].lm[15], d = Math.hypot(a.x - b.x, a.y - b.y); return (d < W * .13 * cfg.hit && a.y < H * .62) ? 1 : Math.max(0, .5 - d / W); }
    if (w.kind === 'twin') { var mn = 1, allp = true; for (var q = 0; q < I.mode; q++) { w.m[q] = P[q].present ? TV.poseScore(P[q].lm, w.pose, cfg.tol) : 0; if (!P[q].present) allp = false; mn = Math.min(mn, w.m[q]); } return allp ? mn : 0; }
    var p = P[w.who]; if (!p.present) return 0; var s = TV.poseScore(p.lm, w.pose, cfg.tol); w.m[w.who] = s; return s;
  }
  function anyone() { var w = I.wall; if (w && w.kind === 'solo') return TV.players[w.who].present; return TV.players.some(function (p, i) { return p.present && (I.mode >= 2 || i === 0); }); }
  g.update = function (dt) {
    var cfg = I.cfg, w = I.wall; I.torch.update(dt);
    if (!w) { I.gap -= dt; if (I.gap <= 0) spawn(); }
    else if (!w.done) {
      if (w.z < .82 || anyone()) w.z += dt / w.T;
      I.match = matchNow(w); if (w.z > .72) w.best = Math.max(w.best, I.match);
      if (w.z >= 1) {
        w.done = true; w.ok = w.best >= cfg.poseNeed || (!cfg.fail && anyone()); if (w.cn === 1) I.cok = 0; if (w.ok) I.cok = (I.cok || 0) + 1; if (w.ok) { I.st.ok++; if (w.best >= .99) I.st.perfect++; } I.st._n++; I.st.bestAvg = Math.round(((I.st.bestAvg * (I.st._n - 1)) + w.best * 100) / I.st._n);
        var cxs = TV.W * .5, cys = TV.H * .5;
        if (w.ok) { var perfect = w.best >= .99; g.score += perfect ? 5 : 3; var si = Math.floor(Math.random() * 3); I.spirits.push({ t: 0, s: TV.sprite('shadow-spirits', { anim: 's' + si, row: si }), x: cxs, y: cys }); TV.burst(cxs, cys, 60, { shape: 'star', size: 12, speed: 650, life: 1.4, g: 200 }); TV.text(cxs, cys - 120, perfect ? '+5 完美！' : '+3', '#ffd43b', 60); TV.audio.sfx('win'); TV.cheer(); TV.doHit(.08); I.chefPulse = 1; TV.hit(-1, cxs, cys, { big: 1, win: 14 }); }
        else if (w.best >= .75) { TV.burst(cxs, cys, 20, { colors: ['#ffd8a8', '#fff', '#adb5bd'], size: 12, speed: 380 }); TV.doShake(4); TV.miss(-1, cxs, cys - 100, { txt: '差一點！' }); TV.say('差一點，再試試看！'); }
        else { TV.burst(cxs, cys, 30, { colors: ['#adb5bd', '#868e96', '#5c5f66'], size: 14, speed: 500 }); TV.doShake(14); TV.audio.sfx('boom'); TV.breakCombo(-1); TV.say('差一點，再試試看！'); }
      }
    } else { w.out += dt; if (w.out > (w.cn < 3 ? .9 : 1.2)) { I.wall = null; I.gap = w.cn < 3 ? .15 : 1; if (w.cn === 3 && I.cok === 3) { g.score += 3; TV.text(TV.W / 2, TV.H * .4, '💃 三步舞完成！+3', '#ffd43b', 56); TV.burst(TV.W / 2, TV.H * .45, 50, { shape: 'star', size: 12, speed: 600, life: 1.3, g: 200 }); I.st.combo = (I.st.combo || 0) + 1; } } }
    for (var i = I.spirits.length - 1; i >= 0; i--) { var s = I.spirits[i]; s.t += dt; s.s.update(dt); if (s.t > 2.2) I.spirits.splice(i, 1); }
  };
  function wallBox(w) { // draw rect for current scale
    if (w.dance) { var hd = TV.H * .5; return { h: hd, w: hd * .78, cx: TV.W / 2, cy: TV.H * .64 }; }
    var H = TV.H, W = TV.W, sc = .3 + .7 * Math.min(w.z, 1), hh = H * (w.kind === 'bridge' ? .62 : .86) * sc, ratio = w.spr ? w.spr.ratio() : (w.kind === 'solo' ? .62 : w.kind === 'bridge' ? 1.5 : 1.25);
    if (w.kind === 'twin') ratio = I.mode === 3 ? 1.5 : 1.1; hh = Math.min(hh, W * .86 / ratio); return { h: hh, w: hh * ratio, cx: W / 2, cy: H * (.55 - .05 * (1 - sc)) };
  }
  g.draw = function (c) {
    var W = TV.W, H = TV.H, w = I.wall; TV.drawBG(c, 'bg-temple'); TV.drawCam(c, .55); TV.drawAura(c);
    if (!w) TV.prompt(c, '跟著牆上的形狀擺姿勢 · Match the shape on the wall', H * .82, .043);
    // torches
    [W * .06, W * .94].forEach(function (x, k) { I.torch.draw(c, x, H * .72, H * .3, { bottom: true, flip: k === 1, sy: 1 + .04 * Math.sin(TV.t * 12 + k) }); if (Math.random() < .3) TV.burst(x, H * .45, 1, { colors: ['#ffd43b', '#ff922b'], g: -200, speed: 40, size: 6, life: .8 }); });
    if (Math.random() < .12) TV.burst(TV.rnd(0, W), TV.rnd(H * .3, H), 1, { colors: ['#fff59d'], g: -20, speed: 20, size: 4, life: 2 });
    if (w) {
      var b = wallBox(w), a = w.done ? Math.max(0, 1 - w.out / 1.1) : 1, sc = w.done ? 1 + w.out * (w.ok ? .5 : -.2) : 1; c.save(); c.globalAlpha = a; c.translate(b.cx, b.cy); c.scale(sc, sc);
      var good = !w.done && I.match >= I.cfg.poseNeed;
      if (w.dance) {
        var im = dimg(w.ch, w.dimg), hh = b.h, pk = 1 + .12 * Math.sin(Math.min(1, w.z * 12) * Math.PI), bobd = Math.sin(TV.t * 7) * hh * .012;
        if (im.complete && im.naturalWidth) { var dw = hh * im.naturalWidth / im.naturalHeight; c.save(); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, hh * .5, dw * .42, hh * .035, 0, 0, 7); c.fill(); c.scale(w.fl ? -pk : pk, pk); c.drawImage(im, -dw / 2, -hh / 2 + bobd, dw, hh); c.restore(); }
        c.save(); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,212,59,.9)'; c.shadowColor = '#ffd43b'; c.shadowBlur = 16; c.beginPath(); c.arc(0, 0, hh * .66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - Math.min(w.z, 1))); c.stroke(); c.restore();
      } else if (w.kind === 'twin') {
        (I.mode === 3 ? [-1, 0, 1] : [-1, 1]).forEach(function (sd) { var ww = b.w / I.mode; c.save(); c.translate(I.mode === 3 ? sd * b.w * .33 : sd * ww * .52, 0); if (w.spr) { c.scale(Math.min(1, ww / (b.h * w.spr.ratio())), 1); w.spr.draw(c, 0, 0, b.h, { flip: w.flip }); } else c.drawImage(procWall(w.pose, 260, 520), -ww / 2, -b.h / 2, ww, b.h); c.restore(); });
      } else if (w.spr) { w.spr.draw(c, 0, 0, b.h, { flip: w.flip }); }
      else c.drawImage(procWall(w.pose, 360, 560), -b.w / 2, -b.h / 2, b.w, b.h);
      c.restore();
      TV.drawKidsOver(c, .5);
      // match feedback, whose-hole tint, and what-kind-of-wall label
      var need = I.cfg.poseNeed, mm = I.match, okNow = mm >= need;
      if (!w.done) {
        var bx0 = b.cx - b.w / 2, by0 = b.cy - b.h / 2;
        c.save(); c.lineWidth = 10; c.strokeStyle = okNow ? '#69db7c' : 'rgba(255,212,59,' + (.35 + .3 * Math.sin(TV.t * 6)) + ')'; c.shadowColor = c.strokeStyle; c.shadowBlur = okNow ? 36 : 14; TV.rr(c, bx0 - 8, by0 - 8, b.w + 16, b.h + 16, 26); c.stroke(); c.restore();
        var tags = w.kind === 'twin' ? (I.mode === 3 ? [[0, b.cx - b.w * .33], [1, b.cx], [2, b.cx + b.w * .33]] : [[0, b.cx - b.w * .26], [1, b.cx + b.w * .26]]) : w.kind === 'solo' ? [[w.who, b.cx]] : [[0, b.cx - b.w * .3], [1, b.cx + b.w * .3]];
        tags.forEach(function (t) {
          var pi = t[0], ok1 = w.kind === 'bridge' ? okNow : w.m[pi] >= need, col = PCOL[pi], ty = by0 - H * .03; if (ty < H * .36) ty = H * .36;
          c.save(); c.fillStyle = col; c.strokeStyle = ok1 ? '#69db7c' : '#fff'; c.lineWidth = ok1 ? 8 : 4; c.beginPath(); c.arc(t[1], ty, H * .036, 0, 7); c.fill(); c.stroke();
          c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.mode >= 2 ? 'P' + (pi + 1) : '你', t[1], ty + 2);
          if (w.z > .3) { c.font = '900 ' + Math.round(H * .045) + 'px ' + TV.FONT; c.fillStyle = ok1 ? '#69db7c' : '#fff'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; var m1 = ok1 ? '✔ 對了！' : '調整姿勢'; c.strokeText(m1, t[1], ty + H * .075); c.fillText(m1, t[1], ty + H * .075); }
          c.restore();
        });
        if (w.z > .35) { var mw = W * .3; c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; TV.rr(c, W / 2 - mw / 2, H * .92, mw, 18, 9); c.fill(); c.fillStyle = okNow ? '#69db7c' : '#ffd43b'; TV.rr(c, W / 2 - mw / 2, H * .92, Math.max(10, mw * mm), 18, 9); c.fill(); c.restore(); }
        var pn = DN[w.pose] || (TV.POSES[w.pose] ? TV.POSES[w.pose].zh : '擺姿勢');
        var stp = w.dance ? '舞步 ' + w.cn + '/3 · ' : ''; var lab = stp + (w.kind === 'bridge' ? '🤝 兩個人手牽手，搭一座橋！' : w.kind === 'twin' ? '👥 一起擺出：' + pn : (I.mode >= 2 ? '👤 P' + (w.who + 1) + ' 擺出：' : '👤 你擺出：') + pn);
        TV.prompt(c, lab, H * .235);
        c.save(); c.font = '800 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)';
        var how = '跟著舞蹈朋友擺一樣的姿勢，在圈圈合起來前！ Copy the dancer before the ring closes!'; c.strokeText(how, W / 2, H * .3, W * .92); c.fillText(how, W / 2, H * .3, W * .92); c.restore();
      }
    }
    I.spirits.forEach(function (s) { var k = Math.min(1, s.t / .5), sc = 1 + .2 * Math.sin(k * 3.14) + k * .9; s.s.draw(c, s.x, s.y - s.t * 40, H * .32 * Math.min(1.2, sc), { alpha: Math.min(1, (2.2 - s.t) * 1.2) }); });
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.shadow = g;
})();
