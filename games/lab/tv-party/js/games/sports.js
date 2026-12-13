/* 運動派對 Sports Party: a coach shows a sport, everyone does it for ~12 s, reps and goals score points. 1P and 2P (each own score + team total). Replaces Jungle Rhythm Vines (v1.1). */
(function () {
  var TV = window.TV, g = { id: 'sports', score: 0 }, I = {};
  g.zh = [['運', 'ㄩㄣˋ'], ['動', 'ㄉㄨㄥˋ'], ['派', 'ㄆㄞˋ'], ['對', 'ㄉㄨㄟˋ']]; g.en = 'Sports Party';
  g.thumb = { key: 'ui-mascot', anim: 'cheer' }; g.target = { 3: 20, 6: 40, 9: 65 };
  var PCOL = ['#5adcff', '#ff78be'];
  var SPORTS = [
    { id: 'jump', zh: '跳一跳', en: 'Jump', icon: '🦘', how: '用力往上跳！ Jump up!', say: '接下來，跳一跳！' },
    { id: 'throw', zh: '丟球', en: 'Throw', icon: '⚾', how: '手臂用力往前丟！ Throw hard!', say: '接下來，丟球！', ball: '⚾' },
    { id: 'shoot', zh: '投籃', en: 'Shoot', icon: '🏀', how: '雙手從胸前往上投！ Hands up to shoot!', say: '接下來，投籃！', ball: '🏀' },
    { id: 'bike', zh: '騎腳踏車', en: 'Bike', icon: '🚴', how: '膝蓋輪流抬高！ Pump your knees!', say: '接下來，騎腳踏車！' },
    { id: 'kick', zh: '踢足球', en: 'Kick', icon: '⚽', how: '抬腳大力踢！ Kick high!', say: '接下來，踢足球！', ball: '⚽' },
    { id: 'swim', zh: '游泳', en: 'Swim', icon: '🏊', how: '兩手輪流划水！ Swim with your arms!', say: '接下來，游泳！' }
  ];
  var KF = { '3': .55, '6': .82, '9': 1.2 }; /* v1.3: Milo and Lucas windows loosened, Nora kept tight */
  g.split = function () { return I.sc; }; g.splitU = '分';
  g.tag = function () { return I.mode === 2 ? '👥 團隊合計 Team' : ''; };
  g.stats = function () { return I.st; };
  g.cur = function () { return I.sport && I.sport.id; };
  g.hold = function () { return !I || I.phase !== 'play'; };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  g.init = function (cfg, mode) {
    var n = Math.max(3, Math.floor(cfg.round / 12));
    I = { cfg: cfg, mode: mode, K: KF[cfg.id] || 1, order: shuffle(SPORTS), idx: -1, sport: null, phase: 'intro', t: 0, dur: cfg.round / n, sc: [0, 0], reps: [0, 0], balls: [], D: [{}, {}], popT: [0, 0], st: { r: {}, goals: 0, bonus: 0 }, said: false, hint: 5 };
    g.score = 0; TV.setMask(false); TV.say('運動派對開始，跟著教練動一動！', { force: true }); next();
  };
  function next() {
    I.idx++; if (I.idx >= I.order.length) { I.order = shuffle(SPORTS); I.idx = 0; }
    I.sport = I.order[I.idx]; I.phase = 'intro'; I.t = 0; I.D = [{ arm: true, sw: [0, 0], flips: 0, sign: 0, streak: 0, last: -9, base: null, cool: 0 }, { arm: true, sw: [0, 0], flips: 0, sign: 0, streak: 0, last: -9, base: null, cool: 0 }]; I.said = false;
    if (!I.st.r[I.sport.id]) I.st.r[I.sport.id] = [0, 0, 0, 0];
  }
  function award(i, goal, label) {
    var d = I.D[i], pts = goal ? 3 : 1, p = TV.players[i], sid = I.sport.id, rec = I.st.r[sid];
    d.streak = (TV.t - d.last < 2.4) ? d.streak + 1 : 1; d.last = TV.t;
    if (d.streak >= 5 && d.streak % 5 === 0) { pts += 2; I.st.bonus++; TV.text(p.hip.x, p.hip.y - 160, '🔥 連續 ' + d.streak + ' 次 +2', '#ff922b', 46); TV.audio.sfx('star'); }
    I.sc[i] += pts; g.score += pts; I.reps[i]++; rec[i * 2]++; if (goal) { rec[i * 2 + 1]++; I.st.goals++; }
    TV.text(p.hip.x, p.hip.y - 110, goal ? (label || '得分！') + ' +' + (goal ? 3 : 1) : '+1', goal ? '#ffd43b' : '#fff', goal ? 54 : 42); TV.audio.sfx(goal ? 'win' : 'pop');
    TV.burst(p.hip.x, p.hip.y - 60, goal ? 26 : 10, { shape: 'star', size: 9, speed: 380 }); I.popT[i] = .35; d.pk = 0; TV.hit(i, p.hip.x, p.hip.y - 60, { big: goal, win: 3.2 });
  }
  function shootBall(i, made) {
    var p = TV.players[i], sp = I.sport; if (!sp.ball) { if (made) award(i, true); else award(i, false); return; }
    var tx = TV.W / 2 + (I.mode === 2 ? (i ? 1 : -1) * TV.W * .02 : 0), ty = TV.H * (sp.id === 'kick' ? .36 : .3);
    I.balls.push({ i: i, x: p.lm[16].x, y: p.lm[16].y, sx: p.lm[16].x, sy: p.lm[16].y, tx: made ? tx : tx + (Math.random() < .5 ? -1 : 1) * TV.W * .12, ty: made ? ty : ty + TV.H * .08, t: 0, made: made, e: sp.ball });
  }
  function near(i, d, r) { /* near-miss: reached 65%+ of the threshold, then went back to rest without scoring */
    if (r >= 1) { d.pk = 0; return; } if (r > (d.pk || 0)) d.pk = r;
    else if (r < .3 && d.pk >= .65) { d.pk = 0; var p = TV.players[i]; TV.miss(i, p.hip.x, p.hip.y - 110, { keep: true }); }
    else if (r < .3) d.pk = 0;
  }
  function detect(i, dt) {
    var p = TV.players[i], d = I.D[i]; if (!p.present || !p.lm) return; var lm = p.lm, sh = Math.max(50, p.sh), K = I.K, H = TV.H, id = I.sport.id; d.cool -= dt;
    if (id === 'jump') {
      if (d.base == null) d.base = p.hip.y; d.base += (p.hip.y - d.base) * Math.min(1, dt * .8); var dy = d.base - p.hip.y, th = sh * .38 * K;
      if (dy > th && d.arm) { d.arm = false; award(i, false); } else if (d.arm) near(i, d, dy / th); if (dy < sh * .12) d.arm = true;
    } else if (id === 'throw') {
      var sp = Math.max(p.spd[0], p.spd[1]) / H, hi = Math.min(lm[15].y, lm[16].y) < p.hip.y;
      if (sp > .85 * K && hi && d.cool <= 0) { d.cool = .7; shootBall(i, sp > 1.1 * (K > 1 ? 1.1 : .9)); } else if (d.cool <= 0) near(i, d, hi ? sp / (.85 * K) : 0);
    } else if (id === 'shoot') {
      var rt = K < 1 ? .5 + .22 * K : .72;
      if (p.raised < .25) d.arm = true;
      if (p.raised > rt && d.arm && d.cool <= 0) { d.arm = false; d.cool = .5; shootBall(i, p.raised > .86 * Math.min(1, K)); } else if (d.arm) near(i, d, p.raised / rt);
    } else if (id === 'bike') {
      var df = lm[25].y - lm[26].y, s = Math.abs(df) > sh * .28 * K ? (df > 0 ? 1 : -1) : 0;
      if (s && s !== d.sign) { d.sign = s; d.flips++; TV.audio.sfx('tick'); if (d.flips % 2 === 0) award(i, false); }
    } else if (id === 'kick') {
      if (d.base == null) d.base = Math.max(lm[27].y, lm[28].y); d.base += (Math.max(lm[27].y, lm[28].y) - d.base) * Math.min(1, dt * .8);
      var rise = d.base - Math.min(lm[27].y, lm[28].y), kt = sh * .6 * K;
      if (rise > kt && d.arm && d.cool <= 0) { d.arm = false; d.cool = .6; shootBall(i, rise > sh * 1.0 * K); } else if (d.arm) near(i, d, rise / kt); if (rise < sh * .2) d.arm = true;
    } else if (id === 'swim') {
      var hiA = K < 1 ? 110 - (1 - K) * 45 : 110, loA = K < 1 ? 45 + (1 - K) * 35 : 45;
      for (var k = 0; k < 2; k++) { var a = TV.armAngle(lm, k ? 1 : -1); if (a > hiA && d.sw[k] === 0) d.sw[k] = 1; else if (a < loA && d.sw[k] === 1) { d.sw[k] = 0; if (d.cool <= 0) { d.cool = .22; award(i, false); } } }
    }
  }
  g.update = function (dt) {
    I.hint -= dt; I.t += dt; for (var q = 0; q < 2; q++) I.popT[q] = Math.max(0, I.popT[q] - dt);
    if (I.phase === 'intro') {
      if (!I.said) { I.said = true; TV.say(I.sport.say, { force: true }); }
      if (I.t > 3.4) { I.phase = 'play'; I.t = 0; TV.audio.sfx('chime'); }
    } else {
      for (var i = 0; i < I.mode; i++) detect(i, dt);
      if (I.t > I.dur) next();
    }
    for (var b = I.balls.length - 1; b >= 0; b--) { var ba = I.balls[b]; ba.t += dt / .75; if (ba.t >= 1) { I.balls.splice(b, 1); if (ba.made) award(ba.i, true, I.sport.id === 'kick' ? '進球！' : I.sport.id === 'shoot' ? '進籃！' : '命中！'); else { award(ba.i, false); TV.text(ba.tx, ba.ty, '差一點！', '#fff', 40); TV.audio.sfx('bad'); } } }
  };
  /* ---------- coach (animated stick figure) ---------- */
  function coach(c, sp, t, cx, top, h) {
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
  g.draw = function (c) {
    var W = TV.W, H = TV.H, sp = I.sport; TV.drawBG(c, 'bg-hub', .25); TV.drawCam(c, .5); TV.drawAura(c);
    c.save(); c.fillStyle = 'rgba(20,30,70,.35)'; c.fillRect(0, 0, W, H); c.restore();
    if (I.phase === 'intro') {
      c.save(); c.fillStyle = 'rgba(10,15,50,.55)'; c.fillRect(0, 0, W, H); c.restore();
      coach(c, sp, I.t, W * .4, H * .33, H * .52); prop(c, sp, W * .7, H * .5);
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .12) + 'px ' + TV.FONT; c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#ffd43b'; c.strokeText(sp.icon + ' ' + sp.zh, W / 2, H * .27); c.fillText(sp.icon + ' ' + sp.zh, W / 2, H * .27);
      c.font = '800 ' + Math.round(H * .05) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.lineWidth = 7; c.strokeText(sp.how, W / 2, H * .87); c.fillText(sp.how, W / 2, H * .87);
      c.font = '900 ' + Math.round(H * .1) + 'px ' + TV.FONT; var cd = Math.max(1, Math.ceil(3.4 - I.t)); c.strokeText(String(cd), W * .86, H * .5); c.fillText(String(cd), W * .86, H * .5); c.restore();
    } else {
      coach(c, sp, I.t, W / 2, H * .5, H * .32); prop(c, sp, W / 2, H * .3);
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(H * .06) + 'px ' + TV.FONT; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.6)'; c.fillStyle = '#fff'; c.strokeText(sp.icon + ' ' + sp.zh, W / 2, H * .9); c.fillText(sp.icon + ' ' + sp.zh, W / 2, H * .9);
      var bw = W * .2; c.fillStyle = 'rgba(0,0,0,.4)'; TV.rr(c, W / 2 - bw / 2, H * .95, bw, 12, 6); c.fill(); c.fillStyle = '#74c0fc'; TV.rr(c, W / 2 - bw / 2, H * .95, Math.max(8, bw * (1 - I.t / I.dur)), 12, 6); c.fill(); c.restore();
      if (I.hint > 0) TV.prompt(c, sp.how, H * .8);
    }
    // balls
    I.balls.forEach(function (b) { var k = b.t, x = b.sx + (b.tx - b.sx) * k, y = b.sy + (b.ty - b.sy) * k - Math.sin(k * Math.PI) * H * .18; c.save(); c.font = Math.round(H * (.07 - .03 * k)) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.e, x, y); c.restore(); });
    // per-player score chips (side of each player's zone)
    var U = Math.min(H, W * .56); for (var i = 0; i < I.mode; i++) {
      var cxp = I.mode === 2 ? W * (i ? .84 : .16) : W * .12, col = PCOL[i]; c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; TV.rr(c, cxp - U * .14, H * .12, U * .28, H * .2, 22); c.fill(); c.strokeStyle = col; c.lineWidth = 6; TV.rr(c, cxp - U * .14, H * .12, U * .28, H * .2, 22); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.font = '900 ' + Math.round(U * .045) + 'px ' + TV.FONT; c.fillText(I.mode === 2 ? 'P' + (i + 1) : '你', cxp, H * .15);
      var sc = 1 + I.popT[i] * .6; c.fillStyle = '#fff'; c.font = '900 ' + Math.round(U * .09 * sc) + 'px ' + TV.FONT; c.fillText('⭐ ' + I.sc[i], cxp, H * .23); c.font = '800 ' + Math.round(U * .032) + 'px ' + TV.FONT; c.fillStyle = '#e7f5ff'; c.fillText(I.reps[i] + ' 次', cxp, H * .295); c.restore();
      if (!TV.players[i].present) TV.prompt(c, '❓ ' + (I.mode === 2 ? 'P' + (i + 1) : '你') + ' 站進畫面', H * .93);
    }
  };
  g.stars = function (score, cfg) { var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.sports = g;
})();
