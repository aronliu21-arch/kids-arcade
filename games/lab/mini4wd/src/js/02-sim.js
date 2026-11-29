var CUP_RIVAL_PACE = 0.93;
/* ===== Car physics (simple, kid-explainable) and the track ===== */
var PHYS = {
  motor: { normal: { v: 1.0, t: 1.0 }, rev: { v: 1.1, t: 1.15 }, turbo: { v: 1.25, t: 1.15 }, torque: { v: 1.1, t: 1.5 }, light: { v: 1.32, t: 1.2 }, hyper: { v: 1.48, t: 0.94 }, sprint: { v: 1.58, t: 0.97 }, mach: { v: 1.5, t: 1.32 } },
  gear: { speed: { top: 1.1, tq: 0.8 }, power: { top: 1.0, tq: 1.3 }, mid: { top: 1.06, tq: 1.05 }, super: { top: 1.2, tq: 0.78 }, climb: { top: 0.92, tq: 1.55 } },
  tire: { hard: { grip: 0.75, roll: 1.03 }, soft: { grip: 1.1, roll: 0.97 }, low: { grip: 0.98, roll: 1.07 }, sponge: { grip: 1.22, roll: 0.98 }, slick: { grip: 0.84, roll: 1.1 }, spike: { grip: 1.0, roll: 0.99, tq: 1.1 }, large: { grip: 0.95, roll: 1.14, tq: 0.95 } },
  body: { sleek: 1.04, boxy: 0.96, aero: 1.07 },
  roller: { yes: 1.35, no: 1.0, four: 1.55, plastic: 1.25, alu: 1.45, bearing: 1.7 },
  wing: { none: { c: 1, v: 1 }, fin: { c: 1.03, v: 1.0 }, small: { c: 1.06, v: 0.99 }, air: { c: 1.08, v: 0.995 }, big: { c: 1.14, v: 0.975 }, dual: { c: 1.2, v: 0.965 } },
  CRASH_NO_ROLLERS: 9,   // without rollers, faster than this in a curve = course out
  CURVE: 10.2,           // curve speed limit with rollers = CURVE * grip * roller * wing (radius 11)
  BASE: 15
};
function bodyStat(id) { // classic bodies are a number (top speed); Chapter 2 bodies have {v, c, a}
  if (typeof PHYS.body[id] === "number") return { v: PHYS.body[id], c: 1, a: 1 };
  var f = typeof C2BODIES !== "undefined" && C2BODIES.filter(function (x) { return x.v === id; })[0];
  return f ? f.st : { v: 1, c: 1, a: 1 };
}
function carStats(b) {
  var m = PHYS.motor[b.motor], g = PHYS.gear[b.gear], t = PHYS.tire[b.tire], wg = PHYS.wing[b.wing || "none"], rl = PHYS.roller[b.roller] || 1;
  var bs = bodyStat(b.body);
  var extra = typeof EXTRA_PHYS !== "undefined" ? EXTRA_PHYS : { chassis: {}, battery: {}, damper: {} };
  var frame = extra.chassis[b.chassis] || { a: 1, b: 1, c: 1 };
  var battery = extra.battery[b.battery] || { a: 1, b: 1, c: 1 };
  var damper = extra.damper[b.damper] || { a: 1, b: 1, c: 1 };
  var rollerSpeed = typeof ROLLER_SPEED !== "undefined" && ROLLER_SPEED[b.roller] ||
    (b.roller === "four" || b.roller === "bearing" ? 0.985 : 1);
  var top = PHYS.BASE * m.v * g.top * t.roll * bs.v * wg.v * rollerSpeed * frame.b * battery.a * damper.b * (b.luck || 1);
  var school = b.schoolTune || {};
  var learned = function (skill) { return 1 + 0.01 * (school[skill] || 0); };
  var torque = m.t * g.tq * bs.a * (t.tq || 1) * frame.c * battery.b * damper.c;
  return {
    top: top * (1 + 0.02 * (b.crewMotor || 0)) * learned("speed"),
    accel: 9 * torque * learned("accel"),
    endurance: battery.c * learned("energy"),
    grip: t.grip,
    hill: 0.75 * torque * learned("hill"), // uncapped: steep tracks divide it (classic track caps at 1)
    curve: (b.roller !== "no" ? PHYS.CURVE * t.grip * rl * wg.c : PHYS.CRASH_NO_ROLLERS * wg.c) * bs.c * frame.a * damper.a * (1 + 0.025 * (b.crewCurve || 0)) * learned("curve"),
    rollers: b.roller !== "no"
  };
}
/* 0..1 bars for the stats panel */
function carBars(b) {
  var s = carStats(b);
  // safety: rollers keep it on the track; better rollers, wings and grip help; a very fast car is harder to keep on
  var safe = 0.05;
  if (b.roller !== "no") safe = ({ plastic: 0.45, yes: 0.55, alu: 0.62, four: 0.75, bearing: 0.85 }[b.roller] || 0.55) + ((PHYS.wing[b.wing || "none"].c) - 1) * 1.2 + (PHYS.tire[b.tire].grip - 0.9) * 0.3 - Math.max(0, s.top - 18) / 40;
  return { speed: Math.min(1, (s.top - 12) / 16), hill: Math.min(1, (s.hill - 0.5) / 1.0), grip: Math.max(0.05, Math.min(1, ((b.roller !== "no" && b.roller ? s : carStats(Object.assign({}, b, { roller: "yes" }))).curve - 7) / 11)), safe: Math.max(0.05, Math.min(1, safe)) };
}

/* Tracks. Segments: S straight, C left curve (radius), R right curve (radius), H hill. Units are "track units". */
function makeTrack(segs, info) {
  var pts = [], x = 0, y = 0, h = 0, s = 0, STEP = 0.25, hills = [], curves = [];
  pts.push({ x: x, y: y, h: h, s: 0, type: "S", rad: 0 });
  segs.forEach(function (g) {
    var t = g[0], len = (t === "C" || t === "R") ? Math.PI / 2 * g[1] : g[1], n = Math.round(len / STEP), s0 = s;
    for (var i = 0; i < n; i++) {
      if (t === "C") h += (Math.PI / 2) / n;
      if (t === "R") h -= (Math.PI / 2) / n;
      x += Math.cos(h) * STEP; y += Math.sin(h) * STEP; s += STEP;
      pts.push({ x: x, y: y, h: h, s: s, type: t, rad: (t === "C" || t === "R") ? g[1] : 0 });
    }
    if (t === "H") hills.push([s0, s]);
    if (t === "C" || t === "R") curves.push([s0, s]);
  });
  var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  pts.forEach(function (p) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); });
  return Object.assign({ pts: pts, len: s, hills: hills, curves: curves, box: [minX, minY, maxX, maxY], step: STEP }, info || {});
}
var TRACKS = {
  classic: makeTrack([["S", 36], ["C", 11], ["S", 14], ["C", 11], ["S", 6], ["H", 24], ["S", 6], ["C", 11], ["S", 14], ["C", 11]], { id: "classic", zh: "模型店跑道", en: "Hobby shop track" }),
  oval: makeTrack([["S", 80], ["C", 18], ["S", 6], ["C", 18], ["S", 80], ["C", 18], ["S", 6], ["C", 18]], { id: "oval", zh: "高速直線", en: "Speed Oval" }),
  twisty: makeTrack([["S", 10], ["R", 6], ["C", 6], ["C", 6], ["R", 6], ["S", 10], ["C", 8], ["C", 8], ["S", 10], ["R", 6], ["C", 6], ["C", 6], ["R", 6], ["S", 10], ["C", 8], ["C", 8]], { id: "twisty", zh: "彎道迷宮", en: "Twisty Maze" }),
  // lab only (Chapter 1 tires lesson): long straights and wide gentle turns, where hard tires roll faster
  drag: makeTrack([["S", 160], ["C", 30], ["S", 4], ["C", 30], ["S", 160], ["C", 30], ["S", 4], ["C", 30]], { id: "drag", zh: "超長直道", en: "Long Straight" }),
  hills: makeTrack([["S", 6], ["H", 36], ["S", 6], ["C", 16], ["S", 6], ["C", 16], ["S", 4], ["H", 36], ["S", 8], ["C", 16], ["S", 6], ["C", 16]], { id: "hills", steep: 1.6, zh: "雙峰爬坡", en: "Twin Hills" })
};
var TRACK = TRACKS.classic;
function setTrack(id) { TRACK = TRACKS[id] || TRACKS.classic; }
function trackAt(s) {
  s = ((s % TRACK.len) + TRACK.len) % TRACK.len;
  var i = Math.min(TRACK.pts.length - 1, Math.round(s / TRACK.step));
  return TRACK.pts[i];
}
function segType(s) { return trackAt(s).type; }
function isCurve(s) { var t = trackAt(s).type; return t === "C" || t === "R"; }
function hillPhase(s) { // 0..1 along the hill, or -1
  s = ((s % TRACK.len) + TRACK.len) % TRACK.len;
  for (var i = 0; i < TRACK.hills.length; i++) { var h = TRACK.hills[i]; if (s >= h[0] && s <= h[1]) return (s - h[0]) / (h[1] - h[0]); }
  return -1;
}

/* One racer. step(dt) advances it; events are pushed to ev[] for commentary. */
function Racer(build, opts) {
  this.b = build; this.st = carStats(build); this.s = opts.start || 0; this.v = 0;
  this.lap = 0; this.done = false; this.out = false; this.t = 0; this.lane = opts.lane || 0;
  this.laps = opts.laps; this.log = { hillSlow: 0, curveSlow: 0, scrape: 0 }; this.ev = [];
  this.outPos = null;
}
Racer.prototype.step = function (dt) {
  if (this.done || this.out) { if (this.out && this.outPos) { var o = this.outPos; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.spin * dt; o.z += o.vz * dt; o.vz -= 30 * dt; if (o.z < 0) { o.z = 0; o.vx *= 0.9; o.vy *= 0.9; o.spin *= 0.9; o.vz = 0; } } return; }
  this.t += dt;
  var st = this.st, type = segType(this.s), hp = hillPhase(this.s);
  var energy = this.lap >= 2 ? st.endurance * (1 + 0.025 * (this.b.crewEnergy || 0)) : 1;
  var top = st.top * Math.sqrt(energy) * (type === "S" && this.t < this.boostUntil ? 1.18 : 1);
  var target = top;
  if (hp >= 0 && hp < 0.5) { target = st.top * Math.min(1, st.hill * energy / (TRACK.steep || 1)); }
  if (type === "C" || type === "R") {
    var cl = st.curve * trackAt(this.s).rad / 11; // tighter curves = slower limit, wide curves = faster
    if (this.v > cl) {
      if (!st.rollers) { this.crash(); return; }
      this.log.curveSlow += (this.v - cl) * dt; this.log.scrape += dt;
      this.v = Math.max(cl, this.v - 45 * dt);
      if (!this.scraping) { this.scraping = true; this.ev.push("scrape"); }
    } else this.scraping = false;
    target = Math.min(target, cl);
  } else this.scraping = false;
  if (hp >= 0 && hp < 0.5 && this.v > target) { this.log.hillSlow += (this.v - target) * dt; this.v = Math.max(target, this.v - 14 * dt); }
  else if (this.v < target) this.v = Math.min(target, this.v + st.accel * energy * dt * (1 - this.v / (top * 1.05)) * 2.2);
  else if (type !== "C" && type !== "R") this.v = Math.max(target, this.v - 10 * dt);
  if (hp >= 0.5 && hp <= 1) this.v = Math.min(st.top * 1.08, this.v + 6 * dt); // downhill boost
  var before = this.s;
  this.s += this.v * dt;
  if (Math.floor(this.s / TRACK.len) > Math.floor(before / TRACK.len)) {
    this.lap++; this.ev.push("lap");
    if (this.lap >= this.laps) { this.done = true; this.ev.push("finish"); }
  }
};
Racer.prototype.crash = function () {
  this.out = true; this.ev.push("crash");
  var p = trackAt(this.s), sp = this.v;
  this.outPos = { x: p.x, y: p.y, rot: p.h, vx: Math.cos(p.h) * sp, vy: Math.sin(p.h) * sp, spin: 9, z: 0, vz: 12 };
};
/* Run a whole race instantly (for advice, tests and tuning) */
function simulate(build, laps) {
  var r = new Racer(build, { laps: laps || 1 }), n = 0;
  while (!r.done && !r.out && n < 20000) { r.step(1 / 60); n++; }
  return r;
}
function advise(r) {
  if (r.out) return "crash";
  var b = r.b;
  if (b.gear === "speed" && r.log.hillSlow > 6) return "hill";
  if (b.tire === "hard") return "grip";
  if (b.motor === "normal" || b.body === "boxy") return "slow";
  if (b.gear === "speed") return "hill";
  return "good";
}
