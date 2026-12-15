/* 運動派對 Sports Party: a coach shows a sport, everyone does it for ~12 s, reps and goals score points. 1P and 2P (each own score + team total). Replaces Jungle Rhythm Vines (v1.1). */
(function () {
  var TV = window.TV, g = { id: 'sports', score: 0 }, I = {};
  g.zh = [['運', 'ㄩㄣˋ'], ['動', 'ㄉㄨㄥˋ'], ['派', 'ㄆㄞˋ'], ['對', 'ㄉㄨㄟˋ']]; g.en = 'Sports Party';
  g.thumb = { key: 'ui-mascot', anim: 'cheer' }; g.target = { 3: 20, 6: 40, 9: 65 };
  var PCOL = TV.PCOL;
  var SPORTS = [
    { id: 'jump', zh: '跳一跳', en: 'Jump', icon: '🦘', how: '用力往上跳！ Jump up!', say: '接下來，跳一跳！' },
    { id: 'throw', zh: '丟球', en: 'Throw', icon: '⚾', how: '手臂用力往前丟！ Throw hard!', say: '接下來，丟球！', ball: '⚾' },
    { id: 'shoot', zh: '投籃', en: 'Shoot', icon: '🏀', how: '雙手從胸前往上投！ Hands up to shoot!', say: '接下來，投籃！', ball: '🏀' },
    { id: 'bike', zh: '騎腳踏車', en: 'Bike', icon: '🚴', how: '兩腳輪流抬高，騎越快、車越快！ Pump fast to win the race!', say: '接下來，騎腳踏車！' },
    { id: 'kick', zh: '踢足球', en: 'Kick', icon: '⚽', how: '抬腳大力踢！ Kick high!', say: '接下來，踢足球！', ball: '⚽' },
    { id: 'swim', zh: '游泳', en: 'Swim', icon: '🏊', how: '兩手輪流划水！ Swim with your arms!', say: '接下來，游泳！' }
  ];
  var GOAL = { jump: ['跳', '次'], throw: ['丟中靶心', '次'], shoot: ['投進籃框', '球'], bike: ['騎到終點', '圈'], kick: ['踢進球門', '球'], swim: ['划水', '下'] };
  var GOAL_EN = { jump: 'jumps', throw: 'target hits', shoot: 'baskets', bike: 'laps', kick: 'goals', swim: 'arm strokes' };
  var INTRO_SECONDS = 5.5;
  function goalCue(sp) { return 'Goal: ' + I.G + ' ' + GOAL_EN[sp.id]; }
  function fitText(c, text, x, y, maxWidth) {
    c.strokeText(text, x, y, maxWidth);
    c.fillText(text, x, y, maxWidth);
  }
  function goalFor(sp) { if (sp.id === 'bike') return 2; var tb = { jump: [4, 6, 8], throw: [3, 5, 6], shoot: [3, 5, 6], kick: [3, 5, 6], swim: [8, 12, 16] }[sp.id], t = I.cfg.id; return tb[t === '3' ? 0 : t === '6' ? 1 : 2]; }
  function goalText(sp) { var g0 = GOAL[sp.id]; return g0[0] + ' ' + I.G + ' ' + g0[1]; }
  var KF = { '3': .55, '6': .82, '9': 1.2 }; /* v1.3: Milo and Lucas windows loosened, Nora kept tight */
  g.split = function () { return I.sc; }; g.splitU = '分';
  g.tag = function () { return I.mode >= 2 ? '👥 團隊合計 Team' : ''; };
  g.stats = function () { return I.st; };
  g.cur = function () { return I.sport && I.sport.id; };
  g.hold = function () { return !I || I.phase !== 'play' || I.forced; };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  g.setMode = function (n) {
    var previous = I.mode; I.mode = n;
    I.balls = I.balls.filter(function (ball) { return ball.i < n; });
    I.obs = I.obs.filter(function (obstacle) { return obstacle.i < n; });
    for (var i = Math.min(previous, n); i < 3; i++) {
      I.D[i] = detector();
      I.pace[i] = I.act[i] = 0;
    }
    I.endT = 0;
  };
  function detector() { return { arm: true, sw: [0, 0], flips: 0, sign: 0, streak: 0, last: -9, base: null, cool: 0 }; }
  g.init = function (cfg, mode) {
    var n = Math.max(3, Math.floor(cfg.round / 12));
    I = { cfg: cfg, mode: mode, K: KF[cfg.id] || 1, order: shuffle(SPORTS), idx: -1, sport: null, phase: 'intro', t: 0, dur: cfg.round / n, sc: [0, 0, 0], reps: [0, 0, 0], balls: [], D: [{}, {}, {}], popT: [0, 0, 0], act: [0, 0, 0], jt: [-9, -9, -9], scroll: 0, obs: [], spawn: 1, shark: [{ d: .75, n: 0 }, { d: .75, n: 0 }, { d: .75, n: 0 }], bang: [0, 0, 0], st: { r: {}, goals: 0, bonus: 0 }, said: false, hint: 5 };
    g.score = 0; TV.setMask(false); TV.say('運動派對開始，跟著教練動一動！', { force: true }); next();
  };
  function next() {
    I.idx++; if (I.idx >= I.order.length) { I.order = shuffle(SPORTS); I.idx = 0; }
    I.sport = I.order[I.idx]; I.phase = 'intro'; I.t = 0; I.D = [detector(), detector(), detector()]; I.said = false; I.hint = 5; I.teamPaid = false; I.balls = []; I.obs = []; I.spawn = 1; I.shark = [{ d: .75, n: 0 }, { d: .75, n: 0 }, { d: .75, n: 0 }]; I.act = [0, 0, 0]; I.rr = [0, 0, 0]; I.done = [0, 0, 0]; I.G = goalFor(I.sport); I.endT = 0; I.firstDone = false; I.race = [0, 0, 0]; I.pace = [0, 0, 0]; I.bot = 0; I.botN = 0; I.fin = [0, 0, 0];
    if (!I.st.r[I.sport.id]) I.st.r[I.sport.id] = [0, 0, 0, 0, 0, 0];
  }
  function award(i, goal, label) {
    var p = TV.players[i], sid = I.sport.id, rec = I.st.r[sid]; if (I.done[i]) return;
    I.act[i] = Math.min(1, I.act[i] + .5); I.jt[i] = TV.t; if (I.shark[i]) I.shark[i].d = Math.min(1, I.shark[i].d + .2);
    I.rr[i]++; I.sc[i] += 1; g.score += 1; I.reps[i]++; rec[i * 2]++; if (goal) { rec[i * 2 + 1]++; I.st.goals++; }
    TV.text(p.hip.x, p.hip.y - 110, (label ? label + ' ' : '') + '+1  ' + I.rr[i] + '/' + I.G, '#fff', 46); TV.audio.sfx('pop');
    TV.burst(p.hip.x, p.hip.y - 60, 10, { shape: 'star', size: 9, speed: 380 }); I.popT[i] = .35; TV.hit(i, p.hip.x, p.hip.y - 60, { big: false, win: 3.2 });
    if (I.rr[i] >= I.G) {
      I.done[i] = 1; var bonus = I.firstDone ? 5 : 8; I.firstDone = true; I.sc[i] += bonus; g.score += bonus; I.st.bonus++;
      TV.text(p.hip.x, p.hip.y - 190, '目標完成！ +' + bonus, '#ffd43b', 58); TV.audio.sfx('win'); TV.cheer(); TV.burst(p.hip.x, p.hip.y - 100, 40, { shape: 'star', size: 12, speed: 560 });
    }
  }
  function shootBall(i, made) {
    made = true; var p = TV.players[i], sp = I.sport; if (!sp.ball) { if (made) award(i, true); else award(i, false); return; }
    I.D[i].shotT = TV.t; var tx = TV.W / 2, ty = TV.H * ({ kick: .46, shoot: .265, throw: .5 }[sp.id] || .3);
    var origin = sp.id === 'kick' ? p.lm[p.lm[27].y < p.lm[28].y ? 27 : 28] : p.lm[p.lm[15].y < p.lm[16].y ? 15 : 16];
    I.balls.push({ i: i, sx: origin.x, sy: origin.y, tx: made ? tx : tx + (Math.random() < .5 ? -1 : 1) * TV.W * .12, ty: made ? ty : ty + TV.H * .08, t: 0, made: made, e: sp.ball });
  }
  function near(i, d, r) { /* near-miss: reached 65%+ of the threshold, then went back to rest without scoring */
    if (r >= 1) { d.pk = 0; return; } if (r > (d.pk || 0)) d.pk = r;
    else if (r < .3 && d.pk >= .65) { d.pk = 0; var p = TV.players[i]; TV.miss(i, p.hip.x, p.hip.y - 110, { keep: true }); }
    else if (r < .3) d.pk = 0;
  }
  function detect(i, dt) {
    var p = TV.players[i], d = I.D[i]; if (!p.present || !p.lm) return; var lm = p.lm, sh = Math.max(50, p.sh), K = I.K, H = TV.H, id = I.sport.id; d.cool -= dt;
    if (id === 'jump') {
      if (d.base == null) d.base = p.hip.y; d.base += (p.hip.y - d.base) * Math.min(1, dt * .8); var dy = d.base - p.hip.y, th = sh * .38 * K; d.m = dy / th;
      if (dy > th && d.arm) { d.arm = false; award(i, false); } else if (d.arm) near(i, d, dy / th); if (dy < sh * .12) d.arm = true;
    } else if (id === 'throw') {
      var sp = Math.max(p.spd[0], p.spd[1]) / H, hi = Math.min(lm[15].y, lm[16].y) < p.hip.y; d.m = hi ? sp / (.85 * K) : 0;
      if (sp > .85 * K && hi && d.cool <= 0) { d.cool = .7; shootBall(i, sp > 1.1 * (K > 1 ? 1.1 : .9)); } else if (d.cool <= 0) near(i, d, hi ? sp / (.85 * K) : 0);
    } else if (id === 'shoot') {
      var rt = K < 1 ? .5 + .22 * K : .72; d.m = p.raised / rt;
      if (p.raised < .25) d.arm = true;
      if (p.raised > rt && d.arm && d.cool <= 0) { d.arm = false; d.cool = .5; shootBall(i, p.raised > .86 * Math.min(1, K)); } else if (d.arm) near(i, d, p.raised / rt);
    } else if (id === 'bike') {
      var df = lm[25].y - lm[26].y, s = Math.abs(df) > sh * .28 * K ? (df > 0 ? 1 : -1) : 0; d.m = Math.abs(df) / (sh * .28 * K);
      if (s && s !== d.sign) { d.sign = s; d.flips++; TV.audio.sfx('tick'); I.pace[i] = Math.min(.55, I.pace[i] + .12); I.act[i] = Math.min(1, I.act[i] + .25); }
    } else if (id === 'kick') {
      if (d.base == null) d.base = Math.max(lm[27].y, lm[28].y); d.base += (Math.max(lm[27].y, lm[28].y) - d.base) * Math.min(1, dt * .8);
      var rise = d.base - Math.min(lm[27].y, lm[28].y), kt = sh * .6 * K; d.m = rise / kt;
      if (rise > kt && d.arm && d.cool <= 0) { d.arm = false; d.cool = .6; shootBall(i, rise > sh * 1.0 * K); } else if (d.arm) near(i, d, rise / kt); if (rise < sh * .2) d.arm = true;
    } else if (id === 'swim') {
      var hiA = K < 1 ? 110 - (1 - K) * 45 : 110, loA = K < 1 ? 45 + (1 - K) * 35 : 45;
      d.m = 0; for (var k = 0; k < 2; k++) { var a = TV.armAngle(lm, k ? 1 : -1); d.m = Math.max(d.m, (a - loA) / (hiA - loA)); if (a > hiA && d.sw[k] === 0) d.sw[k] = 1; else if (a < loA && d.sw[k] === 1) { d.sw[k] = 0; if (d.cool <= 0) { d.cool = .22; award(i, false); } } }
    }
  }
  g.update = function (dt) {
    I.hint -= dt; I.t += dt; for (var q = 0; q < 2; q++) I.popT[q] = Math.max(0, I.popT[q] - dt);
    if (I.phase === 'intro') {
      if (!I.said) { I.said = true; TV.say(I.sport.say + '目標，' + goalText(I.sport) + '！', { force: true }); }
      if (I.t >= INTRO_SECONDS) { I.phase = 'play'; I.t = 0; TV.audio.sfx('chime'); }
    } else {
      if (I.forced || I.t <= I.dur) for (var i = 0; i < I.mode; i++) detect(i, dt);
      var np = 0, nd = 0; for (var pi = 0; pi < I.mode; pi++) if (TV.players[pi].present) { np++; if (I.done[pi]) nd++; } if (!I.forced && np && nd === np) { if (!I.teamPaid && I.idx % 3 === 2 && np > 1) { I.teamPaid = true; g.score += 5 * np; TV.text(TV.W / 2, TV.H * .42, '👥 團隊挑戰成功！+' + 5 * np, '#ffd43b', 64); TV.burst(TV.W / 2, TV.H * .45, 70, { shape: 'star', size: 13, speed: 650, life: 1.4, g: 200 }); TV.audio.sfx('win'); TV.cheer(); I.st.team = (I.st.team || 0) + 1; } I.endT += dt; if (I.endT > 2 && !I.balls.length) { next(); return; } }
      if (!I.forced && I.t > I.dur && !I.balls.length) { next(); return; }
      scene(dt);
    }
    for (var b = I.balls.length - 1; b >= 0; b--) { var ba = I.balls[b]; ba.t += dt / .75; if (ba.t >= 1) { I.balls.splice(b, 1); if (ba.made) award(ba.i, true, I.sport.id === 'kick' ? '進球！' : I.sport.id === 'shoot' ? '進籃！' : '命中！'); else { award(ba.i, false); TV.text(ba.tx, ba.ty, '差一點！', '#fff', 40); TV.audio.sfx('bad'); } } }
  };

  /* v3.0: Gemini sprite-sheet animations (4 frames each); the drawn versions stay as fallback */
  var SPR = {};
  ['bg_kick', 'bg_shoot', 'bg_throw', 'bg_jump', 'bg_bike', 'bg_swim', 'coach_jump', 'coach_throw', 'coach_shoot', 'coach_bike', 'coach_kick', 'coach_swim', 'shark_swim', 'shark_chomp', 'obs_log', 'obs_rock', 'obs_cone', 'ball_soccer', 'ball_basket', 'ball_throw'].forEach(function (n) { var im = new Image(); im.onload = function () { SPR[n] = im; }; im.src = 'assets/sports/' + n + '.webp?v=4.17'; });

  /* v4.17: Gemini lane art (top-down swim/run, isometric bike) - drawn versions stay as fallback */
  var S2 = {};
  ['bike_blue', 'bike_pink', 'bike_green', 'swim_blue', 'swim_pink', 'swim_green', 'shark', 'run_blue', 'run_pink', 'run_green', 'hurdles', 'bg_pool', 'bg_track', 'bg_bike'].forEach(function (n) { var im = new Image(); im.onload = function () { S2[n] = im; }; im.src = 'assets/sports2/' + n + '.webp?v=4.17'; });
  var CN = ['blue', 'pink', 'green'];
  function spr2(c, n, x, y, h, fr, flip, nf) { var im = S2[n]; if (!im) return false; nf = nf || 4; var cw = im.width / nf, dw = cw * h / im.height; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(im, (((fr % nf) + nf) % nf) * cw, 0, cw, im.height, -dw / 2, -h, dw, h); c.restore(); return true; }
  var TILES = {};
  function tile(n, x0, x1) { var im = S2[n]; if (!im) return null; var T = TILES[n]; if (T && T.w === TV.W) return T; var sw = (x1 - x0) * im.width, sh = im.height, Wt = TV.W, sc = Wt / sh, Ht = Math.round(sw * sc), cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht * 2; var cx = cv.getContext('2d');
    cx.save(); cx.scale(sc, sc); cx.translate(sh, 0); cx.rotate(Math.PI / 2); cx.drawImage(im, x0 * im.width, 0, sw, sh, 0, 0, sw, sh); cx.restore(); cx.save(); cx.translate(0, 2 * Ht); cx.scale(1, -1); cx.drawImage(cv, 0, 0, Wt, Ht, 0, 0, Wt, Ht); cx.restore(); T = TILES[n] = { cv: cv, w: Wt, h: Ht * 2 }; return T; }
  function drawTile(c, n, x0, x1, sc) { var T = tile(n, x0, x1); if (!T) return false; var off = ((sc % T.h) + T.h) % T.h; for (var yy = off - T.h; yy < TV.H; yy += T.h) c.drawImage(T.cv, 0, yy); return true; }
  var LID = '';
  function artLaneX(i) { var n = I.mode, a = LID === 'swim' ? [.254, .5, .746] : [.325, .5, .675]; return TV.W * (n === 1 ? a[1] : n === 2 ? [a[0], a[2]][i] : a[i]); }
  function spr(c, n, x, y, h, fr, flip, sy) { var im = SPR[n]; if (!im) return false; var cw = im.width / 4, dw = cw * h / im.height; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (sy) c.scale(1, sy); c.drawImage(im, (((fr % 4) + 4) % 4) * cw, 0, cw, im.height, -dw / 2, -h, dw, h); c.restore(); return true; }
  function iconTitle(c, sp, x, y, fs) {
    var w = c.measureText(sp.zh).width, tx = x + fs * .7; spr(c, 'coach_' + sp.id, tx - w / 2 - fs * .75, y + fs * .75, fs * 1.6, Math.floor(TV.t * 5), false);
    c.strokeText(sp.zh, tx, y); c.fillText(sp.zh, tx, y);
  }
  /* ---------- coach (animated Gemini sprite; stick figure only as fallback) ---------- */
  function coach(c, sp, t, cx, top, h) {
    if (SPR['coach_' + sp.id]) { var im0 = SPR['coach_' + sp.id], dw0 = (im0.width / 4) * h / im0.height; cx = Math.max(dw0 / 2 + 8, Math.min(TV.W - dw0 / 2 - 8, cx)); var fr = Math.floor(t * (sp.id === 'bike' ? 8 : sp.id === 'swim' ? 5 : 4.5)), hop = sp.id === 'jump' ? [0, -.1, -.22, -.04][fr % 4] * h : 0; c.save(); c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(cx, top + h, h * .22, h * .035, 0, 0, 7); c.fill(); c.restore(); spr(c, 'coach_' + sp.id, cx, top + h + hop, h, fr, false); return; }
    var pts = TV.skel({ cx: cx, top: top, h: h, pose: 'stand' }), s = Math.sin, W2 = h * .1, set = function (k, x, y) { pts[k] = { x: x, y: y, v: 1 }; };
    var shY = pts[11].y, arm = h * .3, id = sp.id, ph = t * 5, oy = 0;
    function arms(lx, ly, rx, ry) { set(15, lx, ly); set(16, rx, ry); set(13, (pts[11].x + lx) / 2, (shY + ly) / 2 + 6); set(14, (pts[12].x + rx) / 2, (shY + ry) / 2 + 6); }
    if (id === 'jump') { var j = Math.abs(s(t * 4)); oy = -j * h * .14; arms(cx - W2 * 2.2, shY + arm * (.9 - j * 1.8), cx + W2 * 2.2, shY + arm * (.9 - j * 1.8)); }
    else if (id === 'throw') { var a = s(t * 5); arms(cx - W2 * 1.4, shY + arm * .6, cx + W2 * (1 + (a > 0 ? a * 1.6 : a * .3)), shY - arm * (.2 + (a > 0 ? a * .8 : -a * .1))); }
    else if (id === 'shoot') { var u = (s(t * 4) + 1) / 2; arms(cx - W2 * .8, shY + arm * (.5 - u * 1.5), cx + W2 * .8, shY + arm * (.5 - u * 1.5)); }
    else if (id === 'bike') { var k1 = s(t * 6) * h * .09; arms(cx - W2 * 1.6, shY + arm * .5, cx + W2 * 1.6, shY + arm * .5); set(25, pts[25].x, pts[25].y - k1); set(26, pts[26].x, pts[26].y + k1); set(27, pts[27].x, pts[27].y - k1 * .6); set(28, pts[28].x, pts[28].y + k1 * .6); }
    else if (id === 'kick') { var kk = Math.max(0, s(t * 4)); arms(cx - W2 * 2, shY + arm * .6, cx + W2 * 2, shY + arm * .6); set(28, pts[28].x + h * .12 * kk, pts[28].y - h * .22 * kk); set(26, pts[26].x + h * .05 * kk, pts[26].y - h * .08 * kk); }
    else { var a1 = ph * .9; arms(cx - W2 * 1 + Math.cos(a1) * arm * .7, shY + Math.sin(a1) * arm * .9, cx + W2 * 1 + Math.cos(a1 + Math.PI) * arm * .7, shY + Math.sin(a1 + Math.PI) * arm * .9); }
    pts.forEach(function (p) { p.y += oy; });
    c.save(); c.globalAlpha = .95; TV.drawFigure(c, pts, h * .06, '#ffd43b', h * .075); c.restore();
  }
  function prop(c, sp, px, py) {
    var W = TV.W, H = TV.H, x = px, y = py; c.save();
    if (sp.id === 'shoot') { c.fillStyle = 'rgba(255,255,255,.85)'; TV.rr(c, x - H * .12, y - H * .17, H * .24, H * .16, 8); c.fill(); c.strokeStyle = '#ff6b3d'; c.lineWidth = 8; c.beginPath(); c.ellipse(x, y + H * .005, H * .07, H * .02, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * H * .03, y + H * .01); c.lineTo(x + k * H * .018, y + H * .07); c.stroke(); } }
    else if (sp.id === 'kick') { c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(x - H * .2, y - H * .06, H * .4, H * .2); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.55)'; for (var m = 1; m < 8; m++) { c.beginPath(); c.moveTo(x - H * .2 + m * H * .05, y - H * .06); c.lineTo(x - H * .2 + m * H * .05, y + H * .14); c.stroke(); } for (var n = 1; n < 4; n++) { c.beginPath(); c.moveTo(x - H * .2, y - H * .06 + n * H * .05); c.lineTo(x + H * .2, y - H * .06 + n * H * .05); c.stroke(); } }
    else if (sp.id === 'throw') { ['#fff', '#e03131', '#fff', '#e03131'].forEach(function (col, k) { c.fillStyle = col; c.beginPath(); c.arc(x, y, H * (.1 - k * .022), 0, 7); c.fill(); }); }
    c.restore();
  }

  /* ---------- v2.6 cute scenes: visible balls, shark chase, obstacles to jump, real bike ---------- */
  var PL = ['#5adcff', '#ff78be'];
  function ball(c, x, y, r, kind, rot) {
    var bn = { '🏀': 'ball_basket', '⚾': 'ball_throw', '⚽': 'ball_soccer' }[kind]; if (bn && SPR[bn]) { spr(c, bn, x, y + r, r * 2.1, Math.floor((rot || 0) * .8), false); return; }
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.lineJoin = 'round'; c.lineWidth = Math.max(2, r * .09); c.strokeStyle = '#222';
    c.fillStyle = kind === '🏀' ? '#ff922b' : '#fff'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
    if (kind === '🏀') { c.strokeStyle = '#7a3b00'; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.beginPath(); c.arc(-r * 1.25, 0, r * .8, -.9, .9); c.stroke(); c.beginPath(); c.arc(r * 1.25, 0, r * .8, Math.PI - .9, Math.PI + .9); c.stroke(); }
    else if (kind === '⚾') { c.strokeStyle = '#e03131'; c.beginPath(); c.arc(-r * 1.1, 0, r * .8, -.8, .8); c.stroke(); c.beginPath(); c.arc(r * 1.1, 0, r * .8, Math.PI - .8, Math.PI + .8); c.stroke(); }
    else { c.fillStyle = '#333'; c.beginPath(); for (var k = 0; k < 5; k++) { var a = k * 1.2566 - 1.5708; c.lineTo(Math.cos(a) * r * .38, Math.sin(a) * r * .38); } c.closePath(); c.fill(); for (var j = 0; j < 5; j++) { var b = j * 1.2566 - 1.5708; c.beginPath(); c.moveTo(Math.cos(b) * r * .38, Math.sin(b) * r * .38); c.lineTo(Math.cos(b) * r * .85, Math.sin(b) * r * .85); c.stroke(); } }
    c.restore();
  }
  function gy(i) { var p = TV.players[i], lm = p.lm; if (lm && lm[27] && lm[28] && Math.min(lm[27].v, lm[28].v) > .4) return Math.min(TV.H * .96, Math.max(lm[27].y, lm[28].y)); return Math.min(TV.H * .94, (p.hip ? p.hip.y : TV.H * .6) + Math.max(50, p.sh) * 1.9); }
  function px(i) { var p = TV.players[i]; return p.hip ? p.hip.x : p.cx; }
  function scene(dt) {
    var W = TV.W, id = I.sport.id; I.scroll += dt * (60 + (I.act[0] + I.act[1] + I.act[2]) * 420);
    for (var i = 0; i < I.mode; i++) {
      I.act[i] = Math.max(0, I.act[i] - dt * .55); var p = TV.players[i]; if (!p.present || !p.hip) continue;
      if (id === 'swim') { var S = I.shark[i]; S.d = Math.max(0, S.d - dt * .085); S.n = Math.max(0, S.n - dt); if (S.d < .08 && S.n <= 0) { S.n = 1.1; S.d = .7; TV.text(px(i), TV.H * .45, '哇！快游！', '#fff', 46); TV.audio.sfx('bad'); } }
    }
    if (id === 'bike') {
      for (var bi = 0; bi < I.mode; bi++) {
        I.pace[bi] -= I.pace[bi] * dt * 1.2; I.race[bi] += I.pace[bi] * dt * .35; I.fin[bi] = Math.max(0, I.fin[bi] - dt);
        if (I.race[bi] >= 1) { var lead = I.race.every(function (r2, k2) { return k2 === bi || r2 < .8; }) && (I.mode > 1 || I.bot < .8); I.race[bi] = 0; I.fin[bi] = 1.6; award(bi, true, lead ? '第一名！' : '衝線！'); }
      }
      if (I.mode === 1) { I.bot += (.2 + .1 * I.K) * dt * .35 * (1 + Math.sin(TV.t * .8) * .25); if (I.bot >= 1) { I.bot = 0; I.botN++; TV.text(TV.W * .5, TV.H * .45, '教練先到了！加油！', '#fff', 40); } }
    }
    if (id === 'jump') {
      I.spawn -= dt; if (I.spawn <= 0) { I.spawn = 1.5 + Math.random() * .7; for (var q = 0; q < 0; q++) I.obs.push({ i: q, x: W + 80, t: Math.floor(Math.random() * 3), done: 0, bump: 0 }); }
      I.obs.forEach(function (o) {
        var p = TV.players[o.i], x0 = px(o.i); o.x -= dt * W * .22; var sh = Math.max(50, p.sh || 80);
        if (!o.done && o.x < x0 + sh * .5) { o.done = TV.t - I.jt[o.i] < 1.1 ? 1 : 2; if (o.done === 1) { TV.text(x0, TV.H * .4, '跳過去了！', '#ffd43b', 44); TV.burst(x0, gy(o.i) - 30, 12, { shape: 'star', size: 8, speed: 300 }); } else o.bump = .6; }
        o.bump = Math.max(0, o.bump - dt);
      }); I.obs = I.obs.filter(function (o) { return o.x > -120; });
    }
  }
  function backdrop(c, sp) {
    var W = TV.W, H = TV.H, id = sp.id, sc = I.scroll, g1 = c.createLinearGradient(0, 0, 0, H);
    var A = SPR['bg_' + id]; if (A) {
      // Keep fixed targets aligned with the ball destination at every viewport.
      var pan = id === 'bike' || id === 'jump' || id === 'swim';
      var z = pan ? 1.05 + .02 * Math.sin(TV.t * .5) : 1;
      var dw = Math.max(W, H * A.naturalWidth / A.naturalHeight) * z, dh = H * z;
      c.drawImage(A, (W - dw) / 2 + (pan ? Math.sin(sc * .004 + 1) * W * .012 : 0), (H - dh) / 2, dw, dh);
      return;
    }
    if (id === 'swim') { g1.addColorStop(0, '#7fd8ff'); g1.addColorStop(.35, '#2aa7e6'); g1.addColorStop(1, '#0b5fa8'); } else if (id === 'bike' || id === 'jump') { g1.addColorStop(0, '#8fd3ff'); g1.addColorStop(.6, '#d6f4ff'); g1.addColorStop(1, '#b5e48c'); } else if (id === 'shoot') { g1.addColorStop(0, '#5b6bd6'); g1.addColorStop(.7, '#8f9bff'); g1.addColorStop(1, '#d9a066'); } else { g1.addColorStop(0, '#8fd3ff'); g1.addColorStop(.62, '#d6f4ff'); g1.addColorStop(1, '#5fbf5f'); }
    c.save(); c.globalAlpha = .88; c.fillStyle = g1; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    if (id === 'swim') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; for (var r = 0; r < 6; r++) { var yy = H * (.18 + r * .15); c.beginPath(); for (var x = 0; x <= W; x += 24) { var yv = yy + Math.sin((x + sc * (r % 2 ? -1 : 1) * .6) * .018 + r) * 10; if (x) c.lineTo(x, yv); else c.moveTo(x, yv); } c.stroke(); } for (var b = 0; b < 14; b++) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc((b * 211 + sc * .3) % W, H - ((b * 97 + sc * .6) % H), 6 + (b % 4) * 3, 0, 7); c.fill(); } }
    else if (id === 'bike' || id === 'jump' || id === 'kick') {
      c.fillStyle = '#fff6'; for (var k = 0; k < 4; k++) { var cx = ((k * 480 - sc * .12) % (W + 300) + W + 300) % (W + 300) - 150, cy = H * (.12 + (k % 2) * .09); c.beginPath(); c.arc(cx, cy, 34, 0, 7); c.arc(cx + 38, cy + 8, 28, 0, 7); c.arc(cx - 36, cy + 10, 26, 0, 7); c.fill(); }
      if (id !== 'kick') { c.fillStyle = '#7bc96f'; for (var h = 0; h < 5; h++) { var hx = ((h * 420 - sc * .3) % (W + 500) + W + 500) % (W + 500) - 250; c.beginPath(); c.ellipse(hx, H * .72, 260, H * .16, 0, Math.PI, 0); c.fill(); } }
      c.fillStyle = '#ffe066'; c.beginPath(); c.arc(W * .88, H * .14, 46, 0, 7); c.fill();
    }
    c.restore();
  }
  function sceneBack(c, sp) {
    var W = TV.W, H = TV.H, id = sp.id;
    for (var i = 0; i < I.mode; i++) {
      var p = TV.players[i]; if (!p.present || !p.hip) continue; var x = px(i), g0 = gy(i), sh = Math.max(50, p.sh), col = PL[i];
      c.save(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, g0 + 4, sh * 1.1, sh * .18, 0, 0, 7); c.fill(); c.restore();
      if (id === 'bike') {
        var R = Math.max(26, Math.min(H * .15, (g0 - p.hip.y) * .45)), cy = g0 - R, rx = x - R * 1.45, fx0 = x + R * 1.45, ang = I.scroll * .02 * (1 + I.act[i] * 3);
        if (!SPR.bg_bike) { c.save(); c.fillStyle = '#7a6a55'; c.fillRect(0, g0, W, H - g0); c.fillStyle = '#fff'; for (var d = 0; d < 14; d++) c.fillRect(((d * 170 - I.scroll * 1.3) % (W + 170) + W + 170) % (W + 170) - 170, g0 + (H - g0) * .45, 90, 7); c.restore(); }
        c.save(); c.lineCap = 'round'; c.strokeStyle = '#222'; c.lineWidth = R * .14;
        [rx, fx0].forEach(function (wx) { c.beginPath(); c.arc(wx, cy, R, 0, 7); c.stroke(); c.lineWidth = 2; for (var k = 0; k < 6; k++) { var a = ang + k * 1.0472; c.beginPath(); c.moveTo(wx, cy); c.lineTo(wx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); } c.lineWidth = R * .14; });
        c.strokeStyle = col; c.lineWidth = R * .16; c.beginPath(); c.moveTo(rx, cy); c.lineTo(x - R * .1, cy - R * .8); c.lineTo(fx0 - R * .25, cy - R * .8); c.lineTo(fx0, cy); c.moveTo(x - R * .1, cy - R * .8); c.lineTo(x, cy); c.lineTo(rx, cy); c.stroke();
        c.strokeStyle = '#222'; c.lineWidth = R * .12; c.beginPath(); c.moveTo(fx0 - R * .25, cy - R * .8); c.lineTo(fx0 - R * .4, cy - R * 1.15); c.lineTo(fx0 - R * .1, cy - R * 1.15); c.stroke(); c.fillStyle = '#222'; TV.rr(c, x - R * .45, cy - R * 1.02, R * .7, R * .16, 6); c.fill();
        c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(x, cy, R * .18, 0, 7); c.fill(); c.restore();
        if (I.act[i] > .4) { c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; for (var l = 0; l < 5; l++) { var ly = cy - R + l * R * .5; c.beginPath(); c.moveTo(rx - R * 1.6 - l * 10, ly); c.lineTo(rx - R * 2.6 - l * 14, ly); c.stroke(); } c.restore(); }
      }
      if (id === 'kick' && !SPR.bg_kick) { c.save(); c.fillStyle = '#4fae4f'; c.fillRect(0, g0 + 6, W, H - g0); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, g0 + 6); c.lineTo(W, g0 + 6); c.stroke(); c.restore(); }
      if (id === 'jump' && !SPR.bg_jump) { c.save(); c.fillStyle = '#7bc96f'; c.fillRect(0, g0, W, H - g0); c.fillStyle = '#5da84f'; for (var t = 0; t < 12; t++) c.fillRect(((t * 140 - I.scroll * 1.0) % (W + 140) + W + 140) % (W + 140) - 140, g0 + 18, 70, 8); c.restore(); }
    }
  }
  function cue(c, x, y, txt, col, r) { var b = Math.sin(TV.t * 7) * r * .22; c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '900 ' + Math.round(r * .8) + 'px ' + TV.FONT; var w = Math.min(TV.W * .88, c.measureText(txt).width + r * .8); x = Math.max(w / 2 + 6, Math.min(TV.W - w / 2 - 6, x)); c.fillStyle = 'rgba(20,16,60,.88)'; TV.rr(c, x - w / 2, y - r * .6, w, r * 1.2, r * .6); c.fill(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.fillStyle = '#fff'; c.fillText(txt, x, y, w - 14); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - r * .5, y + r * .9 + b); c.lineTo(x + r * .5, y + r * .9 + b); c.lineTo(x, y + r * 1.7 + b); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  function ptag(c, x, y, i, r) { if (I.mode < 2) return; c.save(); c.fillStyle = TV.PCOL[i]; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(r * 1.1) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P' + (i + 1), x, y + 1); c.restore(); }
  function sceneFront(c, sp) {
    var W = TV.W, H = TV.H, id = sp.id, pop;
    for (var i = 0; i < I.mode; i++) {
      var p = TV.players[i]; if (!p.present || !p.hip) continue; var x = px(i), g0 = gy(i), sh = Math.max(50, p.sh), r0 = Math.max(26, Math.min(H * .07, sh * .42)), r = r0, bob = Math.sin(TV.t * 5 + i) * 6;
      if (id === 'kick') {
        pop = 1 + I.popT[i] * 1.2; var r = r0 * 1.35, bx = x, by = g0 - r * .9 + bob * .4;
        c.save(); c.strokeStyle = 'rgba(255,230,90,' + (.5 + .4 * Math.sin(TV.t * 6)) + ')'; c.lineWidth = 8; c.beginPath(); c.arc(bx, by, r * 1.5 + Math.sin(TV.t * 6) * 4, 0, 7); c.stroke(); c.restore();
        if (!spr(c, 'ball_soccer', bx, by + r * pop, r * 2.1 * pop, Math.floor(TV.t * 4), false)) ball(c, bx, by, r * pop, '⚽', TV.t * 1.5); cue(c, bx, by - r * 2.9 + bob, I.mode >= 2 ? '👟 P' + (i + 1) + ' 踢！' : '👟 腳踢這裡 Kick here', TV.PCOL[i], r * .6);
      }
      if (id === 'shoot' || id === 'throw') {
        var kind = sp.ball, d3 = I.D[i], age = TV.t - (d3.shotT == null ? -9 : d3.shotT); /* v4.17: the ball is always in the player's hands, and pops back in after every shot */
        var a = p.lm && p.lm[15], b = p.lm && p.lm[16], hx = a && b && Math.min(a.v, b.v) > .4 ? (a.x + b.x) / 2 : x, hy = a && b && Math.min(a.v, b.v) > .4 ? (a.y + b.y) / 2 : p.hip.y - sh;
        if (age > .45) { var pk = age < .85 ? 1 + .7 * Math.sin((age - .45) / .4 * Math.PI) : 1, rb = r * 1.15 * pk; c.save(); c.strokeStyle = TV.PCOL[i]; c.globalAlpha = .55; c.lineWidth = 6; c.beginPath(); c.arc(hx, hy - r * .2 + bob * .3, rb * 1.45, 0, 7); c.stroke(); c.restore(); ball(c, hx, hy - r * .2 + bob * .3, rb * (1 + I.popT[i] * .4), kind, TV.t); ptag(c, hx, hy - r * .2 - rb * 1.55, i, r * .45); if (age < .9) TV.burst(hx, hy - r * .2, 1, { shape: 'star', size: 7, speed: 160, life: .5 }); }
      }
      if (id === 'jump') {
        I.obs.forEach(function (o) {
          if (o.i !== i) return; var s0 = Math.min(TV.H * .06, Math.max(34, sh * .5)), ox = o.x, oy = g0, lift = o.done === 1 ? Math.sin(Math.max(0, Math.min(1, (px(i) + sh * .5 - o.x) / (sh * 1.4) + .5)) * Math.PI) * 0 : 0, wob = o.bump > 0 ? Math.sin(o.bump * 30) * 8 : 0;
          var on = ['obs_log', 'obs_rock', 'obs_cone'][o.t]; if (SPR[on]) { spr(c, on, ox + wob, oy + 4, s0 * 2.1, Math.floor(TV.t * 4 + o.x * .01), false, o.bump > 0 ? .85 : 1); } else {
          c.save(); c.translate(ox + wob, oy - lift); c.lineWidth = 5; c.strokeStyle = '#222';
          if (o.t === 0) { c.fillStyle = '#b5773a'; TV.rr(c, -s0 * 1.1, -s0 * .9, s0 * 2.2, s0 * .9, s0 * .4); c.fill(); c.stroke(); c.fillStyle = '#d99a58'; c.beginPath(); c.ellipse(s0 * .85, -s0 * .45, s0 * .28, s0 * .4, 0, 0, 7); c.fill(); c.stroke(); }
          else if (o.t === 1) { c.fillStyle = '#9aa5b1'; c.beginPath(); c.moveTo(-s0, 0); c.quadraticCurveTo(-s0 * .9, -s0 * 1.3, 0, -s0 * 1.2); c.quadraticCurveTo(s0 * .9, -s0 * 1.3, s0, 0); c.closePath(); c.fill(); c.stroke(); }
          else { c.fillStyle = '#ff922b'; c.beginPath(); c.moveTo(-s0 * .7, 0); c.lineTo(0, -s0 * 1.5); c.lineTo(s0 * .7, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-s0 * .3, -s0 * .85, s0 * .6, s0 * .22); }
          c.fillStyle = '#222'; c.beginPath(); c.arc(-s0 * .25, -s0 * .55, 5, 0, 7); c.arc(s0 * .25, -s0 * .55, 5, 0, 7); c.fill(); c.lineWidth = 3; c.beginPath(); c.arc(0, -s0 * .42, s0 * .16, .2, 2.9); c.stroke(); c.restore();
          }
        });
        var dj = I.D[i], by0 = (dj.base == null ? p.hip.y : dj.base), ly2 = by0 - sh * .38 * I.K; c.save(); c.setLineDash([16, 10]); c.lineWidth = 6; c.strokeStyle = (dj.m || 0) >= 1 ? '#74f0a0' : 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x - sh * 1.1, ly2); c.lineTo(x + sh * 1.1, ly2); c.stroke(); c.setLineDash([]); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '900 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff'; c.strokeText('腰要跳過這條線', x, ly2 - H * .03); c.fillText('腰要跳過這條線', x, ly2 - H * .03); c.restore();
      }
      if (id === 'swim') {
        var S = I.shark[i], sx = x - (W * (i && I.mode >= 2 ? .3 : .55)) * S.d - sh * .4, sy = g0 - sh * 1.2, sz = Math.max(60, sh * 1.1), open = S.d < .3 ? Math.sin(TV.t * 14) * .5 + .5 : 0;
        if (SPR.shark_swim && SPR.shark_chomp) { var nr = S.d < .3; spr(c, nr ? 'shark_chomp' : 'shark_swim', sx, sy + sz * 1.0 + Math.sin(TV.t * 4) * 6, sz * 2.3, Math.floor(TV.t * (nr ? 10 : 7)), false); } else {
        c.save(); c.translate(sx, sy + Math.sin(TV.t * 4) * 6); c.lineWidth = 5; c.strokeStyle = '#223';
        c.fillStyle = '#6c8ca8'; c.beginPath(); c.moveTo(-sz * 1.4, -sz * .1); c.lineTo(-sz * 1.9, -sz * .6); c.lineTo(-sz * 1.8, sz * .35); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(0, 0, sz * 1.5, sz * .65, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-sz * .2, -sz * .6); c.lineTo(sz * .2, -sz * 1.3); c.lineTo(sz * .55, -sz * .55); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#eaf4fb'; c.beginPath(); c.ellipse(sz * .15, sz * .2, sz * 1.2, sz * .38, 0, 0, Math.PI); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(sz * .75, -sz * .2, sz * .17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(sz * .8, -sz * .2, sz * .08, 0, 7); c.fill();
        c.fillStyle = '#7a1f2b'; c.beginPath(); c.moveTo(sz * .75, sz * .12); c.lineTo(sz * 1.5, sz * .05 + open * sz * .2); c.lineTo(sz * 1.3, sz * (.3 + open * .45)); c.lineTo(sz * .7, sz * (.25 + open * .3)); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#fff'; for (var tk = 0; tk < 4; tk++) { c.beginPath(); c.moveTo(sz * (.85 + tk * .15), sz * .1); c.lineTo(sz * (.92 + tk * .15), sz * .24); c.lineTo(sz * (.99 + tk * .15), sz * .1); c.fill(); } c.restore();
        }
        c.save(); c.fillStyle = 'rgba(40,150,230,.35)'; c.fillRect(x - W * .5, g0 - sh * 1.35, W, H); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.beginPath(); for (var w = -W * .5; w <= W * .5; w += 20) { var yy = g0 - sh * 1.35 + Math.sin((x + w) * .03 + TV.t * 4) * 7; if (w === -W * .5) c.moveTo(x + w, yy); else c.lineTo(x + w, yy); } c.stroke();
        c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillStyle = S.d < .4 ? '#ff6b6b' : '#fff'; c.fillText(S.d < .4 ? '鯊魚追來了！快游！' : '游遠一點！', x, g0 - sh * 2.9); c.restore();
      }
    }
  }
  /* ---------- v4.17: lane views, one lane per player so nobody overlaps: top-down swim + jump (heading up the screen), isometric bike ---------- */
  var LANE = { swim: 1, jump: 1, bike: 1 };
  function laneX(i) { if (S2.bg_pool && S2.bg_track && (LID === 'swim' || LID === 'jump')) return artLaneX(i); var n = I.mode; return TV.W * (n === 1 ? .5 : n === 2 ? [.34, .66][i] : [.22, .5, .78][i]); }
  function laneWd() { return TV.W * (I.mode === 1 ? .22 : I.mode === 2 ? .2 : .19); }
  function ISO() { var W = TV.W, H = TV.H; return { ox: W * .27, oy: H * .86, ux: W * .46, uy: -H * .56, vx: W * .13, vy: H * .1 }; }
  function isoP(o, u, v) { return { x: o.ox + o.ux * u + o.vx * v, y: o.oy + o.uy * u + o.vy * v }; }
  function laneBG(c, sp) {
    var W = TV.W, H = TV.H, id = sp.id, sc = I.scroll, n = I.mode, lw = laneWd(), g1; LID = id;
    if (id === 'bike' && S2.bg_bike) { c.drawImage(S2.bg_bike, 0, 0, W, H); return; }
    if (id === 'swim' && drawTile(c, 'bg_pool', .2, .78, sc * .8)) return;
    if (id === 'jump' && drawTile(c, 'bg_track', 0, .86, sc * .9)) return;
    if (id === 'bike') {
      g1 = c.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#9be0ff'); g1.addColorStop(.5, '#d7f4ff'); g1.addColorStop(.5, '#6fcf6a'); g1.addColorStop(1, '#3fa148'); c.fillStyle = g1; c.fillRect(0, 0, W, H);
      for (var t = 0; t < 9; t++) { var tx = (t * W / 8 + 30) % W, ty = H * (.26 + (t % 3) * .05); c.fillStyle = '#2f8f43'; c.beginPath(); c.arc(tx, ty, H * .05, 0, 7); c.fill(); c.fillStyle = '#8a5a2b'; c.fillRect(tx - 5, ty, 10, H * .06); }
      var o = ISO(), nl = n, v0 = -.5 - (nl - 1) / 2 * 0, i0, lanes = [];
      for (i0 = 0; i0 < nl; i0++) { var v = i0 - (nl - 1) / 2, a = isoP(o, 0, v - .5), b = isoP(o, 1.02, v - .5), c2 = isoP(o, 1.02, v + .5), d2 = isoP(o, 0, v + .5);
        c.fillStyle = i0 % 2 ? '#8e8068' : '#9b8d74'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(c2.x, c2.y); c.lineTo(d2.x, d2.y); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.setLineDash([26, 22]); c.lineDashOffset = -sc * .5; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.setLineDash([]);
        if (i0 === nl - 1) { c.beginPath(); c.moveTo(d2.x, d2.y); c.lineTo(c2.x, c2.y); c.stroke(); }
        var f1 = isoP(o, 1, v - .5), f2 = isoP(o, 1, v + .5); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(f1.x, f1.y); c.lineTo(f2.x, f2.y); c.stroke(); c.strokeStyle = '#222'; c.lineWidth = 9; c.setLineDash([9, 9]); c.beginPath(); c.moveTo(f1.x, f1.y); c.lineTo(f2.x, f2.y); c.stroke(); c.setLineDash([]); }
      return;
    }
    if (id === 'swim') { g1 = c.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#9fe3ff'); g1.addColorStop(1, '#1f8fd6'); c.fillStyle = '#d9f1ff'; c.fillRect(0, 0, W, H); c.fillStyle = g1; var pw = lw * n + lw * .8, px0 = W / 2 - pw / 2; c.fillRect(px0, 0, pw, H); c.fillStyle = '#b8c4cc'; c.fillRect(px0 - 14, 0, 14, H); c.fillRect(px0 + pw, 0, 14, H);
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 4; for (var r = 0; r < 14; r++) { var yy = ((r * H / 12 + sc * .6) % (H + 40)); c.beginPath(); for (var xx = px0; xx <= px0 + pw; xx += 24) { var ay = yy + Math.sin(xx * .05 + TV.t * 3 + r) * 6; if (xx === px0) c.moveTo(xx, ay); else c.lineTo(xx, ay); } c.stroke(); }
      for (var k = 0; k <= n; k++) { var rx = k === 0 ? px0 + lw * .4 - lw * .5 : k === n ? px0 + pw - lw * .4 + lw * .5 : laneX(k - 1) + lw / 2; if (n === 1) rx = k ? laneX(0) + lw / 2 : laneX(0) - lw / 2; else rx = k === 0 ? laneX(0) - lw / 2 : k === n ? laneX(n - 1) + lw / 2 : (laneX(k - 1) + laneX(k)) / 2;
        for (var b = 0; b < 24; b++) { var by = ((b * H / 22 + sc * 1.1) % (H + 40)) - 20; c.fillStyle = b % 2 ? '#ff5252' : '#fff'; c.beginPath(); c.arc(rx, by, 9, 0, 7); c.fill(); } }
      return; }
    /* jump: top-down running track */
    g1 = c.createLinearGradient(0, 0, 0, H); g1.addColorStop(0, '#79c96f'); g1.addColorStop(1, '#4fa34a'); c.fillStyle = g1; c.fillRect(0, 0, W, H);
    var tw = lw * n + lw * .6, tx0 = W / 2 - tw / 2; c.fillStyle = '#d9663f'; c.fillRect(tx0, 0, tw, H);
    c.strokeStyle = '#fff'; c.lineWidth = 6; for (var k2 = 0; k2 <= n; k2++) { var lx = n === 1 ? (k2 ? laneX(0) + lw / 2 : laneX(0) - lw / 2) : k2 === 0 ? laneX(0) - lw / 2 : k2 === n ? laneX(n - 1) + lw / 2 : (laneX(k2 - 1) + laneX(k2)) / 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, H); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; for (var m = 0; m < 12; m++) { var my = ((m * H / 10 + sc * 1.2) % (H + 60)) - 30; for (var q = 0; q < n; q++) c.fillRect(laneX(q) - 4, my, 8, 28); }
  }
  function pcol(i) { return TV.PCOL[i]; }
  function dark(hex) { return hex; }
  function swimmerTD0(c, x, y, s, col, ph, act) { /* top-down swimmer heading up */
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    var arm = Math.sin(ph), arm2 = Math.sin(ph + Math.PI);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0, s * .55, s * .5, s * .25, 0, 0, 7); c.fill();
    c.strokeStyle = '#f2b48c'; c.lineWidth = s * .13; [[-1, arm], [1, arm2]].forEach(function (a) { c.beginPath(); c.moveTo(a[0] * s * .22, -s * .1); c.lineTo(a[0] * s * (.5 + .12 * a[1]), -s * (.35 + .45 * a[1])); c.stroke(); });
    c.lineWidth = s * .1; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * s * .1, s * .45); c.lineTo(sd * s * (.12 + .08 * Math.sin(ph * 2 + sd)), s * .95); c.stroke(); });
    c.fillStyle = col; c.beginPath(); c.ellipse(0, s * .15, s * .3, s * .5, 0, 0, 7); c.fill(); c.fillStyle = '#f2b48c'; c.beginPath(); c.arc(0, -s * .5, s * .22, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, -s * .52, s * .22, Math.PI, 0); c.fill();
    c.restore();
  }
  function runnerTD0(c, x, y, s, col, ph, k) { /* top-down runner heading up; k = jump height 0..1 */
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(s * .1 * k, s * .5 + s * .35 * k, s * (.45 - .1 * k), s * .22, 0, 0, 7); c.fill();
    var z = 1 + .35 * k; c.translate(0, -s * .5 * k); c.scale(z, z); c.lineCap = 'round'; var a1 = Math.sin(ph) * (1 - k * .6);
    c.strokeStyle = '#2d3a6b'; c.lineWidth = s * .13; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * s * .12, s * .35); c.lineTo(sd * s * .14, s * (.75 + .3 * a1 * sd)); c.stroke(); });
    c.strokeStyle = '#f2b48c'; c.lineWidth = s * .11; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * s * .26, -s * .05); c.lineTo(sd * s * (.38 + .1 * k), s * (.3 - .45 * a1 * sd - .5 * k)); c.stroke(); });
    c.fillStyle = col; c.beginPath(); c.ellipse(0, s * .12, s * .3, s * .42, 0, 0, 7); c.fill(); c.fillStyle = '#4a2f1a'; c.beginPath(); c.arc(0, -s * .42, s * .22, 0, 7); c.fill();
    c.restore();
  }
  function sharkTD0(c, x, y, s, open) { c.save(); c.translate(x, y); c.fillStyle = '#6c8ca8'; c.beginPath(); c.moveTo(0, s * 1.1); c.lineTo(-s * .55, s * 1.7); c.lineTo(s * .55, s * 1.7); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, 0, s * .55, s * 1.2, 0, 0, 7); c.fill(); c.fillStyle = '#eaf4fb'; c.beginPath(); c.ellipse(0, s * .3, s * .38, s * .8, 0, 0, 7); c.fill(); c.fillStyle = '#6c8ca8'; c.beginPath(); c.moveTo(0, -s * .2); c.lineTo(-s * .2, s * .25); c.lineTo(s * .2, s * .25); c.closePath(); c.fill(); c.fillStyle = '#7a1f2b'; c.beginPath(); c.ellipse(0, s * .95, s * .28, s * (.1 + open * .3), 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * .25, -s * .5, s * .1, 0, 7); c.arc(s * .25, -s * .5, s * .1, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(-s * .25, -s * .48, s * .05, 0, 7); c.arc(s * .25, -s * .48, s * .05, 0, 7); c.fill(); c.restore(); }
  function bikeISO0(c, x, y, s, col, ph, ang) { /* isometric 3D-ish bike riding up-right (stand-in until the Gemini art arrives) */
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, s * .35, s * 1.15, s * .38, ang, 0, 7); c.fill(); c.rotate(ang);
    var w1 = -s * .85, w2 = s * .85; c.lineCap = 'round';
    [w1, w2].forEach(function (wx) { c.strokeStyle = '#1d1d1d'; c.lineWidth = s * .16; c.beginPath(); c.ellipse(wx, 0, s * .36, s * .5, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (var k = 0; k < 3; k++) { var a = ph + k * 1.0472; c.beginPath(); c.moveTo(wx - Math.cos(a) * s * .3, -Math.sin(a) * s * .45); c.lineTo(wx + Math.cos(a) * s * .3, Math.sin(a) * s * .45); c.stroke(); } });
    c.strokeStyle = col; c.lineWidth = s * .17; c.beginPath(); c.moveTo(w1, 0); c.lineTo(-s * .1, -s * .55); c.lineTo(s * .55, -s * .55); c.lineTo(w2, 0); c.moveTo(-s * .1, -s * .55); c.lineTo(0, 0); c.lineTo(w1, 0); c.stroke();
    c.rotate(-ang); c.fillStyle = '#2d3a6b'; c.beginPath(); c.ellipse(-s * .05, -s * 1.1, s * .3, s * .46, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(-s * .05, -s * 1.15, s * .3, s * .38, 0, 0, 7); c.fill(); c.fillStyle = '#f2b48c'; c.beginPath(); c.arc(-s * .05, -s * 1.7, s * .26, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(-s * .05, -s * 1.75, s * .27, Math.PI, 0); c.fill();
    c.strokeStyle = '#f2b48c'; c.lineWidth = s * .1; c.beginPath(); c.moveTo(-s * .05, -s * 1.2); c.lineTo(s * .5, -s * .75); c.stroke(); c.restore();
  }

  var AI = 0;
  function swimmerTD(c, x, y, s, col, ph, act) { if (!spr2(c, 'swim_' + CN[AI], x, y + s * 1.3, s * 3.1, Math.floor(ph / 1.6))) swimmerTD0(c, x, y, s, col, ph, act); }
  function runnerTD(c, x, y, s, col, ph, k) { var im = S2['run_' + CN[AI]]; if (!im) return runnerTD0(c, x, y, s, col, ph, k); c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(s * .1 * k, s * .6 + s * .5 * k, s * (.55 - .1 * k), s * .22, 0, 0, 7); c.fill(); c.translate(x, y + s * 1.2 - s * .6 * k); var z = 1 + .3 * k; c.scale(z, z); spr2(c, 'run_' + CN[AI], 0, 0, s * 2.7, k > 0 ? 1 : Math.floor(ph / 1.1)); c.restore(); }
  function sharkTD(c, x, y, s, open) { if (!S2.shark) return sharkTD0(c, x, y, s, open); c.save(); c.translate(x, y + s * 1.6); c.rotate(Math.PI); c.translate(0, s * 1.6); spr2(c, 'shark', 0, 0, s * 3.4, open ? 2 : 0); c.restore(); }
  function bikeISO(c, x, y, s, col, ph, ang) { if (!spr2(c, 'bike_' + CN[AI], x, y, s * 3.9, Math.floor(ph / 1.4), false)) bikeISO0(c, x, y, s, col, ph, ang); }
  function bikeArt(i, u) { var n = I.mode, ln = n === 1 ? 1 : n === 2 ? [0, 2][i] : i, W = TV.W, H = TV.H, xi = 300 + u * 680 - ln * 55, yi = [45, 150, 255][ln] + .5 * xi; return { x: xi * W / 1344, y: yi * H / 756 }; }
  function laneFront(c, sp) {
    var W = TV.W, H = TV.H, id = sp.id, n = I.mode, lw = laneWd(), o = ISO(); LID = id;
    for (var i = 0; i < n; i++) {
      AI = i; var col = TV.PCOL[i], d = I.D[i], act = I.act[i], ph = TV.t * (3 + act * 10), x = laneX(i), s = Math.min(lw * .46, H * .1), pop = I.popT[i];
      if (id === 'swim') {
        var S = I.shark[i], sy = H * .66; c.save(); c.fillStyle = 'rgba(255,255,255,.5)'; c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center';
        var shY = sy - (.12 + S.d * .55) * H - s; sharkTD(c, x, shY, s * .9, S.d < .3 ? Math.abs(Math.sin(TV.t * 12)) : 0); c.restore();
        if (pop > 0) { c.save(); c.strokeStyle = 'rgba(255,255,255,' + pop * 2 + ')'; c.lineWidth = 6; c.beginPath(); c.arc(x, sy, s * (1.2 + (.35 - pop) * 4), 0, 7); c.stroke(); c.restore(); }
        swimmerTD(c, x, sy, s * (1 + pop * .4), col, ph, act);
        c.save(); c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = S.d < .4 ? '#ff6b6b' : '#fff'; var tt = S.d < .4 ? '快游！' : '游！'; c.strokeText(tt, x, sy + s * 1.9); c.fillText(tt, x, sy + s * 1.9); c.restore();
      } else if (id === 'jump') {
        var ry = H * .66, k2 = TV.t - I.jt[i], kk = k2 < .6 ? Math.sin(k2 / .6 * Math.PI) : 0, base = ry - s * 2.4, hy2 = base;
        if (k2 >= 0 && k2 < .55) hy2 = base + k2 / .55 * H * .45; else if (k2 >= .55 && k2 < 1.3) hy2 = -H * .08 + (k2 - .55) / .75 * (base + H * .08);
        if (S2.hurdles) spr2(c, 'hurdles', x, hy2 + lw * .2, lw * .34, Math.floor(I.jt[i] * 7) % 3, false, 3); else { c.save(); c.fillStyle = '#fff'; c.fillRect(x - lw * .42, hy2 - 8, lw * .84, 16); c.fillStyle = '#e03131'; for (var st = 0; st < 5; st++) c.fillRect(x - lw * .42 + st * lw * .84 / 5, hy2 - 8, lw * .84 / 10, 16); c.fillStyle = '#8a5a2b'; c.fillRect(x - lw * .45, hy2 - 16, 8, 32); c.fillRect(x + lw * .45 - 8, hy2 - 16, 8, 32); c.restore(); }
        runnerTD(c, x, ry, s, col, ph, kk);
        c.save(); c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff'; c.strokeText('⬆ 跳！', x, ry + s * 1.9); c.fillText('⬆ 跳！', x, ry + s * 1.9); c.restore();
      } else if (id === 'bike' && I.race) {
        var v = i - (n - 1) / 2, u = .06 + I.race[i] * .86, pp = isoP(o, u, v), sc2 = H * (S2.bg_bike ? .036 : .052) * (1 - u * .15), ang = Math.atan2(o.uy, o.ux); if (S2.bg_bike) pp = bikeArt(i, I.race[i]);
        if (I.fin[i] > 0) { c.save(); c.fillStyle = '#ffd43b'; c.font = '900 ' + Math.round(H * .06) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText('★', pp.x, pp.y - sc2 * 3.2); c.restore(); }
        bikeISO(c, pp.x, pp.y, sc2, col, TV.t * (4 + act * 14), ang);
        c.save(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; var ly = pp.y - sc2 * (S2.bg_bike ? 4.1 : 2.9); c.beginPath(); c.arc(pp.x, ly - 22, H * .03, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n >= 2 ? 'P' + (i + 1) : '你', pp.x, ly - 21); c.restore();
      }
      if (id !== 'bike') { c.save(); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, H * .2, H * .035, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#123'; c.font = '900 ' + Math.round(H * .04) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n >= 2 ? 'P' + (i + 1) : '你', x, H * .2 + 2); c.restore(); }
    }
  }
  g.draw = function (c) {
    var W = TV.W, H = TV.H, sp = I.sport, LV = I.phase === 'play' && LANE[sp.id]; if (LV) laneBG(c, sp); else backdrop(c, sp); TV.drawCam(c, .1); c.save(); c.fillStyle = I.phase === 'play' ? 'rgba(20,30,70,.12)' : 'rgba(20,30,70,.16)'; c.fillRect(0, 0, W, H); c.restore();
    if (I.phase === 'play') { if (!LV) sceneBack(c, sp); TV.auraDim = LV ? .3 : 1; TV.drawAura(c); TV.auraDim = 1; if (LV) laneFront(c, sp); else sceneFront(c, sp); }
    if (I.phase === 'intro') {
      c.save(); c.fillStyle = 'rgba(10,15,50,.22)'; c.fillRect(0, 0, W, H); c.restore();
      coach(c, sp, I.t, W * .37, chipY + chipH - 9, Math.min(H * .39, W * .54));
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .12) + 'px ' + TV.FONT; c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#ffd43b'; c.strokeText(sp.zh, W / 2, H * .27); c.fillText(sp.zh, W / 2, H * .27);
      c.font = '900 ' + Math.round(H * .075) + 'px ' + TV.FONT; c.fillStyle = '#74f0a0'; c.lineWidth = 9; var gt = '目標：' + goalText(sp); fitText(c, gt, W / 2, H * .72, W * .9);
      c.font = '800 ' + Math.round(H * .05) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.lineWidth = 7; fitText(c, goalCue(sp), W / 2, H * .79, W * .9); fitText(c, sp.how, W / 2, H * .86, W * .9);
      c.font = '800 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.fillStyle = '#ffd43b'; var gx = '每次 +1 分，達標有獎勵 · +1 per move, bonus for the goal'; fitText(c, gx, W / 2, H * .93, W * .9);
      c.font = '900 ' + Math.round(H * .1) + 'px ' + TV.FONT; var cd = Math.max(1, Math.ceil(INTRO_SECONDS - I.t)); c.strokeText(String(cd), W * .86, H * .5); c.fillText(String(cd), W * .86, H * .5); c.restore();
    } else {
      coach(c, sp, I.t, W * .88, H * .22, Math.min(H * .28, W * .29)); if (!SPR['bg_' + sp.id]) prop(c, sp, W / 2, H * ({ kick: .46, shoot: .265, throw: .5 }[sp.id] || .3));
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .06) + 'px ' + TV.FONT; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff'; iconTitle(c, sp, W / 2, H * .93, Math.min(H * .055, W * .08));
      var bw = W * .2; c.fillStyle = 'rgba(0,0,0,.4)'; TV.rr(c, W / 2 - bw / 2, H * .975, bw, 12, 6); c.fill(); c.fillStyle = '#74c0fc'; TV.rr(c, W / 2 - bw / 2, H * .975, Math.max(8, bw * (1 - (I.forced ? 0 : I.t / I.dur))), 12, 6); c.fill(); c.restore();
      if (I.mode > 1 && I.idx % 3 === 2 && !I.teamPaid) TV.prompt(c, '👥 團隊挑戰：大家都完成，一起 +' + 5 * I.mode + ' · Team challenge', H * .66, .034); TV.prompt(c, '目標：' + goalText(sp), H * .815, .044); TV.prompt(c, goalCue(sp), H * .87, .032); if (I.hint > 0) TV.prompt(c, sp.how, H * .735, .036);
    }
    // balls
    I.balls.forEach(function (b) { var k = b.t, x = b.sx + (b.tx - b.sx) * k, y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * H * .18; var br = H * .045 * (1 - .4 * k); if (b.e === '⚽' && SPR.ball_soccer) spr(c, 'ball_soccer', x, y + br, br * 2.1, Math.floor(k * 14), false); else ball(c, x, y, br, b.e, k * 8); });
    if (I.phase === 'play' && sp.id === 'bike' && I.race) {
      var tx0 = W * .3, tx1 = W * .7, lh = Math.max(30, H * .052), ty0 = H * (I.mode === 3 ? .36 : .2); if (S2.bg_bike) { tx0 = W * .12; tx1 = W * .38; ty0 = H * .6; } var  lanes = I.mode + (I.mode === 1 ? 1 : 0), th = lanes * lh + 12;
      c.save(); c.fillStyle = 'rgba(20,16,60,.78)'; TV.rr(c, tx0 - 60, ty0 - 8, tx1 - tx0 + 120, th + 4, 18); c.fill();
      for (var li = 0; li < lanes; li++) {
        var bot = li >= I.mode, ly = ty0 + 6 + li * lh + lh / 2, col2 = bot ? '#ffd43b' : TV.PCOL[li], pr = bot ? I.bot : I.race[li];
        c.fillStyle = 'rgba(255,255,255,.18)'; TV.rr(c, tx0, ly - lh * .16, tx1 - tx0, lh * .32, lh * .16); c.fill();
        c.fillStyle = col2; TV.rr(c, tx0, ly - lh * .16, Math.max(lh * .32, (tx1 - tx0) * pr), lh * .32, lh * .16); c.fill();
        var bx3 = tx0 + (tx1 - tx0) * pr, wr = lh * .28; c.strokeStyle = '#fff'; c.lineWidth = 4; c.fillStyle = col2; c.beginPath(); c.arc(bx3, ly, lh * .38, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#123'; c.font = '900 ' + Math.round(lh * .4) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(bot ? '教' : (I.mode >= 2 ? 'P' + (li + 1) : '你'), bx3, ly + 1);
        if (!bot && I.fin[li] > 0) { c.fillStyle = '#ffd43b'; c.fillText('★', bx3 + lh * .75, ly - lh * .3); }
      }
      c.fillStyle = '#fff'; c.fillRect(tx1 + 6, ty0 + 2, 8, th - 8); c.fillStyle = '#222'; for (var ck = 0; ck < 5; ck++) c.fillRect(tx1 + 6 + (ck % 2) * 4, ty0 + 2 + ck * (th - 8) / 5, 4, (th - 8) / 5);
      c.fillStyle = '#fff'; c.font = '900 ' + Math.round(lh * .38) + 'px ' + TV.FONT; c.textAlign = 'center'; c.fillText('🏁 腳踢越快，車越快！ Faster legs = faster bike', (tx0 + tx1) / 2, ty0 + th + 18); c.restore();
    }
    // per-player score chips (side of each player's zone)
    var U = Math.min(H, W * .56), chipY = I.mode === 3 ? H * .22 : H * .12, chipH = H * (I.mode === 3 ? .13 : .2); for (var i = 0; i < I.mode; i++) {
      var cxp = I.mode === 3 ? W * [.095, .5, .905][i] : I.mode === 2 ? W * (i ? .855 : .145) : W * .12, col = PCOL[i]; c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; TV.rr(c, cxp - U * .14, chipY, U * .28, chipH, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 6; TV.rr(c, cxp - U * .14, chipY, U * .28, chipH, 22); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.font = '900 ' + Math.round(U * .045) + 'px ' + TV.FONT; c.fillText(I.mode >= 2 ? 'P' + (i + 1) : '你', cxp, chipY + chipH * .18);
      var sc = 1 + I.popT[i] * .6; c.fillStyle = '#fff'; c.font = '900 ' + Math.round(U * (I.mode === 3 ? .063 : .09) * sc) + 'px ' + TV.FONT; c.fillText('⭐ ' + I.sc[i], cxp, chipY + chipH * .52); c.font = '800 ' + Math.round(U * .032) + 'px ' + TV.FONT; c.fillStyle = '#e7f5ff'; c.fillText(I.done[i] ? '目標完成！' : I.rr[i] + ' / ' + I.G, cxp, chipY + chipH * .83); var pw2 = U * .22; c.fillStyle = 'rgba(255,255,255,.25)'; TV.rr(c, cxp - pw2 / 2, chipY + chipH - 9, pw2, 9, 4); c.fill(); c.fillStyle = I.done[i] ? '#74f0a0' : col; TV.rr(c, cxp - pw2 / 2, chipY + chipH - 9, Math.max(9, pw2 * Math.min(1, I.rr[i] / I.G)), 9, 4); c.fill(); c.restore();
      var pm = TV.players[i]; if (I.phase === 'play' && pm.present && pm.hip && !I.done[i] && I.sport.id !== 'bike') {
        var dd = I.D[i], tgt = Math.max(0, Math.min(1.2, dd.m || 0)); dd.mv = (dd.mv || 0) + (tgt - (dd.mv || 0)) * .35; var shm = Math.max(60, pm.sh), mx = Math.min(W - 40, Math.max(40, px(i) + (I.mode === 3 && i === 0 ? -1 : 1) * shm * 1.25)), mh = Math.min(H * .34, shm * 1.8), my = Math.max(H * .38, Math.min(H * .86, pm.hip.y + shm * .6) - mh), full = dd.mv >= 1;
        c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; TV.rr(c, mx - 18, my, 36, mh, 18); c.fill(); c.fillStyle = full ? '#74f0a0' : col; var fh = mh * Math.min(1, dd.mv); TV.rr(c, mx - 14, my + mh - fh - 4, 28, Math.max(10, fh), 12); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 4; TV.rr(c, mx - 18, my, 36, mh, 18); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = '900 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.fillStyle = full ? '#74f0a0' : '#fff';
        var ml = full ? '算！' : '力量'; c.strokeText(ml, mx, my + mh + 22); c.fillText(ml, mx, my + mh + 22); c.restore();
      }
      if (!TV.players[i].present) TV.prompt(c, '❓ ' + (I.mode >= 2 ? 'P' + (i + 1) : '你') + ' 站進畫面', H * .93);
    }
  };
  g.test = function (i) { award(i, false); };
  g.force = function (id) {
    if (!TV.demo || TV.state !== 'game' || !I.order) return false;
    var k = I.order.findIndex(function (sport) { return sport.id === id; });
    if (k < 0) return false;
    I.forced = true; I.idx = k - 1; next(); I.phase = 'play'; return true;
  };
  g.stars = function (score, cfg) { var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.sports = g;
})();
