/* The show: announcer and boss voices, synthesized sound effects, and the effects layer drawn over everything
   (confetti, fireworks, coins, lightning, flashes, jump-out pictures). game.js decides when; this file decides how.
   Rules: the announcer never talks while the microphone listens (game.js waits for Show.quiet() before each question).
   Flashes are at least half a second apart, and off together with shaking and lightning when the device asks for reduced motion. */
"use strict";
const LINES = { // art/v-<id>.mp3: caption with zhuyin, English
  start: ["準ㄓㄨㄣˇ備ㄅㄟˋ戰ㄓㄢˋ鬥ㄉㄡˋ！", "Get ready to battle!"], c2: ["太ㄊㄞˋ棒ㄅㄤˋ了˙ㄌㄜ！", "Awesome!"], c3: ["三ㄙㄢ連ㄌㄧㄢˊ勝ㄕㄥˋ！", "Three in a row!"], c5: ["超ㄔㄠ級ㄐㄧˊ厲ㄌㄧˋ害ㄏㄞˋ！", "Super!"], c7: ["無ㄨˊ敵ㄉㄧˊ了˙ㄌㄜ！", "Unstoppable!"], c10: ["傳ㄔㄨㄢˊ說ㄕㄨㄛ中ㄓㄨㄥ的˙ㄉㄜ英ㄧㄥ雄ㄒㄩㄥˊ！", "Legendary hero!"],
  fast: ["閃ㄕㄢˇ電ㄉㄧㄢˋ速ㄙㄨˋ度ㄉㄨˋ！", "Lightning speed!"], gold: ["黃ㄏㄨㄤˊ金ㄐㄧㄣ怪ㄍㄨㄞˋ獸ㄕㄡˋ，出ㄔㄨ現ㄒㄧㄢˋ了˙ㄌㄜ！", "A golden monster!"], double: ["雙ㄕㄨㄤ倍ㄅㄟˋ分ㄈㄣ數ㄕㄨˋ！", "Double points!"], box: ["神ㄕㄣˊ秘ㄇㄧˋ禮ㄌㄧˇ物ㄨˋ！", "Mystery gift!"], treas: ["發ㄈㄚ現ㄒㄧㄢˋ寶ㄅㄠˇ物ㄨˋ！", "Treasure found!"], power: ["全ㄑㄩㄢˊ力ㄌㄧˋ發ㄈㄚ射ㄕㄜˋ！", "Full power!"],
  win: ["勝ㄕㄥˋ利ㄌㄧˋ！", "Victory!"], perfect: ["太ㄊㄞˋ完ㄨㄢˊ美ㄇㄟˇ了˙ㄌㄜ！", "Perfect!"], done: ["你ㄋㄧˇ打ㄉㄚˇ敗ㄅㄞˋ了˙ㄌㄜ大ㄉㄚˋ魔ㄇㄛˊ王ㄨㄤˊ！", "You beat the boss!"], ok: ["沒ㄇㄟˊ關ㄍㄨㄢ係ㄒㄧˋ，加ㄐㄧㄚ油ㄧㄡˊ！", "No worries, keep going!"],
  b0: ["古ㄍㄨˇ樹ㄕㄨˋ魔ㄇㄛˊ王ㄨㄤˊ！", "The Ancient Tree"], b1: ["大ㄉㄚˋ螃ㄆㄤˊ蟹ㄒㄧㄝˋ王ㄨㄤˊ！", "The Giant Crab King"], b2: ["冰ㄅㄧㄥ雪ㄒㄩㄝˇ巨ㄐㄩˋ人ㄖㄣˊ！", "The Ice Giant"], b3: ["火ㄏㄨㄛˇ車ㄔㄜ怪ㄍㄨㄞˋ獸ㄕㄡˋ！", "The Train Monster"], b4: ["海ㄏㄞˇ盜ㄉㄠˋ船ㄔㄨㄢˊ王ㄨㄤˊ！", "The Pirate King"], b5: ["風ㄈㄥ暴ㄅㄠˋ之ㄓ王ㄨㄤˊ！", "The Storm King"], b6: ["黑ㄏㄟ夜ㄧㄝˋ騎ㄑㄧˊ士ㄕˋ！", "The Night Knight"], b7: ["星ㄒㄧㄥ空ㄎㄨㄥ法ㄈㄚˇ師ㄕ！", "The Star Wizard"], b8: ["雲ㄩㄣˊ霧ㄨˋ國ㄍㄨㄛˊ王ㄨㄤˊ！", "The Mist King"], b9: ["紅ㄏㄨㄥˊ色ㄙㄜˋ大ㄉㄚˋ魔ㄇㄛˊ王ㄨㄤˊ！", "The Red Overlord"],
  open: ["要ㄧㄠˋ打ㄉㄚˇ開ㄎㄞ嗎˙ㄇㄚ？", "Open it?"], empty: ["哎ㄞ呀ㄧㄚ，空ㄎㄨㄥ的˙ㄉㄜ！", "Oh no, it's empty!"], mimic: ["小ㄒㄧㄠˇ心ㄒㄧㄣ！寶ㄅㄠˇ箱ㄒㄧㄤ怪ㄍㄨㄞˋ！", "Look out! A chest monster!"], coin: ["金ㄐㄧㄣ幣ㄅㄧˋ！", "Coins!"],
  newgun: ["新ㄒㄧㄣ大ㄉㄚˋ砲ㄆㄠˋ！", "A new cannon!"],
  t1: ["你ㄋㄧˇ輸ㄕㄨ定ㄉㄧㄥˋ了˙ㄌㄜ！", "You will lose!"], t2: ["我ㄨㄛˇ生ㄕㄥ氣ㄑㄧˋ了˙ㄌㄜ！", "Now I'm angry!"], t3: ["再ㄗㄞˋ快ㄎㄨㄞˋ！更ㄍㄥˋ快ㄎㄨㄞˋ！", "Faster! Faster!"], t4: ["我ㄨㄛˇ輸ㄕㄨ了˙ㄌㄜ！", "I lost!"], boo: ["哈ㄏㄚ哈ㄏㄚ！嚇ㄒㄧㄚˋ到ㄉㄠˋ你ㄋㄧˇ了˙ㄌㄜ嗎˙ㄇㄚ？", "Haha! Did I scare you?"]};
const Show = (() => {
  const c2 = document.getElementById("fxc"), g = c2.getContext("2d"), cap = document.getElementById("cap"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = Math.random, sleep = ms => new Promise(y => setTimeout(y, ms)), GOLD = ["#ffd43b", "#fff3bf", "#fab005", "#ffe066"], PARTY = ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#da77f2", "#ff922b"], pick = a => a[R() * a.length | 0];

  /* ---------- sound: everything goes through one limiter so stacked effects never clip ---------- */
  let bus = null, hiss = null;
  function out() { const a = KAKit.ac(); if (!a || KAKit.muted()) return null; if (!bus || bus.context !== a) { bus = a.createDynamicsCompressor(); bus.threshold.value = -12; bus.ratio.value = 8; const m = a.createGain(); m.gain.value = .72; bus.connect(m).connect(a.destination); hiss = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; } return a; }
  function env(a, at, d, v) { const e = a.createGain(), t = a.currentTime + at; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .008); e.gain.exponentialRampToValueAtTime(.0001, t + d); e.connect(bus); return e; }
  function tone(ty, f0, f1, d, v, at = 0) { const a = out(); if (!a) return; const o = a.createOscillator(), t = a.currentTime + at; o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(a, at, d, v)); o.start(t); o.stop(t + d + .02); }
  function noise(ty, f0, f1, d, v, at = 0) { const a = out(); if (!a) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), t = a.currentTime + at; s.buffer = hiss; s.loop = true; f.type = ty; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(f).connect(env(a, at, d, v)); s.start(t, R()); s.stop(t + d + .02); }
  const notes = (l, step, d, v, ty = "triangle") => l.forEach((n, i) => { if (n) [].concat(n).forEach(m => tone(ty, 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), d, v, i * step)); });
  const SFX = {
    boom: () => { noise("lowpass", 1800, 60, .7, .7); tone("sine", 130, 32, .6, .7); }, thunder: () => { noise("highpass", 3000, 900, .12, .5); noise("lowpass", 900, 50, 1.6, .8, .05); tone("sine", 70, 28, 1.3, .5, .05); },
    zap: () => { for (let i = 0; i < 5; i++) tone("sawtooth", 1800 - i * 200, 300, .07, .14, i * .05); noise("bandpass", 4000, 700, .3, .3); }, fire: () => { noise("bandpass", 500, 1600, .35, .5); noise("lowpass", 1500, 90, .6, .6, .12); tone("sine", 110, 36, .5, .5, .12); },
    rainbow: () => { notes([72, 76, 79, 84, 88, 91], .045, .35, .16); noise("lowpass", 1400, 70, .6, .6, .2); tone("sine", 120, 34, .6, .6, .2); }, coins: () => { for (let i = 0; i < 9; i++) { const f = 1500 + R() * 1100; tone("square", f, f, .09, .045, i * .07 + R() * .03); tone("sine", f * 1.5, f * 1.5, .22, .06, i * .07 + .04); } },
    // one sound for each cannon, in the order of GUNS
    g1: () => { noise("bandpass", 2600, 900, .32, .5); tone("sine", 900, 260, .2, .12, .16); }, g2: () => { tone("sine", 300, 900, .14, .3); tone("sine", 800, 180, .3, .25, .14); }, g3: () => { for (let i = 0; i < 7; i++) { const f = 500 + R() * 900; tone("sine", f, f * 1.7, .08, .2, i * .045); } },
    g4: () => { noise("bandpass", 500, 2200, .24, .4); noise("lowpass", 900, 140, .2, .7, .25); }, g5: () => { noise("highpass", 2500, 5000, .22, .3); noise("lowpass", 1300, 200, .16, .6, .25); tone("sine", 2400, 2100, .3, .08, .26); }, g6: () => { noise("bandpass", 400, 3000, .3, .5); noise("lowpass", 1500, 60, .6, .8, .25); tone("sine", 120, 32, .5, .6, .25); },
    g7: () => { tone("sine", 210, 60, .16, .8); noise("lowpass", 1200, 300, .07, .5); tone("sine", 260, 90, .14, .5, .27); }, g8: () => { for (let i = 0; i < 6; i++) { const f = 2300 + R() * 900; tone("sine", f, f * 1.35, .06, .16, i * .07); tone("sine", f * 1.35, f * .9, .05, .12, i * .07 + .05); } },
    g9: () => { noise("lowpass", 700, 250, .14, .6); for (let i = 0; i < 9; i++) tone("sawtooth", 120 - i * 4, 90 - i * 4, .045, .22, .2 + i * .04); }, g10: () => { notes([72, 76, 79, 84, 88, 91], .04, .35, .16); }, g11: () => { for (let i = 0; i < 12; i++) tone("sawtooth", 95 + Math.sin(i * 1.3) * 22, 70, .04, .26, i * .035); noise("lowpass", 600, 120, .2, .7, .27); },
    boing: () => { tone("sine", 180, 720, .18, .35); tone("sine", 640, 210, .28, .3, .17); }, balloon: () => { tone("sine", 220, 900, .26, .18); noise("highpass", 1800, 500, .12, .6, .3); }, whoosh: () => noise("bandpass", 300, 2600, .45, .4), fly: () => { tone("triangle", 380, 2300, .6, .14); tone("sine", 2600, 2600, .25, .12, .62); }, ice: () => { for (let i = 0; i < 8; i++) { const f = 2200 + R() * 2600; tone("sine", f, f * .9, .22, .09, .26 + i * .03); } noise("highpass", 5000, 2500, .25, .25, .26); },
    scare: () => { notes([[50, 56, 62, 68]], .1, .5, .13, "sawtooth"); noise("bandpass", 900, 3000, .3, .4); }, drum: () => { for (let i = 0; i < 13; i++) noise("lowpass", 700, 160, .09, .16 + i * .03, i * .058); }, power: () => { tone("sawtooth", 110, 880, .8, .1); tone("square", 220, 1760, .8, .05); notes([0, 0, 0, 0, 0, 0, 0, 0, [84, 88, 91]], .1, .5, .12); },
    roar: () => { tone("sawtooth", 125, 44, 1, .32); tone("square", 82, 36, 1.1, .16); noise("lowpass", 700, 120, 1, .4); }, laugh: () => { for (let i = 0; i < 5; i++) { tone("sawtooth", 210 - i * 14, 120 - i * 8, .13, .2, i * .17); noise("lowpass", 900, 300, .1, .2, i * .17); } },
    entrance: () => { notes([[38, 50, 57], 0, 0, [39, 51, 58], 0, 0, [36, 48, 55, 60]], .13, .6, .13, "sawtooth"); SFX.thunder(); }, fanfare: () => { notes([[60, 64, 67], 0, [60, 64, 67], [60, 64, 67], [65, 69, 72], 0, [67, 71, 74], 0, [72, 76, 79, 84]], .125, .34, .09, "sawtooth"); setTimeout(() => notes([[60, 72, 76, 79, 84]], .1, 1.6, .1, "sawtooth"), 1000); for (let i = 0; i < 9; i += 2) noise("lowpass", 400, 60, .2, .5, i * .125); }, step: () => noise("lowpass", 320, 90, .1, .1), star: () => { noise("lowpass", 1200, 100, .22, .5); notes([[79, 84, 88]], .1, .5, .12); }, rocket: () => { tone("sine", 500, 1700, .5, .05); noise("lowpass", 1500, 90, .5, .4, .5); for (let i = 0; i < 6; i++) noise("highpass", 5000, 3000, .04, .12, .62 + R() * .4); }
  };
  const sfx = n => { try { SFX[n](); } catch (e) {} };

  /* ---------- the announcer ---------- */
  const V = {}; let no = 0, src = null, busy = Promise.resolve();
  async function voice(id) { if (V[id]) return V[id]; const a = KAKit.ac(); if (!a) return null; try { const b = await (await fetch(`art/v-${id}.mp3`)).arrayBuffer(); return V[id] = await new Promise((y, n) => a.decodeAudioData(b, y, n)); } catch (e) { return null; } }
  const load = ids => ids.forEach(voice);
  // Shows the caption and says the line. Resolves when it is over (also with the sound off).
  function call(id, look) {
    cut(); const me = no, L = LINES[id]; cap.className = look || ""; cap.innerHTML = `<div style="--n:${L[0].replace(/[^\u4e00-\u9fff！，？]/g, "").length}">${bi(L[0], L[1])}</div>`; cap.hidden = false;
    return busy = (async () => { const t = Promise.race([voice(id), sleep(700)]), b = KAKit.muted() ? null : await t, a = b && await KAKit.acReady(); if (me !== no) return; let d = 1.05; if (a && out()) { src = a.createBufferSource(); src.buffer = b; const v = a.createGain(); v.gain.value = 1.15; src.connect(v).connect(bus); src.start(); d = Math.max(d, b.duration); } await sleep(d * 1000 + 80); if (me === no) { cap.hidden = true; src = null; } })();
  }
  function cut() { no++; cap.hidden = true; if (src) { try { src.stop(); } catch (e) {} src = null; } }

  /* ---------- pictures ---------- */
  let P = [], w = 0, h = 0, d = 1, dirty = false, white = 0, tint = "#fff", flashAt = -9, dark = 0, darkTo = 0, red = 0, redTo = 0, T = 0;
  const add = p => { if (P.length < 420) { p.t = p.t || 0; P.push(p); } };
  function flash(c = "#fff", v = .55) { if (calm || T - flashAt < .5) return; flashAt = T; white = v; tint = c; }
  function confetti(n = 90) { for (let i = 0; i < (calm ? n / 3 : n); i++) add({k: "conf", x: R() * w, y: -20 - R() * h * .5, vx: (R() - .5) * 60, vy: 130 + R() * 170, g: 30, life: 4, s: 6 + R() * 8, c: pick(PARTY), a: R() * 7, v: (R() - .5) * 12}); }
  function cannons(n = 60) { for (let i = 0; i < n; i++) { const l = i % 2; add({k: "conf", x: l ? 0 : w, y: h * .8, vx: (l ? 1 : -1) * (120 + R() * w * .75), vy: -260 - R() * h * .9, g: 620, drag: .985, life: 3, s: 6 + R() * 8, c: pick(PARTY), a: R() * 7, v: (R() - .5) * 14}); } }
  function coins(x, y, n = 26) { for (let i = 0; i < n; i++) add({k: "coin", x, y, vx: (R() - .5) * Math.min(w, 700) * .8, vy: -300 - R() * 380, g: 900, life: 1.7, s: 9 + R() * 7, a: R() * 7, v: 9 + R() * 8, t: -R() * .25}); }
  function burst(x, y, n, cs, sp = 330, life = .9, g_ = 260) { for (let i = 0; i < n; i++) { const a = R() * 6.3, v = sp * (.25 + R() * .75); add({k: "dot", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: g_, drag: .97, life: life * (.6 + R() * .4), s: 3 + R() * 5, c: pick(cs)}); } }
  function rocket(delay = 0) { const x = w * (.12 + R() * .76), y = h * (.12 + R() * .3); add({k: "rocket", x, y: h, y1: y, life: .5, t: -delay, c: pick(PARTY)}); }
  function fireworks(n) { for (let i = 0; i < n; i++) rocket(i * .42 + R() * .15); }
  function bolt(x, y, x0) { if (calm) return; add({k: "bolt", x, y, x0: x0 === undefined ? x + (R() - .5) * w * .3 : x0, life: .42}); }
  const shards = (x, y, s, n = 22) => { for (let i = 0; i < n; i++) add({k: "shard", x: x + (R() - .5) * s, y: y + (R() - .5) * s, vx: (R() - .5) * 420, vy: -R() * 330, g: 800, life: 1, s: 8 + R() * 16, a: R() * 7, v: (R() - .5) * 16, c: pick(["#e7f5ff", "#a5d8ff", "#74c0fc", "#fff"])}); };
  const pic = (im, life, at) => add({k: "pic", im, life, at}); // at(k 0-1, w, h) -> {x, y, s: height, a: alpha, r: turn, round: in a gold ring}
  const text = (s, x, y, c = "#ffd43b") => add({k: "text", s, x, y, vx: 0, vy: -70, g: 0, life: 1.2, c});
  const rays = life => add({k: "rays", life});
  /* What flies out of the megaphone after a streak: 1 fire, 2 lightning, 3 rainbow */
  function strike(tier, at) { const q = at(), y = q.y - q.h / 2; if (tier === 1) { for (let i = 0; i < 46; i++) { const k = R(), x0 = w / 2, y0 = h * .7; add({k: "dot", x: x0 + (q.x - x0) * k, y: y0 + (y - y0) * k, vx: (R() - .5) * 90, vy: -60 - R() * 120, g: -120, life: .35 + R() * .5, s: 6 + R() * 10, c: pick(["#ff6b00", "#ffa94d", "#ffd43b", "#e03131"]), t: -k * .14}); } sfx("fire"); }
    else if (tier === 2) { bolt(q.x, y); bolt(q.x, y); bolt(q.x, y, w / 2); flash("#d0ebff", .4); sfx("zap"); } else { add({k: "beam", x: q.x, y, life: .55}); flash("#fff", .35); sfx("rainbow"); } }
  function boom(x, y, big) { burst(x, y, big ? 60 : 30, ["#fff3bf", "#ffd43b", "#ff922b", "#e8590c", "#868e96"], big ? 620 : 380, big ? 1.1 : .7); add({k: "ring", x, y, life: .45, s: big ? Math.max(w, h) * .6 : 170}); }
  function clear() { P = []; dark = darkTo = red = redTo = white = 0; }

  function draw(dt) {
    T += dt; if (w !== innerWidth || h !== innerHeight) { w = innerWidth; h = innerHeight; d = Math.min(1.5, devicePixelRatio || 1); c2.width = w * d; c2.height = h * d; }
    dark += (darkTo - dark) * Math.min(1, dt * 7); red += (redTo - red) * Math.min(1, dt * 5); if (!P.length && dark < .01 && red < .01 && white <= 0) { if (dirty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c2.width, c2.height); dirty = false; } return; }
    dirty = true; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    if (dark > .01) { g.fillStyle = `rgba(6,6,32,${dark})`; g.fillRect(0, 0, w, h); } if (red > .01) { const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .65); e.addColorStop(0, "rgba(224,49,49,0)"); e.addColorStop(1, `rgba(224,20,20,${red * (.75 + Math.sin(T * 4) * .25)})`); g.fillStyle = e; g.fillRect(0, 0, w, h); }
    const more = []; P = P.filter(p => {
      p.t += dt; if (p.t < 0) return true; const k = p.t / p.life; if (k >= 1) { if (p.k === "rocket") { more.push(p); } return false; }
      if (p.vx !== undefined) { if (p.drag) { const q = p.drag ** (dt * 60); p.vx *= q; p.vy *= q; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > h + 40 && p.vy > 0) return false; }
      const fade = Math.min(1, (1 - k) * 3); g.globalAlpha = fade; g.fillStyle = p.c || "#fff";
      if (p.k === "dot") { g.beginPath(); g.arc(p.x, p.y, p.s * (1 - k * .6), 0, 7); g.fill(); }
      else if (p.k === "conf") { const a = p.a + p.t * p.v; g.save(); g.translate(p.x + Math.sin(p.t * 3 + p.a) * 12, p.y); g.rotate(a); g.scale(1, Math.cos(a * 1.7)); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); g.restore(); }
      else if (p.k === "coin") { g.save(); g.translate(p.x, p.y); g.scale(Math.max(.15, Math.abs(Math.cos(p.a + p.t * p.v))), 1); g.fillStyle = "#f08c00"; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(0, 0, p.s * .74, 0, 7); g.fill(); g.restore(); }
      else if (p.k === "shard") { g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * p.v); g.beginPath(); g.moveTo(0, -p.s); g.lineTo(p.s * .45, p.s * .5); g.lineTo(-p.s * .4, p.s * .35); g.fill(); g.restore(); }
      else if (p.k === "rocket") { const e = 1 - (1 - k) ** 2, y = p.y + (p.y1 - p.y) * e; g.globalAlpha = 1; for (let i = 0; i < 6; i++) { g.globalAlpha = 1 - i / 6; g.beginPath(); g.arc(p.x + Math.sin(i + T * 30) * i * .5, y + i * 9, 4 - i * .5, 0, 7); g.fill(); } if (!p.on) { p.on = 1; sfx("rocket"); } }
      else if (p.k === "bolt") { if (!p.pts || p.t - p.re > .09) { p.re = p.t; const a = [[p.x0, -10]]; for (let i = 1; i < 9; i++) a.push([p.x0 + (p.x - p.x0) * i / 9 + (R() - .5) * 60, (p.y + 10) * i / 9 - 10]); a.push([p.x, p.y]); p.pts = a; } g.lineJoin = "round"; for (const [q, c] of [[14, "#74c0fc66"], [6, "#d0ebff"], [2.5, "#fff"]]) { g.lineWidth = q; g.strokeStyle = c; g.beginPath(); p.pts.forEach(z => g.lineTo(...z)); g.stroke(); } }
      else if (p.k === "beam") { const x0 = w / 2, y0 = h * .72, e = Math.min(1, k * 3); PARTY.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 9 * (1 - k * .5); g.beginPath(); for (let z = 0; z <= 12; z++) { const u = z / 12 * e; g.lineTo(x0 + (p.x - x0) * u + (i - 2.5) * 9 * Math.cos(u * 9 + k * 20), y0 + (p.y - y0) * u); } g.stroke(); }); }
      else if (p.k === "ring") { g.strokeStyle = "#fff"; g.lineWidth = 12 * (1 - k); g.beginPath(); g.arc(p.x, p.y, p.s * (1 - (1 - k) ** 3), 0, 7); g.stroke(); }
      else if (p.k === "rays") { g.save(); g.translate(w / 2, h * .42); g.rotate(p.t * .35); g.globalAlpha = fade * .3; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = i % 2 ? "#ffd43b" : "#ff922b"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w + h, -(w + h) * .1); g.lineTo(w + h, (w + h) * .1); g.fill(); } g.restore(); }
      else if (p.k === "text") { g.font = `900 ${Math.min(46, w * .1)}px system-ui,sans-serif`; g.textAlign = "center"; g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#5c2100"; g.strokeText(p.s, p.x, p.y); g.fillText(p.s, p.x, p.y); }
      else if (p.k === "pic") { const im = p.im; if (im && im.width) { const o = p.at(k, w, h); g.globalAlpha = o.a === undefined ? fade : o.a; g.save(); g.translate(o.x, o.y); g.rotate(o.r || 0); if (o.round) { g.beginPath(); g.arc(0, 0, o.s / 2, 0, 7); g.fillStyle = "#1c7ed6"; g.fill(); g.lineWidth = 16; g.strokeStyle = "#ffd43b"; g.stroke(); g.clip(); } g.drawImage(im, -o.s * im.width / im.height / 2, -o.s / 2, o.s * im.width / im.height, o.s); g.restore(); } }
      return true; });
    more.forEach(p => { const c = p.c; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.3, v = 230 + (i % 2) * 90; add({k: "dot", x: p.x, y: p.y1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 170, drag: .965, life: 1.25, s: 5, c: i % 3 ? c : "#fff"}); } });
    g.globalAlpha = 1; if (white > 0) { g.globalAlpha = white; g.fillStyle = tint; g.fillRect(0, 0, w, h); g.globalAlpha = 1; white = Math.max(0, white - dt * 2.2); }
  }
  return {call, cut, quiet: ms => ms === undefined ? busy : (m => Promise.race([busy, sleep(ms).then(() => { if (m === no) cut(); })]))(no), // ms = the longest wait, then the announcer is cut off
     load, sfx, flash, confetti, cannons, coins, burst, fireworks, bolt, shards, pic, text, rays, strike, boom, clear, draw, calm, GOLD, PARTY, dark: v => { darkTo = v; }, red: v => { redTo = v; }, get count() { return P.length; }, get talking() { return !cap.hidden; }};
})();
