/* Dino Zhuyin Eggs. Flow: start -> opening -> map -> lesson (STEPS, one per activity) -> result -> next egg.
   Every activity is a function (sym, done) that draws in #stage and calls done() once. Lesson content lives in data.js. */
"use strict";
const $ = id => document.getElementById(id), stage = $("stage"), NS = "http://www.w3.org/2000/svg";
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// each land: its eggs, then T = blending game, S = tone stop, B = story
const ORDER = LANDS.flatMap(l => l.eggs), LN = LANDS.map((l, i) => [...l.eggs, "T" + i, ...TSTOPS.flatMap((t, k) => t.land === i ? ["S" + k] : []), "B" + i]), NODES = LN.flat(), landOf = n => LN.findIndex(l => l.includes(n)), isEgg = n => ORDER.includes(n);
const Q = new URLSearchParams(location.search);
let KID = "milo"; try { KID = (Q.get("kid") || sessionStorage.getItem("ka-kid") || "milo").toLowerCase(); } catch (e) {}
const KEY = "dino-zhuyin-v1-" + KID;
const db = KAKit.store(KEY, {stars: 0, done: {}, step: {}, miss: {}});
// The game lived on the Tester page until 2027-01-02. Once per device, Milo's own page takes over what was earned there.
if (KID === "milo" && !db.moved) { try { const o = JSON.parse(localStorage.getItem("dino-zhuyin-v1-tester") || "null"); if (o) { db.stars = Math.max(db.stars, o.stars || 0); for (const f of ["done", "step", "miss"]) db[f] = Object.assign({}, o[f], db[f]); if (!db.mic && o.mic) db.mic = o.mic; }
  db.moved = 1; db.save(); VO.run("readwrite", s => { const q = s.index("who").openCursor("tester"); q.onsuccess = () => { const c = q.result; if (c) { c.update(Object.assign(c.value, {who: "milo"})); c.continue(); } }; return q; }).catch(() => {}); } catch (e) {} }

/* ---------- text ---------- */
const TONES = "ˊˇˋ˙";
// "爸ㄅㄚˋ 爸˙ㄅㄚ" -> characters with zhuyin on the right and the tone mark right of the zhuyin
const zh = s => s.split(" ").map(p => { const c = p[0], z = [...p.slice(1)]; if (!z.length) return c; const t = z.filter(x => TONES.includes(x)).join(""), l = z.filter(x => !TONES.includes(x));
  return `<span class="zc">${c}<span class="zy"><span class="zv">${t === "˙" ? "<b style='line-height:.4'>˙</b>" : ""}${l.map(x => `<b>${x}</b>`).join("")}</span>${t && t !== "˙" ? `<i>${t}</i>` : ""}</span></span>`; }).join("");
const bi = (z, e) => zh(z) + `<span class="en">${e}</span>`;

/* ---------- sound: recordings play through Web Audio, sentences use the shared voice ---------- */
const buf = {}; let line = 0, src = null, muteTalk = false, audioJob = null, audioFinish = null;
const load = n => buf[n] || (buf[n] = fetch("art/" + n + ".mp3?v=11", {cache: "force-cache"}).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n2) => KAKit.ac().decodeAudioData(b, y, n2))).catch(() => { delete buf[n]; return null; }));
// Every audio wait has one owner. A cancellation settles the old wait immediately.
function hush() { ++line; stage.querySelectorAll(".word-speaking").forEach(e => e.classList.remove("word-speaking")); const finish = audioFinish; audioFinish = null; audioJob = null; KAVoice.stop(); if (src) { try { src.stop(); } catch (e) {} src = null; } if (finish) finish(false); }
function waitAudio(tk, ms, start) {
  if (tk !== line) return Promise.resolve(false);
  return new Promise(resolve => {
    let timer, finished = false;
    const end = ok => { if (finished) return; finished = true; clearTimeout(timer); if (audioFinish === end) audioFinish = null; resolve(ok !== false && tk === line); };
    audioFinish = end; timer = setTimeout(() => end(false), ms);
    if (start) try { start(end); } catch (e) { end(false); }
  });
}
// An iPhone or iPad turns the page's sound down while the microphone is open. Lift it back, with a limiter so nothing crackles.
let boost = false, lift = null;
function louder(a) {
  if (!navigator.audioSession || navigator.maxTouchPoints < 2) return a.destination;
  if (!lift || lift.context !== a) { lift = a.createGain(); lift.gain.value = 2.5; const c = a.createDynamicsCompressor(); c.threshold.value = -6; c.knee.value = 4; c.ratio.value = 20; c.attack.value = .002; c.release.value = .12; lift.connect(c).connect(a.destination); }
  return lift;
}
function playBuffer(a, b, tk, rate = 1, onPlay) {
  if (tk !== line || !a || !b) return Promise.resolve(false);
  return waitAudio(tk, b.duration * 1000 / rate + 300, end => {
    const node = a.createBufferSource(); src = node; node.buffer = b; node.playbackRate.value = rate; node.connect(boost ? louder(a) : a.destination);
    node.onended = () => { if (src === node) src = null; end(true); }; node.start(); if (onPlay) onPlay(true);
  });
}
async function clip(n, tk = line, rate = 1, onPlay) {
  if (KAKit.muted()) return true;
  const b = await Promise.race([load(n), new Promise(r => setTimeout(() => r(null), 1500))]); if (tk !== line) return false;
  const a = await KAKit.acReady(); if (tk !== line || !b || !a) return false;
  try { return await playBuffer(a, b, tk, rate, onPlay); } finally { if (onPlay && tk === line) onPlay(false); }
}
// Same replay taps coalesce while a prompt is playing, never queue or restart it.
function talk(...parts) {
  const key = parts.map(p => typeof p === "function" ? "#" : JSON.stringify(p)).join("|");
  if (audioJob && audioJob.key === key) return audioJob.promise;
  hush(); const tk = line, job = {key, promise: null}; audioJob = job;
  job.promise = (async () => {
    for (const p of parts) {
      if (tk !== line) return false;
      if (typeof p === "function") p();
      else if (typeof p === "number") { if (p > 0) await waitAudio(tk, p + 30, end => { setTimeout(() => end(true), p); }); }
      else if (typeof p === "string") {
        if (!KAKit.muted() && !muteTalk) {
          const ok = await waitAudio(tk, 2500 + p.length * 350, end => KAVoice.say(p, {fastLocal: true, startTimeout: 700, onEnd: end}));
          if (!ok && tk === line) KAVoice.stop();
        }
      } else if (p.speech) {
        if (!KAKit.muted() && !muteTalk) {
          const ok = await waitAudio(tk, 14000, end => KAVoice.say(p.speech,{fastLocal:true,startTimeout:1200,onEnd:end}));
          if (!ok && tk===line) KAVoice.stop();
        }
      } else await clip(p.s ? "s-" + SYM[p.s].id : p.y ? "y-" + p.y : "w-" + p.w, tk, 1, p.onPlay);
    }
    return tk === line;
  })().finally(() => { if (audioJob === job) audioJob = null; });
  return job.promise;
}
// Feedback belongs to this round; never carry an old prompt into the next scene.
function reward(parts, next, ms) {
  buddy();
  const epoch = sceneEpoch, pr = talk(...parts), min = new Promise(r => setTimeout(r, ms));
  Promise.all([min, Promise.race([pr, new Promise(r => setTimeout(r, Math.max(ms, 1700)))])]).then(() => { if (epoch === sceneEpoch) { hush(); next(); } });
}
const playSym = (s, rate) => rate && rate !== 1 ? (hush(), clip("s-" + SYM[s].id, line, rate)) : talk({s});
const playWord = w => talk({w});
let rubAt = 0, rubBuf = null; // short scratchy noise while digging
function rub(f) { const n = performance.now(); if (n - rubAt < 70 || KAKit.muted()) return; rubAt = n; const a = KAKit.ac(); if (!a || a.state !== "running") return; if (!rubBuf) { rubBuf = a.createBuffer(1, 2600, a.sampleRate); const d = rubBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); } const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); q.type = "bandpass"; q.frequency.value = f || 1500; g.gain.value = .13; s.buffer = rubBuf; s.connect(q).connect(g).connect(a.destination); s.start(); }
function rumble(v) { if (KAKit.muted()) return; const a = KAKit.ac(); if (!a || a.state !== "running") return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = "triangle"; o.frequency.setValueAtTime(60 + v * 90, t); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .24); }
/* start and map screens only */
let mus = null;
function music(on) {
  clearInterval(mus); mus = null; if (!on) return;
  const M = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 9, 7], B = [0, 0, 5, 7]; let i = 0;
  mus = setInterval(() => { const a = KAKit.ac(); if (KAKit.muted() || !a || a.state !== "running" || document.hidden || audioJob) return; const t = a.currentTime + .02, n = (m, d, ty, v) => { const o = a.createOscillator(), g = a.createGain(); o.type = ty; o.frequency.value = 261.6 * 2 ** (m / 12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d); };
    n(M[i % 16], .3, "triangle", .045); if (i % 4 === 0) n(B[(i >> 2) % 4] - 12, .5, "sine", .08); i++; }, 270);
}

/* ---------- stage helpers ---------- */
const PRE = {}, prep = n => { if (!PRE[n]) { const i = PRE[n] = new Image(); i.src = "art/" + n + ".webp"; } };
// pictures and sounds for one land at a time, so the phone never holds all 37 symbols at once
const prepped = new Set();
async function prepLand(i) {
  if (!LANDS[i] || prepped.has(i)) return; prepped.add(i); const L = LANDS[i], words = [...new Set(L.eggs.flatMap(s => SYM[s].yes.concat(SYM[s].no)).concat(TSTOPS.filter(t => t.land === i).flatMap(t => t.words)))];
  [...L.eggs.flatMap(s => [dino(s), eggOf(s), SYM[s].pic[0]]), ...words, ...L.blend.map(b => b[3]), STORIES[i].pic, ...STORIES[i].pages.flatMap(p => Object.values(p.cast).map(c => c[0]))].forEach(prep);
  const all = [...L.eggs.map(s => "s-" + SYM[s].id), ...words.map(w => "w-" + w), ...L.blend.map(b => "y-" + b[1])]; for (let k = 0; k < all.length; k += 6) await Promise.all(all.slice(k, k + 6).map(load));
}
let sceneEpoch = 0, earFn = null, box0 = null, W = 0, H = 0, clean = [], redraw = null, timers = [];
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
function wipe() { sceneEpoch++; hush(); timers.forEach(clearTimeout); timers = []; clean.forEach(f => f()); clean = []; stage.innerHTML = ""; W = stage.clientWidth; H = stage.clientHeight; box0 = stage.getBoundingClientRect(); idleOff(); earFn = null; }
function add(cls, html, x, y, w, h, par) { const e = document.createElement("div"); e.className = "a " + cls; e.innerHTML = html || ""; if (x !== undefined) at(e, x, y); if (w) { e.style.width = w + "px"; e.style.height = (h || w) + "px"; } (par || stage).appendChild(e); return e; }
const at = (e, x, y) => { e._x = x; e._y = y; e.style.translate = x + "px " + y + "px"; }; // moves without a page layout
const im = n => `<img src="art/${n}.webp" alt="" decoding="sync">`, dino = s => "d" + ORDER.indexOf(s), eggOf = s => "e" + ORDER.indexOf(s);
const cap = (z, e) => { const c = document.createElement("div"); c.className = "cap"; c.innerHTML = bi(z, e); stage.appendChild(c); return c; };
const anim = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 1200); };
const pt = ev => { return [ev.clientX - box0.left, ev.clientY - box0.top]; };
const dPath = p => { // round the corners a little so the shape feels like a pen line
  let d = `M${p[0]}`; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], q = (m, n) => { const l = Math.hypot(m[0] - n[0], m[1] - n[1]), k = Math.min(5, l / 2) / l; return [n[0] + (m[0] - n[0]) * k, n[1] + (m[1] - n[1]) * k]; }; d += `L${q(a, b)}Q${b} ${q(c, b)}`; } return d + `L${p[p.length - 1]}`; };
const sym = (s, col, w) => `<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="${col || "#23304a"}" stroke-width="${w || 12}" stroke-linecap="round" stroke-linejoin="round">${SYM[s].st.map(p => `<path d="${dPath(p)}"/>`).join("")}</svg>`;
function bits(x, y, n, cols, spread) { for (let i = 0; i < n; i++) { const b = document.createElement("div"), a = rnd(0, 6.28), r = rnd(.3, 1) * (spread || 120), z = rnd(8, 17); b.className = "bit"; b.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;border-radius:${Math.random() < .5 ? 50 : 20}%;background:${cols[i % cols.length]};--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r + 30}px;--r:${rnd(-300, 300)}deg;--t:${rnd(.6, 1.2)}s`; stage.appendChild(b); setTimeout(() => b.remove(), 1250); } }
const PARTY = ["#ffc21a", "#ff5b7f", "#37b24d", "#1c9cf0", "#9b5de5"], SAND = ["#d9a65a", "#efcb87", "#b98238"];
// Once a finger is down the window follows it, so a card can't get stuck when iOS drops the capture; a new touch always takes over.
function drag(e, o) { // o.move(x,y) o.end(x,y) o.start()
  e.classList.add("grab"); let on = null, dx = 0, dy = 0, far = 0, lost = null, p0 = null;
  const move = ev => { if (ev.pointerId !== on) return; clearTimeout(lost); const p = pt(ev); e._f = p; far = Math.max(far, Math.hypot(p[0] - p0[0], p[1] - p0[1])); at(e, clamp(p[0] + dx, 0, W), clamp(p[1] + dy, 0, H)); o.move && o.move(e._x, e._y); };
  const off = () => { on = null; clearTimeout(lost); e.classList.remove("held"); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("blur", stop); document.removeEventListener("visibilitychange", stop); };
  const stop = () => { if (on === null) return; off(); if (!e.isConnected) return; o.end && o.end(e._x, e._y); e._f = null; if (far < 12 && e.classList.contains("glow") && !e._lock) later(() => { if (on === null && e.isConnected && e.classList.contains("glow") && !e._lock && T.solve) T.solve(); }, 260); }; // a tap on the glowing answer carries it there
  const up = ev => { if (ev.pointerId === on) stop(); };
  e.addEventListener("pointerdown", ev => { if (e._lock) return; if (on !== null) off(); ev.preventDefault(); on = ev.pointerId; far = 0; p0 = e._f = pt(ev); dx = e._x - p0[0]; dy = e._y - p0[1]; e.classList.remove("back", "pop"); e.classList.add("held");
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up); addEventListener("blur", stop); document.addEventListener("visibilitychange", stop); try { e.setPointerCapture(on); } catch (x) {} o.start && o.start(); });
  e.addEventListener("lostpointercapture", ev => { if (ev.pointerId === on) { clearTimeout(lost); lost = setTimeout(stop, 400); } });
}
// Scene-owned pointer tracking: never leave a stale pointer locked after iOS cancels capture.
function sceneGesture(o) {
  let active = null;
  const begin = ev => { if (active !== null || ev.button > 0 || o.start(ev) === false) return; active = ev.pointerId; ev.preventDefault(); try { stage.setPointerCapture(active); } catch (_) {} };
  const move = ev => { if (ev.pointerId !== active) return; ev.preventDefault(); o.move(ev); };
  const finish = ev => { if (active === null || (ev.pointerId != null && ev.pointerId !== active)) return; const id = active; active = null; o.end(ev); try { if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id); } catch (_) {} };
  const interrupt = () => finish({type:"pointercancel"});
  const hidden = () => { if (document.hidden) interrupt(); };
  stage.addEventListener("pointerdown", begin); addEventListener("pointermove", move, {passive:false});
  addEventListener("pointerup", finish); addEventListener("pointercancel", finish); stage.addEventListener("lostpointercapture", finish);
  addEventListener("blur", interrupt); document.addEventListener("visibilitychange", hidden);
  clean.push(() => { interrupt(); stage.removeEventListener("pointerdown", begin); removeEventListener("pointermove", move); removeEventListener("pointerup", finish); removeEventListener("pointercancel", finish); stage.removeEventListener("lostpointercapture", finish); removeEventListener("blur", interrupt); document.removeEventListener("visibilitychange", hidden); });
}
const goHome = (e, x, y) => { e.classList.add("back"); at(e, x, y); };
const near = (a, x, y, r) => Math.hypot(a._x - x, a._y - y) < r;
const hit = (a, x, y, r) => near(a, x, y, r) || !!a._f && Math.hypot(a._f[0] - x, a._f[1] - y) < r; // the card or the fingertip, when there is only one place to drop

/* A ghost hand shows the gesture when he waits, and the spoken prompt repeats: no reading needed. */
let idle = null, handT = null, askFn = null, askHand = null, replayFn = null;
function idleOff() { clearTimeout(idle); cancelAnimationFrame(handT); handT = null; const h = $("hand"); if (h) h.remove(); askFn = askHand = replayFn = null; }
function ask(say, path, replay = say) { idleOff(); askFn = say; askHand = path; replayFn = replay; say && say(); arm(3500); }
function arm(ms) { clearTimeout(idle); const epoch = sceneEpoch; idle = setTimeout(() => { if (epoch === sceneEpoch) hand(); }, ms); }
function hand() { if (handT || !askHand) return; const p = askHand(); if (!p) return; const h = document.createElement("img"); h.id = "hand"; h.src = "art/hand.webp"; stage.appendChild(h); const t0 = performance.now();
  const f = t => { const k = ((t - t0) / 2000) % 1.25, u = Math.min(1, k) * (p.length - 1), i = Math.min(p.length - 2, u | 0), v = u - i; h.style.translate = `${p[i][0] + (p[i + 1][0] - p[i][0]) * v}px ${p[i][1] + (p[i + 1][1] - p[i][1]) * v}px`; h.style.opacity = k > 1 ? 0 : 1; handT = requestAnimationFrame(f); }; handT = requestAnimationFrame(f); }
stage.addEventListener("pointerdown", () => { cancelAnimationFrame(handT); handT = null; const h = $("hand"); if (h) h.remove(); if (askHand) arm(6000); }, true);

function track(q, given, want, ok, tryNo, topic) { try { KA.answer({q, given, expected: want, correct: ok, tryNo, qid: topic + "-" + q, topic}); } catch (e) {} }
const score = n => { const p = KAKit.score(n); db.stars += p; db.save(); stars(); return p; };
const stars = () => { $("stars").innerHTML = im("star") + db.stars; };
const YAY = ["好棒!", "答對了!", "太厲害了!", "哇,真棒!"], yay = () => YAY[Math.random() * YAY.length | 0];

/* ---------- background ---------- */
function scenery(kind) {
  document.body.style.background = {cave: "#5a3f73", night: "#1d2660", sea: "#1c6fb5"}[kind] || "#8fd3ff";
  document.body.classList.toggle("night", kind === "night");
  const hill = (c, y, a, b) => `<path fill="${c}" d="M0 ${y}C150 ${y - a} 260 ${y + b} 420 ${y - a / 2}S700 ${y - b} 800 ${y}V800H0Z"/>`, rect = c => `<rect width="800" height="800" fill="${c}"/>`, sun = `<circle cx="650" cy="110" r="58" fill="#ffd84d"/>`;
  const pine = (x, y, z, c) => `<path fill="${c}" d="M${x} ${y - z * 2}l${z * .7} ${z}h-${z * .3}l${z * .5} ${z}h-${z * 1.8}l${z * .5}-${z}h-${z * .3}z"/>`;
  $("bg").innerHTML = {
    sand: () => `${rect("#bfe8ff")}<circle cx="640" cy="120" r="60" fill="#ffd84d"/>${hill("#f3cf8c", 420, 60, 40)}${hill("#eabb6a", 600, 40, 50)}`,
    cave: () => `${rect("#ffb27a")}<circle cx="400" cy="330" r="230" fill="#ffd08a"/>${hill("#c65f5a", 520, 70, 50)}${hill("#7b4260", 660, 40, 40)}`,
    forest: () => `${rect("#c4efd0")}${sun}${[60, 210, 360, 520, 690].map((x, i) => pine(x, 470 + i % 2 * 24, 100, "#7cc48a")).join("")}${hill("#5fb36a", 480, 40, 40)}${[130, 300, 610, 760].map((x, i) => pine(x, 620 + i % 2 * 30, 90, "#3f9553")).join("")}${hill("#4aa05a", 640, 40, 40)}`,
    sea: () => `${rect("#bfe8ff")}${sun}<path fill="#4fb4ea" d="M0 270q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V800H0z"/><path fill="#2f93d6" d="M0 450q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V800H0z"/><path fill="#1c78bd" d="M0 640q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V800H0z"/>`,
    sky: () => `${rect("#9adbff")}${["#ff7b7b", "#ffb347", "#ffe066", "#8ce08a", "#74c0fc", "#b197fc"].map((c, i) => `<circle cx="400" cy="640" r="${430 - i * 26}" fill="none" stroke="${c}" stroke-width="26" opacity=".75"/>`).join("")}<g fill="#fff"><ellipse cx="90" cy="690" rx="230" ry="110"/><ellipse cx="420" cy="740" rx="260" ry="100"/><ellipse cx="730" cy="690" rx="220" ry="110"/></g>`,
    snow: () => `${rect("#cfe6ff")}${hill("#eaf4ff", 420, 80, 40)}${[120, 640, 730].map((x, i) => pine(x, 520 + i * 14, 80, "#8fc0b5")).join("")}${hill("#fff", 560, 50, 60)}`,
    night: () => `${rect("#232c6e")}<circle cx="640" cy="130" r="56" fill="#ffeaa0"/><circle cx="615" cy="115" r="48" fill="#232c6e"/><g fill="#fff">${Array.from({length: 26}, (_, i) => `<circle cx="${(i * 173) % 800}" cy="${(i * 97) % 420}" r="${2 + i % 3}"/>`).join("")}</g>${hill("#3f4a9c", 500, 60, 40)}${hill("#2f5b63", 640, 40, 50)}`
  }[kind]?.() || `${rect("#9adbff")}${sun}${hill("#a6df86", 400, 80, 40)}${hill("#7ccb62", 540, 50, 60)}${hill("#5cb54c", 690, 40, 30)}`;
  const air = $("air"); if (air.dataset.k === kind) return; air.dataset.k = kind; // drifting clouds or snow, moved by the compositor only
  air.innerHTML = kind === "snow" ? Array.from({length: 10}, (_, i) => `<i class="flake" style="left:${i * 10 + 3}%;animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"></i>`).join("") : ["cave", "night"].includes(kind) ? "" : `<img src="art/cloud.webp" alt="" style="top:9%;width:92px;animation-duration:46s;animation-delay:-12s"><img src="art/cloud.webp" alt="" style="top:22%;width:64px;animation-duration:64s;animation-delay:-44s">`;
}

/* ---------- 1 dig: rub the sand away ---------- */
function dig(s, done) {
  scenery("sand"); const P = SYM[s], S = Math.min(W * .9, H - 70, 520), cx = W / 2, cy = 58 + (H - 58) / 2;
  cap("挖ㄨㄚ 一ㄧˊ 挖ㄨㄚ", "Rub the sand away");
  const box = add("card", `<div style="position:absolute;inset:8%">${im(P.pic[0]).replace("<img", `<img style="position:absolute;left:${P.pic[1] - P.pic[3] / 2}%;top:${P.pic[2] - P.pic[3] / 2}%;width:${P.pic[3]}%"`)}<div style="position:absolute;inset:0">${sym(s, "#e8432e", 13)}</div></div>`, cx, cy, S);
  box.style.overflow = "visible";
  const c = document.createElement("canvas"), D = Math.min(2, devicePixelRatio || 1); c.width = c.height = S * D; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border-radius:24px;transition:opacity .5s;touch-action:none"; box.appendChild(c);
  const g = c.getContext("2d"); g.scale(D, D); g.fillStyle = "#e2b066"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 500; i++) { g.fillStyle = SAND[i % 3]; g.globalAlpha = .55; g.beginPath(); g.arc(rnd(0, S), rnd(0, S), rnd(1, 4), 0, 7); g.fill(); } g.globalAlpha = 1;
  const put = ["bone", "rock"].map(n => { const i = new Image(); i.onload = () => { if (!hit) g.drawImage(i, n === "bone" ? S * .12 : S * .66, n === "bone" ? S * .68 : S * .14, S * .22, S * .22); }; i.src = "art/" + n + ".webp"; return i; });
  const brush = add("", im("broom"), cx + S * .3, cy + S * .3, S * .26); brush.style.pointerEvents = "none"; brush.style.zIndex = 6;
  const N = 12, grid = new Set(), R = S * .115; let hit = 0, last = null, fin = false;
  g.globalCompositeOperation = "source-over";
  const sweep = ev => { if (fin) return; const p = pt(ev), x = p[0] - cx + S / 2, y = p[1] - cy + S / 2; hit = 1; at(brush, p[0] + S * .08, p[1] - S * .08);
    g.globalCompositeOperation = "destination-out"; g.lineWidth = R * 2; g.lineCap = "round"; g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x + .1, y); g.stroke();
    const l = last || [x, y], n = Math.ceil(Math.hypot(x - l[0], y - l[1]) / (R / 2)) || 1; for (let k = 0; k <= n; k++) { const u = l[0] + (x - l[0]) * k / n, v = l[1] + (y - l[1]) * k / n; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (Math.hypot((i + .5) * S / N - u, (j + .5) * S / N - v) < R) grid.add(i * N + j); }
    last = [x, y]; rub(); if (Math.random() < .35) bits(p[0], p[1], 2, SAND, 60);
    if (grid.size > N * N * .66) { fin = true; idleOff(); c.style.opacity = 0; brush.remove(); KAKit.sfx("win"); bits(cx, cy, 26, PARTY, S * .6); anim(box, "pop"); meet(); } };
  let on = false; c.addEventListener("pointerdown", e => { on = true; last = null; try { c.setPointerCapture(e.pointerId); } catch (x) {} sweep(e); }); c.addEventListener("pointermove", e => { if (on) sweep(e); }); ["pointerup", "pointercancel"].forEach(n => c.addEventListener(n, () => { on = false; last = null; }));
  async function meet() { c.style.pointerEvents = "none"; stage.querySelector(".cap").innerHTML = bi("找ㄓㄠˇ 到ㄉㄠˋ 了˙ㄌㄜ", "You found it"); const teach = () => talk({s}, 120, ...P.line.filter(q => q !== "的").map(q => q.s ? {s} : q), 150); earFn = teach; box.addEventListener("pointerdown", () => { anim(box, "hop"); teach(); });
    await teach(); if (box.isConnected) done(); }
  ask(() => talk("沙子裡有東西!用手指挖一挖!"), () => { const o = rnd(-.09, .09); return [0, 1, 2, 3, 4].map(i => [cx + (i % 2 ? .38 : -.38) * S, cy + (-.36 + i * .18 + o) * S]); });
  T.solve = () => { for (let j = 0; j <= 9; j++) for (let i = 0; i <= 9; i++) sweep({clientX: stage.getBoundingClientRect().left + cx - S / 2 + S * i / 9, clientY: stage.getBoundingClientRect().top + cy - S / 2 + S * j / 9}); };
}

/* ---------- 2 trace: walk the dino along each stroke, then again to eat the stars ---------- */
// Arc-length progress from a sampled curve. Project continuously onto only the
// nearby forward portion, so a fast finger cannot jump across a loop or stroke.
function tracePoint(pts, p) {
  const j = Math.min(pts.length - 2, Math.floor(p)), f = Math.min(1, p - j);
  return [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f];
}
function traceAdvance(pts, progress, u, v, tolerance) {
  const limit = Math.min(pts.length - 1, progress + 13), first = tracePoint(pts, progress);
  let best = progress, bd = (first[0] - u) ** 2 + (first[1] - v) ** 2;
  // Prefer the current position on ties, and never move backward.
  for (let j = Math.floor(progress); j < limit; j++) {
    const a = pts[j], b = pts[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy;
    if (!len) continue;
    const t = clamp(((u - a[0]) * dx + (v - a[1]) * dy) / len, Math.max(0, progress - j), Math.min(1, limit - j));
    const dist = (a[0] + dx * t - u) ** 2 + (a[1] + dy * t - v) ** 2;
    if (dist < bd - 1e-5) { bd = dist; best = j + t; }
  }
  return bd <= tolerance * tolerance ? best : progress;
}
// Recover positions between sparse touch events; cap the work for huge jumps.
function traceSegment(pts, progress, from, to, tolerance) {
  const count = from ? Math.max(1, Math.min(100, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2.5))) : 1;
  for (let j = 1; j <= count; j++) {
    const t = j / count, u = from ? from[0] + (to[0] - from[0]) * t : to[0], v = from ? from[1] + (to[1] - from[1]) * t : to[1];
    progress = traceAdvance(pts, progress, u, v, tolerance);
  }
  return progress;
}
function trace(s, done, round) {
  round = round || 1; scenery("grass"); const S = Math.min(W * .94, H - 66, 540), x0 = (W - S) / 2, y0 = 56 + (H - 56 - S) / 2, strokes = SYM[s].st;
  cap(round === 1 ? "帶ㄉㄞˋ 恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 走ㄗㄡˇ" : "吃ㄔ 星ㄒㄧㄥ 星ㄒㄧㄥ", round === 1 ? "Walk the dino along the path" : "Eat the stars");
  const box = add("card trace-board", "", W / 2, y0 + S / 2, S); box.innerHTML = `<svg viewBox="-4 -4 108 108" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;inset:0;pointer-events:none"></svg>`; const svg = box.firstChild;
  const path = (d, a) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); for (const k in a) p.setAttribute(k, a[k]); svg.appendChild(p); return p; };
  strokes.forEach(p => path(dPath(p), {stroke: "#ead7b4", "stroke-width": 19})); strokes.forEach(p => path(dPath(p), {stroke: "#fff", "stroke-width": 1.8, "stroke-dasharray": "1 5"}));
  const k = S / 108, tolerance = clamp(28 / k, 15, 21), px = p => [x0 + (p[0] + 4) * k, y0 + (p[1] + 4) * k], walker = add("idle trace-walker", im(dino(s)), 0, 0, S * .18); walker.style.zIndex = 8; walker.style.pointerEvents = "none"; walker.style.marginTop = -S * .06 + "px";
  let n = 0, pts, ink, i = 0, drawn = 0, food = [], pointer = null, prev = null, frame = null, fin = false; const cols = ["#e8432e", "#1c7ed6", "#2f9e44"];
  clean.push(() => { fin = true; if (frame !== null) cancelAnimationFrame(frame); });
  function stroke() { const ref = path(dPath(strokes[n]), {stroke: "none"}), L = ref.getTotalLength(), count = Math.max(1, Math.ceil(L)); pts = []; for (let q = 0; q <= count; q++) { const a = ref.getPointAtLength(q * L / count); pts.push([a.x, a.y]); } ref.remove(); ink = path(dPath(strokes[n]), {stroke: round === 1 ? cols[n] : "#ffb300", "stroke-width": 13, "stroke-dasharray": `0 ${L + 60}`}); ink._L = L; i = drawn = 0; prev = null;
    food.forEach(f => f.remove()); food = []; const m = Math.max(1, Math.round(L / 26)); for (let q = 1; q <= m; q++) { const id = Math.round(q * count / m); const f = add("", round === 1 ? `<div style="width:100%;height:100%;border-radius:50%;background:${q === m ? "#ffc21a" : "#fff"};border:3px solid ${cols[n]}"></div>` : im("star"), ...px(pts[id]), round === 1 ? (q === m ? S * .07 : S * .035) : S * .1); f._i = id; f.style.pointerEvents = "none"; food.push(f); }
    at(walker, ...px(pts[0])); walker.classList.remove("flip");
    ask(n === 0 ? () => talk(round === 1 ? "帶恐龍走路!用手指跟著線走。" : "再走一次,把星星吃光光!", {s}) : null, () => pts.slice(Math.floor(i)).filter((_, q, a) => q % 8 === 0 || q === a.length - 1).map(px).concat([px(pts[pts.length - 1])]), () => talk(round === 1 ? "跟著線走!" : "吃星星!", {s})); if (pointer !== null) clearTimeout(idle); }
  function render() {
    frame = null; if (fin || i <= drawn) return;
    if (i >= pts.length - 1 - 1.5) i = pts.length - 1;
    const p = tracePoint(pts, i), old = tracePoint(pts, Math.max(0, i - 5)); at(walker, ...px(p)); if (Math.abs(p[0] - old[0]) > 1) walker.classList.toggle("flip", p[0] > old[0]);
    ink.setAttribute("stroke-dasharray", `${i * ink._L / (pts.length - 1)} ${ink._L + 60}`); drawn = i; rub(700);
    let eaten = false, spark;
    while (food.length && food[0]._i <= i + 1) { const f = food.shift(); f.remove(); eaten = true; spark = f; }
    if (eaten) { KAKit.sfx("pop"); if (round === 2) bits(spark._x, spark._y, 5, ["#ffc21a", "#fff"], 50); }
    if (i >= pts.length - 1 - 1.5) { ink.setAttribute("stroke-dasharray", "none"); KAKit.sfx("ding"); n++; if (n < strokes.length) stroke(); else end(); }
  }
  function sample(p) {
    if (fin || i >= pts.length - 1 - 1.5) return;
    i = traceSegment(pts, i, prev, p, tolerance); prev = p;
    if (i > drawn && frame === null) frame = requestAnimationFrame(render);
  }
  const local = ev => { const p = pt(ev); return [(p[0] - x0) / k - 4, (p[1] - y0) / k - 4]; };
  const go = ev => { if (pointer !== ev.pointerId || fin) return;
    let events = []; try { events = ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; } catch (e) {}
    for (const e of events) sample(local(e)); sample(local(ev));
  };
  function end() { fin = true; idleOff(); score(1); track(s + " trace", s, s, true, 1, "zhuyin-trace"); bits(W / 2, y0 + S / 2, 24, PARTY, S * .55); anim(walker, "hop"); reward([{s}], () => round === 1 ? (wipe(), trace(s, done, 2)) : done(), 750); }
  box.addEventListener("pointerdown", e => { if (pointer !== null || fin) return; e.preventDefault(); pointer = e.pointerId; prev = null; clearTimeout(idle); try { box.setPointerCapture(pointer); } catch (x) {} go(e); });
  box.addEventListener("pointermove", go);
  const release = e => { if (pointer !== e.pointerId) return; if (e.type === "pointerup") go(e); pointer = null; prev = null; if (!fin) arm(3500); };
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(q => box.addEventListener(q, release));
  stroke(); T.solve = () => { if (fin || frame !== null) return; sample(tracePoint(pts, Math.min(pts.length - 1, i + 6))); };
}

/* picks for listening games: mostly the new symbol, sometimes an older one he misses most */
const known = s => ORDER.filter(x => x !== s && db.done[x]);
const review = s => known(s).sort((a, b) => (db.miss[b] || 0) - (db.miss[a] || 0) + rnd(-.4, .4))[0];
// other choices: sounds he knows first, then ones close to this egg; never two he could easily mix up
const wrongs = (t, n) => { const ok = x => x !== t && !alike(x, t), k = known(t).filter(ok), i = ORDER.indexOf(t), o = mix(ORDER.slice(Math.max(0, i - 4), i + 8).filter(x => ok(x) && !k.includes(x))), out = []; for (const x of mix(k).concat(o)) if (out.length < n && !out.some(y => alike(x, y))) out.push(x); return out; };

/* ---------- 3 feed: hear a sound, drag that cookie into the dino's mouth ---------- */
function feed(s, done) {
  scenery("grass"); cap("餵ㄨㄟˋ 恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ", "Feed the dino the sound it asks for"); const land = W > H, D = Math.min(W * (land ? .36 : .62), H * (land ? .74 : .42), 330), dx = land ? W * .74 : W * .55, dy = land ? H - D * .5 : H - D * .52 - 8;
  const d = add("call", im("d0"), dx, dy, D), mouth = [dx - D * .33, dy - D * .33], Z = land ? Math.min(H * .34, W * .16, 170) : Math.min(W * .29, H * .2, 170);
  const rev = review(s), rounds = rev ? [s, s, rev, s] : [s, s, s]; let r = 0, items = [];
  function next() { items.forEach(e => e.remove()); items = []; const t = rounds[r], n = r === 0 ? 2 : 3, opts = mix([t, ...wrongs(t, n - 1)]); let tryNo = 1, busy = false;
    opts.forEach((o, i) => { const x = land ? W * .06 + Z * .55 + (i % 2) * Z * 1.2 : W * (i + .5) / n, y = land ? (n === 2 ? H * .55 : H * .4 + (i / 2 | 0) * Z * 1.12) : 62 + Z * .62 + (n === 3 && i === 1 ? Z * .45 : 0), e = add("cookie pop", sym(o, "#fff", 14), x, y, Z); e._s = o; items.push(e);
      drag(e, {start() { KAKit.sfx("pop"); }, end() { if (busy) return; if (!hit(e, ...mouth, D * .55) && !hit(e, dx, dy, D * .5)) return goHome(e, x, y); const ok = o === t; track(t + " feed", o, t, ok, tryNo, "zhuyin-listen");
        if (ok) { busy = true; idleOff(); score(tryNo); if (tryNo > 1) db.miss[t] = (db.miss[t] || 0) + 1; else if (db.miss[t]) db.miss[t]--; db.save(); goHome(e, ...mouth); e.style.transition = "translate .2s,scale .35s"; e.style.scale = 0; d.className = "a chew"; bits(...mouth, 14, ["#b5712f", "#e0a55b", "#6b3d17"], 80); KAKit.sfx("ding"); r++; reward([{s: t}], r < rounds.length ? next : done, 700); }
        else { goHome(e, x, y); anim(d, "no"); KAKit.sfx("buzz"); tryNo++; const right = items.find(q => q._s === t); if (tryNo > 2) right.classList.add("glow"); talk({s: o}, 150, tryNo > 2 ? "亮亮的才是" : "我要吃", {s: t}); } }}); });
    d.className = "a call"; const first = r === 0; const prompt = () => talk({s: t}, ...(first ? ["餵恐龍!"] : [])); ask(prompt, () => { const q = items.find(z => z._s === t); return tryNo > 1 || r === 0 ? [[q._x, q._y], mouth] : [[items[0]._x, items[0]._y], [items[0]._x, items[0]._y - 12]]; }, () => talk({s: t}));
    d.onpointerdown = () => { if (!busy) talk({s: t}); }; T.solve = () => { const q = items.find(z => z._s === t); if (!busy) fake(q, mouth); }; }
  next();
}

/* ---------- 4 catch: slide the basket under the right falling eggs ---------- */
function katch(s, done) {
  scenery("grass"); cap("接ㄐㄧㄝ 住ㄓㄨˋ 蛋ㄉㄢˋ", "Slide the basket. Catch the right eggs"); const B = Math.min(W * .34, H * .34, 190), by = H - B * .5 - 6, Z = Math.min(W * .22, H * .24, 130), NEED = 5;
  const bk = add("", im("basket"), W / 2, by, B), hint = add("over", "", W / 2, by + B * .12, B * .5); bk.style.zIndex = 6; hint.style.cssText += ";z-index:7;pointer-events:none"; const got = add("", "", W / 2, 74, 200, 30); got.style.pointerEvents = "none";
  let n = 0, miss = 0, eggs = [], t0 = 0, spawn = 0, live = true, since = 0, lane = 0, moved = -1e9; const show = () => got.innerHTML = `<div style="display:flex;gap:5px;justify-content:center">${Array.from({length: NEED}, (_, i) => `<img src="art/${eggOf(s)}.webp" style="width:28px;opacity:${i < n ? 1 : .3}">`).join("")}</div>`; show();
  const mv = x => { moved = performance.now(); at(bk, clamp(x, B / 2, W - B / 2), by); at(hint, bk._x, by + B * .12); }; let on = false;
  const dn = e => { on = true; mv(pt(e)[0]); }, m2 = e => on && mv(pt(e)[0]), up = () => on = false; stage.addEventListener("pointerdown", dn); stage.addEventListener("pointermove", m2); addEventListener("pointerup", up); clean.push(() => { live = false; stage.removeEventListener("pointerdown", dn); stage.removeEventListener("pointermove", m2); removeEventListener("pointerup", up); });
  const w = wrongs(s, 3), speed = H / 4.6;
  const loop = t => { if (!live) return; const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; spawn -= dt;
    if (spawn <= 0 && n < NEED) { spawn = 1.5; const o = since >= 1 || Math.random() < .55 ? s : w[Math.random() * w.length | 0]; since = o === s ? 0 : since + 1; lane = (lane + 1 + (Math.random() * 2 | 0)) % 3;
      // he has to move for every right egg: none is dropped where the basket already is (wrong ones only when he is playing)
      if (o === s || t - moved > 4000) { const free = [0, 1, 2].filter(q => Math.abs(W * (.2 + q * .3) - bk._x) > B * .56 + 4); if (free.length && !free.includes(lane)) lane = free[Math.random() * free.length | 0]; }
      const e = add("over", im("e" + (Math.random() * ORDER.length | 0)) + sym(o, "#fff", 15), W * (.2 + lane * .3), 100, Z); e._s = o; e.style.pointerEvents = "none"; eggs.push(e); }
    for (const e of eggs.slice()) { if (e._out) continue; at(e, e._x, e._y + speed * dt); e.style.rotate = Math.sin(t / 300 + e._x) * 8 + "deg";
      if (e._y > by - B * .38 && e._y < by + 10 && Math.abs(e._x - bk._x) < B * .56) { e._out = 1; eggs.splice(eggs.indexOf(e), 1); const ok = e._s === s; track(s + " catch", e._s, s, ok, 1, "zhuyin-listen");
        if (ok) { n++; score(1); show(); KAKit.sfx("ding"); if (n < NEED) playSym(s); bits(e._x, e._y, 10, PARTY, 70); e.remove(); anim(bk, "hop"); if (n >= NEED) { live = false; idleOff(); eggs.forEach(q => q.remove()); KAKit.sfx("win"); reward([{s}], done, 900); } }
        else { miss++; KAKit.sfx("buzz"); anim(bk, "no"); e.style.transition = "translate .6s,opacity .6s"; at(e, e._x < W / 2 ? -80 : W + 80, e._y - 160); e.style.opacity = 0; setTimeout(() => e.remove(), 650); if (miss >= 2) hint.innerHTML = sym(s, "#7a3b00", 16); talk("要接", {s}); } }
      else if (e._y > H + 20) { eggs.splice(eggs.indexOf(e), 1); e.remove(); } }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop); ask(() => talk({s}, "蛋掉下來了!接住"), () => { const q = eggs.find(z => z._s === s && z._y < by - B * .5); return [[bk._x, by], [q ? q._x : bk._x < W / 2 ? W * .8 : W * .2, by]]; }); T.solve = () => { const e = eggs.filter(q => q._s === s).sort((a, b) => b._y - a._y)[0]; if (e) mv(e._x); else mv(0); };
}

/* ---------- 5 cave: which picture's word has this sound? ---------- */
function cave(s, done) {
  scenery("cave"); cap("誰ㄕㄟˊ 要ㄧㄠˋ 回ㄏㄨㄟˊ 家ㄐㄧㄚ", "Which word has this sound? Drag it home"); const land = W > H, C = land ? Math.min(H * .82, W * .36) : Math.min(W * .66, H * .43), cx = land ? W * .76 : W / 2, cy = land ? H - C * .5 : H - C * .5 - 6, Z = land ? Math.min(W * .22, H * .5, 230) : Math.min(W * .4, H * .28, 230);
  const cv = add("", `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M2 100C0 50 18 4 50 4s50 46 48 96z" fill="#8a5a3c"/><path d="M10 100C8 58 24 14 50 13" fill="none" stroke="#a97450" stroke-width="5" stroke-linecap="round"/><path d="M22 100c-2-34 12-54 28-54s30 20 28 54z" fill="#3b2230"/></svg><div style="position:absolute;left:34%;top:9%;width:32%;height:32%;background:#fff;border-radius:22%;padding:3%">${sym(s, "#e8432e", 14)}</div>`, cx, cy, C); cv.onpointerdown = () => playSym(s);
  const yes = mix(SYM[s].yes).slice(0, 3), no = mix(SYM[s].no); let r = 0, items = [];
  function next() { items.forEach(e => e.remove()); items = []; const good = yes[r], opts = mix([good, no[r]]); let tryNo = 1, busy = false;
    // Highlight the actual recording, not a fixed animation. Both choices look identical until spoken.
    const spoken = e => ({w: e._w, onPlay: on => e.classList.toggle("word-speaking", on)});
    opts.forEach((o, i) => { const x = land ? W * .03 + Z * .55 + i * Z * 1.12 : W * (.27 + i * .46), y = land ? H * .58 : 66 + Z * .55, e = add("card pop", `<img src="art/${o}.webp" style="position:absolute;left:19%;top:5%;width:62%;height:62%"><div style="position:absolute;left:0;right:0;bottom:3%;text-align:center;font-size:${Z * .17}px;white-space:nowrap">${zh(WORDS[o][0])}<div class="en" style="line-height:1">${WORDS[o][1]}</div></div>`, x, y, Z); e._w = o; items.push(e);
      drag(e, {end() { if (busy) return; if (near(e, x, y, 16)) { goHome(e, x, y); talk(spoken(e)); return; } if (!hit(e, cx, cy + C * .1, C * .6)) return goHome(e, x, y); const ok = o === good; track(s + " " + good, o, good, ok, tryNo, "zhuyin-word");
        if (ok) { busy = true; idleOff(); score(tryNo); KAKit.sfx("ding"); goHome(e, cx, cy + C * .24); e.style.transition = "translate .3s,scale .4s"; e.style.scale = .35; bits(cx, cy, 14, PARTY, 100); r++; reward([{w: good}, 80, {s}], r < yes.length ? next : done, 750); }
        else { tryNo++; goHome(e, x, y); anim(cv, "no"); KAKit.sfx("buzz"); if (tryNo > 2) items.find(q => q._w === good).classList.add("glow"); talk(spoken(e), 100, "裡面沒有", {s}, 150, spoken(items.find(q => q._w === good))); } }}); });
    ask(() => talk(...(r ? [] : ["誰的名字裡,有這個聲音?"]), {s}, 150, spoken(items[0]), 180, spoken(items[1])), () => { const q = tryNo > 1 || r === 0 ? items.find(z => z._w === good) : items[0]; return tryNo > 1 || r === 0 ? [[q._x, q._y], [cx, cy + C * .2]] : [[q._x, q._y], [q._x, q._y - 12]]; }); T.solve = () => { if (!busy) fake(items.find(z => z._w === good), [cx, cy + C * .15]); }; }
  next();
}

/* ---------- 6 volcano: hold on and say the sound together until it erupts ---------- */
function volcano(s, done) {
  scenery("cave"); cap("按ㄢˋ 住ㄓㄨˋ 大ㄉㄚˋ 聲ㄕㄥ 說ㄕㄨㄛ", "Hold the volcano and shout the sound"); const V = Math.min(W * .92, H * .74, 460), cy = H - V * .5, v = add("", im("volcano") + `<div style="position:absolute;left:32%;top:58%;width:36%;height:36%">${sym(s, "#fff", 14)}</div>`, W / 2, cy, V);
  const bar = add("", `<div style="height:100%;border-radius:99px;background:#fff8;overflow:hidden;border:3px solid #fff"><div style="height:100%;transform:scaleX(0);transform-origin:0 0;background:linear-gradient(90deg,#ffc21a,#ff3d1a)"></div></div>`, W / 2, 78, Math.min(W * .7, 420), 30), fill = bar.firstChild.firstChild;
  let p = 0, on = false, t0 = 0, beat = 0, live = true; clean.push(() => live = false);
  const loop = t => { if (!live) return; const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; p = clamp(p + (on ? dt / 2.6 : 0), 0, 1); fill.style.transform = `scaleX(${p})`; at(v, W / 2 + (on ? Math.sin(t / 22) * (2 + p * 7) : 0), cy);
    if (on && (beat -= dt) <= 0) { beat = .9; playSym(s, 1 + p * .12); rumble(p); const f = add("", sym(s, PARTY[Math.random() * 5 | 0], 15), W / 2 + rnd(-30, 30), cy - V * .35, V * .16); f.style.transition = "all 1.3s ease-out"; f.style.pointerEvents = "none"; requestAnimationFrame(() => { at(f, W / 2 + rnd(-W * .35, W * .35), 110); f.style.opacity = 0; }); setTimeout(() => f.remove(), 1350); }
    if (p >= 1) { live = false; boom(); return; } requestAnimationFrame(loop); };
  function boom() { idleOff(); score(1); at(v, W / 2, cy); KAKit.sfx("win"); rumble(1); anim(v, "hop"); for (let q = 0; q < 4; q++) later(() => { rumble(1); bits(W / 2, cy - V * .4, 18, ["#ff3d1a", "#ff9d00", "#ffd84d", "#fff"], Math.min(W, H) * .6); }, q * 260); reward([500, {s}], done, 1400); }
  const dn = () => { on = true; beat = 0; hush(); }, up = () => on = false; v.addEventListener("pointerdown", dn); addEventListener("pointerup", up); addEventListener("pointercancel", up); clean.push(() => { removeEventListener("pointerup", up); removeEventListener("pointercancel", up); });
  requestAnimationFrame(loop); ask(() => talk({s}, "按住火山,跟我一起大聲說"), () => [[W / 2, cy + 12], [W / 2, cy], [W / 2, cy]]); T.solve = () => { if (!on) dn(); };
}

/* ---------- 7 hatch: shake the egg ---------- */
let hatchMemo = null;
function hatch(s, done) {
  scenery("grass"); cap("搖ㄧㄠˊ 一ㄧˋ 搖ㄧㄠˊ", "Drag or tap the egg");
  const land=W>H, E=Math.min(W*.65,H*.54,340), cx=W/2, cy=land?H*.53:H*.56;
  const crack=[`M20 45l12 9 8-11 11 12 9-10 12 9 9-8`,`M50 55l-7 14 10 7-5 12`,`M38 48l4-15-9-7 6-10M66 52l3-14 9-5`];
  add("", `<svg viewBox="0 0 200 50" width="100%" height="100%"><ellipse cx="100" cy="28" rx="96" ry="20" fill="#9c6b3b"/><ellipse cx="100" cy="22" rx="80" ry="13" fill="#6e4722"/><path d="M8 30q40 22 92 20t92-20" fill="none" stroke="#c48a50" stroke-width="6" stroke-linecap="round"/></svg>`,cx,cy+E*.36,E*.95,E*.24);
  const e=add("hatch-target",`<div class="hatch-art">${im(eggOf(s))}<div style="position:absolute;left:35%;top:42%;width:30%;height:30%">${sym(s,"#fff",14)}</div><svg class="hatch-crack" viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" fill="none" stroke="#5b3a1a" stroke-width="2.6" stroke-linejoin="round"></svg></div>`,cx,cy,E);
  e.setAttribute("role","button");e.tabIndex=0;e.setAttribute("aria-label","搖一搖或點蛋 Shake or tap the egg");
  const art=e.firstElementChild, paths=art.lastElementChild, meter=add("hatch-meter",Array.from({length:4},()=>'<i></i>').join(''),cx,Math.min(H-22,cy+E*.60));
  let energy=hatchMemo?.s===s?hatchMemo.energy:0, marks=Math.floor(energy), fin=false,last=null,origin=null,travel=0;
  function paint(){paths.innerHTML=crack.slice(0,Math.min(3,marks)).map(c=>`<path d="${c}"/>`).join("");Array.from(meter.children).forEach((dot,i)=>dot.classList.toggle("on",i<marks));}
  function advance(amount){if(fin)return; energy=Math.min(4,energy+amount);hatchMemo={s,energy};const next=Math.floor(energy); if(next>marks){marks=next;paint();if(marks===4){out();return;}KAKit.sfx("pop");bits(cx,cy,8,["#fff","#ffe9b8"],85);}}
  function rest(){art.style.transform="";art.classList.remove("moving");}
  function tap(){if(fin)return;anim(art,"wob");advance(1.01);}
  paint();sceneGesture({start(ev){if(fin)return false;const p=pt(ev);if(Math.abs(p[0]-cx)>E*.66||Math.abs(p[1]-cy)>E*.66)return false;origin=last=p;travel=0;art.classList.add("moving");},move(ev){if(fin||!last)return;const p=pt(ev), dist=Math.hypot(p[0]-last[0],p[1]-last[1]);if(dist<3)return;travel+=dist;last=p;const x=clamp((p[0]-origin[0])*.32,-E*.13,E*.13),y=clamp((p[1]-origin[1])*.25,-E*.10,E*.10);art.style.transform=`translate(${x}px,${y}px) rotate(${clamp(x/E*110,-18,18)}deg)`;advance(dist/Math.max(44,E*.47));},end(ev){if(!last)return;const wasTap=travel<8&&ev.type==="pointerup";last=origin=null;rest();if(wasTap)tap();}});
  e.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();tap();}});
  function out(){if(fin)return;fin=true;hatchMemo=null;idleOff();db.done[s]=(db.done[s]||0)+1;db.step[s]=0;db.save();done();}
  ask(()=>talk({speech:"搖一搖蛋，或點四下！"}),()=>[[cx-E*.30,cy],[cx+E*.30,cy],[cx-E*.30,cy],[cx+E*.30,cy]]);T.solve=tap;
}

/* ---------- train: hook the cars on and hear the sounds become one ---------- */
function train(i, done) {
  const set = LANDS[i].blend; let r = 0;
  function next() { wipe(); redraw = next; scenery(LANDS[i].bg === "sea" ? "sand" : LANDS[i].bg); const [sy, y, ch, pic, bad] = set[r], S = [...sy], n = S.length, land = W > H, C = land ? Math.min(W * .17, H * .4, 210) : Math.min(W * (n > 2 ? .235 : .28), 210), yy = land ? H * .56 : Math.min(H * .47, H - C * 1.9), X = k => C * .52 + 4 + k * C * .95;
    const c0 = cap("接ㄐㄧㄝ 火ㄏㄨㄛˇ 車ㄔㄜ", "Hook the cars together"), tr = document.createElement("div"); if (LANDS[i].bg === "night") c0.style.color = "#fff"; tr.style.cssText = "position:absolute;inset:0;transition:transform .9s ease-in"; stage.appendChild(tr);
    const rail = document.createElement("div"); rail.style.cssText = `position:absolute;left:0;right:0;top:${yy + C * .46}px;height:12px;background:repeating-linear-gradient(90deg,#8a5a3c 0 14px,transparent 14px 30px);border-top:5px solid #6b7785`; stage.insertBefore(rail, tr);
    const carH = s => im("car") + `<div style="position:absolute;left:22%;top:23%;width:56%;height:56%;background:#fff;border-radius:18%;padding:3%">${sym(s, "#e8432e", 14)}</div>`, hooked = []; add("", im("engine"), X(0), yy, C, 0, tr);
    const join = (e, s) => { hooked.push(e); e.onpointerdown = () => { anim(e, "hop"); playSym(s); }; }; join(add("", carH(S[0]), X(1), yy, C, 0, tr), S[0]); let k = 1;
    const hookOne = () => { const b = S[k], last = k === n - 1, x3 = X(k + 1), wrong = last && bad, slot = add("", `<div style="width:100%;height:100%;border:4px dashed #fff;border-radius:22%"></div>`, x3, yy, C * .82); slot.style.pointerEvents = "none";
      let tryNo = 1, busy = false; const opts = wrong ? mix([b, bad]) : [b], cars = opts.map((o, q) => { const x = land ? W - C * .7 : W * (opts.length === 1 ? .5 : .28 + q * .44), y0 = land ? (opts.length === 1 ? yy : H * (.36 + q * .435)) : H - C * .62, e = add("pop", carH(o), x, y0, C); e._s = o;
        drag(e, {start() { playSym(o); }, async end() { if (busy) return; if (!hit(e, x3, yy, C * .8)) return goHome(e, x, y0); const ok = o === b; track(sy, o, b, ok, tryNo, "zhuyin-blend");
          if (ok) { busy = true; idleOff(); score(tryNo); slot.remove(); goHome(e, x3, yy); e._lock = 1; e.classList.remove("glow"); KAKit.sfx("ding"); later(() => { tr.appendChild(e); }, 380); cars.forEach(q => q !== e && q.remove()); join(e, b);
            if (!last) { k++; talk({s: b}); later(hookOne, 420); return; }
            const reveal = () => { const Z = land ? Math.min(H * .5, W * .2) : Math.min(W * .5, H * .3), c = add("card pop", `<img src="art/${pic}.webp" style="position:absolute;left:4%;top:24%;width:36%;height:auto"><div style="position:absolute;right:4%;top:0;bottom:0;display:grid;place-items:center;font-size:${Z * .54}px">${zh(ch)}</div>`, land ? W * .83 : W / 2, land ? yy : H - Z * .62, Z * 1.55, Z); c.style.zIndex = 9; bits(c._x, c._y, 16, PARTY, 120); };
            hooked.forEach((h, q) => { h.onpointerdown = null; later(() => anim(h, "hop"), 60 + q * 330); }); await talk(...S.flatMap(s => [{s}, 50])); if (!tr.isConnected) return; reveal(); await talk({y});
            if (!tr.isConnected) return; r++; tr.style.transform = `translateX(-${W * 1.2}px)`; reward([{y}], r < set.length ? next : done, 950); }
          else { tryNo++; goHome(e, x, y0); KAKit.sfx("buzz"); anim(hooked[0], "no"); if (tryNo > 2) cars.find(q => q._s === b).classList.add("glow"); talk({s: o}, 150, "我們要", {y}); } }}); return e; });
      ask(() => wrong ? talk("哪一節車廂,可以變成", {y}) : talk(r || k > 1 ? "再接一節!" : "把車廂接起來!", ...S.flatMap(s => [{s}, 160])), () => { const q = cars.find(z => z._s === b); return wrong && tryNo === 1 ? [[cars[0]._x, cars[0]._y], [cars[0]._x, cars[0]._y - 12]] : [[q._x, q._y], [x3, yy]]; }); T.solve = () => { if (!busy) fake(cars.find(q => q._s === b), [x3, yy]); }; T.round = r; };
    hookOne(); }
  next();
}

/* ---------- lesson runner ---------- */
/* Seven steps per egg: discover, write, listen, words, listen again, say it, hatch. The games rotate, so two eggs in a row never feel the same. */
const EARS = [["feed", feed], ["catch", katch], ["hop", hop], ["fish", fishing], ["sling", sling]], FIND = [["dig", dig], ["light", light], ["puzzle", puzzle]];
const plan = s => { const i = ORDER.indexOf(s), a = i % 5, b = (a + 1 + (i / 5 | 0) % 4) % 5; return [FIND[i % 3], ["trace", trace], EARS[a], i % 2 ? ["house", houses] : ["cave", cave], i % 3 === 2 ? ["volcano", volcano] : EARS[b], ["parrot", parrot], ["hatch", hatch]]; }, NSTEP = 7;
let cur = null, curStep = 0;
function dots(n, k) { $("dots").innerHTML = Array.from({length: n}, (_, i) => `<i class="${i < k ? "on" : i === k ? "now" : ""}"></i>`).join(""); }
const once = f => { let d = false; return () => { if (!d) { d = true; f(); } }; };
function lesson(s, k) { cur = s; curStep = k; prepLand(landOf(s)); music(false); $("top").hidden = false; stars(); dots(NSTEP, k); wipe(); db.step[s] = k; db.save(); const [name, play] = plan(s)[k]; T.screen = name; redraw = () => lesson(s, k);
  [s, ...wrongs(s, 3)].forEach(x => load("s-" + SYM[x].id)); SYM[s].yes.concat(SYM[s].no).forEach(w => { load("w-" + w); prep(w); });
  play(s, once(() => { if (cur !== s) return; if (k + 1 < NSTEP) lesson(s, k + 1); else { db.step[s] = 0; db.save(); result(s); } })); }
// blending game, tone stop or story
function special(n, k) { const i = +n[1], kind = n[0], begin = () => { cur = n; prepLand(landOf(n)); music(false); $("top").hidden = false; stars(); wipe(); }; begin(); curStep = k = k || 0;
  const fin = once(() => { if (cur !== n) return; db.done[n] = (db.done[n] || 0) + 1; db.step[n] = 0; db.save(); result(n); });
  if (kind === "S") { const st = toneSteps(i); k = Math.min(k, st.length - 1); const go = q => { begin(); curStep = q; T.screen = "tone"; dots(st.length, q); db.step[n] = q; db.save(); redraw = () => go(q); st[q](once(() => { if (cur !== n) return; q + 1 < st.length ? go(q + 1) : fin(); })); }; return go(k); }
  T.screen = kind === "T" ? "train" : "story"; dots(1, 0); redraw = () => special(n); kind === "B" ? story(i, fin) : LANDS[i].game === "pot" ? potGame(i, fin) : train(i, fin); }
const open = n => { if (!isOpen(n)) return home(); return isEgg(n) ? lesson(n, clamp(db.step[n] || 0, 0, NSTEP - 1)) : special(n, db.step[n]); };
const nextNode = n => NODES[NODES.indexOf(n) + 1], isOpen = n => (KID === "tester" && Q.get("free") === "1") || !!db.done[n] || NODES.indexOf(n) <= frontier(), frontier = () => { const i = NODES.findIndex(n => !db.done[n]); return i < 0 ? NODES.length : i; };
const nodePic = n => isEgg(n) ? eggOf(n) : n[0] === "T" ? LANDS[+n[1]].game === "pot" ? "potb" : "engine" : n[0] === "S" ? "note" : "storybook";
const nodeInfo = n => isEgg(n) ? {z: "下ㄒㄧㄚˋ 一ㄧˋ 顆ㄎㄜ 蛋ㄉㄢˋ", e: "Next egg", say: "點下面孵下一顆蛋!", call: "點一下亮亮的蛋!"} : n[0] === "S" ? {z: "玩ㄨㄢˊ 聲ㄕㄥ 調ㄉㄧㄠˋ", e: "Tone hills", say: "點下面,去滑音樂山坡!", call: "音樂山坡來了!點一下!"} : n[0] === "B" ? {z: "聽ㄊㄧㄥ 故ㄍㄨˋ 事ㄕˋ", e: "Story time", say: "點下面聽故事!", call: "說故事時間到了!點一下故事書!"} : LANDS[+n[1]].game === "pot" ? {z: "煮ㄓㄨˇ 魔ㄇㄛˊ 法ㄈㄚˇ 湯ㄊㄤ", e: "Magic soup", say: "點下面,去煮魔法湯!", call: "點一下鍋子,煮魔法湯!"} : {z: "坐ㄗㄨㄛˋ 火ㄏㄨㄛˇ 車ㄔㄜ", e: "Train", say: "點下面搭火車!", call: "火車來了!我們去坐火車!"};
function result(n) {
  wipe(); cur = null; T.screen = "result"; redraw = () => result(n); scenery(LANDS[landOf(n)].bg); $("dots").innerHTML = ""; const isT = !isEgg(n), nx = nextNode(n), land = W > H;
  const D = Math.min(land ? W * .23 : W * .44, H * (land ? .43 : .25), 220), X = land ? W * .73 : W / 2, w = Math.min(land ? W * .45 : W * .88, 480);
  const d = add("pop idle result-dino", isT ? im(nodePic(n)) : im(dino(n)), land ? W * .23 : W / 2, land ? H * .52 : H * .28, D); d.style.zIndex = 7;
  const label = !isT ? add("card result-symbol", sym(n,"#e8432e",13),d._x+D*.32,d._y+D*.30,D*.23) : null;
  if (label) {label.style.pointerEvents="none";label.style.zIndex=8;}
  if (!isT) {
    const maxX = land ? W*.49-D*.45 : W-D*.46, minX=D*.46, minY=48+D*.40, maxY=Math.max(minY,(land?H-10:H*.49)-D*.42);
    const moveDino=(x,y)=>{const nx=clamp(x,minX,Math.max(minX,maxX)),ny=clamp(y,minY,maxY);if(Math.abs(nx-d._x)>3)d.firstElementChild.style.scale=nx>d._x?"-1 1":"1 1";at(d,nx,ny);at(label,nx+D*.32,ny+D*.30);};
    let origin=null,travel=0,previous=null;
    sceneGesture({start(ev){if(ev.target.closest?.("button,.result-tip"))return false;const p=pt(ev);if(p[0]<0||p[0]>(land?W*.49:W)||p[1]<45||p[1]>(land?H-5:H*.49))return false;origin=previous=p;travel=0;d.classList.add("walking");moveDino(...p);},move(ev){if(!origin)return;const p=pt(ev);travel+=Math.hypot(p[0]-previous[0],p[1]-previous[1]);previous=p;moveDino(...p);},end(ev){if(!origin)return;origin=previous=null;d.classList.remove("walking");if(ev.type==="pointerup"&&travel<8){anim(d,"hop");if(!audioJob)playSym(n);}}});
    moveDino(d._x,d._y);
  } else d.onpointerdown=()=>{anim(d,"hop");KAKit.sfx("win");};
  cap(isT?"洛ㄌㄨㄛˋ 明ㄇㄧㄥˊ 好ㄏㄠˇ 棒ㄅㄤˋ":"恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 寶ㄅㄠˇ 寶˙ㄅㄠ 出ㄔㄨ 來ㄌㄞˊ 了˙ㄌㄜ",isT?"Great job, Milo!":"Move your baby dinosaur!"); bits(d._x,d._y,32,PARTY,Math.min(W,H)*.45); KAKit.sfx("win");
  const tip = isT ? null : SYM[n].tip;
  if(tip){const c=add("card result-tip",`<div class="result-tip-inner"><img src="art/${tip[0]}.webp"><div>${bi("在ㄗㄞˋ 家ㄐㄧㄚ 找ㄓㄠˇ 一ㄧˋ 找ㄓㄠˇ","Find it at home: "+WORDS[tip[0]][1])}</div></div>`, X,land?H*.36:H*.62,w, Math.min(78,H*.19)); c.onpointerdown=()=>{anim(c,"hop");if(!audioJob)talk({w:tip[0]},{speech:tip[1]});};}
  const b=document.createElement("button");b.className="go a result-next";const N=nx?nodeInfo(nx):{z:"回ㄏㄨㄟˊ 家ㄐㄧㄚ",e:"Home",say:"點下面回家!"};
  b.innerHTML=(nx?`<img src="art/${nodePic(nx)}.webp" alt="">`:"")+`<span>${bi(N.z,N.e+" ▶")}</span>`;
  b.setAttribute("aria-label",N.z.replace(/[ㄅ-ㄩˊˇˋ˙ ]/g,"")+" "+N.e);
  at(b,X,land?H*.78:H*.84);b.onclick=()=>nx?open(nx):home();stage.appendChild(b);if(!matchMedia("(prefers-reduced-motion:reduce)").matches)b.classList.add("glow");
  const nextLine=N.say;
  const resultPrompt=()=>talk({speech:(isT?"好棒！":"恐龍寶寶出來了！拖著牠走一走！")+nextLine});
  earFn=resultPrompt;ask(resultPrompt,()=>[[b._x,b._y-12],[b._x,b._y],[b._x,b._y]]);T.solve=()=>b.click();
}

/* ---------- map ---------- */
// one page per land; it opens on the land where he is now
function home(pg) {
  const f = frontier(), here = f < NODES.length ? landOf(NODES[f]) : LANDS.length - 1; pg = typeof pg === "number" ? pg : here; const L = LANDS[pg], N = LN[pg], q = NODES[f]; prepLand(pg); prepLand(here + 1);
  cur = null; $("top").hidden = false; stars(); wipe(); dots(LANDS.length, pg); T.screen = "home"; T.solve = null; redraw = () => home(pg); scenery(L.bg); music(true);
  const land = W > H, c = land ? Math.ceil(N.length / 2) : 3, r = Math.ceil(N.length / c), top = land && H < 430 ? 30 : 62, foot = land ? 4 : 66, side = land ? 64 : 0, cw = (W - side * 2) / c, rh = (H - top - foot) / r, Z = Math.min(cw * .84, rh * .84, 170), P = N.map((_, i) => { const row = i / c | 0, k = i % c, col = row % 2 ? c - 1 - k : k; return [side + cw * (col + .5), top + rh * (row + .5) + (k % 2 ? rh * .05 : -rh * .03)]; });
  const title = cap(L.zh, L.en); if (["night", "sea"].includes(L.bg) && L.bg === "night") title.style.color = "#fff";
  const sv = document.createElementNS(NS, "svg"), line = P.map(p => [p[0], p[1] + Z * .32]).join(" "); sv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; sv.innerHTML = `<polyline points="${line}" fill="none" stroke="#f2dca8" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${line}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>`; stage.appendChild(sv);
  N.forEach((n, i) => { const [x, y] = P[i], egg = isEgg(n), did = db.done[n], ok = isOpen(n), e = add(did && egg ? "idle" : "", !egg ? im(nodePic(n)) + (did ? `<img src="art/star.webp" alt="" style="position:absolute;right:-6%;top:-6%;width:36%;height:36%">` : "") : did ? im(dino(n)) : im(eggOf(n)) + `<div style="position:absolute;left:33%;top:38%;width:34%;height:34%">${sym(n, "#fff", 15)}</div>`, x, y, egg ? Z : Z * .86); if (!ok) e.style.filter = "saturate(.35) brightness(.88)"; if (n === q) e.classList.add("glow");
    if (did && egg) { e.firstChild.style.animationDelay = -i * .37 + "s"; const t = add("card", sym(n, "#e8432e", 14), x + Z * .34, y + Z * .3, Z * .34); t.style.pointerEvents = "none"; t.style.zIndex = 6;
      let mv = 0; drag(e, {start() { mv = 0; t.hidden = true; }, move() { mv++; }, end() { t.hidden = false; goHome(e, x, y); if (mv < 4) { anim(e, "hop"); const o = stage.querySelector(".again"); if (o) o.remove(); const b = document.createElement("button"); b.className = "a rb again"; b.style.zIndex = 21; b.setAttribute("aria-label", "再玩一次 Play again"); b.innerHTML = `<svg viewBox="0 0 24 24" fill="#37b24d"><path d="M7 4v16l13-8z"/></svg>`; at(b, x - Z * .3, y + Z * .3); b.onclick = () => lesson(n, 0); stage.appendChild(b); } playSym(n); }}); }
    else e.onclick = () => { if (ok) { KAKit.sfx("pop"); open(n); } else if (here !== pg) home(here); else { anim(e, "wob"); if (!audioJob) talk("先玩亮亮的這個!", ...(SYM[q] ? [{s: q}] : [])); } }; });
  const arrow = (d, x, label) => { const b = document.createElement("button"); b.className = "a rb arrow"; b.style.zIndex = 22; b.setAttribute("aria-label", label); b.innerHTML = `<svg viewBox="0 0 24 24" fill="#ff7a1a"><path d="${d < 0 ? "M17 3v18L4 12z" : "M7 3v18l13-9z"}"/></svg>`; at(b, x, land ? H * .55 : H - 34); b.onclick = () => { KAKit.sfx("tap"); home(pg + d); }; stage.appendChild(b); if ((here - pg) * d > 0) b.classList.add("glow"); return b; };
  const back = pg > 0 && arrow(-1, land ? 34 : 40, "上一站 Back"), fwd = pg < LANDS.length - 1 && arrow(1, W - (land ? 34 : 40), "下一站 Next land"), i = N.indexOf(q);
  ask(() => !q ? talk("恐龍寶寶全部都出來了!好棒!") : i < 0 ? talk({speech: L.zh.split(" ").map(t => t[0]).join("") + "!"}) : talk(nodeInfo(q).call, ...(SYM[q] ? [{s: q}] : [])), () => { const p = i >= 0 ? P[i] : !q ? null : here > pg ? [fwd._x, fwd._y] : [back._x, back._y]; return p && [[p[0], p[1] + 16], p, p]; });
}

/* ---------- start and opening ---------- */
function start() {
  cur = null; $("top").hidden = true; wipe(); T.screen = "start"; redraw = start; scenery("grass"); const land = W > H, u = Math.min(W, H);
  const t = add("", `<div style="font-size:${land ? clamp(u * .15, 40, 92) : clamp(W * .135, 40, 92)}px;color:#fff;-webkit-text-stroke:10px #23507a;paint-order:stroke fill;white-space:nowrap">恐龍注音蛋</div><div style="font-size:22px;color:#23304a;text-align:center;margin-top:4px">Dino Zhuyin Eggs</div>`, W / 2, H * .15);
  const Z = land ? Math.min(H * .42, 300) : Math.min(W * .42, 260), cy = land ? H * .52 : H * .44; add("idle", im("d0"), W * (land ? .32 : .3), cy, Z); add("call", im("e4") + `<div style="position:absolute;left:33%;top:38%;width:34%;height:34%">${sym("ㄅ", "#fff", 15)}</div>`, W * (land ? .52 : .7), cy + Z * .1, Z * .8); if (land) add("idle", im("d1"), W * .7, cy, Z);
  const b = document.createElement("button"); b.className = "go a"; b.style.whiteSpace = "nowrap"; b.innerHTML = bi("點ㄉㄧㄢˇ 我ㄨㄛˇ 開ㄎㄞ 始ㄕˇ", "▶ Tap to start"); at(b, W / 2, land ? H * .82 - (H < 430 ? 14 : 0) : H * .68); b.onclick = () => { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} KAKit.ac(); $("kaVer").style.display = "none"; intro(); }; stage.appendChild(b);
  const row = document.createElement("div"); row.style.cssText = `position:absolute;right:8px;${land ? "top:8px;flex-direction:column;align-items:flex-end" : `left:0;right:0;top:${H * .775}px;justify-content:center`};display:flex;gap:5px`; stage.appendChild(row);
  [["聽ㄊㄧㄥ", " Listen", () => { KAKit.ac(); $("kaVer").style.display = "none"; listenPage(0); }], ["聲ㄕㄥ 音ㄧㄣ", " Voice", () => KAVoice.picker()], [KAKit.muted() ? "開ㄎㄞ 聲ㄕㄥ 音ㄧㄣ" : "靜ㄐㄧㄥˋ 音ㄧㄣ", KAKit.muted() ? " Unmute" : " Mute", () => { KAKit.muted(!KAKit.muted()); start(); }], ["清ㄑㄧㄥ 除ㄔㄨˊ", " Reset", () => KAKit.resetGate({kids: ["milo"], onReset() { ["milo", "tester"].forEach(k => { try { localStorage.removeItem("dino-zhuyin-v1-" + k); } catch (e) {} }); VO.clear().then(() => location.reload()); }})]].forEach(([z, e, f]) => { const q = document.createElement("button"); q.className = "sm"; q.innerHTML = bi(z, e); q.onclick = f; row.appendChild(q); });
  const cr = document.createElement("div"); cr.style.cssText = `position:absolute;right:8px;bottom:4px;font-size:10px;line-height:1.25;font-weight:600;opacity:.75;text-align:right;max-width:${land ? "30%" : "48%"}`; cr.id = "credit"; cr.innerHTML = CREDIT; stage.appendChild(cr); T.solve = () => b.click();
}
const CREDIT = "Symbol sounds: 教育部《國語注音符號手冊》(CC BY 4.0). Words: Audio-CMN, Chen Wang, Yue Tan, Nicolas Vion, Hugo Lopez (CC BY-SA 4.0). Strokes: 教育部. Art: Microsoft Fluent Emoji (MIT).";
function intro() {
  wipe();T.screen="intro";scenery("grass");music(false);redraw=intro;
  const land=W>H,Z=Math.min(W*.35,H*.43,240), gy=H*.44, bottom=H-42;
  cap("拖ㄊㄨㄛ 著˙ㄓㄜ 恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 走ㄗㄡˇ", "Move the dinosaur, then tap the egg");
  ORDER.slice(0,6).forEach((s,i)=>{const x=W*(i+.5)/6,y=gy-Z*.16+(i%2?Z*.10:0);const e=add("over",im("e"+i)+sym(s,"#fff",15),x,y,Math.min(Z*.42,W*.148));e.style.pointerEvents="none";});
  const d=add("intro-dino",im("d0"),W*.5,Math.min(land?H*.56:H*.63,H-86-Z*.42),Z);d.style.zIndex=7;
  const minX=Z*.44,maxX=W-Z*.44,minY=Math.max(52,Z*.43),maxY=Math.max(minY,H-86-Z*.42);
  const walk=(x,y)=>{const nx=clamp(x,minX,maxX),ny=clamp(y,minY,maxY);if(Math.abs(nx-d._x)>3)d.firstElementChild.style.scale=nx<d._x?"-1 1":"1 1";at(d,nx,ny);};
  sceneGesture({start(ev){if(ev.target.closest?.("button"))return false;const p=pt(ev);if(p[1]<45||p[1]>H-64)return false;walk(...p);},move(ev){walk(...pt(ev));},end(){}});
  const next=document.createElement("button");next.className="go a intro-next";next.innerHTML=im("e0")+`<span>${bi("去ㄑㄩˋ 孵ㄈㄨ 蛋ㄉㄢˋ", "Find eggs ▶")}</span>`;next.setAttribute("aria-label","去孵蛋 Find eggs");at(next,W/2,bottom);stage.appendChild(next);
  const hear=document.createElement("button");hear.className="rb a intro-hear";hear.innerHTML=$("bEar").innerHTML;hear.setAttribute("aria-label","再聽一次 Hear again");at(hear,33,bottom);stage.appendChild(hear);
  const epoch=sceneEpoch;let leaving=false;
  const prompt=()=>talk({speech:"拖著恐龍走！點下面的蛋去孵蛋！"});
  // Explicit navigation never waits for the speech watchdog. home() wipes/cancels the old audio before its own prompt.
  const go=()=>{if(leaving||epoch!==sceneEpoch||T.screen!=="intro")return;leaving=true;next.disabled=true;KAKit.ac();home();};
  hear.onclick=()=>{if(!leaving){KAKit.ac();prompt();}};next.onclick=go;ask(prompt,()=>[[W/2,bottom-20],[W/2,bottom],[W/2,bottom]]);T.solve=go;
}

$("bHome").onclick = () => { KAKit.sfx("tap"); if (T.screen === "home" || T.screen === "listen") start(); else home(); };
$("bEar").onclick = () => { KAKit.ac(); if (earFn) earFn(); else if (replayFn) { replayFn(); arm(6000); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) { if (replayFn) hush(); } else if (replayFn && !audioJob) { KAKit.ac(); replayFn(); } });
let rz; addEventListener("resize", () => { box0 = stage.getBoundingClientRect(); clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(stage.clientWidth - W) + Math.abs(stage.clientHeight - H) > 12 && redraw) redraw(); turn(); }, 250); });
const turn = () => { let seen = 0; try { seen = sessionStorage.getItem("dz-turn"); } catch (e) {} $("turn").classList.toggle("ok", !seen); if (matchMedia("(orientation:landscape) and (max-height:430px)").matches) setTimeout(() => { $("turn").classList.remove("ok"); try { sessionStorage.setItem("dz-turn", 1); } catch (e) {} }, 4000); };

/* ---------- playtest hook ---------- */
const fake = (e, to) => { const r = stage.getBoundingClientRect(), ev = (t, x, y) => e.dispatchEvent(new PointerEvent(t, {bubbles: true, pointerId: 9, clientX: x + r.left, clientY: y + r.top})); ev("pointerdown", e._x, e._y); ev("pointermove", to[0], to[1]); ev("pointerup", to[0], to[1]); };
const T = window.__test = {screen: "", solve: null, state: () => ({screen: T.screen, cur, step: curStep, round: T.round, stars: db.stars, done: Object.keys(db.done)}), hint: () => askHand && askHand(), plan: s => plan(s).map(p => p[0]), nodes: NODES, go: (s, k) => isEgg(s) ? lesson(s, clamp(k || 0, 0, NSTEP - 1)) : special(s, k), home, result, start, db};
["d0", "d1", "basket", "volcano", "cookie", "engine", "car", "hand", "broom", "bone", "rock", "star", "parrot", "robot", "monkey", "bear", "alien", "mic", "torch", "hook", "tfish", "blowfish", "potb", "spoon", "note", "storybook", "cloud", ...FRIENDS].forEach(prep);
start(); turn();
{ const n = NODES[frontier()], i = n ? landOf(n) : 0; prepLand(i).then(() => prepLand(i + 1)); }
