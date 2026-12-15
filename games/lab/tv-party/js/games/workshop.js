/* 聖誕工坊 Santa's Workshop (v1.4, thin v1.0): elves build toys on a belt. The order ticket shows a check per step; each step needs one body move
   (pump, wave, clap, hammer, reach, jump). 1P does every station; 2P = P1 left half, P2 right half, the toy is handed across the belt.
   Tiers: Milo 2 steps, Lucas 3, Nora 4 + timed orders. All art is procedural stand-ins (Gemini art later). Move detectors reuse the Sports Party ones. */
(function () {
  var TV = window.TV, clamp = TV.clamp, lerp = TV.lerp, g = { id: 'workshop', score: 0 }, I = null;
  g.zh = [['聖', 'ㄕㄥˋ'], ['誕', 'ㄉㄢˋ'], ['工', 'ㄍㄨㄥ'], ['坊', 'ㄈㄤ']]; g.en = "Santa's Workshop";
  g.thumb = { key: 'workshop-elf', anim: 'dance' }; g.target = { 3: 36, 6: 40, 9: 48 };
  var PCOL = TV.PCOL, KF = { '3': .55, '6': .82, '9': 1.2 }, STEPS = { '3': 2, '6': 3, '9': 4 }, REPS = { '3': 3, '6': 4, '9': 5 };

  var MV = {
    pump: { zh: '打氣', en: 'Pump', icon: '💪', how: '雙手從下往上用力打氣！ Pump up!' },
    wave: { zh: '揮手', en: 'Wave', icon: '👋', how: '舉手左右揮一揮！ Wave side to side!' },
    clap: { zh: '拍手', en: 'Clap', icon: '👏', how: '兩手用力拍一拍！ Clap!' },
    hammer: { zh: '敲敲', en: 'Hammer', icon: '🔨', how: '單手舉高，用力往下敲！ Swing down!' },
    reach: { zh: '抓一抓', en: 'Grab', icon: '✋', how: '一隻手臂往旁邊伸長，抓零件！ Stretch one arm out to grab!' },
    jump: { zh: '跳', en: 'Jump', icon: '🦘', how: '用力往上跳！ Jump!' }
  };
  /* step = [zh, en, move, fx emoji] */
  var PACK = ['裝禮盒', 'Gift box', 'jump', '📦'];
  var TOYS = {
    teddy: { zh: '泰迪熊', en: 'Teddy', steps: [['塞棉花', 'Stuff', 'pump', '☁️'], ['縫一縫', 'Sew', 'wave', '🧵'], ['綁蝴蝶結', 'Bow', 'clap', '🎀'], ['戴帽子', 'Hat', 'reach', '🎩']], alt: [['抓棉花', 'Grab fluff', 'reach', '☁️'], ['塞棉花', 'Stuff', 'pump', '🧸'], ['縫起來', 'Sew', 'wave', '🧵'], ['綁蝴蝶結', 'Bow', 'clap', '🎀']] },
    train: { zh: '小火車', en: 'Train', steps: [['抓零件', 'Grab', 'reach', '⚙️'], ['敲一敲', 'Hammer', 'hammer', '✨'], ['上油漆', 'Paint', 'wave', '🎨'], ['拉汽笛', 'Whistle', 'jump', '🎵']], alt: [['抓輪子', 'Grab wheel', 'reach', '🛞'], ['敲上去', 'Hammer on', 'hammer', '🔩'], ['拍緊', 'Clap tight', 'clap', '👏'], ['拉汽笛', 'Whistle', 'jump', '🎵']] },
    robot: { zh: '機器人', en: 'Robot', steps: [['抓零件', 'Grab', 'reach', '⚙️'], ['敲一敲', 'Hammer', 'hammer', '✨'], ['裝電池', 'Battery', 'pump', '⚡'], ['裝眼睛', 'Eyes', 'clap', '👀']], alt: [['抓電路', 'Grab chip', 'reach', '💾'], ['敲一敲', 'Hammer', 'hammer', '✨'], ['打招呼', 'Say hi', 'wave', '👋'], ['跳起來充電', 'Jump to charge', 'jump', '⚡']] },
    doll: { zh: '娃娃', en: 'Doll / Ball', steps: [['吹大', 'Blow up', 'pump', '🎈'], ['裝飾', 'Decorate', 'wave', '⭐'], ['拍亮片', 'Sparkle', 'clap', '✨'], ['抓禮盒', 'Grab box', 'reach', '🎁']], alt: [['抓布', 'Grab cloth', 'reach', '🧵'], ['吹大', 'Blow up', 'pump', '🎈'], ['裝飾', 'Decorate', 'wave', '⭐'], ['包裝', 'Wrap', 'clap', '🎁']] },
    dino: { zh: '積木恐龍', en: 'Brick Dino', steps: [['抓積木', 'Grab', 'reach', '🧱'], ['組起來', 'Snap', 'clap', '🧱'], ['上色', 'Paint', 'wave', '🎨'], ['敲穩', 'Tap firm', 'hammer', '🔨']], alt: [['抓積木', 'Grab', 'reach', '🧱'], ['敲上去', 'Hammer on', 'hammer', '🔨'], ['上色', 'Paint', 'wave', '🎨'], ['跳一跳吼吼', 'Jump & roar', 'jump', '🦖']] }
  };
  var KINDS = Object.keys(TOYS);
  function recipe(kind, n) { var T = TOYS[kind], s = (T.alt && Math.random() < .5 ? T.alt : T.steps).slice(0, n); while (s.length < n) s.push(PACK); return s; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- layout ---------- */
  function L() {
    var W = TV.W, H = TV.H, U = Math.min(H, W * .56), n = I.n, mo = I.mode, st = [], first = [-1, -1, -1], cnt = [0, 0, 0], idx = [];
    for (var s = 0; s < n; s++) { var o = owner(s); idx.push(cnt[o]); cnt[o]++; if (first[o] < 0) first[o] = s; }
    for (var s2 = 0; s2 < n; s2++) {
      var o2 = owner(s2);
      if (mo === 1) st.push(W * (.16 + .58 * (n > 1 ? s2 / (n - 1) : .5)));
      else if (mo === 2) st.push(W * (o2 === 0 ? (cnt[0] === 1 ? .27 : .12 + .30 * idx[s2] / (cnt[0] - 1)) : (cnt[1] === 1 ? .68 : .6 + .18 * idx[s2] / (cnt[1] - 1))));
      else st.push(W * [.17, .5, .83][o2] + (cnt[o2] > 1 ? (idx[s2] / (cnt[o2] - 1) - .5) * W * .1 : 0));
    }
    return { W: W, H: H, U: U, belt: H * .68, st: st, first: first, sx: W * .88, sy: H * .68 - U * .12 };
  }
  function owner(s) { return I.mode >= 2 ? Math.min(I.mode - 1, Math.floor(s * I.mode / I.n)) : 0; }

  g.hold = function () { return !!(I && I.intro > 0); };
  g.stats = function () { return I.st; };
  g.split = function () { return I.reps; }; g.splitU = '下';
  g.tag = function () { return (I.mode >= 2 ? '👥 ' : '') + '🎁 ' + I.made + ' 個玩具 Toys'; };
  g.stars = function (score, cfg) { var T = g.target[cfg.id] * [1, 1.6, 2.2][I.mode - 1]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };

  function stepsFor(mode, cfg) { return mode === 2 ? 4 : mode === 3 ? 3 : (STEPS[cfg.id] || 3); }
  g.setMode = function (m) { I.mode = m; I.n = I.toys.reduce(function (n, toy) { return active(toy) ? Math.max(n, toy.steps.length) : n; }, stepsFor(m, I.cfg)); I.D = [dState(), dState(), dState()]; I.hint = 6; };
  g.init = function (cfg, mode) {
    var n = stepsFor(mode, cfg); /* v2.8: 2P = 2 steps each per toy */
    I = { cfg: cfg, mode: mode, n: n, R: REPS[cfg.id] || 4, K: KF[cfg.id] || 1, toys: [], parts: [], tid: 0, deck: [], spT: .2, made: 0, reps: [0, 0, 0], D: [dState(), dState(), dState()], elf: [{ x: null, hop: 0 }, { x: null, hop: 0 }, { x: null, hop: 0 }], sleigh: { n: 0, bounce: 0 }, flash: [0, 0, 0], hint: 8, intro: 2.8, t: 0, alive: 0,
      st: { toys: 0, steps: 0, lost: 0, near: 0, bonus: 0, reps: 0 }, ttlMax: cfg.timed ? 44 : 0 };
    g.score = 0; TV.setMask(false); TV.audio.sfx('chime');
  };
  function dState() { return { arm: true, base: null, cool: 0, pk: 0, vy: 0, py: null, dir: 0, ex: 0, wx: null }; }

  function nextKind() { if (!I.deck.length) I.deck = shuffle(KINDS); return I.deck.pop(); }
  function spawn() {
    var kind = nextKind(), t = { id: ++I.tid, kind: kind, v: kind === 'doll' && Math.random() < .5 ? 'ball' : 'doll', steps: recipe(kind, stepsFor(I.mode, I.cfg)), s: 0, reps: 0, x: -TV.W * .08, state: 'in', t: 0, ttl: I.ttlMax, sq: new TV.Squash(), glow: 0 };
    I.toys.push(t); I.spT = .5; return t;
  }
  function active(t) { return t.state === 'in' || t.state === 'build'; }

  /* ---------- move detectors (reuse Sports Party logic) ---------- */
  function near(i, d, r) { if (r >= 1) { d.pk = 0; return; } if (r > (d.pk || 0)) d.pk = r; else if (r < .3 && d.pk >= .65) { d.pk = 0; I.st.near++; var p = TV.players[i]; TV.miss(i, p.hip.x, p.hip.y - 110, { keep: true }); } else if (r < .3) d.pk = 0; }
  var DET = {
    jump: function (i, d, p, dt) {
      var sh = Math.max(50, p.sh), K = I.K; if (d.base == null) d.base = p.hip.y; d.base += (p.hip.y - d.base) * Math.min(1, dt * .8);
      var dy = d.base - p.hip.y, th = sh * .38 * K; if (dy > th && d.arm) { d.arm = false; return 1; } if (d.arm) near(i, d, dy / th); if (dy < sh * .12) d.arm = true; return 0;
    },
    pump: function (i, d, p) {
      var K = I.K, rt = K < 1 ? .5 + .22 * K : .72; if (p.raised < .25) d.arm = true;
      if (p.raised > rt && d.arm) { d.arm = false; return 1; } if (d.arm) near(i, d, p.raised / rt); return 0;
    },
    hammer: function (i, d, p, dt) {
      var lm = p.lm, H = TV.H, K = I.K, w = lm[15].y < lm[16].y ? lm[15] : lm[16]; d.cool -= dt;
      if (d.py == null) d.py = w.y; var vy = (w.y - d.py) / Math.max(.008, dt); d.py = w.y; d.vy = lerp(d.vy, vy, .5);
      var th = H * .9 * K, hi = w.y < p.hip.y;
      if (d.vy > th && hi && d.cool <= 0) { d.cool = .5; return 1; } if (d.cool <= 0) near(i, d, hi ? d.vy / th : 0); return 0;
    },
    wave: function (i, d, p) {
      var lm = p.lm, K = I.K, sh = Math.max(50, p.sh), w = lm[15].y < lm[16].y ? lm[15] : lm[16], th = sh * (.3 + .35 * K);
      if (w.y > p.shy + sh * .25) { d.dir = 0; return 0; }
      if (d.dir === 0) { d.dir = 1; d.ex = w.x; return 0; }
      if (d.dir > 0) { if (w.x > d.ex) d.ex = w.x; else if (d.ex - w.x > th) { d.dir = -1; d.ex = w.x; return 1; } }
      else { if (w.x < d.ex) d.ex = w.x; else if (w.x - d.ex > th) { d.dir = 1; d.ex = w.x; return 1; } }
      return 0;
    },
    clap: function (i, d, p) {
      var lm = p.lm, K = I.K, sh = Math.max(50, p.sh), dist = Math.hypot(lm[15].x - lm[16].x, lm[15].y - lm[16].y), lowY = Math.max(lm[15].y, lm[16].y);
      if (dist > sh * (.9 + .3 * K) && lowY < p.hip.y) d.arm = true;
      if (d.arm && dist < sh * (.5 + .1 * K) && lowY < p.hip.y) { d.arm = false; return 1; } return 0;
    },
    reach: function (i, d, p) {
      var lm = p.lm, K = I.K, sh = Math.max(50, p.sh), th = 1.0 + .35 * K, e = Math.max(Math.abs(lm[15].x - lm[11].x), Math.abs(lm[16].x - lm[12].x)) / sh;
      if (e < .8) d.arm = true; if (e > th && d.arm) { d.arm = false; return 1; } if (d.arm) near(i, d, e / th); return 0;
    }
  };

  /* ---------- gameplay ---------- */
  function ready(t) { return active(t) && t.state === 'build'; }
  function laneToy(i) { var b = null; I.toys.forEach(function (t) { if (active(t) && owner(t.s) === i && (!b || t.id < b.id)) b = t; }); return b; }
  function workToy(i) { var b = laneToy(i); return b && b.state === 'build' ? b : null; }

  function credit(i, t) {
    var L0 = L(), st = t.steps[t.s], p = TV.players[i], y = L0.belt - L0.U * .2;
    t.reps++; I.reps[i]++; I.st.reps++; g.score += 1; t.sq.hit(1.3, .75); I.elf[i].hop = 1; I.flash[i] = .25;
    I.parts.push({ t: 0, x0: I.elf[i].x == null ? t.x : I.elf[i].x, y0: L0.belt - L0.U * .55, tx: t.x, ty: y, ic: st[3], k: (t.s + t.reps / I.R) / t.steps.length, big: t.reps >= I.R }); TV.hit(i, t.x, y, {}); TV.burst(t.x, y, 4, { shape: 'note', txt: st[3], size: 9, speed: 260, life: .9, g: 80 });
    if (st[2] === 'hammer') { TV.burst(t.x, y, 8, { speed: 360, size: 5, life: .5, colors: ['#ffd43b', '#fff', '#ff922b'] }); TV.audio.sfx('boom'); }
    if (t.reps >= I.R) {
      t.reps = 0; t.s++; I.st.steps++; g.score += 1; TV.audio.sfx('star'); TV.text(t.x, y - L0.U * .1, '✓ ' + st[0], '#8ce99a', Math.round(L0.U * .07));
      TV.burst(t.x, y, 14, { shape: 'star', size: 9, speed: 380, life: 1 });
      if (t.s >= t.steps.length) finish(t, i); else t.state = 'build', t.sq.hit(1.35, .7);
    }
  }
  function finish(t, i) {
    var L0 = L(), bonus = I.ttlMax && t.ttl > I.ttlMax * .5; t.state = 'done'; t.t = 0; t.by = i; I.made++; I.st.toys++; g.score += 5 + (bonus ? 3 : 0); if (bonus) I.st.bonus++;
    TV.audio.sfx('win'); TV.cheer(); TV.burst(t.x, L0.belt - L0.U * .2, 30, { shape: 'ring', size: 16, speed: 80, g: 0, life: .9, colors: ['#ffd43b', '#fff'] });
    TV.burst(t.x, L0.belt - L0.U * .2, 40, { speed: 520, size: 8, life: 1.3, colors: ['#e03131', '#2f9e44', '#ffd43b', '#fff'] });
    TV.hit(i, t.x, L0.belt - L0.U * .3, { big: true, win: 3.4 }); if (bonus) TV.text(t.x, L0.belt - L0.U * .75, '⏱ 快手 +3', '#ffd43b', Math.round(L0.U * .07));
  }
  function lose(t) {
    var i = owner(t.s), L0 = L(); t.state = 'lost'; t.t = 0; I.st.lost++; TV.audio.sfx('bad');
    TV.miss(i, t.x, L0.belt - L0.U * .45, { txt: '來不及了！' });
  }

  g.update = function (dt) {
    var L0 = L(), U = L0.U; I.alive = TV.t; I.t += dt;
    if (I.intro > 0) { I.intro -= dt; return; }
    I.hint -= dt; I.sleigh.bounce = Math.max(0, I.sleigh.bounce - dt * 2.2);
    for (var q = 0; q < 3; q++) { I.flash[q] = Math.max(0, I.flash[q] - dt); I.elf[q].hop = Math.max(0, I.elf[q].hop - dt * 3.5); }
    // spawn
    I.spT -= dt;
    if (I.spT <= 0) { var act = I.toys.filter(active), lane0 = act.filter(function (t) { return owner(t.s) === 0; }).length; if (I.mode === 1 ? act.length === 0 : (lane0 === 0 && act.length < 4)) spawn(); }
    // queue slots per station
    var slot = {}; I.toys.filter(active).sort(function (a, b) { return a.id - b.id; }).forEach(function (t) { var s = t.s; t.q = slot[s] || 0; slot[s] = t.q + 1; });
    I.toys.forEach(function (t) {
      t.t += dt; t.sq.update(dt);
      if (active(t)) {
        var tx = L0.st[t.s] - t.q * U * .24; t.x += (tx - t.x) * Math.min(1, dt * 6); t.state = Math.abs(t.x - tx) < U * .04 && t.q === 0 ? 'build' : 'in';
        if (I.ttlMax) { t.ttl -= dt; if (t.ttl <= 0) lose(t); }
      } else if (t.state === 'done' && t.t > .95) { t.state = 'fly'; t.t = 0; t.fx = t.x; t.fy = L0.belt - U * .2; TV.audio.sfx('whoosh'); }
      else if (t.state === 'fly' && t.t > .85) { t.state = 'gone'; I.sleigh.n++; I.sleigh.bounce = 1; TV.audio.sfx('chime'); TV.burst(L0.sx, L0.sy - U * .1, 12, { shape: 'star', size: 8, speed: 260, life: .9 }); }
      else if (t.state === 'lost' && t.t > 1) t.state = 'gone';
    });
    I.parts.forEach(function (q) { q.t += dt; }); I.parts = I.parts.filter(function (q) { return q.t < .4; });
    I.toys = I.toys.filter(function (t) { return t.state !== 'gone'; });
    // players
    for (var i = 0; i < I.mode; i++) {
      var p = TV.players[i], w = workToy(i); if (!p.present || !p.lm) continue;
      var d = I.D[i], mv = w ? w.steps[w.s][2] : null;
      if (!w) { d.arm = true; d.base = null; d.py = null; d.dir = 0; d.pk = 0; continue; }
      if (DET[mv](i, d, p, dt)) credit(i, w);
    }
    // elves follow their station
    for (var e = 0; e < I.mode; e++) { var wt = laneToy(e), ex = wt ? L0.st[wt.s] : L0.st[Math.max(0, L0.first[e])], E = I.elf[e]; E.x = E.x == null ? ex : E.x + (ex - E.x) * Math.min(1, dt * 5); }
  };
  /* manual credit for mouse/keys when no camera: P1 = F / click, P2 = J */
  function manual(i) { if (!I || TV.t - I.alive > .3 || I.intro > 0 || i >= I.mode) return; var w = workToy(i); if (w) credit(i, w); }
  addEventListener('keydown', function (e) { if (TV.camOK) return; if (e.key === 'f' || e.key === 'F') manual(0); else if (e.key === 'j' || e.key === 'J') manual(1); });
  addEventListener('pointerdown', function () { if (!TV.camOK && I && I.mode === 1) manual(0); });
  g.credit = function (i) { manual(i || 0); }; g.debug = function () { return I; };

  /* ---------- drawing helpers ---------- */
  function V(f, a, b) { return clamp((f - a) / (b - a), 0, 1); }
  function mix(a, b, k) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return 'rgb(' + (((A >> 16 & 255) + ((B >> 16 & 255) - (A >> 16 & 255)) * k) | 0) + ',' + (((A >> 8 & 255) + ((B >> 8 & 255) - (A >> 8 & 255)) * k) | 0) + ',' + (((A & 255) + ((B & 255) - (A & 255)) * k) | 0) + ')'; }
  function ln(c, w) { c.lineWidth = w; c.strokeStyle = 'rgba(45,25,15,.85)'; c.lineJoin = 'round'; c.lineCap = 'round'; }
  function ell(c, x, y, rx, ry, fill, w) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (w) { ln(c, w); c.stroke(); } }
  function rect(c, x, y, w, h, r, fill, lw) { TV.rr(c, x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { ln(c, lw); c.stroke(); } }
  function fit(c, txt, wt, size, maxW) { c.font = wt + ' ' + Math.round(size) + 'px ' + TV.FONT; var w = c.measureText(txt).width; if (w > maxW) c.font = wt + ' ' + Math.max(8, Math.floor(size * maxW / w)) + 'px ' + TV.FONT; }
  function bow(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; ln(c, 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -9); c.lineTo(-14, 9); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -9); c.lineTo(14, 9); c.closePath(); c.fill(); c.stroke(); ell(c, 0, 0, 4, 4, col, 2); c.restore(); }

  var BR = [[-3, 1, 2], [-1, 1, 2], [1, 1, 2], [-2, 2, 2], [0, 2, 2], [-5, 1, 2], [-3, 2, 1], [1, 3, 1], [1, 4, 1], [1, 5, 2], [-2, 0, 1], [1, 0, 1], [2, 2, 1]];
  /* origin = bottom centre of the toy, S = nominal size; f = build progress 0..1 */
  function drawToy(c, t, f, S, time) {
    var kind = t.kind, v = t.v; c.save();
    if (kind === 'teddy') {
      var a = V(f, 0, .34), b = V(f, .34, .67), d = V(f, .67, 1), col = mix('#cfc9c0', '#b5793f', a), lite = mix('#e6dfd6', '#e2b37e', a);
      ell(c, -S * .3, -S * .12, S * .1, S * .1, col, 2.5); ell(c, S * .3, -S * .12, S * .1, S * .1, col, 2.5);
      ell(c, -S * .33, -S * .38, S * .1, S * .09, col, 2.5); ell(c, S * .33, -S * .38, S * .1, S * .09, col, 2.5);
      ell(c, 0, -S * .3, S * .3, S * .3 * (.55 + .45 * a), col, 3); ell(c, 0, -S * .27, S * .16, S * .16 * (.55 + .45 * a), lite);
      if (b > 0) { c.save(); ln(c, 2.5); c.strokeStyle = '#4a2c14'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, -S * .6); c.lineTo(0, -S * (.6 - .44 * b)); c.stroke(); c.restore(); }
      ell(c, -S * .17, -S * .8, S * .08, S * .08, col, 2.5); ell(c, S * .17, -S * .8, S * .08, S * .08, col, 2.5);
      ell(c, 0, -S * .68, S * .23, S * .21, col, 3); ell(c, 0, -S * .63, S * .1, S * .08, lite, 2); ell(c, 0, -S * .65, S * .03, S * .02, '#2d1a10');
      ell(c, -S * .08, -S * .73, S * .025, S * .03, '#2d1a10'); ell(c, S * .08, -S * .73, S * .025, S * .03, '#2d1a10');
      if (d > 0) bow(c, 0, -S * .47, .55 * d * S / 60, '#e03131');
    } else if (kind === 'train') {
      var a1 = V(f, 0, .25), a2 = V(f, .25, .5), pn = V(f, .5, .75), w4 = V(f, .75, 1), body = mix('#7b8794', '#d6336c', pn);
      c.globalAlpha = .35 + .65 * a1; rect(c, -S * .5, -S * .26, S * 1.0, S * .14, 5, '#5c6670', 3); [-.32, 0, .32].forEach(function (x) { ell(c, S * x, -S * .1, S * .1, S * .1, '#343a40', 2.5); ell(c, S * x, -S * .1, S * .04, S * .04, '#adb5bd'); }); c.globalAlpha = 1;
      if (a2 > 0) { rect(c, -S * .12, -S * (.26 + .3 * a2), S * .66, S * .3 * a2, 8, body, 3); rect(c, -S * .5, -S * (.26 + .46 * a2), S * .38, S * .46 * a2, 5, body, 3); if (a2 > .6) rect(c, -S * .44, -S * .62, S * .26, S * .16, 3, '#a5d8ff', 2); }
      if (pn > 0) { c.fillStyle = '#ffd43b'; c.fillRect(-S * .1, -S * .36, S * .62 * pn, S * .04); }
      if (a2 > .5) { rect(c, S * .32, -S * .74, S * .13, S * .2, 3, '#212529', 2.5); }
      if (w4 > 0) { ell(c, S * .12, -S * .62, S * .06, S * .07, '#ffd43b', 2.5); for (var k = 0; k < 3; k++) { var pt = (time * 1.3 + k * .33) % 1; ell(c, S * (.38 + pt * .3), -S * (.82 + pt * .3), S * (.06 + pt * .08), S * (.06 + pt * .08), 'rgba(255,255,255,' + (.9 - pt * .8) + ')'); } }
    } else if (kind === 'robot') {
      var a3 = V(f, 0, .25), a4 = V(f, .25, .5), a5 = V(f, .5, .75), a6 = V(f, .75, 1), bc = mix('#868e96', '#4dabf7', a3);
      rect(c, -S * .2, -S * .2, S * .14, S * .2, 3, '#495057', 2.5); rect(c, S * .06, -S * .2, S * .14, S * .2, 3, '#495057', 2.5);
      rect(c, -S * .3, -S * .62, S * .6, S * .45, 6, bc, 3); rect(c, -S * .44, -S * .58, S * .12, S * .32, 4, '#adb5bd', 2.5); rect(c, S * .32, -S * .58, S * .12, S * .32, 4, '#adb5bd', 2.5);
      c.globalAlpha = .4 + .6 * a3; rect(c, -S * .22, -S * .9, S * .44, S * .3, 6, '#ced4da', 3); c.globalAlpha = 1; ell(c, 0, -S * .96, S * .03, S * .03, '#e03131', 2); c.beginPath(); c.moveTo(0, -S * .9); c.lineTo(0, -S * .96); ln(c, 2); c.stroke();
      if (a4 > 0) for (var rr = 0; rr < 4; rr++) ell(c, S * (rr < 2 ? -.24 : .24), S * (rr % 2 ? -.22 : -.56), S * .025 * a4, S * .025 * a4, '#f1f3f5', 1.5);
      rect(c, -S * .16, -S * .5, S * .32, S * .2, 4, '#212529', 2); for (var l = 0; l < 3; l++) { c.fillStyle = a5 > l / 3 + .05 ? (time * 6 % 1 > .5 || a5 < 1 ? '#69db7c' : '#b2f2bb') : '#495057'; c.fillRect(-S * .12 + l * S * .09, -S * .46, S * .07, S * .12); }
      if (a6 > 0) { ell(c, -S * .08, -S * .76, S * .06 * a6, S * .06 * a6, '#ffe066', 2); ell(c, S * .08, -S * .76, S * .06 * a6, S * .06 * a6, '#ffe066', 2); c.fillStyle = '#212529'; ell(c, -S * .08, -S * .76, S * .02, S * .02, '#212529'); ell(c, S * .08, -S * .76, S * .02, S * .02, '#212529'); c.beginPath(); c.arc(0, -S * .74, S * .07, .2, Math.PI - .2); ln(c, 2.5); c.stroke(); }
    } else if (kind === 'doll' && v === 'doll') {
      var s1 = V(f, 0, .34), s2 = V(f, .34, .67), s3 = V(f, .67, 1), dc = mix('#ced4da', '#f06595', s2);
      c.globalAlpha = .45 + .55 * s1; c.beginPath(); c.moveTo(-S * .3, -S * .08); c.lineTo(S * .3, -S * .08); c.lineTo(S * .08 * (1 + s1), -S * .58); c.lineTo(-S * .08 * (1 + s1), -S * .58); c.closePath(); c.fillStyle = dc; c.fill(); ln(c, 3); c.stroke();
      ell(c, 0, -S * .72, S * .19, S * .19, mix('#e9dcc9', '#ffd8a8', s1), 3); c.globalAlpha = 1;
      c.beginPath(); c.arc(0, -S * .74, S * .21, Math.PI * 1.05, Math.PI * 1.95); ln(c, S * .08); c.strokeStyle = mix('#868e96', '#5c3a21', s1); c.stroke();
      ell(c, -S * .07, -S * .72, S * .022, S * .028, '#2d1a10'); ell(c, S * .07, -S * .72, S * .022, S * .028, '#2d1a10'); c.beginPath(); c.arc(0, -S * .68, S * .06, .3, Math.PI - .3); ln(c, 2); c.stroke();
      if (s2 > 0) { for (var dd = 0; dd < 5; dd++) ell(c, S * (-.18 + dd * .09), S * (-.2 - (dd % 2) * .12), S * .025 * s2, S * .025 * s2, '#fff'); bow(c, S * .15, -S * .9, .5 * s2 * S / 60, '#fcc419'); }
      if (s3 > 0) { c.globalAlpha = .55 * s3; rect(c, -S * .38, -S * .66, S * .76, S * .6, 8, '#2f9e44', 3); c.fillStyle = '#e03131'; c.fillRect(-S * .05, -S * .66, S * .1, S * .6); c.fillRect(-S * .38, -S * .39, S * .76, S * .08); c.globalAlpha = 1; bow(c, 0, -S * .66, .6 * s3 * S / 60, '#e03131'); }
    } else if (kind === 'doll') { /* ball */
      var b1 = V(f, 0, .34), b2 = V(f, .34, .67), b3 = V(f, .67, 1), r = S * (.16 + .22 * b1);
      ell(c, 0, -r - S * .02, r, r, mix('#ced4da', '#4dabf7', b2), 3);
      if (b2 > 0) { c.save(); c.beginPath(); c.arc(0, -r - S * .02, r, 0, 7); c.clip(); c.strokeStyle = '#fff'; c.lineWidth = S * .06 * b2; c.beginPath(); c.moveTo(-r, -r - S * .02 - r * .4); c.quadraticCurveTo(0, -r - S * .02 + r * .2, r, -r - S * .02 - r * .4); c.stroke(); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(r * .1, -r - S * .02 + r * .3, r * .22 * b2, 0, 7); c.fill(); c.restore(); }
      if (b3 > 0) { c.save(); c.globalAlpha = .7 * b3; c.strokeStyle = '#e03131'; c.lineWidth = 5; c.beginPath(); c.moveTo(-r, -r - S * .02); c.lineTo(r, -r - S * .02); c.moveTo(0, -2 * r - S * .02); c.lineTo(0, -S * .02); c.stroke(); c.restore(); bow(c, 0, -2 * r - S * .02, .6 * b3 * S / 60, '#e03131'); }
    } else if (kind === 'dino') {
      var g1 = V(f, 0, .34), g2 = V(f, .34, .67), g3 = V(f, .67, 1), u = S * .15, N = BR.length;
      BR.forEach(function (b, k) {
        var vis = clamp(g1 * N - k, 0, 1); if (vis <= 0) return; var hx = ((k * 53) % 11 - 5) * u * .22, hy = -((k * 31) % 3) * u * .15, sc = (1 - g2) * 1;
        var X = b[0] * u + hx * sc, Y = -b[1] * u * .8 + hy * sc - (1 - vis) * u * 2, rot = (1 - g2) * (((k * 7) % 5) - 2) * .12;
        c.save(); c.translate(X + b[2] * u / 2, Y - u * .4); c.rotate(rot); c.globalAlpha = vis;
        rect(c, -b[2] * u / 2, -u * .4, b[2] * u, u * .8, 3, mix('#adb5bd', k % 2 ? '#ff922b' : '#51cf66', g3), 2.5);
        for (var q = 0; q < b[2]; q++) ell(c, -b[2] * u / 2 + u * (q + .5), -u * .48, u * .22, u * .1, mix('#ced4da', k % 2 ? '#ffa94d' : '#8ce99a', g3), 1.5);
        c.restore();
      });
      if (g2 > .9) { ell(c, S * .5 + u * .2, -u * 4.65, 3, 3, '#212529'); }
    }
    c.restore();
  }

  /* Gemini art (assets/workshop/*.webp); every use falls back to the drawn stand-ins when a file is missing */
  var ART = {}; ['bg', 'elf', 'elf2', 'sleigh', 'teddy', 'train', 'robot', 'doll', 'ball', 'dino'].forEach(function (n) { var im = new Image(); im.onload = function () { ART[n] = im; }; im.src = 'assets/workshop/' + n + '.webp?v=2.9'; });
  function art(n) { return ART[n] && ART[n].naturalWidth ? ART[n] : null; }
  function elf(c, x, y, S, col, hop, time, work) {
    var im = art(hop > .3 ? 'elf2' : 'elf'); if (im) { var h = S * 1.2, w = h * im.naturalWidth / im.naturalHeight, up = Math.sin(clamp(hop, 0, 1) * Math.PI) * S * .25; c.save(); c.translate(x, y); c.globalAlpha = .55; ell(c, 0, 0, S * .3, S * .07, col, 0); c.globalAlpha = 1; c.translate(0, -up); c.rotate(work ? Math.sin(time * 16) * .05 : Math.sin(time * 3) * .02); c.drawImage(im, -w / 2, -h, w, h); c.restore(); return; }
    var sw = work ? Math.sin(time * 16) : Math.sin(time * 3) * .3; c.save(); c.translate(x, y - Math.sin(clamp(hop, 0, 1) * Math.PI) * S * .25);
    ell(c, -S * .1, 0, S * .09, S * .045, '#6b3f1d', 2); ell(c, S * .1, 0, S * .09, S * .045, '#6b3f1d', 2);
    c.beginPath(); c.moveTo(-S * .2, -S * .06); c.lineTo(S * .2, -S * .06); c.lineTo(S * .13, -S * .5); c.lineTo(-S * .13, -S * .5); c.closePath(); c.fillStyle = '#2f9e44'; c.fill(); ln(c, 2.5); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(-S * .2, -S * .1, S * .4, S * .04); c.fillStyle = '#ffd43b'; c.fillRect(-S * .04, -S * .3, S * .08, S * .07);
    ln(c, S * .05); c.strokeStyle = '#2f9e44'; c.beginPath(); c.moveTo(-S * .13, -S * .45); c.lineTo(-S * (.24 + sw * .06), -S * (.28 + sw * .18)); c.moveTo(S * .13, -S * .45); c.lineTo(S * (.24 + sw * .06), -S * (.28 - sw * .18)); c.stroke();
    ell(c, -S * .24 - sw * S * .03, -S * (.28 + sw * .18), S * .04, S * .04, '#ffd8a8'); ell(c, S * .24 + sw * S * .03, -S * (.28 - sw * .18), S * .04, S * .04, '#ffd8a8');
    c.beginPath(); c.moveTo(-S * .15, -S * .64); c.lineTo(-S * .27, -S * .72); c.lineTo(-S * .14, -S * .56); c.fillStyle = '#ffd8a8'; c.fill(); c.beginPath(); c.moveTo(S * .15, -S * .64); c.lineTo(S * .27, -S * .72); c.lineTo(S * .14, -S * .56); c.fill();
    ell(c, 0, -S * .62, S * .16, S * .15, '#ffd8a8', 2.5); ell(c, -S * .06, -S * .64, S * .02, S * .025, '#2d1a10'); ell(c, S * .06, -S * .64, S * .02, S * .025, '#2d1a10'); ell(c, -S * .1, -S * .58, S * .03, S * .02, 'rgba(255,100,100,.5)'); ell(c, S * .1, -S * .58, S * .03, S * .02, 'rgba(255,100,100,.5)');
    c.beginPath(); c.arc(0, -S * .59, S * .05, .2, Math.PI - .2); ln(c, 2); c.stroke();
    c.beginPath(); c.moveTo(-S * .17, -S * .7); c.lineTo(S * .02, -S * 1.02 + Math.sin(time * 5) * S * .03); c.lineTo(S * .17, -S * .7); c.closePath(); c.fillStyle = '#e03131'; c.fill(); ln(c, 2.5); c.stroke();
    c.fillStyle = col; c.fillRect(-S * .17, -S * .73, S * .34, S * .05); ell(c, S * .02, -S * 1.03 + Math.sin(time * 5) * S * .03, S * .045, S * .045, '#fff', 1.5);
    c.restore();
  }
  g.thumbElf = elf;

  function decor(c, W, H, U, time) {
    var bi = art('bg'); if (bi) { c.drawImage(bi, 0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, W, H); return; }
    var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2260'); gr.addColorStop(.62, '#7a3b52'); gr.addColorStop(.62, '#4a2f1e'); gr.addColorStop(1, '#33200f'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,.18)'; for (var pl = 0; pl < 8; pl++) c.fillRect(0, H * .66 + pl * H * .045, W, 2);
    // windows with snow
    [W * .1, W * .9].forEach(function (wx, k) {
      var ww = U * .36, hh = U * .42, x0 = wx - ww / 2, y0 = H * .24; c.save(); rect(c, x0, y0, ww, hh, 8, '#16204a'); c.clip();
      ell(c, x0 + ww * (k ? .3 : .7), y0 + hh * .25, ww * .12, ww * .12, '#fff3bf');
      c.fillStyle = 'rgba(255,255,255,.9)'; for (var f = 0; f < 14; f++) { var fx = x0 + ((f * 37 + k * 11) % 100) / 100 * ww + Math.sin(time * 1.3 + f) * 6, fy = y0 + ((time * (30 + f * 4) + f * 53) % (hh + 10)); c.beginPath(); c.arc(fx, fy, 2 + (f % 3), 0, 7); c.fill(); }
      c.restore(); rect(c, x0, y0, ww, hh, 8, null, 6); c.strokeStyle = '#8a5a2b'; c.lineWidth = 6; c.stroke(); c.beginPath(); c.moveTo(wx, y0); c.lineTo(wx, y0 + hh); c.moveTo(x0, y0 + hh / 2); c.lineTo(x0 + ww, y0 + hh / 2); c.stroke();
    });
    // shelf of gift boxes
    var sy = H * .56; c.fillStyle = '#6b4423'; c.fillRect(0, sy, W, H * .012);
    var cols = ['#e03131', '#2f9e44', '#1c7ed6', '#f08c00', '#ae3ec9']; for (var b = 0; b < 16; b++) { var bw = U * .09 + (b % 3) * U * .015, bx = W * (b + .5) / 16 - bw / 2; c.fillStyle = cols[b % 5]; c.fillRect(bx, sy - bw, bw, bw); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(bx + bw * .42, sy - bw, bw * .16, bw); }
    // garland
    c.save(); c.strokeStyle = '#2b8a3e'; c.lineWidth = 8; c.beginPath(); for (var x = 0; x <= W; x += 20) { var y = H * .035 + Math.sin(x / W * Math.PI * 4) * H * .018; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    for (var bl = 0; bl < 18; bl++) { var bx2 = W * (bl + .5) / 18, by = H * .035 + Math.sin(bx2 / W * Math.PI * 4) * H * .018 + 8, on = (Math.floor(time * 2) + bl) % 3; c.fillStyle = on === 0 ? '#ffd43b' : on === 1 ? '#ff6b6b' : '#74c0fc'; c.globalAlpha = .5 + .5 * (Math.sin(time * 4 + bl) * .5 + .5); c.beginPath(); c.arc(bx2, by, Math.max(4, U * .012), 0, 7); c.fill(); }
    c.restore();
  }

  function sleigh(c, x, y, S, sl, time) {
    var s = 1 + .12 * Math.sin(sl.bounce * Math.PI * 3) * sl.bounce; c.save(); c.translate(x, y); c.scale(s, s);
    var si = art('sleigh'); if (si) { var sw = S * 1.7, sh = sw * si.naturalHeight / si.naturalWidth; c.drawImage(si, -sw * .55, S * .12 - sh, sw, sh); var N2 = Math.min(sl.n, 7); for (var k2 = 0; k2 < N2; k2++) { var gx = -S * .12 + (k2 % 4) * S * .22, gy = -S * .5 - Math.floor(k2 / 4) * S * .2; rect(c, gx - S * .09, gy - S * .09, S * .18, S * .18, 3, ['#1c7ed6', '#2f9e44', '#f08c00', '#ae3ec9'][k2 % 4], 2); c.fillStyle = '#fff'; c.fillRect(gx - S * .012, gy - S * .09, S * .024, S * .18); } c.restore(); return; }
    var N = Math.min(sl.n, 7); for (var k = 0; k < N; k++) { var bx = -S * .3 + (k % 4) * S * .2, by = -S * .35 - Math.floor(k / 4) * S * .2, cc = ['#1c7ed6', '#2f9e44', '#f08c00', '#ae3ec9'][k % 4]; rect(c, bx - S * .08, by - S * .1, S * .17, S * .17, 3, cc, 2); c.fillStyle = '#fff'; c.fillRect(bx - 2, by - S * .1, 4, S * .17); }
    c.beginPath(); c.moveTo(-S * .5, -S * .3); c.quadraticCurveTo(-S * .5, 0, -S * .3, 0); c.lineTo(S * .35, 0); c.quadraticCurveTo(S * .55, -S * .05, S * .55, -S * .38); c.lineTo(S * .4, -S * .3); c.lineTo(S * .3, -S * .12); c.lineTo(-S * .3, -S * .12); c.lineTo(-S * .38, -S * .3); c.closePath(); c.fillStyle = '#c92a2a'; c.fill(); ln(c, 3); c.stroke();
    ln(c, 5); c.strokeStyle = '#ffd43b'; c.beginPath(); c.moveTo(-S * .55, S * .08); c.lineTo(S * .5, S * .08); c.quadraticCurveTo(S * .68, S * .08, S * .64, -S * .1); c.stroke(); c.beginPath(); c.moveTo(-S * .3, 0); c.lineTo(-S * .3, S * .08); c.moveTo(S * .3, 0); c.lineTo(S * .3, S * .08); c.stroke();
    c.restore();
  }


  /* v2.9: pose pictures (a cartoon kid doing the move) instead of emoji, so kids see what their body should do */
  function time2() { return TV.t; }
  function poseIcon(c, mv, x, y, S, t, shirt) {
    var a = Math.sin(t * 6), u = (a + 1) / 2, lw = S * .1, sk = '#ffd8a8', k = S;
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    var oy = mv === 'jump' ? -Math.abs(a) * k * .14 : 0;
    if (mv === 'jump') { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, k * .5, k * .2 * (1 - Math.abs(a) * .3), k * .04, 0, 0, 7); c.fill(); }
    c.translate(0, oy);
    function limb(x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    function hand(hx, hy) { c.fillStyle = sk; c.beginPath(); c.arc(hx, hy, k * .06, 0, 7); c.fill(); }
    var bend = mv === 'jump' ? Math.abs(a) * k * .06 : 0;
    limb(-k * .07, k * .2, -k * .1 - bend, k * .46, '#3b4a6b', lw); limb(k * .07, k * .2, k * .1 + bend, k * .46, '#3b4a6b', lw);
    c.fillStyle = shirt; c.beginPath(); c.moveTo(-k * .13, -k * .1); c.lineTo(k * .13, -k * .1); c.lineTo(k * .11, k * .22); c.lineTo(-k * .11, k * .22); c.closePath(); c.fill();
    var L = [-k * .13, -k * .06], R = [k * .13, -k * .06], hl, hr;
    if (mv === 'pump') { var hy = k * .12 - u * k * .42; hl = [-k * .2, hy]; hr = [k * .2, hy]; }
    else if (mv === 'wave') { hl = [-k * .17, k * .14]; hr = [k * .22 + a * k * .1, -k * .3]; }
    else if (mv === 'clap') { var g = k * .03 + u * k * .2; hl = [-g, -k * .02]; hr = [g, -k * .02]; }
    else if (mv === 'hammer') { hl = [-k * .17, k * .12]; hr = [k * .2 + (1 - u) * k * .02, -k * .36 + u * k * .42]; }
    else if (mv === 'reach') { hl = [-k * .17, k * .14]; hr = [k * .2 + u * k * .22, -k * .08]; }
    else { hl = [-k * .24, -k * .38]; hr = [k * .24, -k * .38]; }
    limb(L[0], L[1], hl[0], hl[1], shirt, lw); limb(R[0], R[1], hr[0], hr[1], shirt, lw); hand(hl[0], hl[1]); hand(hr[0], hr[1]);
    if (mv === 'hammer') { c.save(); c.translate(hr[0], hr[1]); c.rotate(-.5 + u * .9); limb(0, 0, 0, -k * .2, '#8a5a2b', lw * .6); c.fillStyle = '#868e96'; c.fillRect(-k * .09, -k * .3, k * .18, k * .1); c.restore(); }
    if (mv === 'reach') { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(k * .46, -k * .08, k * .06, 0, 7); c.fill(); c.strokeStyle = '#ffd43b'; c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(k * .26, -k * .08); c.lineTo(k * .4, -k * .08); c.stroke(); c.setLineDash([]); }
    if (mv === 'clap' && u < .25) { c.fillStyle = '#ffd43b'; for (var q = 0; q < 4; q++) { c.beginPath(); c.arc(Math.cos(q * 1.57) * k * .1, -k * .02 + Math.sin(q * 1.57) * k * .1, k * .02, 0, 7); c.fill(); } }
    if (mv === 'pump' || mv === 'jump') { c.strokeStyle = '#ffd43b'; c.lineWidth = 3; var ay = -k * .46; c.beginPath(); c.moveTo(0, ay + k * .1); c.lineTo(0, ay); c.moveTo(-k * .04, ay + k * .04); c.lineTo(0, ay); c.lineTo(k * .04, ay + k * .04); c.stroke(); }
    c.fillStyle = sk; c.beginPath(); c.arc(0, -k * .24, k * .13, 0, 7); c.fill(); c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(0, -k * .27, k * .13, Math.PI, 0); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(-k * .045, -k * .23, k * .016, 0, 7); c.arc(k * .045, -k * .23, k * .016, 0, 7); c.fill(); c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.beginPath(); c.arc(0, -k * .2, k * .035, .2, Math.PI - .2); c.stroke();
    c.restore();
  }

  /* v4.15: Gemini elf move strips (4 frames each); poseIcon stays as fallback */
  var EL = {}; ['pump', 'wave', 'clap', 'hammer', 'reach', 'jump'].forEach(function (m) { var im = new Image(); im.onload = function () { EL[m] = im; }; im.src = 'assets/workshop2/' + m + '.webp?v=4.15'; });
  function elfDemo(c, mv, x, y, S, t, col) { var im = EL[mv]; if (!im) { poseIcon(c, mv, x, y, S, t, col); return; } var cw = im.width / 4, h = S * 1.15, dw = cw * h / im.height, fr = Math.floor(t * 6) % 4; c.drawImage(im, fr * cw, 0, cw, im.height, x - dw / 2, y + S * .5 - h, dw, h); }
  function ticket(c, cx, y, w, h, t, i, U) {
    var two = I.mode >= 2; c.save(); c.translate(cx, y); c.fillStyle = '#fff6dd'; rect(c, -w / 2, -h / 2, w, h, h * .18, '#fff6dd', 4); c.strokeStyle = two ? PCOL[i] : '#c28a4f'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(-w / 2, 0, h * .09, 0, 7); c.arc(w / 2, 0, h * .09, 0, 7); c.fillStyle = 'rgba(40,20,70,.9)'; c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!t) { c.fillStyle = '#7a5a2b'; fit(c, '等下一個訂單… Next order', '800', h * .26, w * .9); c.fillText('等下一個訂單… Next order', 0, 0); c.restore(); return; }
    var T = TOYS[t.kind], n = t.steps.length, lw = h * 1.05;
    c.save(); c.translate(-w / 2 + lw * .5, h * .36); c.beginPath(); c.rect(-lw * .5, -h * .9, lw, h * 1.2); c.clip(); drawToy(c, t, 1, h * .5, TV.t); c.restore();
    c.fillStyle = '#4a2c00'; c.textAlign = 'left'; var tt = (t.kind === 'doll' && t.v === 'ball' ? '皮球' : T.zh) + ' ' + (t.kind === 'doll' ? (t.v === 'ball' ? 'Ball' : 'Doll') : T.en); fit(c, tt, '900', h * .27, w - lw - h * .2); c.fillText(tt, -w / 2 + lw, -h * .26);
    var cw = (w - lw - h * .2) / n, r = Math.min(cw * .4, h * .22);
    for (var k = 0; k < n; k++) {
      var sx = -w / 2 + lw + cw * (k + .5), sy = h * .17, done = k < t.s, cur = k === t.s, oc = two ? PCOL[owner(k)] : '#c28a4f', pulse = cur ? 1 + .1 * Math.sin(TV.t * 7) : 1;
      c.save(); c.translate(sx, sy); c.scale(pulse, pulse); ell(c, 0, 0, r, r, done ? '#69db7c' : cur ? '#ffe066' : '#f1ead5', 3); c.strokeStyle = cur ? '#e8590c' : oc; c.lineWidth = cur ? 5 : 3; c.stroke();
      c.font = Math.round(r * 1.15) + 'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = done || cur ? 1 : .55; poseIcon(c, t.steps[k][2], 0, 0, r * 2.1, cur ? time2() : .4, PCOL[i] || '#1c7ed6'); c.globalAlpha = 1;
      if (done) { c.fillStyle = '#2b8a3e'; c.font = '900 ' + Math.round(r * 1.2) + 'px ' + TV.FONT; c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeText('✓', r * .5, -r * .5); c.fillText('✓', r * .5, -r * .5); }
      c.restore();
    }
    if (I.ttlMax && active(t)) { var fr = clamp(t.ttl / I.ttlMax, 0, 1); c.fillStyle = 'rgba(0,0,0,.15)'; rect(c, -w / 2 + h * .15, h * .43, w - h * .3, h * .07, 4, 'rgba(0,0,0,.15)'); c.fillStyle = fr < .25 ? '#e03131' : '#f08c00'; rect(c, -w / 2 + h * .15, h * .43, Math.max(h * .07, (w - h * .3) * fr), h * .07, 4, c.fillStyle); }
    c.restore();
  }

  function panel(c, cx, y, w, h, i, t) {
    var two = I.mode >= 2, col = two ? PCOL[i] : '#ffd43b', pl = TV.players[i]; c.save(); c.translate(cx, y);
    rect(c, -w / 2, -h / 2, w, h, h * .25, 'rgba(20,16,60,.72)', 4); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); c.textBaseline = 'middle';
    if (!pl.present) { c.textAlign = 'center'; c.fillStyle = '#fff'; var m1 = '❓ ' + (two ? 'P' + (i + 1) : '你') + ' 站進畫面'; fit(c, m1, '900', h * .3, w * .9); c.fillText(m1, 0, 0); c.restore(); return; }
    if (!t) { c.textAlign = 'center'; c.fillStyle = '#e7f5ff'; fit(c, '⏳ 等玩具… Waiting', '800', h * .3, w * .9); c.fillText('⏳ 等玩具… Waiting', 0, 0); c.restore(); return; }
    var st = t.steps[t.s], m = MV[st[2]], bump = 1 + I.flash[i] * 1.4;
    c.save(); c.translate(-w / 2 + h * .62, 0); c.scale(bump, bump); elfDemo(c, st[2], 0, 0, h * .95, TV.t, two ? PCOL[i] : '#1c7ed6'); c.restore();
    c.textAlign = 'left'; c.fillStyle = '#fff'; var x0 = -w / 2 + h * 1.15, tm = (two ? 'P' + (i + 1) + ' ' : '') + st[0] + ' · ' + m.zh + ' ' + m.en; fit(c, tm, '900', h * .26, w - h * 1.3); c.fillText(tm, x0, -h * .22);
    var pw = w - h * 1.3, pr = Math.min(h * .12, pw / I.R / 2.4); for (var k = 0; k < I.R; k++) ell(c, x0 + pr + k * (pr * 2.5), h * .02 + pr * .2, pr, pr, k < t.reps ? '#ffd43b' : 'rgba(255,255,255,.25)', 0);
    if (I.hint > 0 || t.s === 0 && t.reps === 0) { c.fillStyle = '#d0ebff'; fit(c, m.how, '700', h * .16, w - h * 1.3); c.fillText(m.how, x0, h * .33); }
    c.restore();
  }

  g.draw = function (c) {
    if (!I) return; var L0 = L(), W = L0.W, H = L0.H, U = L0.U, belt = L0.belt, time = TV.t;
    decor(c, W, H, U, time); TV.drawCam(c, .3); TV.drawAura(c);
    // conveyor belt
    c.save(); c.fillStyle = '#3b3f4a'; c.fillRect(0, belt, W, H * .05); c.fillStyle = '#23262e'; c.fillRect(0, belt + H * .05, W, H * .012); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3;
    for (var bx = -((time * 60) % 40); bx < W; bx += 40) { c.beginPath(); c.moveTo(bx, belt + 3); c.lineTo(bx - 10, belt + H * .05 - 3); c.stroke(); } c.restore();
    if (I.mode >= 2) { c.save(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([10, 10]); c.lineWidth = 4; (I.mode === 3 ? [W * .335, W * .665] : [W / 2]).forEach(function (dx) { c.beginPath(); c.moveTo(dx, H * .2); c.lineTo(dx, belt + H * .06); c.stroke(); }); c.restore(); }
    // stations
    L0.st.forEach(function (x, s) { var busy = I.toys.some(function (t) { return active(t) && t.s === s && t.state === 'build'; }); c.save(); c.globalAlpha = busy ? 1 : .55; rect(c, x - U * .1, belt - U * .035, U * .2, U * .05, 8, busy ? '#69db7c' : '#868e96', 3); c.restore(); });
    sleigh(c, L0.sx, L0.sy, U * .3, I.sleigh, time);
    // elves
    for (var e = 0; e < I.mode; e++) { var E = I.elf[e], wt = workToy(e); if (E.x == null) continue; var ex = E.x - U * .13; elf(c, ex, belt - U * .03, U * .28, PCOL[e], E.hop, time + e, !!wt && E.hop > 0);
      var lt = laneToy(e); if (lt && lt.state === 'build') { } }
    // toys
    I.toys.forEach(function (t) {
      var S = U * .27, f = (t.s + t.reps / I.R) / t.steps.length, grow = .5 + .5 * Math.min(1, f * 1.15), x = t.x, y = belt + H * .004, sc = 1, rot = 0, al = 1;
      if (t.state === 'done') { var k = Math.min(1, t.t / .4); sc = 1 + .4 * Math.sin(k * Math.PI) + (t.t > .4 ? .03 * Math.sin(t.t * 20) : 0); f = 1; }
      else if (t.state === 'fly') { var k2 = Math.min(1, t.t / .85), mx = (t.fx + L0.sx) / 2, my = Math.min(t.fy, L0.sy) - U * .55; x = (1 - k2) * (1 - k2) * t.fx + 2 * (1 - k2) * k2 * mx + k2 * k2 * L0.sx; y = (1 - k2) * (1 - k2) * t.fy + 2 * (1 - k2) * k2 * my + k2 * k2 * (L0.sy - U * .1); sc = 1 - .65 * k2; rot = k2 * 6; f = 1; }
      else if (t.state === 'lost') { var k3 = Math.min(1, t.t / 1); y += k3 * k3 * H * .3; rot = k3 * 1.4; al = 1 - k3; f = Math.max(f, .2); }
      c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = al; var q = t.sq; var kindImg = art(t.kind === 'doll' ? t.v : t.kind), fin = kindImg && (t.state === 'done' || t.state === 'fly'), gs = (t.state === 'build' || t.state === 'in') ? grow : 1; c.scale(sc * q.sx * gs, sc * q.sy * gs); if (fin) { var ih = S * 1.5, iw = ih * kindImg.naturalWidth / kindImg.naturalHeight; c.drawImage(kindImg, -iw / 2, -ih, iw, ih); } else drawToy(c, t, f, S, time);
      if (!fin && (t.state === 'done' || t.state === 'fly')) { c.strokeStyle = 'rgba(224,49,49,.85)'; c.lineWidth = S * .1; c.globalAlpha = al * Math.min(1, t.t * 4 + (t.state === 'fly' ? 1 : 0)); c.beginPath(); c.moveTo(-S * .5, -S * .45); c.lineTo(S * .5, -S * .45); c.moveTo(0, -S * .9); c.lineTo(0, 0); c.stroke(); var bs = Math.min(1, t.t * 3 + (t.state === 'fly' ? 1 : 0)); bow(c, 0, -S * .92, (1 + .15 * Math.sin(time * 12)) * bs * S / 40, '#e03131'); }
      c.restore();
    });
    I.parts.forEach(function (q) { var k = Math.min(1, q.t / .4), e = k * k, x = q.x0 + (q.tx - q.x0) * e, y = q.y0 + (q.ty - q.y0) * e - Math.sin(k * Math.PI) * U * .25; c.save(); c.globalAlpha = 1 - k * .3; c.font = Math.round(U * (.12 - .05 * k)) + 'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.fillText(q.ic, x, y); c.restore(); });
    // v2.7: who am I + what do I do + where does it happen (tag over each player, big action bubble beside them, arrow to the toy)
    for (var m = 0; m < I.mode; m++) {
      var pl = TV.players[m], wt2 = workToy(m); if (!pl.present || !pl.lm) continue; var col = I.mode >= 2 ? PCOL[m] : '#ffd43b', pcx = pl.hip ? pl.hip.x : pl.cx, head = pl.lm[0], hy = H * .475, nm = I.mode >= 2 ? 'P' + (m + 1) : '你', bob = Math.sin(time * 5) * 5;
      c.save(); c.translate(pcx, hy + bob); rect(c, -U * .1, -U * .05, U * .2, U * .08, U * .04, col, 3); c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(U * .055) + 'px ' + TV.FONT; c.fillText(nm + ' 👇', 0, -U * .008); c.restore();
      if (!wt2 || wt2.state !== 'build') continue;
      var stp = wt2.steps[wt2.s], mv = MV[stp[2]], E2 = I.elf[m], ex2 = (E2 && E2.x != null ? E2.x : wt2.x) - U * .13, pulse = 1 + Math.sin(time * 6) * .05 + I.flash[m] * .2;
      /* line: this player -> the elf they control */
      c.save(); c.strokeStyle = col; c.lineWidth = 6; c.setLineDash([12, 10]); c.lineDashOffset = -time * 40; c.beginPath(); c.moveTo(pcx, hy + 30); c.quadraticCurveTo((pcx + ex2) / 2, H * .5, ex2, belt - U * .3); c.stroke(); c.setLineDash([]); c.restore();
      var fx2 = Math.max(U * .16, ex2); rect(c, fx2 - U * .15, belt - U * .36, U * .3, U * .07, U * .035, col, 3); c.save(); c.fillStyle = '#222'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.round(U * .045) + 'px ' + TV.FONT; c.fillText(nm + ' 小精靈', fx2, belt - U * .325); c.restore();
    }
    // tickets + move panels
    var two = I.mode >= 2, tw = I.mode === 3 ? Math.min(W * .31, U * .95) : two ? Math.min(W * .46, U * 1.35) : Math.min(W * .84, U * 1.3), th = tw * (W < H ? .27 : .17) * .85, ty = H * .13 + th / 2 + 6, pw = I.mode === 3 ? Math.min(W * .31, U * .95) : two ? Math.min(W * .46, U * 1.35) : Math.min(W * .84, U * 1.5), ph = U * .24, py = H * .86;
    for (var i = 0; I.intro <= 0 && i < I.mode; i++) { var cxp = I.mode === 3 ? W * [.17, .5, .83][i] : two ? W * (i ? .75 : .25) : W / 2, lt2 = laneToy(i); ticket(c, cxp, ty, tw, th, lt2, i, U); panel(c, cxp, py, pw, ph, i, workToy(i)); }
    if (I.intro > 0) {
      c.save(); c.fillStyle = 'rgba(10,15,50,.6)'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 10;
      c.font = '900 ' + Math.round(U * .1) + 'px ' + TV.FONT; c.fillStyle = '#ffd43b'; c.strokeText('🎄 聖誕工坊 Santa\'s Workshop', W / 2, H * .36); c.fillText('🎄 聖誕工坊 Santa\'s Workshop', W / 2, H * .36);
      c.font = '800 ' + Math.round(U * .055) + 'px ' + TV.FONT; c.fillStyle = '#fff'; c.lineWidth = 7; var tx = '看訂單，做出指定動作！ Do the move on the order!'; c.strokeText(tx, W / 2, H * .5); c.fillText(tx, W / 2, H * .5);
      var row = '💪 👋 👏 🔨 🧤 🦘'; c.font = Math.round(U * .09) + 'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillText(row, W / 2, H * .64); c.restore();
    }
  };

  /* v4.13: show WHERE to move (glowing target rings) and a big looping demo with a motion trail, beside each player */
  function ringAt(c, x, y, r, label, col) {
    var W = TV.W, H = TV.H; x = Math.max(r + 10, Math.min(W - r - 10, x)); y = Math.max(r + 10, Math.min(H - r - 10, y)); var pu = 1 + .12 * Math.sin(TV.t * 7);
    c.save(); c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 24; c.setLineDash([16, 10]); c.lineDashOffset = -TV.t * 40; c.beginPath(); c.arc(x, y, r * pu, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = .22; c.fillStyle = col; c.beginPath(); c.arc(x, y, r * pu, 0, 7); c.fill(); c.globalAlpha = 1; c.shadowBlur = 0;
    if (label) { c.font = '900 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#fff'; var ly = y + r * pu + H * .035; c.strokeText(label, x, ly); c.fillText(label, x, ly); }
    c.restore();
  }
  function arrowDown(c, x, y1, y2, col) { c.save(); c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.moveTo(x - 16, y2 - 18); c.lineTo(x, y2); c.lineTo(x + 16, y2 - 18); c.stroke(); c.restore(); }
  function guide(c) {
    var W = TV.W, H = TV.H;
    for (var i = 0; i < I.mode; i++) {
      var p = TV.players[i], t = workToy(i); if (!p.present || !t || !p.hip) continue; var st = t.steps[t.s], mv = st[2], k = Math.max(60, p.sh), col = PCOL[i], cx = p.cx, sy = p.shy || p.hip.y - k * 1.6, dir = cx < W / 2 ? 1 : -1, r = Math.min(H * .07, k * .45);
      if (mv === 'reach') ringAt(c, cx + dir * k * 1.9, sy + k * .2, r, '✋ 手伸到這裡 ' + st[3], col);
      else if (mv === 'hammer') { ringAt(c, cx + dir * k * .5, sy - k * 1.1, r, '🔨 舉高', col); arrowDown(c, cx + dir * k * .5, sy - k * .5, sy + k * .9, col); }
      else if (mv === 'wave') ringAt(c, cx + dir * k * 1.0, sy - k * .6, r, '👋 左右揮', col);
      else if (mv === 'clap') ringAt(c, cx, sy + k * .35, r, '👏 雙手拍這裡', col);
      else if (mv === 'pump') { ringAt(c, cx, sy - k * 1.1, r, '🙌 手舉高', col); ringAt(c, cx, p.hip.y - k * .2, r * .8, '', col); }
      else if (mv === 'jump') { c.save(); c.strokeStyle = col; c.lineWidth = 8; c.setLineDash([22, 14]); c.lineDashOffset = -TV.t * 50; c.beginPath(); c.moveTo(cx - k * 1.3, p.hip.y - k * .7); c.lineTo(cx + k * 1.3, p.hip.y - k * .7); c.stroke(); c.setLineDash([]); c.font = '900 ' + Math.round(H * .036) + 'px ' + TV.FONT; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#fff'; c.strokeText('⬆ 跳過這條線', cx, p.hip.y - k * .7 - H * .03); c.fillText('⬆ 跳過這條線', cx, p.hip.y - k * .7 - H * .03); c.restore(); }
      var S = Math.min(H * .22, W * .16), dx = Math.max(S * .6, Math.min(W - S * .6, cx - dir * Math.max(k * 2.2, S * .9))), dy = H * .47;
      c.save(); c.fillStyle = 'rgba(10,15,50,.55)'; rect(c, dx - S * .55, dy - S * .62, S * 1.1, S * 1.4, 22, 'rgba(10,15,50,.55)', 0); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
      elfDemo(c, mv, dx, dy, S * 1.1, TV.t, col);
      c.font = '900 ' + Math.round(H * .034) + 'px ' + TV.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,.7)'; c.fillStyle = '#ffd43b'; var lb = '▶ 照著做 Copy me'; c.strokeText(lb, dx, dy + S * .66); c.fillText(lb, dx, dy + S * .66); c.restore();
    }
  }
  var draw0 = g.draw; g.draw = function (c) { draw0(c); if (I.intro <= 0) guide(c); };
  TV.games.workshop = g;
})();
