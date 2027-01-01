/* Milo's own voice: the parrot step records him and says it back; the Listen page lets a parent compare and mark.
   Recordings stay in this browser (IndexedDB). Nothing here uploads audio, and nothing judges him right or wrong. */
"use strict";
/* ---------- storage ---------- */
const VO = {
  open: () => VO.p || (VO.p = new Promise((y, n) => { const r = indexedDB.open("dino-zhuyin-voice", 1); r.onupgradeneeded = () => r.result.createObjectStore("takes", {keyPath: "id", autoIncrement: true}).createIndex("who", "who"); r.onsuccess = () => y(r.result); r.onerror = () => { VO.p = null; n(r.error); }; })),
  run: async (mode, f) => { const d = await VO.open(); return new Promise((y, n) => { const t = d.transaction("takes", mode), q = f(t.objectStore("takes")); t.oncomplete = () => y(q && q.result); t.onerror = t.onabort = () => n(t.error); }); },
  all: async () => { try { return (await VO.run("readonly", s => s.index("who").getAll(KID))).sort((a, b) => b.id - a.id); } catch (e) { return []; } },
  // keeps the five newest takes of each sound, so the phone never fills up
  async add(item, pcm, rate) { try { await VO.run("readwrite", s => s.add({who: KID, item, t: Date.now(), pcm, rate, mark: ""})); const old = (await VO.all()).filter(x => x.item === item).slice(5); if (old.length) await VO.run("readwrite", s => { old.forEach(x => s.delete(x.id)); }); return true; } catch (e) { return false; } },
  put: x => VO.run("readwrite", s => s.put(x)).catch(() => {}),
  clear: () => VO.run("readwrite", s => s.clear()).catch(() => {})
};
async function playTake(x, rate, tk) {
  const a = await KAKit.acReady(); if (!a || (tk !== undefined && tk !== line)) return;
  const b = a.createBuffer(1, x.pcm.length, x.rate); b.getChannelData(0).set(Float32Array.from(x.pcm, v => v / 32768));
  return playBuffer(a, b, tk === undefined ? line : tk, rate || 1);
}

/* ---------- microphone: opened once for the parrot step and closed when it ends (each switch costs the iPhone a pause) ---------- */
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
const micOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
async function micOpen() { session("play-and-record"); try { return await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: true}}); } catch (e) { session("playback"); throw e; } }
const micShut = s => { try { s.getTracks().forEach(t => t.stop()); } catch (e) {} session("playback"); };
// Asks for permission once, inside a tap, then lets go of the microphone at once.
async function micAsk() { if (!micOK()) return false; try { micShut(await micOpen()); return true; } catch (e) { return false; } }
// Lets a permission prompt appear at the start, while a grown-up is near. Skipped when already allowed: opening the microphone interrupts the sound.
async function micEarly() { if (db.mic !== "yes" || !micOK()) return; try { if ((await navigator.permissions.query({name: "microphone"})).state === "granted") return; } catch (e) {} micAsk(); }
/* iPhone and iPad software 27: when the reading voice speaks while the microphone is open, the system mutes the microphone for good
   (WebKit bug 218815). The icon stays on and every sample is zero. So: never speak with the microphone open, and when a microphone
   turns out dead, open it again. A dead microphone is not a quiet child: it must not count as a turn. */
const micDead = st => { const t = st && st.getAudioTracks()[0]; return !t || t.readyState !== "live" || t.muted; };
/* Waits for a voice, records until it goes quiet. Resolves {pcm, rate} trimmed to the voice, null if nobody spoke, or "dead" if the microphone gives nothing at all.
   fresh: use a new audio context made after the microphone opened, in case the shared one cannot hear it. */
let stopListen = null, micSkip = false; // "Not now" or a blocked microphone: play without recording until the game is opened again
async function listen(st, onLevel, alive, fresh) {
  let a = null; if (fresh) { try { a = new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([a.resume(), new Promise(r => setTimeout(r, 600))]); } catch (e) {} } else a = await KAKit.acReady();
  const drop = () => { if (fresh && a) a.close().catch(() => {}); }; if (!alive()) { drop(); return null; } if (!a || a.state !== "running" || micDead(st)) { drop(); return "dead"; }
  return new Promise(res => {
    const inp = a.createMediaStreamSource(st), pr = a.createScriptProcessor(1024, 1, 1), z = a.createGain(), rate = a.sampleRate, ch = []; z.gain.value = 0; inp.connect(pr); pr.connect(z).connect(a.destination);
    const dt = 1024 / rate; let t = 0, floor = .02, quiet = 0, first = -1, last = -1, loud = 0, over = false, heard = false; const track = st.getAudioTracks()[0], mute = () => end("dead");
    const end = ok => { if (over) return; over = true; stopListen = null; clearTimeout(guard); clearTimeout(dumb); track.removeEventListener("mute", mute); track.removeEventListener("ended", mute); pr.onaudioprocess = null; try { inp.disconnect(); pr.disconnect(); z.disconnect(); } catch (e) {} drop(); if (ok === "dead") return res("dead"); if (!ok) return res(null);
      const from = Math.max(0, first - Math.ceil(.15 / dt)), part = ch.slice(from, Math.min(ch.length, last + Math.ceil(.2 / dt))), n = part.length * 1024, step = Math.max(1, Math.round(rate / 22050)), pcm = new Int16Array(Math.floor(n / step)); let peak = .01; part.forEach(c => c.forEach(v => { peak = Math.max(peak, Math.abs(v)); })); const g = Math.min(12, .85 / peak);
      for (let i = 0; i < pcm.length; i++) { let v = 0; for (let k = 0; k < step; k++) { const q = i * step + k; v += part[q >> 10][q & 1023]; } pcm[i] = clamp(v / step * g, -1, 1) * 32767; } res({pcm, rate: rate / step}); };
    const guard = setTimeout(() => end(first >= 0 && loud > .12), 7000); stopListen = () => end(false);
    const dumb = setTimeout(() => { if (!heard) end("dead"); }, 1300); track.addEventListener("mute", mute); track.addEventListener("ended", mute);
    pr.onaudioprocess = e => { if (!alive()) return end(false); const d = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (const v of d) s += v * v; if (s > 0) heard = true; const lv = Math.sqrt(s / 1024), i = ch.push(d) - 1; t += dt;
      if (t < .3) floor = t < .06 ? lv : Math.min(floor, lv) * .5 + lv * .5; const gate = clamp(floor * 2.6, .006, .06); onLevel(clamp(lv / .2, 0, 1));
      if (lv > gate && t > .1) { if (first < 0) first = i; last = i; loud += dt; quiet = 0; } else if (first >= 0) { quiet += dt; if (loud < .1 && quiet > .3) { first = -1; loud = 0; } }
      if (first >= 0 && ((quiet > .5 && loud >= .1) || (i - first) * dt > 3.2)) end(true); else if (first < 0 && t > 4) end(false); };
  });
}

// one line for the grown-up on the Listen page: what the microphone did last time
const MICSAY = {heard: "heard a voice", quiet: "on, but heard nobody", reopened: "muted by the device", silent: "gave only silence", blocked: "did not open"};
const micNote = k => { const d = new Date(), again = k !== "reopened" && db.micLog && db.micLog.k === "reopened"; db.micLog = {k, again, t: `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`}; db.save(); };
/* ---------- parrot step (and friends: each one says it back in its own funny voice) ---------- */
const PALS = [["parrot", "鸚ㄧㄥ 鵡ㄨˇ", "parrot", 1.35], ["robot", "機ㄐㄧ 器ㄑㄧˋ 人ㄖㄣˊ", "robot", .82], ["monkey", "猴ㄏㄡˊ 子˙ㄗ", "monkey", 1.55], ["bear", "大ㄉㄚˋ 熊ㄒㄩㄥˊ", "bear", .74], ["alien", "外ㄨㄞˋ 星ㄒㄧㄥ 人ㄖㄣˊ", "alien", 1.75]];
function parrot(s, done) {
  const [pal, palZh, palEn, palRate] = PALS[[0, 1, 0, 2, 0, 3, 0, 4][ORDER.indexOf(s) % 8]], palSay = palZh.split(" ").map(t => t[0]).join("");
  scenery(pal === "robot" || pal === "alien" ? "sky" : "grass"); cap("教ㄐㄧㄠ " + palZh + " 說ㄕㄨㄛ 話ㄏㄨㄚˋ", `Teach the ${palEn}: say it out loud`);
  // without a microphone he still says it: the parrot waits for him, then copies the correct sound
  let noMic = db.mic === "no" || micSkip || !micOK(); if (!noMic && db.mic !== "yes") return askMic(s, done);
  const land = W > H, Z = land ? Math.min(H * .74, W * .34) : Math.min(W * .7, H * .42), px = land ? W * .3 : W / 2, py = land ? H * .6 : H * .68, bx = land ? W * .7 : W / 2, by = land ? H * .58 : H * .27, BZ = land ? Math.min(H * .6, W * .28) : Math.min(W * .46, H * .27);
  const p = add("idle", im(pal), px, py, Z), ring = add("", `<div style="width:100%;height:100%;border-radius:50%;background:#fff8"></div>`, px, py, Z * 1.05); stage.insertBefore(ring, p); ring.style.visibility = "hidden";
  const mic = add("", im("mic"), px + Z * .5, py + Z * .28, Z * .32); mic.style.visibility = "hidden"; mic.style.zIndex = 7; const box = add("card", "", bx, by, BZ); let live = true, hear = false, redo = false, st = null; const shut = () => { boost = false; if (st) micShut(st); st = null; }; clean.push(() => { live = false; if (stopListen) stopListen(); shut(); }); const wait = ms => new Promise(q => setTimeout(q, ms));
  const skip = document.createElement("button"); skip.className = "rb a"; skip.style.zIndex = 9; skip.setAttribute("aria-label", "跳過 Skip"); skip.innerHTML = `<svg viewBox="0 0 24 24" fill="#37b24d"><path d="M4 5v14l9-7zM13 5v14l8-7z"/></svg>`; at(skip, W - 36, H - 36); skip.onclick = () => { live = false; if (stopListen) stopListen(); shut(); done(); }; stage.appendChild(skip);
  earFn = () => { if (hear) { redo = true; if (stopListen) stopListen(); } }; // while the parrot listens, the speaker button starts the turn again instead of being recorded
  const word = SYM[s].yes.find(w => w === SYM[s].pic[0]) || SYM[s].yes[0], ROUNDS = [s, s, "w:" + word]; if (db.again && db.again[s]) ROUNDS.unshift(s);
  const show = it => box.innerHTML = it[0] === "w" ? `<img src="art/${word}.webp" style="position:absolute;left:21%;top:7%;width:58%;height:58%"><div style="position:absolute;left:0;right:0;bottom:6%;text-align:center;font-size:${BZ * .17}px;white-space:nowrap">${zh(WORDS[word][0])}</div>` : `<div style="position:absolute;inset:12%">${sym(s, "#e8432e", 13)}</div>`;
  const model = it => it[0] === "w" ? {w: word} : {s};
  (async () => {
    // opens the microphone, or opens it again when the system muted it
    const openMic = async () => { shut(); let gone = false; const ok = await Promise.race([micOpen().then(x => { if (live && !gone) { st = x; boost = true; } else micShut(x); return true; }, () => false), wait(9000).then(() => false)]); gone = true; return ok && !!st; };
    show(ROUNDS[0]); await talk("你教" + palSay + "說話!", model(ROUNDS[0]), 80); if (!live) return; let told = true; // spoken and played with the microphone closed: an open one mutes itself and turns everything down
    if (!noMic) { await wait(200); if (!live) return; if (!await openMic()) { noMic = micSkip = true; shut(); micNote("blocked"); } } if (!live) return;
    for (let r = 0; r < ROUNDS.length && live; r++) {
      const it = ROUNDS[r]; show(it); let got = null;
      for (let t = 0; t < 2 && !got && live; t++) {
        if (t) anim(mic, "hop"); if (!told) await talk(150, model(it), 80); told = false; // recordings only: see micDead
        if (!live) return;
        KAKit.sfx("pop"); ring.style.visibility = mic.style.visibility = ""; p.classList.replace("idle", "call");
        hear = true; redo = false; if (noMic) { mic.style.visibility = "hidden"; for (let q = 0; q < 24 && live && !redo; q++) { ring.style.scale = 1.1 + Math.sin(q / 2) * .1; await wait(100); } got = {}; } else {
          const level = v => { ring.style.scale = 1 + v * .45; }, on = () => live && !redo; got = await listen(st, level, on);
          for (let q = 0; q < 2 && got === "dead" && live; q++) { micNote("reopened"); if (await openMic() && live) { KAKit.sfx("pop"); got = await listen(st, level, on, q > 0); } }
          if (got === "dead" && live) { noMic = true; shut(); micNote("silent"); got = {}; } else if (live && !redo) micNote(got ? "heard" : "quiet");
        } hear = false; if (!live) return;
        ring.style.visibility = mic.style.visibility = "hidden"; p.classList.replace("call", "idle"); if (redo) { got = null; t = -1; redo = false; }
      }
      if (!live) return;
      if (!got) break; // two quiet turns: he is not in the mood, so move on
      if (!noMic) VO.add(it, got.pcm, got.rate); hush(); const tk = line; score(1); p.className = "a chew"; bits(px, py - Z * .4, 12, PARTY, 90); if (!noMic) await playTake(got, 1, tk); if (!live) return; anim(p, "hop"); await (noMic ? clip(it[0] === "w" ? "w-" + word : "s-" + SYM[s].id, tk, palRate) : playTake(got, palRate, tk)); p.className = "a idle"; if (!live) return;
    }
    if (db.again) { delete db.again[s]; db.save(); } if (live) { shut(); KAKit.sfx("win"); done(); }
  })();
  T.solve = null;
}
function askMic(s, done) { const without = once(() => { micSkip = true; wipe(); parrot(s, done); }); later(without, 30000); // a child alone is never stuck here
  // shown once, for the grown-up
  const w = Math.min(W * .9, 460), h = Math.min(H * .74, 330), c = add("card", `<div style="padding:14px;text-align:center;height:100%;display:flex;flex-direction:column;justify-content:center;gap:8px"><div style="font-size:21px">${bi("請ㄑㄧㄥˇ 大ㄉㄚˋ 人ㄖㄣˊ 開ㄎㄞ 麥ㄇㄞˋ 克ㄎㄜˋ 風ㄈㄥ", " Grown-up: turn on the microphone")}</div><div style="font-size:15px;font-weight:600">The parrot repeats what your child says. Recordings stay on this device and are never sent anywhere.</div></div>`, W / 2, 50 + (H - 50) / 2, w, h); c.style.zIndex = 9; const box = c.firstChild;
  const btn = (html, cls, f) => { const b = document.createElement("button"); b.className = cls; b.innerHTML = html; b.onclick = f; box.appendChild(b); };
  btn(bi("開ㄎㄞ", " Turn on"), "go", async () => { const ok = await micAsk(); if (ok) { db.mic = "yes"; micSkip = false; db.save(); } if (!c.isConnected) return; if (ok) { wipe(); parrot(s, done); } else { box.children[1].textContent = "The microphone is blocked. In Safari, tap the page menu beside the address, then Website Settings, Microphone, Allow."; later(without, 12000); } });
  btn(bi("先ㄒㄧㄢ 不ㄅㄨˊ 要ㄧㄠˋ", " Not now"), "sm", without); talk("請爸爸媽媽幫忙開麥克風。"); T.solve = without;
}

/* ---------- Listen page for the parent ---------- */
async function listenPage(pg) {
  cur = null; music(false); $("top").hidden = false; stars(); wipe(); $("dots").innerHTML = ""; T.screen = "listen"; T.solve = null; redraw = () => listenPage(pg); scenery("grass"); cap("聽ㄊㄧㄥ 洛ㄌㄨㄛˋ 明ㄇㄧㄥˊ 說ㄕㄨㄛ", "Correct sound first, then Milo");
  const all = await VO.all(); if (T.screen !== "listen") return; const items = [...ORDER, ...ORDER.flatMap(s => SYM[s].yes.map(w => "w:" + w))].filter((x, i, a) => a.indexOf(x) === i && all.some(t => t.item === x));
  if (!items.length) { add("card", `<div style="padding:16px;text-align:center;font-size:18px">No recordings yet.<br><span class="en">They appear here after Milo plays the parrot step, the sixth activity in each egg.</span></div>`, W / 2, H / 2, Math.min(W * .86, 420), 130); }
  const cols = W > H ? 2 : 1, top = W > H && H < 330 ? 40 : 66, foot = 70, rh = 90, per = Math.max(1, Math.floor((H - top - foot) / rh)) * cols, pages = Math.max(1, Math.ceil(items.length / per)); pg = clamp(pg || 0, 0, pages - 1); const cw = Math.min(W / cols, 560), x0 = (W - cw * cols) / 2;
  items.slice(pg * per, pg * per + per).forEach((it, i) => {
    const takes = all.filter(t => t.item === it); let k = 0; const e = add("card", "", x0 + cw * (i % cols + .5), top + rh * ((i / cols | 0) + .5), cw - 14, rh - 10); e.style.cssText += ";display:flex;align-items:center;gap:6px;padding:0 8px;touch-action:manipulation";
    const m = it[0] === "w" ? {w: it.slice(2)} : {s: it}, both = async () => { hush(); const tk = line; await clip(m.s ? "s-" + SYM[it].id : "w-" + m.w, tk); await new Promise(r => setTimeout(r, 250)); if (tk === line) await playTake(takes[k], 1, tk); };
    const draw = () => { const t = takes[k], d = new Date(t.t); e.innerHTML = `<div style="width:62px;height:60px;flex:none;display:grid;place-items:center;font-size:20px">${m.s ? `<div style="width:54px;height:54px">${sym(it, "#e8432e", 13)}</div>` : `<img src="art/${m.w}.webp" style="width:46px">`}</div>`;
      const b = (h, c, l, f) => { const q = document.createElement("button"); q.style.cssText = `border-radius:14px;background:${c};min-width:48px;height:56px;padding:0 6px;font-size:14px;line-height:1.15`; q.innerHTML = h; q.setAttribute("aria-label", l); q.onclick = f; e.appendChild(q); return q; };
      b("▶ Both", "#ffe08a", "Play the correct sound, then Milo", both).style.flex = "1";
      b(`▶ Milo<br><span style="font-weight:600;font-size:13px">${d.getMonth() + 1}/${d.getDate()} · ${k + 1}/${takes.length}</span>`, "#d7efff", "Play Milo, tap again for older", () => { hush(); playTake(takes[k], 1, line); }).style.flex = "1.2";
      if (takes.length > 1) b("⟳", "#eef1f5", "Older recording", () => { k = (k + 1) % takes.length; draw(); hush(); playTake(takes[k], 1, line); });
      b("✓", t.mark === "ok" ? "#37b24d;color:#fff" : "#eef1f5", "Sounds right", () => mark("ok")).style.fontSize = "24px"; b("✗", t.mark === "no" ? "#e8432e;color:#fff" : "#eef1f5", "Practise again", () => mark("no")).style.fontSize = "24px"; };
    // ✗ on a symbol brings it back: an extra parrot turn, and more often in the listening games
    const mark = v => { const t = takes[k]; t.mark = t.mark === v ? "" : v; VO.put(t); if (m.s) { db.again = db.again || {}; if (t.mark === "no") { db.again[it] = 1; db.miss[it] = (db.miss[it] || 0) + 2; } else delete db.again[it]; db.save(); } draw(); };
    draw();
  });
  if (db.micLog) { const n = add("", `${db.micLog.t} · Microphone: ${MICSAY[db.micLog.k]}${db.micLog.again ? " (opened again)" : ""}`, W / 2, H - foot + 3, Math.min(W - 16, 520), 16); n.style.cssText += ";font-size:12px;text-align:center;white-space:nowrap"; }
  const y = H - 32, nav = (h, x, f) => { const b = document.createElement("button"); b.className = "sm a"; b.style.whiteSpace = "nowrap"; b.innerHTML = h; at(b, x, y); b.onclick = f; stage.appendChild(b); };
  nav(`Mic: ${db.mic === "yes" ? "on" : "off"}`, W * .8, async () => { db.mic = db.mic === "yes" ? "no" : await micAsk() ? "yes" : "ask"; db.save(); listenPage(pg); }); if (pages > 1) { nav("◀", W * .14, () => listenPage((pg + pages - 1) % pages)); nav(`${pg + 1}/${pages} ▶`, W * .42, () => listenPage((pg + 1) % pages)); }
}

