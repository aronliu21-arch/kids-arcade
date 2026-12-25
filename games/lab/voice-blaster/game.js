/* Voice Blaster: walk a 3D maze, read the word on each monster out loud, and the megaphone fires.
   Parts: helpers · world (raycaster) · signs and sprites · run (one mission) · screens · music · test hook. */
"use strict";
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// "聲ㄕㄥ音ㄧㄣ" -> characters with zhuyin on the right. ㄧ is drawn as 一 so it lies flat in every font, as in textbooks.
const col = z => { const n = z[0] === "˙", t = (z.match(/[ˊˇˋ]/) || [""])[0], b = z.replace(/[˙ˊˇˋ]/g, ""); return `<span class="zy"><span class="zv">${n ? "<b>˙</b>" : ""}${[...b].map(c => `<b>${c === "ㄧ" ? "一" : c}</b>`).join("")}</span>${t ? `<i>${t}</i>` : ""}</span>`; };
const zh = s => s.replace(/([\u4e00-\u9fff])([˙\u3105-\u3129]+[ˊˇˋ]?)/g, (m, c, z) => `<span class="zc">${c}${col(z)}</span>`);
const bi = (z, e) => zh(z) + `<span class="en">${e}</span>`;
const wordZ = w => { const z = w[1].split(" "); return zh([...w[0]].map((c, i) => c + z[i]).join("")); };

/* ---------- saved data ---------- */
const URLKID = (new URLSearchParams(location.search).get("kid") || "").toLowerCase(), FIXED = URLKID === "nora" || URLKID === "lucas";
const db = KAKit.store("voice-blaster", {kid: "lucas", mode: "", lv: 1}); let kid = FIXED ? URLKID : db.kid === "nora" ? "nora" : "lucas";
const KD = () => KAKit.kidData(db, kid);
// Both kids know all of zhuyin and early characters. Lucas gets more time and a hint; Nora gets closer look-alikes.
const TUNE = {nora: {say: 13, tap: 8, hint: false, near: 2}, lucas: {say: 19, tap: 13, hint: true, near: 1}};
const NAME = {nora: "Nora", lucas: "Lucas"}, BADGE = {nora: "#7048e8", lucas: "#f76707"};
if (!db.mode) db.mode = Ear.can ? "say" : "tap";
const mode = () => Ear.can ? db.mode : "tap";

/* ---------- pictures ---------- */
const IMG = {}, FOES = ["slime", "bat", "ghost", "minion", "healer", "bomber", "knight", "snail", "spider"], BOSS = {1: ["tree", "crab", "ice", "train", "ogre"], 2: ["knight", "pirate", "sky", "star", "ogre"]};
const load = n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `art/${n}.webp`; IMG[n] = i; });
const themeOf = m => MISSIONS.filter(x => x.lv === m.lv).indexOf(m), bossOf = m => "b-" + BOSS[m.lv][themeOf(m)];

/* ---------- world: a grid maze seen from inside ---------- */
const cv = $("view"), cx = cv.getContext("2d"), low = document.createElement("canvas"), lx = low.getContext("2d");
let W = 0, H = 0, PH = 0, D = 1, RW = 0, RH = 0, buf = null, px32 = null;
function size() {
  D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
  PH = H - ($("bar").hidden ? 0 : $("bar").offsetHeight); const s = Math.min(1, 420 / Math.max(W, PH)); RW = Math.round(W * s); RH = Math.round(PH * s); low.width = RW; low.height = RH; buf = lx.createImageData(RW, RH); px32 = new Uint32Array(buf.data.buffer);
}
addEventListener("resize", size);
const TEX = [];
function tex(im, brick) { // 128x128 pixels, optionally with stone-block lines
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); try { g.drawImage(im, 0, 0, 128, 128); } catch (e) { g.fillStyle = "#777"; g.fillRect(0, 0, 128, 128); }
  if (brick) for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { const x = k * 64 + (r % 2) * 32, y = r * 32; g.fillStyle = "#ffffff30"; g.fillRect(x + 2, y + 2, 60, 4); g.fillRect(x + 2, y + 2, 4, 28); g.fillStyle = "#00000058"; g.fillRect(x + 2, y + 27, 60, 4); g.fillRect(x + 59, y + 2, 4, 29); g.fillStyle = "#000000a0"; g.fillRect(x, y, 64, 2); g.fillRect(x, y, 2, 32); }
  return new Uint32Array(g.getImageData(0, 0, 128, 128).data.buffer);
}
const LEG = 7, DIRS = [[1, 0], [0, 1], [1, 0], [0, -1]]; // the path goes east, south, east, north and so on, so it never crosses itself
let map = [], MW = 0, MH = 0, nodes = [], theme = 0, cam = {x: 0, y: 0, a: 0, bob: 0};
function maze(legs) {
  nodes = [{x: 3.5, y: 3.5}]; for (let i = 0; i < legs; i++) { const d = DIRS[i % 4], p = nodes[i]; nodes.push({x: p.x + d[0] * LEG, y: p.y + d[1] * LEG}); }
  MW = Math.max(...nodes.map(n => n.x)) + 5 | 0; MH = Math.max(...nodes.map(n => n.y)) + 5 | 0; map = new Uint8Array(MW * MH).fill(1);
  const dig = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = (x | 0) + i, b = (y | 0) + j; if (a > 0 && b > 0 && a < MW - 1 && b < MH - 1) map[b * MW + a] = 0; } };
  for (let i = 0; i < legs; i++) { const a = nodes[i], d = DIRS[i % 4]; for (let k = 0; k <= LEG; k++) dig(a.x + d[0] * k, a.y + d[1] * k, 1); }
}
const ang = i => Math.atan2(DIRS[i % 4][1], DIRS[i % 4][0]), focal = () => Math.min(W * 1.15, PH * 1.05);
function world() {
  const T = TEX[theme]; if (!T) return; const f = focal() * RW / W, hz = Math.round(RH * .46 + cam.bob * RH * .012), ca = Math.cos(cam.a), sa = Math.sin(cam.a), wall = T.wall, flo = T.floor;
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

/* ---------- one mission ---------- */
let run = null, last = 0, fx = [], recoil = 0, shake = 0, beat = 0;
const NORMAL = 8, BOSSHP = 3, FAR = 5.2, NEAR = 1.5;
function start(m) {
  const k = KD(), bank = m.words.map(w => ({id: m.id + ":" + w[0], w})), pick = KAKit.pickUnseen(bank, k.seen, NORMAL + BOSSHP).map(b => b.w);
  music(false); $("ui").hidden = true; $("ui").innerHTML = ""; $("bar").hidden = $("prog").hidden = false; theme = themeOf(m); maze(NORMAL + 2); size();
  run = {m, words: pick, i: 0, pts: 0, res: [], state: "walk", foes: [], t: 0, foe: mix(FOES), alive: true, missed: []};
  cam = {x: nodes[0].x, y: nodes[0].y, a: ang(0), bob: 0}; $("face").innerHTML = `<img src="art/f-${kid}.webp" alt="">`; $("nm").textContent = NAME[kid]; $("nm").style.background = BADGE[kid]; $("say").hidden = false; hud(); fight();
}
const isBoss = () => run.i >= NORMAL;
function hud() { $("pts").textContent = "★ " + run.pts; $("prog").innerHTML = run.words.map((w, i) => `<i class="${run.res[i] === 2 ? "a" : run.res[i] === 1 ? "b" : run.res[i] === 0 ? "c" : i === run.i ? "n" : ""}"></i>`).join(""); }
function msg(h, cls, f) { const m = $("msg"); m.className = cls || ""; m.innerHTML = h[0] === "<" && h.includes("<img") ? h : `<span>${h}</span>`; m.onclick = f || null; }
const later = (f, ms) => { const r = run; setTimeout(() => { if (run === r && r) f(); }, ms); };
function fight() {
  const r = run, w = r.words[r.i], lv = r.m.lv, form = x => lv === 1 ? x[1] : x[0]; r.w = w; r.tryNo = 1; r.card = null; r.hint = false; r.lock = true; r.heard = "";
  const pic = isBoss() ? bossOf(r.m) : "m-" + r.foe[r.i % r.foe.length]; let list = [{text: form(w), ok: true, pic}];
  if (mode() === "tap") { // two wrong monsters: look-alikes of this word, or other words from the mission
    const near = mix(w[3]).slice(0, TUNE[kid].near), rest = mix(r.m.words.filter(x => x !== w)).map(form), wrong = near.concat(rest).slice(0, 2), pics = mix(FOES.filter(p => "m-" + p !== pic));
    list = mix(list.concat(wrong.map((t, i) => ({text: t, ok: false, pic: isBoss() ? pic : "m-" + pics[i]}))));
  }
  r.foes = list.map((o, i) => ({...o, k: list.length === 1 ? 0 : i - 1, d: FAR, dead: 0, ph: Math.random() * 6})); r.state = "come"; r.t = 0; hud(); ask(true);
}
const sayWord = (w, cb) => KAVoice.say(w[0], {rate: .7, onEnd: cb || (() => {})});
function ask(first) { // opens one try
  const r = run; r.lock = false; r.clock = 0; r.state = "fight";
  if (mode() === "tap") { msg(bi("聽ㄊㄧㄥ，點ㄉㄧㄢˇ對ㄉㄨㄟˋ的˙ㄉㄜ", "Tap what you hear")); r.hold = true; const n = r.i, t = r.tryNo; sayWord(r.w, () => { if (run === r && r.i === n && r.tryNo === t) r.hold = false; }); }
  else { r.hold = true; hear(); }
}
const EARMSG = () => `<img src="art/mic.webp" alt=""><span>${bi("大ㄉㄚˋ聲ㄕㄥ說ㄕㄨㄛ！", "Say it out loud!")}</span>`;
function hear() {
  const r = run; msg("…"); $("say").hidden = !(TUNE[kid].hint && r.tryNo > 1);
  Ear.listen(r.w[1], {
    live: () => { if (run !== r) return; r.hold = false; msg(EARMSG(), "ear"); },
    partial: t => { if (run === r) msg(`<img src="art/mic.webp" alt=""><span>${t}…</span>`, "ear"); },
    hit: t => { if (run === r) { r.heard = t; right(r.foes[0], t); } },
    miss: t => { if (run === r) wrong(t); },
    tap: () => { if (run !== r) return; r.hold = true; msg(`<img src="art/mic.webp" alt=""><span>${bi("點ㄉㄧㄢˇ我ㄨㄛˇ，再ㄗㄞˋ說ㄕㄨㄛ！", "Tap here, then talk")}</span>`, "tapme", () => hear()); },
    fail: why => { if (run !== r) return; const m = r.m; leave(); micDoor(m, why); }
  });
}
function log(given, ok) { const r = run; try { if (window.KA) KA.answer({q: (mode() === "tap" ? "Hear and find: " : "Read aloud: ") + (r.m.lv === 1 ? r.w[1] : r.w[0]), qid: `vb:${r.m.id}:${r.w[0]}`, given, expected: r.w[0], correct: ok, tryNo: r.tryNo, topic: `L${r.m.lv} ${r.m.en}`}); } catch (e) {} }
function right(f, given) {
  const r = run; if (r.lock) return; r.lock = true; Ear.stop(); KAVoice.stop(); log(given, true); const p = KAKit.score(r.tryNo); r.pts += p; r.res[r.i] = p; if (r.tryNo > 1) r.missed.push(r.w); fire(f, p);
}
function wrong(given, foe) {
  const r = run; if (r.lock) return; r.lock = true; Ear.stop(); KAVoice.stop(); log(given, false); KAKit.sfx("buzz"); shake = 1; if (foe) foe.out = true;
  if (r.tryNo === 1) {
    r.tryNo = 2; r.hold = true; r.hint = TUNE[kid].hint; const heard = foe ? bi("再ㄗㄞˋ聽ㄊㄧㄥ一ㄧ次ㄘˋ！", "Not that one. Listen again") : given === "(time)" ? bi("再ㄗㄞˋ試ㄕˋ一ㄧ次ㄘˋ！", "Too slow. Try again") : `<span>「${given.slice(0, 8)}」<span class="en">I heard this. Try again</span></span>`;
    msg(heard); r.foes.forEach(f => f.push = 1); later(() => { if (r.hint && !foe && mode() === "say") sayWord(r.w, () => { if (run === r) ask(); }); else ask(); }, 1300); return;
  }
  // second miss: show and say the answer, then clear the monster anyway
  r.res[r.i] = 0; r.missed.push(r.w); r.foes.forEach(f => { if (!f.ok) f.out = true; }); msg(bi("答ㄉㄚˊ案ㄢˋ在ㄗㄞˋ這ㄓㄜˋ裡ㄌㄧˇ", foe && r.m.lv === 1 ? "Check each tone mark" : foe ? "Check each character" : "This is how it reads"));
  r.card = {w: r.w, why: foe ? foe.text : ""}; later(() => sayWord(r.w), 250); later(() => fire(r.foes.find(f => f.ok), 0), 2900);
}
function fire(f, p) {
  const r = run; r.state = "shot"; recoil = 1; blast(); fx.push({k: "ring", f, t: 0}); r.foes.forEach(o => { if (o !== f) o.out = true; });
  later(() => { const s = spot(f); f.dead = .001; KAKit.sfx(p ? "ding" : "pop"); for (let i = 0; i < 26; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 260; fx.push({k: "star", x: s.x, y: s.y - s.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, c: ["#ffd43b", "#69db7c", "#74c0fc", "#ff8787"][i % 4], s: 5 + Math.random() * 9}); }
    r.card = {w: r.w, p}; hud(); if (p) { msg(bi("打ㄉㄚˇ中ㄓㄨㄥˋ了˙ㄌㄜ！", p === 2 ? "Hit! +2" : "Hit! +1")); later(() => sayWord(r.w), 200); } later(next, p ? 2100 : 1100); }, 280);
}
function next() {
  const r = run, id = r.m.id + ":" + r.w[0], k = KD(); if (!k.seen.includes(id)) k.seen.push(id); db.save(); r.card = null; r.i++;
  if (r.i >= r.words.length) return finish(); if (r.i > NORMAL) return fight(); r.state = "walk"; r.t = 0; r.foes = []; hud(); msg(r.i === NORMAL ? bi("大ㄉㄚˋ魔ㄇㄛˊ王ㄨㄤˊ來ㄌㄞˊ了˙ㄌㄜ！", "Here comes the boss!") : "");
}
function leave() { Ear.stop(); KAVoice.stop(); run = null; fx = []; $("bar").hidden = $("prog").hidden = true; $("ui").hidden = false; size(); }
$("quit").onclick = () => { if (run) { leave(); mapPage(); } };
$("say").onclick = () => { const r = run; if (!r || r.lock) return; if (mode() === "tap") return sayWord(r.w); Ear.stop(); r.hold = true; msg("…"); sayWord(r.w, () => { if (run === r && !r.lock) hear(); }); };
function finish() {
  const r = run, max = r.words.length * 2, s = r.pts >= max * .9 ? 3 : r.pts >= max * .6 ? 2 : 1, k = KD(), key = r.m.id + ":" + mode(); k.settings.st = k.settings.st || {}; k.settings.st[key] = Math.max(s, k.settings.st[key] || 0); k.stars = Object.values(k.settings.st).reduce((a, b) => a + b, 0); db.save(); leave(); KAKit.sfx("win"); result(r, s, max);
}

/* ---------- drawing ---------- */
const spot = f => { const u = focal() / f.d, im = IMG[f.pic], big = f.pic[0] === "b" ? 1.12 : .72, h = Math.max(u * big, PH * (PH < 320 ? .34 : .2)), y = PH * .46 + Math.max(u * .5, h * (PH < 320 ? .8 : .55)), gap = run && run.foes.length > 1; return {x: W / 2 + f.k * Math.min(W * .325, 330), y: Math.min(y, PH * .97), h: Math.min(h, PH * .62, gap ? W * .3 * 1.1 : 9999), r: im && im.height ? im.width / im.height : 1}; };
function foe(f, t) {
  const s = spot(f), im = IMG[f.pic]; let h = s.h, w = h * s.r; if (f.k || (run.foes.length > 1)) { const m = W * .31; if (w > m) { h *= m / w; w = m; } } const y = s.y - Math.abs(Math.sin(t * 3 + f.ph)) * h * .05, sq = 1 + Math.sin(t * 6 + f.ph) * .025;
  cx.save(); cx.globalAlpha = f.out ? .28 : 1; cx.fillStyle = "#0005"; cx.beginPath(); cx.ellipse(s.x, s.y, w * .38, h * .06, 0, 0, 7); cx.fill(); cx.translate(s.x, y);
  if (f.dead) { const k = clamp(f.dead / .5, 0, 1); cx.globalAlpha = 1 - k; cx.scale(1 + k * .7, 1 - k * .8); cx.filter = "none"; } else cx.scale(1 / sq, sq);
  if (im && im.width) cx.drawImage(im, -w / 2, -h, w, h); cx.restore();
  if (f.dead || run.state === "walk") return; const r = run, n = r.foes.length, base = Math.min(W / (n > 1 ? 9.5 : 7), PH / (r.m.lv === 1 ? 11 : 6.5), r.m.lv === 1 ? 46 : 84), g = base * (1 + .25 * (1 - (f.d - NEAR) / (FAR - NEAR)));
  cx.globalAlpha = f.out ? .4 : 1; f.box = sign(f.text, r.m.lv === 1, s.x, y - h - 4, g, n > 1 ? W / 3 - 8 : W * .8, r.card && f.ok ? "#d3f9d8" : "#fffdf0", r.card && f.ok ? "#2f9e44" : "#f76707", r.m.lv === 2 && r.hint && f.ok && mode() === "say" ? r.w[1] : ""); cx.globalAlpha = 1; f.hit = {x: s.x - w / 2, y: y - h, w, h};
}
function answerCard(c) { // characters with zhuyin, and the English
  const f = Math.min(W / (c.w[0].length * 2.1), PH * .17, 92), w = Math.min(W - 16, Math.max(c.w[0].length * f * 1.62, 190) + 30), h = f * 1.35 + 44 + (c.why ? 34 : 0), x = (W - w) / 2, y = Math.max(26, PH * .1), z = c.w[1].split(" "); box(x, y, w, h, "#fffdf0", c.p === undefined ? "#e8590c" : "#2f9e44");
  [...c.w[0]].forEach((ch, i) => { const q = W / 2 + (i - (c.w[0].length - 1) / 2) * f * 1.6 - f * .2, my = y + f * .74 + 6; cx.fillStyle = "#111"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `800 ${f}px ${FONT}`; cx.fillText(ch, q, my); drawZy(z[i], q + f * .74, my, f * .31); });
  cx.textAlign = "center"; cx.font = "700 24px system-ui,sans-serif"; cx.fillStyle = "#495057"; cx.fillText(c.w[2], W / 2, y + f * 1.35 + 22);
  if (c.why) { cx.font = `700 17px ${FONT}`; cx.fillStyle = "#c92a2a"; cx.fillText("✗ " + c.why, W / 2, y + h - 18); }
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000; last = now; if (!TEX.length) return; const r = run;
  if (!r) { // behind the menus: a slow walk through the maze
    if (!nodes.length || nodes.length < 6) { maze(8); size(); } beat += dt * .16; const n = nodes.length - 2, i = Math.floor(beat) % n, k = beat % 1; walk(i, k); cx.setTransform(D, 0, 0, D, 0, 0); world(); cx.fillStyle = "#0a0d2455"; cx.fillRect(0, 0, W, H); return;
  }
  if (r.state === "walk") { r.t += dt / 2.1; walk(r.i - 1, Math.min(1, r.t)); if (r.t >= 1) fight(); }
  else { cam.bob *= .9;
    for (const f of r.foes) { if (f.push) { f.d = Math.min(FAR, f.d + dt * 5); if (f.d >= FAR) f.push = 0; } if (f.dead) f.dead += dt; }
    if (r.state === "fight" && !r.lock && !r.hold && !document.hidden) { const T = TUNE[kid][mode()]; r.clock += dt; for (const f of r.foes) f.d = FAR - (FAR - NEAR) * Math.min(1, r.clock / T); if (r.clock >= T) wrong("(time)"); }
  }
  cx.setTransform(D, 0, 0, D, 0, 0); if (shake > 0) { shake = Math.max(0, shake - dt * 3); cx.translate(Math.sin(t * 60) * 7 * shake, 0); } world();
  for (const f of r.foes) if (f.dead < .5) foe(f, t); gun(t, dt); effects(dt); if (r.card) answerCard(r.card);
}
function walk(i, k) { // from corner i to the next one, turning at the end
  const a = nodes[i], b = nodes[i + 1], m = clamp(k / .78, 0, 1), e = m * m * (3 - 2 * m), q = clamp((k - .72) / .28, 0, 1), a0 = ang(i); let d = ang(i + 1) - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
  cam.x = a.x + (b.x - a.x) * e; cam.y = a.y + (b.y - a.y) * e; cam.a = a0 + d * q * q * (3 - 2 * q); cam.bob = Math.sin(k * 26) * (m < 1 ? 1 : 0);
}
function gun(t, dt) {
  recoil = Math.max(0, recoil - dt * 3.2); const im = IMG.mega, s = Math.min(PH * .36, W * .42, 250), x = W / 2 + s * .3 + Math.sin(t * 1.6) * 5 + cam.bob * 9, y = PH - s * .34 + recoil * s * .16 + Math.abs(cam.bob) * 6; if (!im || !im.width) return;
  cx.save(); cx.translate(x, y); cx.rotate(.22); cx.scale(-1 - recoil * .1, 1 + recoil * .1); cx.drawImage(im, -s / 2, -s / 2, s, s); cx.restore();
}
function effects(dt) {
  const gy = PH - Math.min(PH * .36, W * .42, 250) * .62;
  fx = fx.filter(p => { p.t += dt; if (p.k === "ring") { const k = p.t / .3; if (k > 1) return false; const s = spot(p.f); for (let i = 0; i < 3; i++) { const q = k - i * .13; if (q < 0) continue; cx.beginPath(); cx.ellipse(W / 2 + (s.x - W / 2) * q, gy + (s.y - s.h / 2 - gy) * q, 46 - 22 * q, 24 - 10 * q, 0, 0, 7); cx.lineWidth = 9 - i * 2; cx.strokeStyle = ["#fff", "#ffd43b", "#ff922b"][i]; cx.stroke(); } return true; }
    if (p.t > .9) return false; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = 1 - p.t / .9; cx.fillStyle = p.c; cx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + p.t * 5, q = i % 2 ? p.s * .45 : p.s; cx.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); } cx.fill(); cx.globalAlpha = 1; return true; });
}
cv.addEventListener("pointerdown", e => { const r = run; if (!r || mode() !== "tap" || r.lock || r.state !== "fight") return; const x = e.clientX, y = e.clientY, inn = b => b && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8; const f = r.foes.find(f => !f.out && inn(f.box)) || r.foes.find(f => !f.out && inn(f.hit)); if (f) shoot(f); });
const shoot = f => f.ok ? right(f, f.text) : wrong(f.text, f);
addEventListener("keydown", e => { const n = +e.key, r = run; if (r && mode() === "tap" && !r.lock && r.state === "fight" && r.foes[n - 1] && !r.foes[n - 1].out) shoot(r.foes[n - 1]); });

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
document.addEventListener("visibilitychange", () => { if (document.hidden) { music(false); Ear.stop(); if (run) run.hold = true; } else if (run && !run.lock && run.state === "fight") { if (mode() === "say") run.hold = true, msg(`<img src="art/mic.webp" alt=""><span>${bi("點ㄉㄧㄢˇ我ㄨㄛˇ，再ㄗㄞˋ說ㄕㄨㄛ！", "Tap here, then talk")}</span>`, "tapme", () => hear()); else run.hold = false; } });

/* ---------- screens ---------- */
const stars = n => `<span class="st">${"★".repeat(n)}<s>${"★".repeat(3 - n)}</s></span>`;
let scr = "home";
function page(name, html, acts) { scr = name; const u = $("ui"); u.hidden = false; u.innerHTML = `<div class="panel">${html}</div>`; for (const s in acts) u.querySelectorAll(s).forEach(b => b.onclick = () => { KAKit.sfx("tap"); acts[s](b); }); }
const TITLE = "聲ㄕㄥ音ㄧㄣ大ㄉㄚˋ砲ㄆㄠˋ";
function home() {
  page("home", `<h1>${zh(TITLE)}<span class="en">Voice Blaster</span></h1>${FIXED ? "" : `<div class="row">${["nora", "lucas"].map(k => `<button class="b kid ${k}${k === kid ? " on" : ""}" data-k="${k}"><img src="art/f-${k}.webp" alt="">${NAME[k]}</button>`).join("")}</div>`}
  <div class="row" style="margin:14px 0 12px"><button class="b go">${bi("開ㄎㄞ始ㄕˇ", "Start")}</button></div>
  <div class="row"><button class="b sm" id="vc">🗣 ${bi("聲ㄕㄥ音ㄧㄣ", "Voice")}</button><button class="b sm" id="mu">${KAKit.muted() ? "🔇" : "🔊"} ${bi("音ㄧㄣ效ㄒㄧㄠˋ", KAKit.muted() ? "Sound off" : "Sound on")}</button><button class="b sm" id="rs">${bi("清ㄑㄧㄥ除ㄔㄨˊ", "Reset records")}</button></div>`,
  {".kid": b => { kid = db.kid = b.dataset.k; db.save(); home(); }, ".go": () => { music(true); mapPage(); }, "#vc": () => KAVoice.picker(), "#mu": () => { KAKit.muted(!KAKit.muted()); if (KAKit.muted()) music(false); home(); },
   "#rs": () => KAKit.resetGate({kids: ["nora", "lucas"], onReset: ks => { ks.forEach(k => { if (db.kids) delete db.kids[k]; }); db.save(); home(); }})});
}
function mapPage() {
  const lv = db.lv === 2 ? 2 : 1, st = KD().settings.st || {}, ms = MISSIONS.filter(m => m.lv === lv); if (!run) music(true);
  page("map", `<div class="row"><button class="b lv${lv === 1 ? " on" : ""}" data-l="1">${bi("第ㄉㄧˋ一ㄧ關ㄍㄨㄢ：注ㄓㄨˋ音ㄧㄣ", "Level 1: Zhuyin words")}</button><button class="b lv${lv === 2 ? " on" : ""}" data-l="2">${bi("第ㄉㄧˋ二ㄦˋ關ㄍㄨㄢ：國ㄍㄨㄛˊ字ㄗˋ", "Level 2: Characters")}</button></div>
  <div class="grid">${ms.map((m, i) => `<button class="ms" data-i="${MISSIONS.indexOf(m)}"><img src="art/${bossOf(m)}.webp" alt=""><span>${m.zh}</span><span class="en">${m.en}</span>${stars(st[m.id + ":" + mode()] || 0)}</button>`).join("")}</div>
  <div class="row"><button class="b sm md${mode() === "say" ? " on" : ""}" data-m="say">${bi("用ㄩㄥˋ說ㄕㄨㄛ的˙ㄉㄜ", "Say it")}</button><button class="b sm md${mode() === "tap" ? " on" : ""}" data-m="tap">${bi("用ㄩㄥˋ點ㄉㄧㄢˇ的˙ㄉㄜ", "Listen and tap")}</button><button class="b sm" id="bk">${bi("回ㄏㄨㄟˊ去ㄑㄩˋ", "Back")}</button></div>`,
  {".lv": b => { db.lv = +b.dataset.l; db.save(); mapPage(); }, ".ms": b => begin(MISSIONS[+b.dataset.i]), "#bk": home, ".md": b => { if (b.dataset.m === "say" && !Ear.can) return micDoor(null, Ear.home ? "home" : "none"); db.mode = b.dataset.m; db.save(); mapPage(); }});
}
function begin(m) { if (mode() === "say" && !Ear.works) micDoor(m, ""); else start(m); }
const WHY = {
  home: "Voice does not work from the Home Screen icon on iPhone and iPad. Open aronliu21-arch.github.io/kids-arcade in Safari to play with your voice.",
  none: "This browser cannot listen to speech. Use Safari or Chrome to play with your voice.",
  blocked: "The microphone or speech recognition is blocked. Allow both for this page, and check that Siri or Dictation is on. Or play by tapping.",
  nomic: "No microphone was found. Play by tapping instead.", network: "Listening needs the internet. Play by tapping instead."};
// The first voice mission starts here: one tap turns the microphone on, and saying 你好 proves it works before any score counts.
function micDoor(m, why) {
  music(false); const ok = Ear.can && why !== "none" && why !== "home";
  page("mic", `<h2>${bi("說ㄕㄨㄛ「你ㄋㄧˇ好ㄏㄠˇ」開ㄎㄞ門ㄇㄣˊ！", "Say 你好 to open the door!")}</h2><div class="row"><img src="art/mic.webp" alt="" style="width:78px;height:78px"></div><p class="note" id="mw">${WHY[why] || "Grown-ups: the browser asks for the microphone. It sends the sound to Apple or Google to turn it into words."}</p>
  <div class="row" style="margin-top:12px">${ok ? `<button class="b go" id="mo">${bi("開ㄎㄞ始ㄕˇ說ㄕㄨㄛ", "Turn on and talk")}</button>` : ""}<button class="b" id="mt">${bi("用ㄩㄥˋ點ㄉㄧㄢˇ的˙ㄉㄜ", "Tap instead")}</button></div>`,
  {"#mt": () => { Ear.stop(); db.mode = "tap"; db.save(); m ? start(m) : mapPage(); }, "#mo": () => { const say = t => { const e = $("mw"); if (e) e.textContent = t; };
    Ear.listen("ㄋㄧˇ ㄏㄠˇ", {live: () => say("Listening… 你好!"), partial: t => say("I hear: " + t), hit: () => { KAKit.sfx("win"); setTimeout(() => { if (scr === "mic") m ? start(m) : mapPage(); }, 500); }, miss: t => say(`I heard 「${t}」. The microphone works. Tap the button and say 你好 again.`), tap: () => say("Tap the button again, then say 你好."), fail: w => micDoor(m, w)}); }});
}
function result(r, s, max) {
  const all = MISSIONS, nx = all[(all.indexOf(r.m) + 1) % all.length], rest = r.missed.slice(0, 3), tip = (rest[0] || r.words[0]);
  page("result", `<h2>${bi("過ㄍㄨㄛˋ關ㄍㄨㄢ了˙ㄌㄜ！", "Mission complete!")}</h2><div class="st" style="font-size:44px">${stars(s).replace('class="st"', "")}</div><div style="font-size:22px;margin:2px 0 8px">${NAME[kid]} ★ ${r.pts} / ${max}</div>
  ${rest.length ? `<div class="note">${bi("再ㄗㄞˋ練ㄌㄧㄢˋ習ㄒㄧˊ", "Practice these")}</div><div class="row" style="font-size:28px;margin-top:4px">${rest.map(wordZ).join("<span>·</span>")}</div>` : ""}<p class="note">Real life: read ${wordZ(tip)} (${tip[2]}) to someone at home today.</p>
  <div class="row" style="margin-top:12px"><button class="b go" id="nx">${bi("下ㄒㄧㄚˋ一ㄧ關ㄍㄨㄢ", "Next: " + nx.en + " ▶")}</button><button class="b" id="ag">${bi("再ㄗㄞˋ玩ㄨㄢˊ", "Again")}</button><button class="b" id="mp">${bi("地ㄉㄧˋ圖ㄊㄨˊ", "Map")}</button></div>`,
  {"#nx": () => { db.lv = nx.lv; db.save(); begin(nx); }, "#ag": () => begin(r.m), "#mp": mapPage});
}

/* ---------- go ---------- */
(async () => {
  size(); home(); await Promise.all(["mega", "mic", ...FOES.map(f => "m-" + f), ...new Set([...BOSS[1], ...BOSS[2]].map(b => "b-" + b)), ...[0, 1, 2, 3, 4].flatMap(t => [`t${t}-floor`, `t${t}-wall`, `t${t}-sky`])].map(load));
  for (let t = 0; t < 5; t++) TEX.push({floor: tex(IMG[`t${t}-floor`]), wall: tex(IMG[`t${t}-wall`], true)}); requestAnimationFrame(frame);
})();
window.__test = {
  state: () => run ? {screen: "play", state: run.state, i: run.i, word: run.w && run.w[0], zy: run.w && run.w[1], tryNo: run.tryNo, lock: run.lock, pts: run.pts, foes: run.foes.map(f => f.text), mode: mode()} : {screen: scr},
  solve: () => { if (run && !run.lock && run.state === "fight") right(run.foes.find(f => f.ok), "test"); }, miss: () => { if (run && !run.lock && run.state === "fight") mode() === "tap" ? wrong(run.foes.find(f => !f.ok && !f.out).text, run.foes.find(f => !f.ok && !f.out)) : wrong("測試"); },
  start: i => start(MISSIONS[i]), page: n => ({home, map: mapPage, mic: () => micDoor(MISSIONS[0], "home")})[n]()
};
