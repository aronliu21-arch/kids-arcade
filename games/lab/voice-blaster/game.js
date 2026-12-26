/* Voice Blaster: ten mazes. Read the word on each monster out loud (or tap what you hear) and the megaphone fires.
   Parts: helpers · level table · world (raycaster) · mazes · signs · questions · the tour of a level · drawing · sound · screens · test hook.
   Other files: data.js (words), ear.js (speech recognition), rig.js (moving monsters), show.js (announcer, sound effects, celebrations). */
"use strict";
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// "聲ㄕㄥ音ㄧㄣ" -> characters with zhuyin on the right. ㄧ is drawn as 一 so it lies flat in every font, as in textbooks.
const col = z => { const n = z[0] === "˙", t = (z.match(/[ˊˇˋ]/) || [""])[0], b = z.replace(/[˙ˊˇˋ]/g, ""); return `<span class="zy"><span class="zv">${n ? "<b>˙</b>" : ""}${[...b].map(c => `<b>${c === "ㄧ" ? "一" : c}</b>`).join("")}</span>${t ? `<i>${t}</i>` : ""}</span>`; };
const zh = s => s.replace(/([\u4e00-\u9fff])([˙\u3105-\u3129]+[ˊˇˋ]?)/g, (m, c, z) => `<span class="zc">${c}${col(z)}</span>`);
const bi = (z, e) => zh(z) + `<span class="en">${e}</span>`;
const wordZ = w => { const z = w[1].split(" "); return zh([...w[0]].map((c, i) => c + z[i]).join("")); };


const wordOf = it => it[4] ? `<span class="zc">${it[0] === "ㄧ" ? "一" : it[0]}</span>` : wordZ(it);

/* ---------- saved data ---------- */
const URLKID = (new URLSearchParams(location.search).get("kid") || "").toLowerCase(), FIXED = URLKID === "nora" || URLKID === "lucas";
const db = KAKit.store("voice-blaster", {kid: "lucas", mode: "", lv: 0}); let kid = FIXED ? URLKID : db.kid === "nora" ? "nora" : "lucas";
// per kid: settings.v2 = {st: {"0:say": stars}, tr: [treasure numbers found]}
const KD = () => { const k = KAKit.kidData(db, kid); k.settings.v2 = k.settings.v2 || {st: {}, tr: []}; return k; }, V2 = () => KD().settings.v2;
// Both kids know all of zhuyin and early characters. Lucas gets more time and a hint; Nora gets closer look-alikes.
const TUNE = {nora: {slow: 1, hint: false, near: 2}, lucas: {slow: 1.6, hint: true, near: 1}};
const NAME = {nora: "Nora", lucas: "Lucas"}, BADGE = {nora: "#7048e8", lucas: "#f76707"};
if (!db.mode) db.mode = Ear.can || Sym.can ? "say" : "tap";
const mode = () => db.mode === "say" ? "say" : "tap";
// Never silently substitute tapping for the selected mode. Single symbols use the on-device ear; words use browser SR.
const isSym = L => LEVELS[L].show === "sym", canSpeak = L => isSym(L) ? Sym.can : Ear.can;
const deaf = () => { Ear.stop(); Sym.stop(); };

/* ---------- the ten levels: monsters, boss, how many timer monsters, boss rounds x words at once, seconds per word ---------- */
const PLAN = [
  {boss: "tree",   foes: ["slime", "bat", "ghost", "minion"],            timed: 0, rounds: [1, 1, 2],    sec: 7},
  {boss: "crab",   foes: ["snail", "frog", "slime", "bomber"],           timed: 2, rounds: [1, 2, 2],    sec: 6.5},
  {boss: "ice",    foes: ["ghost", "fox", "phoenix", "knight"],          timed: 2, rounds: [2, 2, 2],    sec: 6},
  {boss: "train",  foes: ["robot", "bomber", "spider", "minion"],        timed: 2, rounds: [2, 2, 2],    sec: 7},
  {boss: "pirate", foes: ["frog", "moth", "healer", "snail"],            timed: 3, rounds: [2, 2, 3],    sec: 7.5},
  {boss: "crab",   foes: ["snail", "frog", "robot", "bomber", "ghost"],  timed: 3, rounds: [2, 3, 3],    sec: 7},
  {boss: "knight", foes: ["bat", "knight", "healer", "spider"],          timed: 3, rounds: [2, 3, 3],    sec: 6},
  {boss: "star",   foes: ["fox", "moth", "ghost", "phoenix"],            timed: 4, rounds: [3, 3, 3],    sec: 7},
  {boss: "king",   foes: ["robot", "bomber", "spider", "knight", "fox"], timed: 4, rounds: [3, 3, 3],    sec: 6.5},
  {boss: "ogre",   foes: ["bomber", "knight", "phoenix", "spider", "minion"], timed: 5, rounds: [3, 3, 3, 3], sec: 8}];
PLAN[5].boss = "sky";
const FIGHTS = 7, CHESTS = 3, SPARE = ["slime", "bat", "ghost", "minion", "healer", "bomber", "knight", "snail", "spider", "frog", "moth", "robot", "fox", "phoenix"];
const IMG = {}, loading = {};
const load = n => loading[n] || (loading[n] = new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `art/${n}.webp`; IMG[n] = i; }));
const gunArt = i => i ? "g" + i : "mega", loadGuns = () => GUNS.forEach((_, i) => { load(gunArt(i)); if (i) load("a" + i); });
const loadLevel = L => Promise.all([`t${L}-floor`, `t${L}-wall`, `t${L}-sky`, "mega", "chest0", "chest1", "chest2", "tr13", "m-ghost", "f-nora", "f-lucas", "b-" + PLAN[L].boss, ...(L === 9 ? ["b-ogre2"] : []), ...SPARE.map(f => "m-" + f), ...[0, 1, 2].map(k => "tr" + (L * 3 + k))].map(load)).then(() => { if (!TEX[L]) TEX[L] = {floor: tex(IMG[`t${L}-floor`]), wall: tex(IMG[`t${L}-wall`], L % 4)}; });

/* ---------- world: a grid maze seen from inside ---------- */
const cv = $("view"), cx = cv.getContext("2d"), low = document.createElement("canvas"), lx = low.getContext("2d");
let W = 0, H = 0, PH = 0, D = 1, fine = 2, slow = 0, RW = 0, RH = 0, buf = null, px32 = null;
function size() {
  D = Math.min(fine, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
  PH = H - ($("bar").hidden ? 0 : $("bar").offsetHeight); const s = Math.min(1, 420 / Math.max(W, PH)); RW = Math.round(W * s); RH = Math.round(PH * s); low.width = RW; low.height = RH; buf = lx.createImageData(RW, RH); px32 = new Uint32Array(buf.data.buffer);
}
addEventListener("resize", size);
const TEX = [];
function tex(im, brick) { // 128x128 pixels, optionally with stone-block lines
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); try { g.drawImage(im, 0, 0, 128, 128); } catch (e) { g.fillStyle = "#777"; g.fillRect(0, 0, 128, 128); }
  if (brick === undefined) return new Uint32Array(g.getImageData(0, 0, 128, 128).data.buffer);
  const [bw, bh] = [[64, 32], [64, 64], [32, 32], [128, 43]][brick]; // four stone patterns
  for (let r = 0; r * bh < 128; r++) for (let k = -1; k * bw < 128; k++) { const x = k * bw + (r % 2) * bw / 2, y = r * bh; g.fillStyle = "#ffffff30"; g.fillRect(x + 2, y + 2, bw - 4, 4); g.fillRect(x + 2, y + 2, 4, bh - 4); g.fillStyle = "#00000058"; g.fillRect(x + 2, y + bh - 5, bw - 4, 4); g.fillRect(x + bw - 5, y + 2, 4, bh - 3); g.fillStyle = "#000000a0"; g.fillRect(x, y, bw, 2); g.fillRect(x, y, 2, bh); }
  return new Uint32Array(g.getImageData(0, 0, 128, 128).data.buffer);
}
let map = [], seenMap = [], MW = 0, MH = 0, theme = 0, cam = {x: 0, y: 0, a: 0, bob: 0}, plan = null;

/* ---------- mazes: a seeded random path that never crosses itself, with three dead ends that hold treasure ---------- */
const LEG = 6, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const SHAPE = [[4, 3], [3, 4], [4, 4], [5, 3], [3, 5], [4, 4], [5, 4], [4, 5], [5, 4], [5, 5]];
function maze(L) {
  let s = 77 + L * 131; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, [gw, gh] = SHAPE[L], legs = FIGHTS + 1; let best = null;
  for (let tryN = 0; tryN < 20000 && !best; tryN++) {
    let x = rnd() * gw | 0, y = rnd() * gh | 0; const used = {[x + "," + y]: 1}, path = [[x, y]], dirs = [];
    for (let i = 0; i < legs; i++) { const o = [0, 1, 2, 3].filter(d => { const a = x + DIR[d][0], b = y + DIR[d][1]; return a >= 0 && b >= 0 && a < gw && b < gh && !used[a + "," + b]; }); if (!o.length) break; const d = o[rnd() * o.length | 0]; x += DIR[d][0]; y += DIR[d][1]; used[x + "," + y] = 1; path.push([x, y]); dirs.push(d); }
    if (dirs.length < legs) continue; const forks = {}, taken = {...used};
    for (let i = 1; i < legs; i++) { const back = (dirs[i - 1] + 2) % 4, turn = dirs[i] !== dirs[i - 1]; if (!turn) continue; const d = (dirs[i] + 2) % 4, a = path[i][0] + DIR[d][0], b = path[i][1] + DIR[d][1]; if (d === back || a < 0 || b < 0 || a >= gw || b >= gh || taken[a + "," + b]) continue; taken[a + "," + b] = 1; forks[i] = d; }
    const k = Object.keys(forks); if (k.length < CHESTS) continue; while (k.length > CHESTS) delete forks[k.splice(rnd() * k.length | 0, 1)[0]]; best = {path, dirs, forks};
  }
  const N = best.path.map(p => ({x: p[0] * LEG + 3.5, y: p[1] * LEG + 3.5})); MW = gw * LEG + 3; MH = gh * LEG + 3; map = new Uint8Array(MW * MH).fill(1); seenMap = new Uint8Array(MW * MH);
  const dig = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = (x | 0) + i, b = (y | 0) + j; if (a > 0 && b > 0 && a < MW - 1 && b < MH - 1) map[b * MW + a] = 0; } };
  best.dirs.forEach((d, i) => { for (let k = 0; k <= LEG; k++) dig(N[i].x + DIR[d][0] * k, N[i].y + DIR[d][1] * k); }); for (const i in best.forks) for (let k = 0; k <= LEG - 1; k++) dig(N[i].x + DIR[best.forks[i]][0] * k, N[i].y + DIR[best.forks[i]][1] * k);
  plan = {N, dirs: best.dirs, forks: best.forks}; cam = {x: N[0].x, y: N[0].y, a: best.dirs[0] * Math.PI / 2, bob: 0};
}
const focal = () => Math.min(W * 1.15, PH * 1.05);
function world() {
  const T = TEX[theme]; if (!T || !map.length) return; const f = focal() * RW / W, hz = Math.round(RH * .46 + cam.bob * RH * .012), ca = Math.cos(cam.a), sa = Math.sin(cam.a), wall = T.wall, flo = T.floor;
  px32.fill(0);
  for (let y = Math.max(0, hz + 1); y < RH; y++) { // floor
    const d = f * .5 / (y - hz), sh = clamp(1.15 - d * .06, .4, 1) * 256 | 0, x0 = -RW / 2 / f * d; let wx = cam.x + ca * d - sa * x0, wy = cam.y + sa * d + ca * x0; const dx = -sa * d / f, dy = ca * d / f; let o = y * RW;
    for (let x = 0; x < RW; x++, wx += dx, wy += dy) { const c = flo[((wy * 64 & 127) << 7) | (wx * 64 & 127)]; px32[o++] = 0xff000000 | (((c & 0xff00ff) * sh >> 8) & 0xff00ff) | (((c & 0xff00) * sh >> 8) & 0xff00); }
  }
  for (let x = 0; x < RW; x++) { // walls
    const k = (x - RW / 2) / f, rx = ca - sa * k, ry = sa + ca * k; let mx = cam.x | 0, my = cam.y | 0; const ax = Math.abs(1 / rx), ay = Math.abs(1 / ry), sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1; let tx = (rx < 0 ? cam.x - mx : mx + 1 - cam.x) * ax, ty = (ry < 0 ? cam.y - my : my + 1 - cam.y) * ay, side = 0, n = 0;
    while (n++ < 90) { if (tx < ty) { tx += ax; mx += sx; side = 0; } else { ty += ay; my += sy; side = 1; } if (mx < 0 || my < 0 || mx >= MW || my >= MH || map[my * MW + mx]) break; }
    const d = Math.max(.05, side ? ty - ay : tx - ax), u = ((side ? cam.x + rx * d : cam.y + ry * d) * 128 & 127), h = f / d, top = hz - h * .62, end = hz + h * .5, sh = clamp((side ? .82 : 1.08) - d * .055, .3, 1.05) * 256 | 0, st = 144 / (end - top), a = Math.max(0, Math.ceil(top)), b = Math.min(RH, Math.ceil(end)); let v = (a - top) * st, o = a * RW + x;
    for (let y = a; y < b; y++, o += RW, v += st) { const c = wall[((v & 127) << 7) | u]; px32[o] = 0xff000000 | (Math.min(255, (c & 255) * sh >> 8)) | (Math.min(255, (c >> 8 & 255) * sh >> 8) << 8) | (Math.min(255, (c >> 16 & 255) * sh >> 8) << 16); }
  }
  lx.putImageData(buf, 0, 0);
  const s = IMG[`t${theme}-sky`], sh = PH * .56, sw = s && s.height ? Math.max(W * 1.02, sh * s.width / s.height) : W, off = ((cam.a / (Math.PI / 2)) * sw * .5 % (sw * 2) + sw * 2) % (sw * 2);
  cx.fillStyle = "#222"; cx.fillRect(0, 0, W, PH);
  for (let i = 0; i < 4; i++) { const x = i * sw - off; if (x > W || x < -sw || !s || !s.width) continue; cx.save(); cx.translate(x + (i % 2 ? sw : 0), 0); cx.scale(i % 2 ? -1 : 1, 1); cx.drawImage(s, 0, 0, sw + 1, sh); cx.restore(); } // every other copy is mirrored so the edges meet
  cx.imageSmoothingEnabled = true; cx.drawImage(low, 0, 0, W, PH);
}

/* ---------- signs ---------- */
const FONT = '"PingFang TC","Noto Sans TC","Noto Sans CJK TC","Heiti TC",sans-serif';
function zySize(z, f) { const s = z.split(" "), rows = Math.max(...s.map(y => y.replace(/[˙ˊˇˋ]/g, "").length + (y[0] === "˙" ? .6 : 0))); return {w: s.length * f * 1.55, h: rows * f * 1.06}; }
function drawZy(z, x, y, f) { // centred on x, y
  const s = z.split(" "), cw = f * 1.55; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `800 ${f}px ${FONT}`;
  s.forEach((q, i) => { const n = q[0] === "˙", t = (q.match(/[ˊˇˋ]/) || [""])[0], b = [...q.replace(/[˙ˊˇˋ]/g, "")], h = f * 1.06, X = x + (i - (s.length - 1) / 2) * cw - f * .16; let Y = y - (b.length - 1) * h / 2;
    if (n) { cx.beginPath(); cx.arc(X, Y - f * .72, f * .1, 0, 7); cx.fill(); }
    b.forEach(c => { cx.fillText(c === "ㄧ" ? "一" : c, X, Y); Y += h; }); if (t) { const a = X + f * .52, b = Y - h * 1.42, u = f * .3; cx.beginPath(); if (t === "ˊ") { cx.moveTo(a, b + u); cx.lineTo(a + u, b); } else if (t === "ˋ") { cx.moveTo(a, b); cx.lineTo(a + u, b + u); } else { cx.moveTo(a, b); cx.lineTo(a + u * .6, b + u * .9); cx.lineTo(a + u * 1.2, b); } cx.lineWidth = Math.max(2, f * .11); cx.lineCap = cx.lineJoin = "round"; cx.strokeStyle = "#111"; cx.stroke(); } });
}
function box(x, y, w, h, c, line) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, 14) : cx.rect(x, y, w, h); cx.fillStyle = c; cx.fill(); cx.lineWidth = 4; cx.strokeStyle = line; cx.stroke(); }
// A sign holds zhuyin or characters. Returns its rectangle.
function sign(text, isZy, x, bottom, f, maxW, c, line, zy) {
  let s = isZy ? zySize(text, f) : {w: text.length * f * 1.08, h: f * 1.1}; const zf = f * .3; if (!isZy && zy) s.w = text.length * (f + zf * 1.9);
  if (s.w + 22 > maxW) return sign(text, isZy, x, bottom, f * (maxW - 22) / (s.w) * .99, maxW + 1, c, line, zy);
  const w = s.w + 20, h = s.h + 14, X = clamp(x - w / 2, 4, W - w - 4), Y = Math.max(24, bottom - h); box(X, Y, w, h, c, line); cx.fillStyle = "#111"; const mx = X + w / 2, my = Y + h / 2 + 1;
  if (isZy) drawZy(text, mx, my, f); else { const st = zy ? f + zf * 1.9 : f * 1.08, z = zy && zy.split(" "); [...text].forEach((ch, i) => { const q = mx + (i - (text.length - 1) / 2) * st - (zy ? zf * .95 : 0); cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `800 ${f}px ${FONT}`; cx.fillText(ch, q, my); if (z) drawZy(z[i], q + f * .5 + zf * .85, my, zf); }); }
  return {x: X, y: Y, w, h};
}

/* ---------- questions ---------- */
let run = null, last = 0, fx = [], recoil = 0, shake = 0, tween = null;
const FAR = 5.2, NEAR = 1.6;
const show = () => LEVELS[run.L].show, form = it => show() === "zh" ? it[0] : it[1], isZy = () => show() !== "zh", short = it => it[0].length === 1, reads = it => [it[1]];
const live = (r, f) => (...a) => { if (run === r) return f(...a); }; // ignores anything that belongs to a level already left
const wait = ms => new Promise(y => { const r = run; setTimeout(live(r, y), ms); });
function msg(h, cls, f) { const m = $("msg"); m.className = cls || ""; m.innerHTML = h[0] === "<" && h.includes("<img") ? h : `<span>${h}</span>`; m.onclick = f || null; }
const micMsg = h => `<img src="art/mic.webp" alt=""><span>${h}</span>`;
/* Everything a kid learns from is a human recording: symbols art/s-*, words art/w-<character codes>. The device voice
   is only the fallback: it says the third tone as a falling tone, and on iPhone it can start late or never report its end. */
const CLIP = {}; let node = null;
async function clip(id) { if (CLIP[id]) return CLIP[id]; const a = KAKit.ac(); if (!a) return null; try { const b = await (await fetch(`art/${id}.mp3`)).arrayBuffer(); return CLIP[id] = await new Promise((y, n) => a.decodeAudioData(b, y, n)); } catch (e) { return null; } }
const sound = it => it[0] === "鱷魚" ? "w-9c77-9b5a-v25" : it[4] ? "s-" + it[4].clip : "w-" + [...it[0]].map(c => c.codePointAt(0).toString(16)).join("-");
let speakNo = 0;
function hush() { speakNo++; KAVoice.stop(); if (node) { try { node.onended = null; node.stop(); } catch (e) {} node = null; } }
function speak(items) { // says them one after another; resolves when done, or never if something newer spoke
  hush(); const me = speakNo; return items.reduce((p, it) => p.then(() => new Promise(async y => { if (me !== speakNo) return; let once = 0; const go = () => { if (!once++ && me === speakNo) setTimeout(y, items.length > 1 ? 180 : 0); };
    const b = await clip(sound(it)), a = await KAKit.acReady(); if (me !== speakNo) return; if (!b || !a) { setTimeout(go, 3500); return KAVoice.say(it[4] ? it[4].ex[0] : it[0], {rate: .72, onEnd: go}); }
    node = a.createBufferSource(); node.buffer = b; node.connect(a.destination); node.onended = go; setTimeout(go, b.duration * 1000 + 200); node.start(); })), Promise.resolve());
}
function log(it, given, ok, tryNo, tap) { const r = run; try { if (window.KA) KA.answer({q: (tap ? "Hear and find: " : "Read aloud: ") + form(it), qid: `vb2:${r.L + 1}:${it[0]}`, given, expected: it[0], correct: ok, tryNo, topic: `L${r.L + 1} ${LEVELS[r.L].en}`}); } catch (e) {} }

/* One question. kind: "mon" (one monster), "chest", "boss" (several words at once). Resolves {right, first} when it is over.
   q.signs = what is on screen: {it or text, ok, foe, done, out}. Two mistakes (wrong word, wrong tap or time up) and the answers are shown. */
function ask(kind, items, sec, pics, gold) {
  const r = run, q = r.q = {kind, items: items.map(it => ({it, done: false})), tryNo: 1, sec: sec && sec * (.45 + .55 * items.length) * TUNE[kid].slow, clock: 0, lock: true, hold: true, hint: false, pics, right: 0, gold, el: 0};
  q.tap = r.mode === "tap"; q.tapAt = 0; q.guessed = false;
  return new Promise(y => { q.end = y; deal(q); });
}
function deal(q) { // puts the signs up
  const r = run, want = q.items.filter(o => !o.done), boss = q.kind === "boss"; let list = want.map(o => ({o, text: form(o.it), ok: true}));
  if (q.tap) {
    const have = new Set(q.items.map(o => o.it[1])), other = mix(LEVELS[r.L].items.filter(x => !have.has(x[1]))).map(form), near = want.flatMap(o => mix(o.it[3]).slice(0, boss ? 1 : TUNE[kid].near)), n = boss ? Math.min(5, list.length + 2) - list.length : 2, bad = [];
    for (const t of near.concat(other)) if (bad.length < n && !bad.includes(t) && !list.some(s => s.text === t)) bad.push(t); list = mix(list.concat(bad.map(text => ({text, ok: false}))));
  }
  q.signs = list;
  if (!boss) { const p0 = q.pics[0], alt = q.kind === "chest" ? [p0, p0] : mix(SPARE.map(f => "m-" + f).filter(p => p !== p0)); let k = 0; r.foes = list.map((s, i) => s.foe = {pic: s.ok ? p0 : alt[k++], k: list.length === 1 ? 0 : i - 1, d: q.kind === "chest" ? 2.9 : 8.5, ph: Math.random() * 6, dead: 0, out: false, walk: 1, gold: q.gold}); }
  open(q);
}
// Starts a try, but only once the announcer is silent: the microphone must never hear the game itself.
function open(q) { const r = run; q.lock = q.hold = q.wait = true; if (!q.note) msg("…"); Show.quiet(q.tap ? 350 : 700).then(live(r, () => { if (r.q === q) ready(q); })); }
function ready(q) {
  const r = run; q.lock = q.wait = false; q.hold = true; q.clock = 0; $("say").hidden = !q.tap && !(TUNE[kid].hint && q.tryNo > 1);
  if (q.tap) { const n = q.items.filter(o => !o.done); msg(n.length > 1 ? zh("點ㄉㄧㄢˇ") + n.length + zh("個˙ㄍㄜ") + `<span class="en">Tap all ${n.length}</span>` : q.kind === "chest" ? bi("找ㄓㄠˇ對ㄉㄨㄟˋ的˙ㄉㄜ寶ㄅㄠˇ箱ㄒㄧㄤ", "Find the right chest") : bi("聽ㄊㄧㄥ，點ㄉㄧㄢˇ對ㄉㄨㄟˋ的˙ㄉㄜ", "Tap what you hear")); speak(n.map(o => o.it)).then(live(r, () => { if (r.q === q) { q.hold = false; q.tapAt = performance.now() + 200; } })); }
  else hear(q);
}
function hear(q) {
  const r = run, on = f => live(r, (...a) => { if (r.q === q && !q.lock) f(...a); }), left = q.items.filter(o => !o.done); if (!q.note) msg("…"); q.hold = true;
  const idle = () => msg(micMsg(q.note ? `「${q.note}」` + bi("再ㄗㄞˋ說ㄕㄨㄛ一ㄧˊ次ㄘˋ！", "I heard this. Say it again!") : left.length > 1 ? bi("全ㄑㄩㄢˊ部ㄅㄨˋ說ㄕㄨㄛ出ㄔㄨ來ㄌㄞˊ！", "Say them all!") : q.kind === "chest" ? bi("說ㄕㄨㄛ對ㄉㄨㄟˋ就ㄐㄧㄡˋ打ㄉㄚˇ開ㄎㄞ！", "Say it to open!") : bi("大ㄉㄚˋ聲ㄕㄥ說ㄕㄨㄛ！", "Say it out loud!")), "ear");
  const loose = left.length > 1 || q.kind === "boss", wants = left.map(o => reads(o.it)), listen = on_ => isSym(r.L) ? Sym.listen(wants.map(w => w[0]), LEVELS[r.L].items.map(it => it[1]), V2().vo, on_, loose) : Ear.listen(wants, on_, loose);
  listen({
    live: on(() => { q.hold = false; idle(); }), partial: on(t => { if (t) msg(micMsg(t.slice(-8) + "…"), "ear"); if (isSym(r.L) && (q.off = (q.off || 0) + 1) > 3) toTap(q, t); }),
    hit: live(r, (ids, t) => { if (r.q !== q || q.lock) return; for (const i of ids) right(q, q.signs.find(s => s.o === left[i]), t); }), miss: on(t => wrong(q, t)),
    tap: on(() => { q.hold = true; msg(micMsg(bi("點ㄉㄧㄢˇ我ㄨㄛˇ，再ㄗㄞˋ說ㄕㄨㄛ！", "Tap here, then talk")), "tapme", () => hear(q)); }), fail: live(r, w => { const L = r.L; leave(); isSym(L) ? symDoor(L, w) : micDoor(L, w); })
  });
}
function right(q, s, given) {
  const r = run; if (!s || s.done || q.lock) return; s.done = s.o.done = true; const p = KAKit.score(q.tryNo), award = q.tap && q.guessed ? 0 : p, dbl = award > 0 && (q.gold || r.power > 0), soft = !q.tap && q.items.some(o => !o.done); if (r.power && award) r.power--; r.base += p; r.pts += dbl ? award * 2 : award; r.asked++; q.right++; if (q.tryNo === 1) { r.streak++; q.quick = q.el < (q.tap ? 1.6 : 2.5); } log(s.o.it, given, true, q.tryNo, q.tap); if (q.tryNo > 1) r.missed.push(s.o.it);
  const over = q.items.every(o => o.done); if (over) { q.lock = true; deaf(); hush(); } if (q.kind === "chest") KAKit.sfx("ding"); else shoot(s, award, dbl, soft); hud(); if (!over) return;
  if (q.kind === "boss") return void setTimeout(live(r, () => finishQ(q)), 900);
  setTimeout(live(r, () => { r.card = {it: s.o.it, p: award}; msg(q.kind === "chest" ? bi("開ㄎㄞ了˙ㄌㄜ！", "It opens! +" + award) : bi("打ㄉㄚˇ中ㄓㄨㄥˋ了˙ㄌㄜ！", "Hit! +" + award)); Promise.race([speak([s.o.it]), wait(1500)]).then(() => wait(300)).then(live(r, () => { if (r.q === q) finishQ(q); })); }), 260);
}
const finishQ = q => { const r = run; r.card = null; r.q = null; q.end({right: q.right, first: q.tryNo === 1, quick: q.quick}); };
function wrong(q, given, s) {
  const r = run; if (q.lock) return; deaf(); hush(); const time = given === "(time)", left = q.items.filter(o => !o.done);
  // A lone syllable is often misheard by the recognizer, so the first miss is not counted: it becomes a tap question.
  if (!q.tap && !time && q.items.length === 1 && short(q.items[0].it)) { if (!q.again) { q.again = true; q.lock = true; q.note = given; KAKit.sfx("pop"); return void setTimeout(live(r, () => { if (r.q === q) open(q); }), 200); } return toTap(q, given); }
  q.lock = true; r.streak = r.said = 0; const lost = q.tap && s ? Math.min(1, r.pts) : 0; if (q.tap && s) { q.guessed = true; r.pts -= lost; hud(); if (lost) Show.text("-1 ★", W / 2, PH * .3, "#ff8787"); } KAKit.sfx("buzz"); shake = 1; if (s) { s.out = true; if (s.foe) s.foe.out = true; } if (time && r.boss) r.boss.hit = 1; left.forEach(o => log(o.it, given, false, q.tryNo, q.tap));
  if (q.tryNo === 1) {
    q.tryNo = 2; q.hint = TUNE[kid].hint; msg(time ? bi("時ㄕˊ間ㄐㄧㄢ到ㄉㄠˋ！再ㄗㄞˋ來ㄌㄞˊ", "Time is up. Try again") : s ? bi("再ㄗㄞˋ聽ㄊㄧㄥ一ㄧ次ㄘˋ！", lost ? "-1 ★ · Listen again, no hit reward" : "Listen again · No hit reward") : `「${given.slice(0, 8)}」<span class="en">I heard this. Try again</span>`); q.note = s || time ? "" : given.slice(0, 6); r.foes.forEach(f => f.push = 1);
    setTimeout(live(r, () => { if (r.q === q) open(q); }), 350); return; // the second try starts at once
  }
  reveal(q, left, s);
}
// A voice miss is uncertainty, not a forced switch to tapping. Keep this question paused until the player chooses.
function toTap(q, given) {
  const r = run; if (!r || r.q !== q) return; deaf(); hush(); q.lock = q.hold = true;
  const resume = () => { $("ui").hidden = true; $("ui").innerHTML = ""; scr = "play"; };
  page("voiceChoice", `<h2>${bi("再ㄗㄞˋ說ㄕㄨㄛ一ㄧˊ次ㄘˋ？", "Try your voice again?")}</h2><p class="note">${bi("我ㄨㄛˇ還ㄏㄞˊ沒ㄇㄟˊ聽ㄊㄧㄥ清ㄑㄧㄥ楚ㄔㄨˇ。", "I was not sure. No points lost.")}</p><div class="row" style="margin-top:10px"><button class="b go" id="vr">${bi("再ㄗㄞˋ說ㄕㄨㄛ", "Try voice")}</button><button class="b" id="vt">${bi("改ㄍㄞˇ用ㄩㄥˋ點ㄉㄧㄢˇ", "Tap this question")}</button><button class="b" id="vb">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
    {"#vr": () => { resume(); q.again = false; q.off = 0; q.note = ""; open(q); }, "#vt": () => { resume(); q.tap = true; q.note = ""; const d = r.foes[0] ? r.foes[0].d : FAR; deal(q); if (q.kind === "mon") r.foes.forEach(f => f.d = Math.max(d, 3)); }, "#vb": () => { leave(); mapPage(); }});
}
async function reveal(q, left, s) { // second miss: show and say each answer, then the monster goes anyway
  const r = run; q.signs.forEach(x => { if (!x.ok) { x.out = true; if (x.foe) x.foe.out = true; } }); msg(bi("答ㄉㄚˊ案ㄢˋ在ㄗㄞˋ這ㄓㄜˋ裡ㄌㄧˇ", s ? isZy() ? "Check each sound and tone" : "Check each character" : "This is how it reads"));
  for (const o of left) { r.asked++; r.missed.push(o.it); r.card = {it: o.it, why: s && left.length === 1 ? s.text : ""}; await wait(250); if (run !== r) return; speak([o.it]); await wait(2300); if (run !== r) return; r.card = null; o.done = true; const x = q.signs.find(z => z.o === o); x.done = true; if (q.kind !== "chest") shoot(x, 0); }
  await wait(q.kind === "chest" ? 200 : 700); if (run === r) finishQ(q);
}
/* Cannons from treasure boxes. They only look and sound different: every cannon hits equally hard. V2().gs = found, V2().gun = in use. */
const guns = () => [0, ...(V2().gs || [])], gunNow = () => guns().includes(V2().gun) ? V2().gun : 0;
function useGun(i) { V2().gun = i; db.save(); gunButton(); }
function gunButton() { const b = $("gb"); b.hidden = !run || guns().length < 2; b.firstChild.src = `art/${gunArt(gunNow())}.webp`; }
function nextGun() { // works at any moment, also while the microphone listens, so it only shows the name
  const g = guns(); useGun(g[(g.indexOf(gunNow()) + 1) % g.length]); recoil = .6; gunName = {i: gunNow(), t: 0};
}
let gunName = null;
// What flies: a = pictures at once, spin = turns, arc = how high it flies, end = how the monster likes to go, col = colours of the splash.
const SHOTS = [null, {a: 9, spin: 0, arc: .1, end: "squash", col: ["#74c0fc", "#a5d8ff", "#339af0"]}, {a: 1, spin: 3, arc: .5, end: "spin", col: ["#ffe066", "#fff3bf", "#fab005"], stick: 1}, {a: 8, spin: .3, arc: .3, wide: 1, end: "pop", col: ["#e5dbff", "#a5d8ff", "#fcc2d7"]}, {a: 1, spin: 4, arc: .15, end: "squash", col: ["#ff8787", "#ffe066", "#e8590c"], stick: 1}, {a: 4, spin: 2, arc: .35, end: "freeze", col: ["#fff", "#d0ebff", "#a5d8ff"]},
  {a: 1, spin: 0, arc: 0, aim: 1, end: "fly", col: ["#ff922b", "#ffd43b", "#e8590c"], boom: 1}, {a: 1, spin: 3, arc: .25, end: "spin", col: ["#fff", "#4dabf7", "#dee2e6"], bounce: 1}, {a: 5, spin: .2, arc: .4, wide: 1, end: "fly", col: ["#ffe066", "#ffd43b", "#fff9db"], up: 1}, {a: 2, spin: 2, arc: .4, end: "spin", col: ["#c0eb75", "#94d82d", "#d8f5a2"], stick: 1, stink: 1}, {a: 1, spin: 0, arc: 0, end: "pop", col: ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2"], beam: 1}, {a: 1, spin: 2, arc: .5, end: "squash", col: ["#795548", "#a1887f", "#5d4037"], stick: 1, stink: 1}];
const FLY = .26; // seconds from the cannon to the monster
function fire(i, at) { const S = SHOTS[i]; if (S.beam) fx.push({k: "beam", at, t: 0}); for (let n = 0; n < S.a; n++) fx.push({k: "ammo", i, S, at, t: -n * (S.a > 1 ? .02 : 0), n, ox: S.a > 1 ? Math.random() - .5 : 0, oy: S.a > 1 ? Math.random() - .5 : 0, r: Math.random() * 6}); }
function ammo(p) { // one flying thing; false when it is gone
  const S = p.S, im = IMG["a" + p.i]; if (p.t < 0) return true; const k = Math.min(1, p.t / FLY), g = Math.min(PH * .36, W * .42, 250), x0 = W / 2 - g * .02, y0 = PH - g * .75; if (k < 1 || !p.to) { const s = p.at(); p.to = {x: s.x + p.ox * s.h * .5, y: s.y - s.h / 2 + p.oy * s.h * .5, h: s.h}; }
  const q = p.to, big = g * (S.a > 2 ? .34 : .62), end = clamp(q.h * (S.a > 2 ? .24 : .5), 18, big), late = p.t - FLY; let x = x0 + (q.x - x0) * k, y = y0 + (q.y - y0) * k - Math.sin(k * Math.PI) * S.arc * PH * .3, s = big + (end - big) * k, a = 1, r = S.aim ? Math.atan2(q.x - x0, y0 - q.y) - Math.PI / 4 : p.r * (S.a > 2 ? 1 : 0) + k * S.spin * 6.28;
  if (S.wide) x += Math.sin(k * Math.PI) * p.ox * W * .5;
  if (late > 0) { const z = late / (S.stick ? .9 : S.bounce ? .7 : S.up ? .8 : S.a > 2 ? .3 : .01); if (z >= 1) return false;
    if (S.stick) { y += z * z * q.h * .45; r += Math.sin(late * 22) * .12; a = Math.min(1, (1 - z) * 3); if (S.stink && Math.random() < .3) fx.push({k: "puff", x: x + (Math.random() - .5) * s, y: y - s * .3, t: 0, s: 6 + Math.random() * 12}); }
    else if (S.bounce) { x += z * W * .35 * (q.x > W / 2 ? -1 : 1); y += (z * z * 2.2 - z * 1.5) * PH * .5; s *= 1 + z * 1.6; r += z * 12; a = Math.min(1, (1 - z) * 4); }
    else if (S.up) { x += Math.sin(late * 9 + p.n) * 26 + p.ox * z * W * .5; y -= z * PH * .6; r = Math.sin(late * 24) * .35; a = 1 - z * z; }
    else { a = 1 - z; s *= 1 + z * .6; } }
  if (im && im.width) { cx.save(); cx.globalAlpha = a; cx.translate(x, y); cx.rotate(r); cx.drawImage(im, -s / 2, -s / 2, s, s); cx.restore(); } if (S.boom && k < 1) fx.push({k: "puff", x, y: y + s * .4, t: 0, s: 8, c: "#dee2e6"}); return true;
}
function beam(p) { const k = p.t / .5; if (k >= 1) return false; const q = p.at(), g = Math.min(PH * .36, W * .42, 250), x0 = W / 2, y0 = PH - g * .75, e = Math.min(1, p.t / FLY), wd = Math.max(5, g * .05); cx.save(); cx.globalAlpha = Math.min(1, (1 - k) * 2.5); cx.lineWidth = wd + 1; cx.lineCap = "round"; ["#ff6b6b", "#ff922b", "#ffd43b", "#69db7c", "#4dabf7", "#5c7cfa", "#da77f2"].forEach((c, i) => { const o = (i - 3) * wd; cx.strokeStyle = c; cx.beginPath(); for (let j = 0; j <= 12; j++) { const z = j / 12 * e; cx.lineTo(x0 + (q.x - x0) * z + o * .5, y0 + (q.y - q.h / 2 - y0) * z - Math.sin(z * Math.PI) * PH * .1 + o); } cx.stroke(); }); cx.restore(); return true; }
/* The megaphone fires at a monster, or at one of the boss's signs. A streak or double points make a bigger shot.
   soft = the microphone is still listening for the other words, so only small sounds. */
const ENDS = {pop: .4, spin: .8, fly: .7, freeze: .55, squash: .5}; // how a monster goes, and for how long
function shoot(s, p, dbl, soft) {
  const r = run, at = () => s.foe ? spot(s.foe) : s.box ? {x: s.box.x + s.box.w / 2, y: s.box.y + s.box.h, h: s.box.h} : {x: W / 2, y: PH / 2, h: 60}, tier = !p ? 0 : dbl || r.streak >= 7 ? 3 : r.streak >= 5 ? 2 : r.streak >= 3 ? 1 : 0;
  const gn = gunNow(), G = SHOTS[gn]; recoil = 1; if (gn) fire(gn, at); if (tier && !soft) Show.strike(tier, at); if (gn && !soft) Show.sfx("g" + gn); else if (!tier || soft) { blast(); if (!gn) fx.push({k: "ring", at, t: 0}); } r.foes.forEach(f => { if (s.foe && f !== s.foe) f.out = true; });
  setTimeout(live(r, () => {
    const q = at(), y = q.y - q.h / 2, f = s.foe; burst(q.x, y, 24); if (G) { Show.burst(q.x, y, 26, G.col, 300); if (G.boom && !soft) Show.boom(q.x, y); } KAKit.sfx(p ? "ding" : "pop"); if (r.boss) { r.boss.hp--; r.boss.hurt = 1; }
    if (p) { Show.text("+" + (dbl ? p * 2 + " ×2" : p), q.x, Math.max(60, y)); if (r.streak > 1) Show.text("連勝 " + r.streak + "!", W / 2, PH * .74, "#ff922b"); if (dbl) Show.coins(q.x, y, 30); if (!soft) { shake = Math.max(shake, .3 + tier * .2); if (dbl) Show.sfx("coins"); } }
    if (!f) return void (p && !soft && Show.boom(q.x, y)); f.dead = .001; f.die = p ? G && Math.random() < .65 ? G.end : Object.keys(ENDS)[Math.random() * 5 | 0] : "squash";
    if (p) { Show.sfx({pop: "balloon", spin: "boing", fly: "fly", freeze: "ice", squash: "boom"}[f.die]); if (f.die === "squash") Show.boom(q.x, y); }
    setTimeout(live(r, () => { if (f.die === "pop") Show.burst(q.x, y, 44, Show.PARTY, 420); if (f.die === "freeze") Show.shards(q.x, y, q.h * .6); if (f.die === "fly") Show.burst(q.x, 30, 14, ["#fff", "#ffd43b"], 160, .6); }), ENDS[f.die] * 850);
  }), 260);
}
const burst = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 280; fx.push({k: "star", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, c: ["#ffd43b", "#69db7c", "#74c0fc", "#ff8787"][i % 4], s: 5 + Math.random() * 9}); } };

/* ---------- the tour of a level ---------- */
function move(to, sec) { return new Promise(y => { tween = {r: run, from: {...cam}, to, t: 0, sec, end: y, walk: to.x !== undefined}; }); }
const turn = d => { let a = d * Math.PI / 2 - cam.a; a = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return Math.abs(a) < .01 ? Promise.resolve() : move({a: cam.a + a}, .25 + Math.abs(a) * .22); };
async function start(L, selected = mode()) {
  music(false); hush(); $("ui").hidden = true; $("ui").innerHTML = ""; await loadLevel(L); const k = KD(), S = LEVELS[L], P = PLAN[L], need = FIGHTS + CHESTS + P.rounds.reduce((a, b) => a + b, 0);
  let bank = []; const pool = S.items.map(it => ({id: (L + 1) + ":" + it[0], it})); while (bank.length < need) bank = bank.concat(KAKit.pickUnseen(pool, bank.length ? [] : k.seen, Math.min(pool.length, need - bank.length))); bank = bank.map(b => b.it);
  $("bar").hidden = $("prog").hidden = false; theme = L; maze(L); size(); const r = run = {L, mode: selected, bank, pts: 0, base: 0, streak: 0, said: 0, power: 0, asked: 0, missed: [], foes: [], step: 0, boss: null, card: null, q: null, found: [], chest: null, dots: []};
  $("face").innerHTML = `<img src="art/f-${kid}.webp" alt="">`; $("nm").textContent = NAME[kid]; $("nm").style.background = BADGE[kid]; $("say").hidden = true; msg(bi("出ㄔㄨ發ㄈㄚ！", "Let's go!")); hud(); Show.clear(); Show.load(Object.keys(LINES).filter(k => k[0] !== "b" || k.length > 2 || k === "b" + L)); Show.sfx("power"); Show.call("start");
  if (S.show === "sym") S.items.forEach(it => clip(sound(it))); else bank.forEach((it, i) => setTimeout(live(r, () => clip(sound(it))), i * 60)); // load the recordings now
  [0, 1, 2].forEach(n => clip(sound(TREASURES[L * 3 + n]))); const more = GUNS.length > guns().length; r.boxes = mix([more && (guns().length < 2 || Math.random() < .75) ? "gun" : "treas", mix(["treas", "coin"])[0], mix(["empty", "mimic"])[0]]); gunButton();
  const timed = new Set(mix([1, 2, 3, 4, 5, 6]).slice(0, P.timed)); let line = [], forkNo = 0; const stops = mix([1, 2, 3, 4, 5, 6]), gold = stops.find(i => !timed.has(i)), sur = {[gold]: "gold"}; mix(["boo", "gift", "storm"]).slice(0, 2).forEach((x, i) => { sur[stops.filter(z => z !== gold)[i]] = x; }); while (line.length < FIGHTS) line = line.concat(mix(P.foes));
  // each stop: (a fork with a treasure on one side) -> face the next corridor -> a monster -> walk on
  for (let i = 0; i < FIGHTS; i++) {
    if (plan.forks[i] !== undefined) { await fork(i, forkNo++); if (run !== r) return; } await turn(plan.dirs[i]); if (run !== r) return;
    const t = timed.has(i); if (sur[i]) { await surprise(sur[i]); if (run !== r) return; } r.dots[i] = "n"; hud(); const a = await ask("mon", [take(r)], t ? P.sec : 0, ["m-" + (t && P.foes.includes("bomber") ? "bomber" : line[i])], i === gold); if (run !== r) return;
    r.dots[i] = a.right ? a.first ? "a" : "b" : "c"; r.foes = []; hud(); msg(""); cheer(a); await move({x: plan.N[i + 1].x, y: plan.N[i + 1].y}, 1.35); if (run !== r) return;
  }
  if (plan.forks[FIGHTS] !== undefined) { await fork(FIGHTS, forkNo++); if (run !== r) return; } await turn(plan.dirs[FIGHTS]); if (run !== r) return;
  // the boss: several rounds, some with two or three words at once
  const all = P.rounds.reduce((a, b) => a + b, 0); r.boss = {pic: "b-" + P.boss, d: 8.5, home: 3.2, k: 0, ph: 0, dead: 0, hp: all, max: all, hurt: 0, hit: 0, walk: 1}; r.foes = [r.boss]; msg(bi("大ㄉㄚˋ魔ㄇㄛˊ王ㄨㄤˊ來ㄌㄞˊ了˙ㄌㄜ！", "Here comes the boss!"));
  await Show.quiet(); if (run !== r) return; Show.dark(.5); Show.sfx("entrance"); Show.flash("#d0ebff"); Show.bolt(W * .25, PH * .6); Show.bolt(W * .75, PH * .6); shake = 1; await Show.call("b" + L, "title"); if (run !== r) return; Show.dark(0); Show.sfx("laugh"); shake = .5; await Show.call("t1", "evil"); if (run !== r) return;
  for (let j = 0; j < P.rounds.length; j++) {
    const items = [], end = j === P.rounds.length - 1; for (let z = 0; z < P.rounds[j]; z++) items.push(take(r)); const a = await ask("boss", items, L ? P.sec : 0); if (run !== r) return; if (end) break;
    if (!r.boss.rage && r.boss.hp <= all / 2) { r.boss.rage = 1; Show.red(.6); Show.sfx("roar"); shake = 1; Show.call("t2", "evil"); } else if (j === P.rounds.length - 2 && L > 2) Show.call("t3", "evil"); else cheer(a); await wait(500); if (run !== r) return;
  }
  // the boss falls: small blasts, one big one, then the party
  r.boss.hp = 0; Show.red(0); Show.call("t4", "evil"); for (let z = 0; z < 5; z++) { r.boss.hurt = 1; const x = W * (.35 + Math.random() * .3), y = PH * (.25 + Math.random() * .3); Show.boom(x, y); Show.sfx("boom"); shake = .5; await wait(260); if (run !== r) return; }
  r.boss.dead = .001; Show.flash(); Show.boom(W / 2, PH * .42, true); Show.sfx("thunder"); Show.coins(W / 2, PH * .45, 50); shake = 1.2; await wait(600); if (run !== r) return;
  Show.sfx("fanfare"); Show.rays(3.4); Show.cannons(90); Show.confetti(90); Show.fireworks(5); Show.pic(IMG["f-" + kid], 3.4, (k, w, h) => ({x: w / 2, round: 1, y: h * (1.35 - .8 * Math.min(1, k * 5)) - Math.abs(Math.sin(k * 20)) * h * .05, s: Math.min(h * .5, w * .8), r: Math.sin(k * 20) * .06}));
  await Show.call("win"); if (run !== r) return; await wait(1500); if (run === r) finish();
}
/* What the announcer shouts while the kid walks on. */
function cheer(a) {
  const r = run, top = [10, 7, 5, 3].find(n => r.streak >= n && r.said < n); if (!a.right) return void Show.call("ok"); if (!a.first) return;
  if (top) { r.said = top; Show.call("c" + top); Show.cannons(20 + top * 6); if (top > 3) Show.fireworks(top > 5 ? 4 : 2); if (top > 3) Show.sfx("star"); } else if (a.quick && !r.wasFast) { r.wasFast = true; return void Show.call("fast"); } else if (r.streak === 2 && Math.random() < .5) Show.call("c2"); r.wasFast = false;
}
/* Surprises on the way: one golden monster per level, and two of: a ghost that jumps out, a gift from the sky, a storm with the boss in it. */
async function surprise(kind) {
  const r = run, off = () => run !== r; await Show.quiet(); if (off()) return; msg("❗");
  if (kind === "gold") { Show.sfx("coins"); Show.flash("#ffd43b", .4); for (let i = 0; i < 5; i++) Show.coins(W * (.1 + i * .2), PH * .2, 9); await Show.call("gold", "gold"); }
  if (kind === "boo") {
    Show.dark(.62); Show.sfx("laugh"); await wait(1100); if (off()) return; Show.sfx("scare"); Show.flash("#fff", .4); shake = 1;
    Show.pic(IMG["m-ghost"], 2.4, (k, w, h) => { const e = Math.min(1, k * 11), z = k > .85 ? 1 - (k - .85) / .15 : 1; return {x: w / 2 + Math.sin(k * 34) * 10, y: h * (.95 - .42 * e), s: Math.min(h * .8, w * 1.05) * (.2 + .8 * e) * Math.max(.02, z), a: 1, r: Math.sin(k * 30) * .1}; });
    await wait(600); if (off()) return; Show.dark(0); Show.confetti(50); await Show.call("boo", "title evil"); await wait(300);
  }
  if (kind === "gift") {
    Show.sfx("whoosh"); Show.pic(IMG.tr13, 1.75, (k, w, h) => { const f = Math.min(1, k * 2.2), b = f < 1 ? 0 : Math.abs(Math.sin((k - .45) * 14)) * (1 - k) * .3; return {x: w / 2, y: h * (-.2 + .75 * f * f - b), s: Math.min(h * .36, w * .5), a: 1, r: Math.sin(k * 40) * .12 * k}; }); await Show.call("box"); await wait(420); if (off()) return;
    Show.boom(W / 2, PH * .55); Show.burst(W / 2, PH * .55, 50, Show.PARTY, 480); Show.sfx("boom"); shake = .5;
    const luck = Math.random(); if (luck < .3) await Show.call("empty"); else if (luck < .65) { r.power = 2; Show.sfx("power"); msg(bi("加ㄐㄧㄚ倍ㄅㄟˋ！", "Next 2 hits: ×2")); await Show.call("double", "gold"); } else { r.pts += 5; hud(); Show.coins(W / 2, PH * .5, 44); Show.sfx("coins"); Show.text("+5 ★", W / 2, PH * .4); await wait(1500); }
  }
  if (kind === "storm") {
    Show.dark(.66); await wait(450); if (off()) return; Show.sfx("thunder"); Show.flash("#d0ebff", .5); Show.bolt(W * .2, PH * .55); shake = .8; r.foes = [{pic: "b-" + PLAN[r.L].boss, d: 4.6, home: 4.6, k: 0, ph: 0, dead: 0, walk: 0}];
    await wait(900); if (off()) return; Show.sfx("thunder"); Show.flash("#d0ebff", .4); Show.bolt(W * .8, PH * .55); Show.sfx("laugh"); await Show.call("t1", "title evil"); if (off()) return; r.foes[0].dead = .001; Show.dark(0); await wait(550); if (off()) return; r.foes = [];
  }
}
function take(r) { const it = r.bank.shift(), id = (r.L + 1) + ":" + it[0], k = KD(); if (!k.seen.includes(id)) k.seen.push(id); return it; }
/* Two big buttons. In voice mode the kid can also say it; words[0] and words[1] list the readings. Resolves -1 (left) or 1 (right). */
function choose(id, words) {
  const r = run; return new Promise(y => { r.go = s => { if (r.go) { r.go = null; deaf(); $(id).hidden = true; KAKit.sfx("tap"); y(s); } }; $(id).hidden = false;
    if (r.mode === "say" && !isSym(r.L) && Ear.can) Show.quiet().then(live(r, () => { if (r.go) Ear.listen(words, {live() {}, partial() {}, miss() {}, tap() {}, fail() {}, hit: live(r, ids => { if (r.go) r.go(ids.includes(1) ? 1 : -1); })}, true); })); });
}
/* A fork: gold sparkles drift out of the side that hides a treasure box. */
async function fork(i, n) {
  const r = run, off = () => run !== r, d = plan.forks[i], face = plan.dirs[i - 1], isR = (face + 1) % 4 === d, side = isR ? 1 : -1; r.spark = side; msg(bi("走ㄗㄡˇ哪ㄋㄚˇ邊ㄅㄧㄢ？", "Which way?"));
  const pick = await choose("fork", [["ㄗㄨㄛˇ"], ["ㄧㄡˋ"]]); if (off()) return; r.spark = 0; if (pick !== side) return;
  const N = plan.N[i]; await turn(d); if (off()) return; const box = r.chest = {pic: "chest0", d: LEG - 1.6, k: 0, ph: 0, dead: 0, still: 1}; box.at = {x: N.x + DIR[d][0] * (LEG - 1.6), y: N.y + DIR[d][1] * (LEG - 1.6)}; msg(bi("寶ㄅㄠˇ箱ㄒㄧㄤ！", "A treasure box!"));
  await move({x: N.x + DIR[d][0] * 1.5, y: N.y + DIR[d][1] * 1.5}, .9); if (off()) return; r.chest = null; await chest(n); if (off()) return;
  r.foes = []; r.prize = r.card = null; r.rattle = false; hud(); await turn((d + 2) % 4); if (off()) return; await move({x: N.x, y: N.y}, .8);
}
/* A treasure box. The kid decides whether to open it; it holds a treasure, coins, nothing, or a chest monster.
   A chest monster rattles now and then, so a careful kid can walk away from it. */
async function chest(n) {
  const r = run, off = () => run !== r, what = r.box = r.boxes[n], pic = p => { r.foes = [{pic: p, d: 2.9, k: 0, ph: 0, dead: 0, still: 1}]; }; pic("chest0"); r.rattle = what === "mimic"; msg(bi("要ㄧㄠˋ打ㄉㄚˇ開ㄎㄞ嗎˙ㄇㄚ？", "Open it?")); Show.call("open", "low");
  const no = await choose("dec", [["ㄉㄚˇ ㄎㄞ", "ㄧㄠˋ", "ㄎㄞ"], ["ㄅㄨˋ ㄧㄠˋ", "ㄅㄨˋ ㄎㄞ"]]) > 0; if (off()) return;
  if (no) { if (what === "mimic") { r.rattle = false; r.foes = []; r.pts += 2; Show.text("+2 ★", W / 2, PH * .3); mimicJump(1.5); msg(bi("好ㄏㄠˇ險ㄒㄧㄢˇ！是ㄕˋ寶ㄅㄠˇ箱ㄒㄧㄤ怪ㄍㄨㄞˋ！", "Good call! It was a chest monster. +2")); await wait(1700); } else { msg(bi("走ㄗㄡˇ吧˙ㄅㄚ！", "Let's go!")); await wait(400); } return; }
  const a = await ask("chest", [take(r)], 0, ["chest0"]); if (off()) return; r.rattle = false; pic("chest0");
  if (!a.right) { msg(bi("鎖ㄙㄨㄛˇ住ㄓㄨˋ了˙ㄌㄜ，下ㄒㄧㄚˋ次ㄘˋ再ㄗㄞˋ來ㄌㄞˊ", "Still locked. Come back later")); return void await wait(1200); }
  Show.dark(.4); Show.sfx("drum"); msg("…"); await wait(850); if (off()) return; Show.dark(0); pic("chest1"); // drum roll, then the lid flies open
  if (what === "empty") { Show.sfx("boing"); Show.burst(W / 2, PH * .6, 16, ["#adb5bd", "#868e96", "#ced4da"], 120, 1, -40); await Show.call("empty"); return void await wait(200); }
  if (what === "mimic") {
    r.foes = []; const lost = Math.min(2, r.pts); r.pts -= lost; hud(); mimicJump(2.2); Show.sfx("scare"); Show.flash("#fff", .4); shake = 1; if (lost) Show.text("-" + lost + " ★", W / 2, PH * .3, "#ff8787"); msg(lost ? bi("牠ㄊㄚ吃ㄔ了˙ㄌㄜ你ㄋㄧˇ的˙ㄉㄜ星ㄒㄧㄥ星˙ㄒㄧㄥ！", "It ate " + lost + " of your stars!") : bi("快ㄎㄨㄞˋ跑ㄆㄠˇ！", "Run!")); await wait(350); if (off()) return; await Show.call("mimic", "title evil"); if (off()) return; Show.sfx("fly"); return void await wait(500);
  }
  Show.flash("#ffd43b", .5); Show.boom(W / 2, PH * .6); Show.coins(W / 2, PH * .6, 46); Show.sfx("boom"); Show.sfx("coins"); shake = .5;
  if (what === "coin") { r.pts += 3; hud(); Show.text("+3 ★", W / 2, PH * .4); msg(bi("金ㄐㄧㄣ幣ㄅㄧˋ！", "Coins! +3")); await Show.call("coin", "gold"); return void await wait(500); }
  if (what === "gun") { // a new cannon, ready to fire at once; it stays in the collection
    const have = guns(), id = mix(GUNS.map((_, i) => i).filter(i => !have.includes(i)))[0], G = GUNS[id]; V2().gs = have.slice(1).concat(id); useGun(id); await load(gunArt(id)); if (off()) return; clip(sound(G)); await Show.call("newgun", "gold"); if (off()) return;
    KAKit.sfx("win"); Show.cannons(40); r.prize = {pic: gunArt(id), t: 0}; r.card = {it: G, p: 1, low: 1}; msg(bi("新ㄒㄧㄣ大ㄉㄚˋ砲ㄆㄠˋ！", "Round button: change")); speak([G]); await wait(2500); if (off()) return; r.prize = r.card = null; r.foes = []; Show.sfx("g" + id); recoil = 1; fire(id, () => ({x: W / 2, y: PH * .45, h: 90})); return void await wait(700);
  }
  await Show.call("treas", "gold"); if (off()) return; const tr = V2().tr, own = [0, 1, 2].map(k => r.L * 3 + k), id = own.find(k => !tr.includes(k) && !r.found.includes(k)) ?? own.find(k => !r.found.includes(k)) ?? own[n], T = TREASURES[id], isNew = !tr.includes(id); if (isNew) tr.push(id); db.save(); r.found.push(id);
  KAKit.sfx("win"); r.prize = {id, t: 0}; r.card = {it: T, p: 1, low: 1}; burst(W / 2, PH * .5, 36); msg(isNew ? bi("新ㄒㄧㄣ的˙ㄉㄜ寶ㄅㄠˇ物ㄨˋ！", "New treasure!") : bi("寶ㄅㄠˇ物ㄨˋ！", "You have this one: +1 ★")); if (!isNew) r.pts++; speak([T]); await wait(2100);
}
const mimicJump = life => Show.pic(IMG.chest2, life, (k, w, h) => { const e = Math.min(1, k * 8), z = k > .72 ? (k - .72) / .28 : 0; return {x: w / 2 + Math.sin(k * 30) * 9 + z * z * w * .9, y: h * (.62 - .2 * e) - Math.abs(Math.sin(k * 20)) * h * .05, s: Math.min(h * .55, w * .85) * (.3 + .7 * e) * (1 - z * .5), a: 1, r: Math.sin(k * 26) * .13}; });
function hud() { const r = run; $("pts").textContent = "★ " + r.pts; $("prog").innerHTML = Array.from({length: FIGHTS}, (_, i) => `<i class="${r.dots[i] || ""}"></i>`).join("") + `<i class="boss"></i>`; }
function leave() { deaf(); Sym.close(); hush(); Show.cut(); Show.dark(0); Show.red(0); run = null; tween = null; fx = []; $("bar").hidden = $("prog").hidden = $("fork").hidden = $("dec").hidden = $("gb").hidden = true; $("ui").hidden = false; size(); }
$("dy").innerHTML = `<span>${zh("打ㄉㄚˇ開ㄎㄞ")}</span><span class="en">Open</span>`; $("dn").innerHTML = `<span>${zh("不ㄅㄨˊ要ㄧㄠˋ")}</span><span class="en">No thanks</span>`;
$("gb").onclick = () => { if (run) { KAKit.sfx("pop"); nextGun(); } };
$("quit").onclick = () => { if (run) { leave(); Show.clear(); mapPage(); } };
$("say").onclick = () => { const r = run, q = r && r.q; if (!q || q.lock) return; const n = q.items.filter(o => !o.done).map(o => o.it); if (q.tap) { q.hold = true; return void speak(n).then(live(r, () => { if (r.q === q) { q.hold = false; q.tapAt = performance.now() + 200; } })); } deaf(); q.hold = true; msg("…"); speak(n).then(live(r, () => { if (r.q === q && !q.lock) hear(q); })); };
$("fl").onclick = $("dy").onclick = () => run && run.go && run.go(-1); $("fr").onclick = $("dn").onclick = () => run && run.go && run.go(1);
function finish() {
  const r = run, max = r.asked * 2, s = r.base >= max * .9 ? 3 : r.base >= max * .6 ? 2 : 1, k = KD(), v = V2(), key = r.L + ":" + r.mode; v.st[key] = Math.max(s, v.st[key] || 0); k.stars = Object.values(v.st).reduce((a, b) => a + b, 0); db.save(); leave(); result(r, s, max); Show.fireworks(4); Show.cannons(50); for (let i = 0; i < s; i++) setTimeout(() => Show.sfx("star"), 350 + i * 380); setTimeout(() => { if (scr === "result" && !run) Show.call(r.base === max ? "perfect" : "done", "gold low"); }, 1700);
}

/* ---------- drawing ---------- */
const tall = {"b": 1.15, "m": .72, "c": .62};
function spot(f) { const u = focal() / f.d, im = IMG[f.pic], lowH = PH < 320, many = run && run.foes.length > 1; let h = u * tall[f.pic[0]]; if (!f.still || f.d < 3) h = Math.max(h, PH * (lowH ? .34 : .2) * Math.min(1, 6 / f.d)); h = Math.min(h, PH * (f.pic[0] === "b" ? .66 : .6), many ? W * .33 : 9999); const ar = im && im.height ? im.width / im.height : 1; let w = h * ar; const m = many ? W * .3 : W * .7; if (w > m) { h *= m / w; w = m; }
  if (f.pic[0] === "b" && W < PH) { const z = Math.min(1, PH * .42 / h); return {x: W / 2, y: PH * .53, h: h * z, w: w * z}; }
  const y = Math.min(PH * .46 + Math.max(u * .5, h * (f.pic[0] === "b" ? .78 : lowH ? .8 : .55)), PH * .97); return {x: W / 2 + f.k * Math.min(W * .325, 330), y, h, w}; }
function creatures(list, t) { // all monsters in one pass; plain pictures if WebGL is missing
  const rig = Rig.begin(W, PH, Math.min(D, 1.5)); const flat = [];
  for (const f of list) { const s = spot(f), im = IMG[f.pic]; if (!im || !im.width) continue; const gone = clamp(f.dead / (ENDS[f.die] || .5), 0, 1); if (gone >= 1) continue; const how = f.die || "squash", dead = how === "squash" ? gone : 0, a = (f.out ? .28 : 1) * (1 - dead); let turn_ = 1, ice = 0;
    if (gone && how === "pop") { s.w *= 1 + gone * .8; s.h *= 1 + gone * .6; } if (gone && how === "spin") { turn_ = Math.cos(gone * 19); s.y -= Math.sin(gone * 3.1) * s.h * .5; s.h *= 1 - gone * .7; s.w *= 1 - gone * .7; } if (gone && how === "fly") { s.y -= gone * gone * PH * 1.2; s.x += gone * s.w * .4; s.h *= 1 - gone * .6; s.w *= 1 - gone * .6; turn_ = Math.cos(gone * 9); } if (gone && how === "freeze") ice = .55;
    cx.fillStyle = `rgba(0,0,0,${.32 * a})`; cx.beginPath(); cx.ellipse(s.x, s.y, s.w * .4, s.h * .06, 0, 0, 7); cx.fill();
    const q = run && run.q, mad = q && q.sec && !q.hold ? clamp(q.clock / q.sec, 0, 1) : f.pic[0] === "b" ? f.rage ? .95 : .35 : 0; if (rig && RIGS[f.pic]) Rig.draw(f.pic, im, s.x, s.y, s.w, s.h, t + f.ph, {mad, walk: f.walk || 0, hurt: ice ? 0 : Math.max(f.hurt || 0, dead), dead, alpha: a, flash: Math.max(ice, (f.hurt || 0) * .5), gold: f.gold ? .85 : 0, turn: turn_}); else flat.push([im, s, a]); }
  if (rig && Rig.used) cx.drawImage(Rig.canvas, 0, 0, W, PH); for (const [im, s, a] of flat) { cx.globalAlpha = a; const j = im === IMG.chest0 ? Math.sin(t * 18) * (Math.sin(t * 2) > .75 ? s.w * .018 : 0) : 0; cx.drawImage(im, s.x - s.w / 2 + j, s.y - s.h, s.w, s.h); cx.globalAlpha = 1; }
}
function signsNow(t) {
  const r = run, q = r.q; if (!q || !q.signs || q.wait || r.card) return; const zy = isZy(), n = q.signs.length, c = "#fffdf0", l = "#f76707";
  if (q.kind !== "boss") { for (const s of q.signs) { if (s.foe.dead) continue; const p = spot(s.foe), sym = show() === "sym", base = Math.min(W / (n > 1 ? 9.5 : 7), PH / (sym ? 5.5 : zy ? 11 : 6.5), sym ? 92 : zy ? 46 : 84) * 1.1; cx.globalAlpha = s.out ? .4 : 1; s.box = sign(s.text, zy, p.x, p.y - p.h * 1.04 - 4, base, n > 1 ? Math.min(W * .325, 330) - 8 : W * .8, c, l, q.hint && s.ok && !q.tap && !zy ? s.o.it[1] : ""); s.hit = {x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h}; cx.globalAlpha = 1; } }
  else { // the boss's words float on both sides of it, or below it on an upright phone
    const up = W < PH, wide = !up && PH < 320 && n > 4 && zy, cols = wide ? 4 : 2, rows = Math.ceil(n / cols), sym = show() === "sym", cw = up ? W / 2 : wide ? W * .155 : Math.min(W * .34, 330), ch = up ? Math.min(PH * .15, 130) : Math.min((PH - 76) / Math.max(rows, 2) * .92, 170), top = up ? PH * .53 : PH < 320 ? 58 : PH * .2, side = up ? W / 4 : Math.min(W * .33, 430), f = Math.min(ch * (sym ? .62 : zy ? .245 : .56), cw / 2.3, 90);
    q.signs.forEach((s, i) => { if (s.done) return; const lone = i === n - 1 && n % 2 && up, x = W / 2 + (lone ? 0 : (i % 2 ? 1 : -1) * (wide ? W * (i % 4 > 1 ? .235 : .4) : side)), y = top + ((i / cols | 0) + 1) * ch - ch * .06 + Math.sin(t * 2.2 + i) * 4; cx.globalAlpha = s.out ? .35 : 1; s.box = sign(s.text, zy, x, y, f, cw - 12, c, l, q.hint && s.ok && !q.tap && !zy ? s.o.it[1] : ""); cx.globalAlpha = 1; });
  }
  if (q.sec && !r.card) { // the fuse: a burning bar that shows the time left
    const k = 1 - clamp(q.clock / q.sec, 0, 1), w = Math.min(W * .46, 360), x = (W - w) / 2, y = PH < 320 ? 22 : 26, red = k < .35; box(x, y, w, 16, "#0009", "#fff"); cx.fillStyle = red ? (Math.sin(t * 14) > 0 ? "#ff6b6b" : "#e03131") : "#ffd43b"; cx.fillRect(x + 3, y + 3, (w - 6) * k, 10); const im = Math.sin(t * 20) * 2; cx.beginPath(); cx.arc(x + 3 + (w - 6) * k, y + 8, 9 + im, 0, 7); cx.fillStyle = "#ff922b"; cx.fill(); cx.beginPath(); cx.arc(x + 3 + (w - 6) * k, y + 8, 5, 0, 7); cx.fillStyle = "#fff3bf"; cx.fill();
  }
}
function answerCard(c) { // the word with zhuyin, and the English; a symbol comes with an example word
  const it = c.it, sym = it[4], w0 = sym ? sym.ex : it, len = w0[0].length, f = Math.min(W / ((len + (sym ? 1.6 : 0)) * 2.1), PH * .17, 92), w = Math.min(W - 16, Math.max((len + (sym ? 1.5 : 0)) * f * 1.62, 190) + 30), h = f * 1.35 + 44 + (c.why ? 34 : 0), x = (W - w) / 2, y = c.low ? PH * .62 - h * .1 : Math.max(46, PH * .1), z = w0[1].split(" "), x0 = W / 2 + (sym ? f * 1.2 : 0); box(x, y, w, h, "#fffdf0", c.p === undefined ? "#e8590c" : "#2f9e44"); const my = y + f * .74 + 6;
  if (sym) { cx.fillStyle = "#e8590c"; drawZy(it[0], W / 2 - f * 1.25, my, f * 1.05); }
  [...w0[0]].forEach((ch, i) => { const q = x0 + (i - (len - 1) / 2) * f * 1.6 - f * .2; cx.fillStyle = "#111"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `800 ${f}px ${FONT}`; cx.fillText(ch, q, my); drawZy(z[i], q + f * .74, my, f * .31); });
  cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = "700 22px system-ui,sans-serif"; cx.fillStyle = "#495057"; cx.fillText(w0[2], W / 2, y + f * 1.35 + 22); if (c.why) { cx.font = `700 17px ${FONT}`; cx.fillStyle = "#c92a2a"; cx.fillText("✗ " + c.why, W / 2, y + h - 18); }
}
function mini() { // the map of where we have been
  const s = PH < 320 ? 58 : 76, k = s / Math.max(MW, MH), x = 6, y = 6; cx.fillStyle = "#0a0d24b0"; cx.fillRect(x, y, MW * k + 4, MH * k + 4); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const u = (cam.x | 0) + a, v = (cam.y | 0) + b; if (u >= 0 && v >= 0 && u < MW && v < MH) seenMap[v * MW + u] = 1; }
  cx.fillStyle = "#c5cbf0"; for (let v = 0; v < MH; v++) for (let u = 0; u < MW; u++) if (!map[v * MW + u] && seenMap[v * MW + u]) cx.fillRect(x + 2 + u * k, y + 2 + v * k, k + .5, k + .5); const X = x + 2 + cam.x * k, Y = y + 2 + cam.y * k; cx.fillStyle = "#f03e3e"; cx.beginPath(); cx.moveTo(X + Math.cos(cam.a) * 7, Y + Math.sin(cam.a) * 7); cx.lineTo(X + Math.cos(cam.a + 2.4) * 6, Y + Math.sin(cam.a + 2.4) * 6); cx.lineTo(X + Math.cos(cam.a - 2.4) * 6, Y + Math.sin(cam.a - 2.4) * 6); cx.fill();
}
let idleT = 0, tickAt = 0, stepAt = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000; last = now; const r = run; Show.draw(dt);
  if (!r) { if (!TEX[theme] || !plan) return; idleT += dt * .3; const n = plan.dirs.length, i = Math.floor(idleT) % n, k = idleT % 1, a = plan.N[i], b = plan.N[i + 1], e = clamp(k / .78, 0, 1), q = clamp((k - .72) / .28, 0, 1), a0 = plan.dirs[i] * Math.PI / 2; let d = (plan.dirs[(i + 1) % n] * Math.PI / 2 - a0 + Math.PI * 5) % (Math.PI * 2) - Math.PI; cam = {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, a: a0 + d * q * q * (3 - 2 * q), bob: 0}; cx.setTransform(D, 0, 0, D, 0, 0); world(); cx.fillStyle = "#0a0d2455"; cx.fillRect(0, 0, W, H); return; }
  if (tween && tween.r === r) { const w = tween, o = w.from, g = w.to; w.t += dt / w.sec; const k = Math.min(1, w.t), e = k * k * (3 - 2 * k); if (g.a !== undefined) cam.a = o.a + (g.a - o.a) * e; else { cam.x = o.x + (g.x - o.x) * e; cam.y = o.y + (g.y - o.y) * e; cam.bob = Math.sin(k * w.sec * 11) * (k < 1 ? 1 : 0); if (t - stepAt > .29) { stepAt = t; Show.sfx("step"); } } if (k >= 1) { tween = null; w.end(); } }
  if (r.rattle && r.foes[0]) r.foes[0].k = Math.sin(t * 40) * .035 * (Math.sin(t * 2.6) > .3 ? 1 : 0); if (r.chest) r.chest.d = Math.max(1.5, Math.hypot(r.chest.at.x - cam.x, r.chest.at.y - cam.y));
  if (dt > .03) { if (++slow > 45 && fine > 1) { fine = 1; slow = 0; size(); } } else slow = Math.max(0, slow - .5); // a slow phone gets a coarser picture
  const q = r.q; for (const f of r.foes) { if (f.dead) f.dead += dt; if (f.hurt) f.hurt = Math.max(0, f.hurt - dt * 2.2); if (f.hit) f.hit = Math.max(0, f.hit - dt * 1.5); if (f.still) continue; const timed = q && q.sec && !q.hold && !q.lock && !f.home, goal = f.home ? f.home - (f.hit || 0) * 1.2 : timed ? FAR - (FAR - NEAR) * clamp(q.clock / q.sec, 0, 1) : f.push ? FAR : q && q.sec ? Math.min(f.d, FAR) : 3.7, v = Math.min(f.push ? 1.8 : timed ? 1.25 : 1.6, Math.max(.55, f.d * .48)), was = f.d; f.d += clamp(goal - f.d, -v * dt, v * dt); if (f.push && Math.abs(f.d - FAR) < .05) f.push = 0; f.walk = clamp((f.walk || 0) + (Math.abs(f.d - was) > .001 ? dt * 5 : -dt * 3), 0, 1); }
  if (q && !q.lock && !q.hold) q.el += dt; if (q && q.sec && !q.lock && !q.hold && !document.hidden) { q.clock += dt; if (q.tap && q.sec - q.clock < 3 && t - tickAt > .45) { tickAt = t; tick2(); } if (q.clock >= q.sec) wrong(q, "(time)"); }
  cx.setTransform(D, 0, 0, D, 0, 0); if (shake > 0) { shake = Math.max(0, shake - dt * 3); if (!Show.calm) cx.translate(Math.sin(t * 60) * 7 * shake, Math.cos(t * 47) * 4 * shake); } world();
  if (r.spark && Math.random() < dt * 34) fx.push({k: "star", x: W / 2 + r.spark * W * .5, y: PH * (.4 + Math.random() * .35), vx: -r.spark * (60 + Math.random() * 190), vy: -30 + Math.random() * 60, g: 20, t: 0, c: ["#ffd43b", "#fff3bf", "#fab005"][Math.random() * 3 | 0], s: 4 + Math.random() * 8});
  const list = r.chest ? [r.chest] : r.foes; if (r.boss && r.L === 9) r.boss.pic = r.boss.hit > .1 ? "b-ogre2" : "b-ogre"; creatures(list, t); gun(t, dt); signsNow(t); effects(dt); if (r.streak >= 3 && Math.random() < dt * 26) Show.burst(W / 2 + Math.random() * 40, PH - Math.min(PH * .36, W * .42, 250) * .7, 2, r.streak >= 5 ? ["#74c0fc", "#fff"] : ["#ff922b", "#ffd43b"], 110, .6, -200); if (r.q && r.q.gold && !r.q.lock && Math.random() < dt * 16) { const f = r.foes[Math.random() * r.foes.length | 0], z = f && spot(f); if (z) Show.burst(z.x + (Math.random() - .5) * z.w, z.y - Math.random() * z.h, 2, Show.GOLD, 60, .7, -60); } if (r.boss && !r.boss.dead) { const w = Math.min(W * .46, 360), x = (W - w) / 2, y = PH < 320 ? 44 : 50; box(x, y, w, 14, "#0009", "#fff"); cx.fillStyle = "#e03131"; cx.fillRect(x + 3, y + 3, (w - 6) * Math.max(0, r.boss.hp) / r.boss.max, 8); }
  if (r.prize) { const p = r.prize, im = IMG[p.pic || "tr" + p.id]; p.t += dt; const e = Math.min(1, p.t * 1.8), s = Math.min(PH * .34, W * .4, 210) * (e < 1 ? e * (1.7 - .7 * e) : 1), x = W / 2, y = PH * (.52 - .2 * e); cx.save(); cx.translate(x, y); cx.rotate(t * .5); for (let i = 0; i < 10; i++) { cx.rotate(Math.PI / 5); cx.fillStyle = "#ffe06688"; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(s * .95, -s * .13); cx.lineTo(s * .95, s * .13); cx.fill(); } cx.restore(); if (im && im.width) cx.drawImage(im, x - s / 2, y - s / 2 + Math.sin(t * 3) * 5, s, s * im.height / im.width); }
  if (r.card) answerCard(r.card); mini();
}
function gun(t, dt) {
  recoil = Math.max(0, recoil - dt * 3.2); const im = IMG[gunArt(gunNow())], s = Math.min(PH * .36, W * .42, 250), x = W / 2 + s * .3 + Math.sin(t * 1.6) * 5 + cam.bob * 9, y = PH - s * .34 + recoil * s * .16 + Math.abs(cam.bob) * 6; if (!im || !im.width) return;
  cx.save(); cx.translate(x, y); cx.rotate(.22); cx.scale(-1 - recoil * .1, 1 + recoil * .1); cx.drawImage(im, -s / 2, -s / 2, s, s); cx.restore();
  if (gunName) { gunName.t += dt; if (gunName.t > 1.4) gunName = null; else { const G = GUNS[gunName.i], f = Math.min(30, W / (G[0].length * 2.2)); cx.globalAlpha = Math.min(1, (1.4 - gunName.t) * 3); const w = G[0].length * f * 1.55 + 24, h = f * 1.7, X = (W - w) / 2, Y = PH - h - 6; box(X, Y, w, h, "#fffdf0", "#f76707"); [...G[0]].forEach((c, i) => { const q = W / 2 + (i - (G[0].length - 1) / 2) * f * 1.55 - f * .22; cx.fillStyle = "#111"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `800 ${f}px ${FONT}`; cx.fillText(c, q, Y + h / 2); drawZy(G[1].split(" ")[i], q + f * .76, Y + h / 2, f * .3); }); cx.globalAlpha = 1; } }
}
function effects(dt) {
  const gy = PH - Math.min(PH * .36, W * .42, 250) * .62;
  const now = fx; fx = []; const keep = now.filter(p => { p.t += dt; if (p.k === "ammo") return ammo(p); if (p.k === "beam") return beam(p); if (p.k === "puff") { const k = p.t / .8; if (k >= 1) return false; cx.globalAlpha = .5 * (1 - k); cx.fillStyle = p.c || "#94d82d"; cx.beginPath(); cx.arc(p.x + Math.sin(p.t * 7) * 5, p.y - p.t * 60, p.s * (1 + k * 1.4), 0, 7); cx.fill(); cx.globalAlpha = 1; return true; }
    if (p.k === "ring") { const k = p.t / .3; if (k > 1) return false; const s = p.at(); for (let i = 0; i < 3; i++) { const q = k - i * .13; if (q < 0) continue; cx.beginPath(); cx.ellipse(W / 2 + (s.x - W / 2) * q, gy + (s.y - s.h / 2 - gy) * q, 46 - 22 * q, 24 - 10 * q, 0, 0, 7); cx.lineWidth = 9 - i * 2; cx.strokeStyle = ["#fff", "#ffd43b", "#ff922b"][i]; cx.stroke(); } return true; }
    if (p.t > .9) return false; p.vy += (p.g || 520) * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = 1 - p.t / .9; cx.fillStyle = p.c; cx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + p.t * 5, q = i % 2 ? p.s * .45 : p.s; cx.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); } cx.fill(); cx.globalAlpha = 1; return true; }); fx = keep.concat(fx);
}
const hitSign = s => { const q = run.q; if (q.hold || q.lock || performance.now() < (q.tapAt || 0)) return; q.tapAt = performance.now() + 400; if (s.ok) right(q, s, s.text); else wrong(q, s.text, s); };
cv.addEventListener("pointerdown", e => { const r = run, q = r && r.q; if (!q || !q.tap || q.lock || q.hold) return; const x = e.clientX, y = e.clientY, inn = b => b && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8, can = q.signs.filter(s => !s.out && !s.done), s = can.find(s => inn(s.box)) || can.find(s => inn(s.hit)); if (s) hitSign(s); });
addEventListener("keydown", e => { const r = run; if (!r) return; if (e.key === "g" && guns().length > 1) return nextGun(); if (r.go && e.key === "ArrowLeft") return r.go(-1); if (r.go && e.key === "ArrowRight") return r.go(1); const q = r.q, s = q && q.tap && !q.lock && q.signs[+e.key - 1]; if (s && !s.out && !s.done) hitSign(s); });

/* ---------- sound ---------- */
function blast() { const a = KAKit.ac(); if (!a || KAKit.muted()) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(90, t + .28); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .32); }
let mus = null; // menu music only: a short synthesized march
function music(on) {
  if (!on) { if (mus) { clearInterval(mus.id); const g = mus.g, a = KAKit.ac(); if (a) g.gain.linearRampToValueAtTime(0, a.currentTime + .5); mus = null; } return; }
  const a = KAKit.ac(); if (mus || !a || KAKit.muted()) return; const g = a.createGain(); g.gain.value = .5; g.connect(a.destination); const N = n => 440 * 2 ** ((n - 69) / 12), L = [62, 0, 65, 67, 69, 0, 67, 65, 62, 0, 60, 62, 65, 0, 62, 0, 70, 0, 69, 67, 69, 0, 65, 0, 67, 65, 64, 60, 62, 0, 0, 0], B = [38, 38, 34, 36]; let i = 0, t = a.currentTime + .1;
  const note = (f, t, d, ty, v) => { const o = a.createOscillator(), e = a.createGain(); o.type = ty; o.frequency.value = f; e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e).connect(g); o.start(t); o.stop(t + d); };
  const tick = () => { if (a.currentTime > t + 1) t = a.currentTime + .05; while (t < a.currentTime + .5) { const n = L[i % 32]; if (n) { note(N(n), t, .3, "square", .06); note(N(n + 12), t, .2, "triangle", .05); } if (i % 2 === 0) note(N(B[(i >> 3) % 4]), t, .22, "sawtooth", .08); if (i % 4 === 0) note(70, t, .12, "sine", .25); i++; t += .17; } };
  mus = {g, id: setInterval(tick, 120)}; tick();
}
function tone(ty, a, b, d, v) { const c = KAKit.ac(); if (!c || KAKit.muted()) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); }
const tick2 = () => tone("square", 1300, 1000, .05, .05);
document.addEventListener("visibilitychange", () => { const r = run, q = r && r.q; if (document.hidden) { music(false); deaf(); if (q) q.hold = true; } else if (q && !q.lock) { if (q.tap) q.hold = false; else msg(micMsg(bi("點ㄉㄧㄢˇ我ㄨㄛˇ，再ㄗㄞˋ說ㄕㄨㄛ！", "Tap here, then talk")), "tapme", () => hear(q)); } });

/* ---------- screens ---------- */
const stars = n => `<span class="st">${"★".repeat(n)}<s>${"★".repeat(3 - n)}</s></span>`;
let scr = "home";
function page(name, html, acts) { scr = name; const u = $("ui"); u.hidden = false; u.innerHTML = `<div class="panel">${html}</div>`; for (const s in acts) u.querySelectorAll(s).forEach(b => b.onclick = () => { KAKit.sfx("tap"); acts[s](b); }); }
const TITLE = "聲ㄕㄥ音ㄧㄣ大ㄉㄚˋ砲ㄆㄠˋ";
function home() {
  page("home", `<h1>${zh(TITLE)}<span class="en">Voice Blaster</span></h1>${FIXED ? "" : `<div class="row">${["nora", "lucas"].map(k => `<button class="b kid ${k}${k === kid ? " on" : ""}" data-k="${k}"><img src="art/f-${k}.webp" alt="">${NAME[k]}</button>`).join("")}</div>`}
  <div class="row" style="margin:14px 0 12px"><button class="b go">${bi("開ㄎㄞ始ㄕˇ", "Start")}</button></div>
  <div class="row"><button class="b sm" id="mu">${KAKit.muted() ? "🔇" : "🔊"} ${bi("音ㄧㄣ效ㄒㄧㄠˋ", KAKit.muted() ? "Sound off" : "Sound on")}</button><button class="b sm" id="rs">${bi("清ㄑㄧㄥ除ㄔㄨˊ", "Reset records")}</button></div>`,
  {".kid": b => { kid = db.kid = b.dataset.k; db.save(); home(); }, ".go": () => { music(true); mapPage(); }, "#mu": () => { KAKit.muted(!KAKit.muted()); if (KAKit.muted()) music(false); home(); },
   "#rs": () => KAKit.resetGate({kids: ["nora", "lucas"], onReset: ks => { ks.forEach(k => { if (db.kids) delete db.kids[k]; }); db.save(); home(); }})});
}
function mapPage() { Show.cut();
  const st = V2().st, tr = V2().tr; music(true);
  page("map", `<div class="grid ten">${LEVELS.map((m, i) => `<button class="ms" data-i="${i}"><b class="no">${i + 1}</b><img src="art/b-${PLAN[i].boss}.webp" alt=""><span class="zt">${zh(m.zh)}</span><span class="en">${m.en}</span><span class="ln">${(mode() === "say" && !canSpeak(i) ? "⚠ " : "") + stars(m.show === "sym" ? Math.max(st[i + ":tap"] || 0, st[i + ":say"] || 0) : st[i + ":" + mode()] || 0)}<span class="tc">◆${[0, 1, 2].filter(k => tr.includes(i * 3 + k)).length}/3</span></span></button>`).join("")}</div>
  <div class="row"><button class="b sm md${mode() === "say" ? " on" : ""}" data-m="say">${bi("用ㄩㄥˋ說ㄕㄨㄛ的˙ㄉㄜ", "Say it")}</button><button class="b sm md${mode() === "tap" ? " on" : ""}" data-m="tap">${bi("用ㄩㄥˋ點ㄉㄧㄢˇ的˙ㄉㄜ", "Listen, tap")}</button><button class="b sm" id="tb">${bi("寶ㄅㄠˇ物ㄨˋ", `${tr.length}/30`)}</button><button class="b sm" id="gk">${bi("大ㄉㄚˋ砲ㄆㄠˋ", `${guns().length}/${GUNS.length}`)}</button><button class="b sm" id="bk">${bi("回ㄏㄨㄟˊ去ㄑㄩˋ", "Back")}</button></div>`,
  {".ms": b => begin(+b.dataset.i), "#bk": home, "#tb": shelf, "#gk": rack, ".md": b => { if (b.dataset.m === "say" && !Ear.can && !Sym.can) return micDoor(-1, Ear.home ? "home" : "none"); db.mode = b.dataset.m; db.save(); mapPage(); }});
}
function rack() { // the cannons found so far; tap one to use it and hear its name
  const own = guns(); page("rack", `<h2>${bi("我ㄨㄛˇ的˙ㄉㄜ大ㄉㄚˋ砲ㄆㄠˋ", `My cannons: ${own.length} / ${GUNS.length}`)}</h2><div class="grid rack">${GUNS.map((G, i) => own.includes(i) ? `<button class="tr${i === gunNow() ? " on" : ""}" data-i="${i}" aria-label="${G[2]}"><img src="art/${gunArt(i)}.webp" alt=""></button>` : `<div class="tr no">?</div>`).join("")}</div><div id="tn" class="note">${wordLine(GUNS[gunNow()])}</div><div class="row" style="margin-top:8px"><button class="b" id="mp">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
  {"button.tr": b => { const i = +b.dataset.i; music(false); useGun(i); $("ui").querySelectorAll("button.tr").forEach(x => x.classList.toggle("on", x === b)); $("tn").innerHTML = wordLine(GUNS[i]); if (i) Show.sfx("g" + i); else blast(); setTimeout(() => { if (scr === "rack" && gunNow() === i) speak([GUNS[i]]); }, 450); }, "#mp": () => { hush(); mapPage(); }});
}
const wordLine = T => `<span style="font-size:24px">${wordZ(T)}</span> ${T[2]}`;
function shelf() { // every treasure found so far; tap one to hear its name
  const tr = V2().tr; page("shelf", `<h2>${bi("我ㄨㄛˇ的˙ㄉㄜ寶ㄅㄠˇ物ㄨˋ", `My treasures: ${tr.length} / 30`)}</h2><div class="grid tre">${TREASURES.map((T, i) => tr.includes(i) ? `<button class="tr" data-i="${i}" aria-label="${T[2]}"><img src="art/tr${i}.webp" alt=""></button>` : `<div class="tr no">?</div>`).join("")}</div><div id="tn" class="note">${tr.length ? "Tap a treasure to hear its name." : "Find them in the mazes: follow the gold sparkles."}</div><div class="row" style="margin-top:8px"><button class="b" id="mp">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
  {"button.tr": b => { const T = TREASURES[+b.dataset.i]; music(false); $("tn").innerHTML = `<span style="font-size:24px">${wordZ(T)}</span> ${T[2]}`; speak([T]); }, "#mp": () => { hush(); mapPage(); }});
}
function begin(L) { db.lv = L; db.save(); if (mode() !== "say") return void start(L, "tap"); if (isSym(L)) return void (Sym.can && Sym.works && known(L) ? start(L, "say") : symDoor(L, Sym.can ? "" : "nomic")); Sym.close(); if (!Ear.can) return micDoor(L, Ear.home ? "home" : "none"); Ear.works ? start(L, "say") : micDoor(L, ""); }
/* Teaching the megaphone a kid's own voice, one level's symbols at a time. Only a print of each sound is kept, in this kid's
   records on this device (V2().vo), so resetting a kid's records also forgets the voice. */
const known = L => { const v = Sym.taught(V2().vo); return !!v && LEVELS[L].items.every(it => v.reviewed?.includes(it[1]) && (v[it[1]] || v.no?.includes(it[1]))); };
function symDoor(L, why) {
  music(false); Sym.load().catch(() => {}); const k = known(L), n = LEVELS[L].items.length;
  page("sym", `<h2>${bi("教ㄐㄧㄠ大ㄉㄚˋ砲ㄆㄠˋ聽ㄊㄧㄥ你ㄋㄧˇ的˙ㄉㄜ聲ㄕㄥ音ㄧㄣ！", "Teach the cannon your voice!")}</h2><div class="row"><img src="art/mega.webp" alt="" style="width:92px;height:92px;object-fit:contain"></div>
  <p class="note" id="mw">${WHY[why] || (k ? "The cannon knows your voice. Turn on the microphone and play." : `Say and confirm each of the ${n} symbols. You can redo any recording.`)}</p><p class="note">Grown-ups: the sound never leaves this device, and no recording is kept.</p>
  <div class="row" style="margin-top:12px"><button class="b go" id="so">${k ? bi("開ㄎㄞ始ㄕˇ", "Play") : bi("開ㄎㄞ始ㄕˇ教ㄐㄧㄠ", "Start")}</button>${k ? `<button class="b" id="sa">${bi("重ㄔㄨㄥˊ新ㄒㄧㄣ教ㄐㄧㄠ", "Teach again")}</button>` : ""}<button class="b" id="mt">${bi("用ㄩㄥˋ點ㄉㄧㄢˇ的˙ㄉㄜ", "Tap instead")}</button></div>`,
  {"#mt": () => { Sym.close(); start(L, "tap"); }, "#sa": () => teach(L, true), "#so": () => k ? wake(L) : teach(L, false)});
}
const say_ = t => { const e = $("mw"); if (e) e.textContent = t; };
function wake(L) { say_("One moment…"); KAKit.ac(); Sym.hear(() => {}, () => { Sym.stop(); if (scr === "sym") start(L, "say"); }, w => symDoor(L, w)); }
function teach(L, again) {
  Show.cut(); KAKit.ac(); const old = Sym.taught(V2().vo), vo = old ? {...old, no: [...(old.no || [])], reviewed: [...(old.reviewed || [])]} : {ver: Sym.VER, no: [], reviewed: []};
  const all = LEVELS[L].items, group = all.map(it => it[1]); let i = 0, round = 0, candidate = null, phase = "ready", reviewing = false;
  // Legacy v2.4 templates were accepted using a loose second-choice test. They must be re-confirmed before use.
  for (const c of group) if (again || !vo.reviewed.includes(c)) { delete vo[c]; vo.no = vo.no.filter(x => x !== c); vo.reviewed = vo.reviewed.filter(x => x !== c); }
  const checked = c => vo.reviewed.includes(c) && (vo[c] || vo.no.includes(c));
  i = all.findIndex(it => !checked(it[1])); if (i < 0) i = 0;
  function stopTake() { round++; Sym.stop(); hush(); candidate = null; }
  function draw(note = "") {
    const it = all[i], c = it[1], saved = checked(c), match = phase === "match", ready = phase === "ready";
    const status = note || (match ? "辨識相符！請確認念法正確。 / Match — confirm before saving." : phase === "retry" ? "再念一次。 / Try again." : saved && ready ? "已確認，可重錄。 / Previously confirmed." : "請念畫面上的注音。 / Say the symbol.");
    page("teach", `<h2>${bi("教ㄐㄧㄠ大ㄉㄚˋ砲ㄆㄠˋ", "Teach your cannon")}</h2><div id="tc">${c}</div><div class="note">${i + 1}/${all.length} · ${group.filter(checked).length}/${all.length} 確認 confirmed</div><div id="tb2"><i style="width:${group.filter(checked).length / all.length * 100}%"></i></div><p class="note teachStatus" id="mw" role="status">${status}</p><div class="row teachButtons"><button class="b" id="tp">${reviewing ? bi("回ㄏㄨㄟˊ去ㄑㄩˋ", "Review") : i ? bi("上ㄕㄤˋ一ㄧ個˙ㄍㄜ", "Back") : bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button><button class="b" id="th">🔊 ${bi("聽ㄊㄧㄥ", "Hear")}</button><button class="b" id="trr">${bi("重ㄔㄨㄥˊ錄ㄌㄨˋ", "Re-record")}</button>${match || (ready && saved) ? `<button class="b teachKeep" id="tk">${bi("確ㄑㄩㄝˋ認ㄖㄣˋ", "Confirm / next")}</button>` : `<button class="b" id="tn">${bi("跳ㄊㄧㄠˋ過ㄍㄨㄛˋ", "Skip")}</button>`}</div>`,
      {"#tp": () => { stopTake(); if (reviewing) { reviewing = false; return review(); } if (!i) { Sym.close(); return mapPage(); } i--; visit(); }, "#th": () => demo(it), "#trr": () => record(), "#tn": () => advance(false), "#tk": () => advance(true)});
  }
  function record(note = "") {
    stopTake(); phase = "listening"; draw(note || "準備麥克風… / Getting ready…"); const me = round, it = all[i], c = it[1]; Sym.mute(.28);
    Sym.hear(e => { if (scr !== "teach" || round !== me || phase !== "listening") return;
      // Check all 37 symbols, not merely this level. Only the highest-ranked sound with a margin may be saved.
      const ranked = Sym.scores(e, Sym.ORDER, null), best = ranked[0], gap = best.s - ranked[1].s;
      Sym.stop(); if (best.c === c && Number.isFinite(gap) && gap >= .5) { candidate = e; phase = "match"; draw(`辨識：${best.c} ✓ / Match. Confirm or re-record.`); }
      else { candidate = null; phase = "retry"; draw(`聽到：${best.c}，請再念 ${c}。 / Not sure. Re-record.`); }
    }, () => { if (round === me && scr === "teach") say_(note || "請念！ / Listening…"); }, w => { if (round === me && scr === "teach") { phase = "retry"; draw(WHY[w] || "Microphone unavailable. Try again."); } });
  }
  function demo(it) { stopTake(); phase = "ready"; draw("聽示範… / Listen first…"); const me = round; speak([it]).then(() => { if (round === me && scr === "teach") record(); }); }
  function visit() { stopTake(); phase = "ready"; if (checked(all[i][1])) draw(); else record(); }
  function advance(keep) {
    const c = all[i][1]; if (keep && !candidate && !checked(c)) return;
    if (keep && candidate) { vo[c] = Sym.pack(candidate.z); vo.no = vo.no.filter(x => x !== c); }
    if (!keep) { delete vo[c]; if (!vo.no.includes(c)) vo.no.push(c); }
    if (!vo.reviewed.includes(c)) vo.reviewed.push(c);
    stopTake(); if (reviewing) { reviewing = false; return review(); } if (++i < all.length) return visit();
    const missing = all.findIndex(it => !checked(it[1])); if (missing >= 0) { i = missing; return visit(); }
    review();
  }
  function review() {
    stopTake(); const n = group.filter(c => vo[c] && vo.reviewed.includes(c)).length;
    page("teachReview", `<h2>${bi("錄ㄌㄨˋ音ㄧㄣ完ㄨㄢˊ成ㄔㄥˊ", "Review your voice")}</h2><p class="note">${n}/${all.length} 確認 confirmed · ${all.length - n} 跳過 skipped</p><div class="row teachReview">${all.map((it,j) => `<button class="b" data-review="${j}">${it[1]} ${vo[it[1]] ? "✓" : "—"}</button>`).join("")}</div><div class="row" style="margin-top:8px"><button class="b go" id="tf">${bi("儲ㄔㄨˇ存ㄘㄨㄣˊ並ㄅㄧㄥˋ玩ㄨㄢˊ", "Save & play")}</button><button class="b" id="tmap">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
      {"[data-review]": b => { reviewing = true; i = +b.dataset.review; record(); }, "#tf": () => { V2().vo = vo; db.save(); Sym.stop(); hush(); start(L, "say"); }, "#tmap": () => { Sym.close(); mapPage(); }});
  }
  visit();
}
const WHY = {
  tap: "Tap the button again to turn the microphone on.", model: "The listening part could not load. Check the internet and try again, or play by tapping.",
  home: "單音可以在主畫面版辨識；拼音與詞語需要 Safari 瀏覽器。請在 Safari 開啟本遊戲，或自行選擇點選。 / Single symbols work here. Blending and words need a Safari tab; open this game in Safari or choose tapping.",
  none: "This browser cannot listen to speech. Use Safari or Chrome to play with your voice.",
  blocked: "The microphone or speech recognition is blocked. Allow both for this page (words also need Siri or Dictation). Or play by tapping.",
  nomic: "No microphone was found. Play by tapping instead.", network: "Listening needs the internet. Play by tapping instead."};
// The first voice mission starts here: one tap turns the microphone on, and saying 你好 proves it works before any score counts.
function micDoor(L, why) {
  music(false); const ok = Ear.can && why !== "none" && why !== "home";
  page("mic", `<h2>${bi("說ㄕㄨㄛ「你ㄋㄧˇ好ㄏㄠˇ」開ㄎㄞ門ㄇㄣˊ！", "Say 你好 to open the door!")}</h2><div class="row"><img src="art/mic.webp" alt="" style="width:78px;height:78px"></div><p class="note" id="mw">${WHY[why] || "Grown-ups: the browser asks for the microphone. It sends the sound to Apple or Google to turn it into words."}</p>
  <div class="row" style="margin-top:12px">${ok ? `<button class="b go" id="mo">${bi("開ㄎㄞ始ㄕˇ說ㄕㄨㄛ", "Turn on and talk")}</button>` : ""}<button class="b" id="mt">${bi("用ㄩㄥˋ點ㄉㄧㄢˇ的˙ㄉㄜ", "Tap this level")}</button>${Ear.home ? `<button class="b" id="mc">${bi("複ㄈㄨˋ製ㄓˋ連ㄌㄧㄢˊ結ㄐㄧㄝˊ", "Copy Safari link")}</button>` : ""}<button class="b" id="mb">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
  {"#mt": () => { deaf(); L >= 0 ? start(L, "tap") : mapPage(); }, "#mb": () => { deaf(); mapPage(); }, "#mc": () => { const url = location.href; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => say_("已複製！在 Safari 貼上。 / Copied. Paste into Safari.")).catch(() => prompt("Copy this URL into Safari",url)); else prompt("Copy this URL into Safari",url); }, "#mo": () => { Show.cut(); const say = t => { const e = $("mw"); if (e) e.textContent = t; };
    Ear.listen([["ㄋㄧˇ ㄏㄠˇ"]], {live: () => say("Listening… 你好!"), partial: t => say("I hear: " + t), hit: () => { KAKit.sfx("win"); setTimeout(() => { if (scr === "mic") L >= 0 ? start(L, "say") : mapPage(); }, 500); }, miss: t => say(`I heard 「${t}」. The microphone works. Tap the button and say 你好 again.`), tap: () => say("Tap the button again, then say 你好."), fail: w => micDoor(L, w)}); }});
}
function result(r, s, max) {
  const nx = (r.L + 1) % LEVELS.length, rest = [...new Set(r.missed)].slice(0, 3), tip = rest[0] || r.bankTip || LEVELS[r.L].items[Math.random() * LEVELS[r.L].items.length | 0], real = tip[4] ? tip[4].ex : tip;
  page("result", `<h2>${bi("過ㄍㄨㄛˋ關ㄍㄨㄢ了˙ㄌㄜ！", `Level ${r.L + 1} complete!`)}</h2><div style="font-size:40px" class="big">${stars(s).replace("★".repeat(s), [..."★".repeat(s)].map((c, i) => `<b style="animation-delay:${.25 + i * .38}s">${c}</b>`).join(""))}</div><div style="font-size:21px;margin:2px 0 6px">${NAME[kid]} ★ ${r.pts}${r.found.length ? ` <span class="row" style="display:inline-flex;vertical-align:middle;gap:4px">${r.found.map(i => `<img src="art/tr${i}.webp" alt="" style="height:40px">`).join("")}</span>` : ""}</div>
  ${rest.length ? `<div class="note">${bi("再ㄗㄞˋ練ㄌㄧㄢˋ習ㄒㄧˊ", "Practice these")}</div><div class="row" style="font-size:26px;margin-top:4px">${rest.map(wordOf).join("<span>·</span>")}</div>` : ""}<p class="note">Real life: find or say ${wordZ(real)} (${real[2]}) today.${r.found.length < CHESTS ? " Treasure is still hidden in this maze." : ""}</p>
  <div class="row" style="margin-top:10px"><button class="b go" id="nx">${bi("下ㄒㄧㄚˋ一ㄧ關ㄍㄨㄢ", `Next: ${nx + 1} ${LEVELS[nx].en} ▶`)}</button><button class="b" id="ag">${bi("再ㄗㄞˋ玩ㄨㄢˊ", "Again")}</button><button class="b" id="mp">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
  {"#nx": () => begin(nx), "#ag": () => begin(r.L), "#mp": mapPage});
}

/* ---------- go ---------- */
(async () => { size(); home(); load("mic"); theme = clamp(db.lv | 0, 0, 9); maze(theme); await loadLevel(theme); requestAnimationFrame(frame); loadGuns(); })();
window.__test = {
  state: () => run ? {screen: "play", L: run.L, step: run.dots.length, fork: !!run.go && !$("fork").hidden, dec: !!run.go && !$("dec").hidden, box: run.box, spark: run.spark || 0, q: run.q && {kind: run.q.kind, tap: run.q.tap, tryNo: run.q.tryNo, lock: run.q.lock, hold: run.q.hold, sec: run.q.sec, left: run.q.items.filter(o => !o.done).map(o => o.it[0]), signs: run.q.signs.map(s => s.text)}, pts: run.pts, boss: run.boss && run.boss.hp, streak: run.streak, talking: Show.talking, ear: Ear.on || Sym.on} : {screen: scr},
  solve: () => { const q = run && run.q; if (q && !q.lock) { const s = q.signs.find(s => s.ok && !s.done); if (s) right(q, s, "test"); } }, miss: () => { const q = run && run.q; if (q && !q.lock) { const s = q.tap && q.signs.find(s => !s.ok && !s.out); wrong(q, s ? s.text : "測試", s || undefined); } },
  go: () => run && run.go && run.go(run.spark), start, page: n => ({home, map: mapPage, shelf, rack, mic: () => micDoor(0, "home")})[n]()
};

