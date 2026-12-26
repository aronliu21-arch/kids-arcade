/* The symbol ear: hears a lone ㄅㄆㄇㄈ, which browser speech recognition cannot do.
   Everything runs on this device: a small open speech model (sym/encoder.onnx) turns the sound into features, a small network
   (sym/head.bin, trained for this game) scores the 37 symbols, and what a kid taught it (V2().vo) shifts the scores to that voice.
   No sound is stored or sent. A kid's voice is kept as a short list of numbers per symbol, which cannot be played back.
   It works in Home Screen apps and offline, because it uses getUserMedia and not the browser's speech service. */
"use strict";
const Sym = (() => {
  const ORDER = [..."ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩ"], VER = 1, SR = 16000, LEN = 173 * 160, TF = 40, H = 96, CONF = 1.6, TAUGHT = 8;
  const can = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebAssembly && (window.AudioContext || window.webkitAudioContext));

  /* ---------- the model ---------- */
  let ready = null, ses = null, head = null;
  const script = src => new Promise((y, n) => { const s = document.createElement("script"); s.src = src; s.onload = y; s.onerror = () => { s.remove(); n(new Error("load")); }; document.head.append(s); });
  function load() {
    return ready || (ready = (async () => {
      if (!window.ort) await script("sym/ort.wasm.min.js"); const base = new URL("sym/", location.href).href; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = {mjs: base + "ort-wasm-simd-threaded.mjs", wasm: base + "ort-wasm-simd-threaded.wasm"};
      const get = async f => { const r = await fetch("sym/" + f); if (!r.ok) throw new Error("load"); return r.arrayBuffer(); }, [m, b] = await Promise.all([get("encoder.onnx"), get("head.bin")]);
      const f = new Float32Array(b); let at = 0; const cut = n => f.subarray(at, at += n); head = {mu: cut(640), sd: cut(640), nets: []}; while (at < f.length) head.nets.push({a: cut(640 * H), ba: cut(H), c: cut(3 * H * H), bc: cut(H), q: cut(H * 4), p: cut(TF * 4), o: cut(4 * H * 37), b: cut(37)});
      ses = await ort.InferenceSession.create(m, {executionProviders: ["wasm"], graphOptimizationLevel: "all"}); await embed(new Float32Array(LEN)); // the first run is slow, so do it now
    })().catch(() => { ready = null; throw new Error("load"); }));
  }
  /* 80 mel bands every 10 ms, the same numbers as the kaldi front end the model was trained with */
  const NF = 512, WIN = 400, HOP = 160, povey = Float32Array.from({length: WIN}, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** .85);
  const bank = (() => { const mel = f => 1127 * Math.log(1 + f / 700), lo = mel(20), d = (mel(7600) - lo) / 81, out = []; for (let b = 0; b < 80; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; for (let i = 0; i < NF / 2; i++) { const m = mel(i * SR / NF); if (m > l && m < r) w.push([i, m <= c ? (m - l) / d : (r - m) / d]); } out.push(w); } return out; })();
  const rev = Uint16Array.from({length: NF}, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= (i >> b & 1) << (8 - b); return r; }), cos = Float64Array.from({length: NF / 2}, (_, i) => Math.cos(2 * Math.PI * i / NF)), sin = Float64Array.from({length: NF / 2}, (_, i) => -Math.sin(2 * Math.PI * i / NF));
  function mels(x) {
    const T = 173, out = new Float32Array(T * 80), n = x.length, re = new Float64Array(NF), im = new Float64Array(NF), w = new Float64Array(WIN);
    for (let t = 0; t < T; t++) {
      let mean = 0; const s = t * HOP + HOP / 2 - WIN / 2; for (let i = 0; i < WIN; i++) { let k = s + i; if (k < 0) k = -k - 1; if (k >= n) k = 2 * n - 1 - k; mean += w[i] = x[k]; } mean /= WIN; for (let i = 0; i < WIN; i++) w[i] -= mean;
      for (let i = WIN - 1; i > 0; i--) w[i] -= .97 * w[i - 1]; w[0] -= .97 * w[0]; re.fill(0); im.fill(0); for (let i = 0; i < WIN; i++) re[rev[i]] = w[i] * povey[i];
      for (let z = 2; z <= NF; z *= 2) { const h = z / 2, q = NF / z; for (let i = 0; i < NF; i += z) for (let j = 0; j < h; j++) { const a = i + j, b = a + h, c = cos[j * q], d = sin[j * q], r = re[b] * c - im[b] * d, m = re[b] * d + im[b] * c; re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m; } }
      for (let b = 0; b < 80; b++) { let e = 0; for (const [i, g] of bank[b]) e += g * (re[i] * re[i] + im[i] * im[i]); out[t * 80 + b] = Math.log(Math.max(1.1920928955078125e-7, e)); }
    }
    return out;
  }
  async function encode(m) { // five steps of 32 frames; returns 40 x 320
    const N = ses.inputNames, out = new Float32Array(TF * 320); let st = {};
    for (const n of N) { if (n === "x") continue; const k = +(n.match(/_(\d)$/) || [])[1], L = [64, 32, 16, 8, 16, 32][k], g = k === 3; const d = n === "embed_states" ? [1, 128, 3, 19] : n === "processed_lens" ? [1] : /key/.test(n) ? [L, 1, g ? 256 : 128] : /nonlin/.test(n) ? [1, 1, L, 96] : /val/.test(n) ? [L, 1, g ? 96 : 48] : [1, 128, k === 0 || k === 1 || k === 5 ? 15 : 7]; const z = d.reduce((a, b) => a * b, 1); st[n] = n === "processed_lens" ? new ort.Tensor("int64", new BigInt64Array(1), d) : new ort.Tensor("float32", new Float32Array(z), d); }
    for (let c = 0; c < 5; c++) { const r = await ses.run({x: new ort.Tensor("float32", m.slice(c * 32 * 80, (c * 32 + 45) * 80), [1, 45, 80]), ...st}); out.set(r.encoder_out.data, c * 8 * 320); const nx = {}; for (const n of N) if (n !== "x") nx[n] = r["new_" + n]; st = nx; }
    return out;
  }
  // The error function in jax.nn.gelu's default (tanh) form
  const gelu = v => .5 * v * (1 + Math.tanh(.7978845608028654 * (v + .044715 * v * v * v)));
  function mat(x, T, n, w, b, m) { const y = new Float32Array(T * m); for (let t = 0; t < T; t++) { for (let i = 0; i < n; i++) { const v = x[t * n + i]; if (v) for (let j = 0; j < m; j++) y[t * m + j] += v * w[i * m + j]; } if (b) for (let j = 0; j < m; j++) y[t * m + j] += b[j]; } return y; }
  async function embed(x) { // 1.73 s of sound -> {l: 37 log probabilities, z: the voice print of this sound}
    const M = mels(x), E = await encode(M), X = new Float32Array(TF * 640); let top = -1e9; for (let i = 0; i < 160 * 80; i++) if (M[i] > top) top = M[i];
    for (let t = 0; t < TF; t++) for (let i = 0; i < 320; i++) { X[t * 640 + i] = (E[t * 320 + i] - head.mu[i]) / head.sd[i]; X[t * 640 + 320 + i] = (Math.max(M[t * 320 + i] - top, -14) - head.mu[320 + i]) / head.sd[320 + i]; }
    const l = new Float32Array(37), z = new Float32Array(head.nets.length * 4 * H);
    head.nets.forEach((p, n) => {
      const h = mat(X, TF, 640, p.a, p.ba, H).map(gelu), C = new Float32Array(TF * 3 * H); for (let t = 0; t < TF; t++) { if (t) C.set(h.subarray((t - 1) * H, t * H), t * 3 * H); C.set(h.subarray(t * H, (t + 1) * H), (t * 3 + 1) * H); if (t < TF - 1) C.set(h.subarray((t + 1) * H, (t + 2) * H), (t * 3 + 2) * H); }
      const g = mat(C, TF, 3 * H, p.c, p.bc, H).map(gelu), w = mat(g, TF, H, p.q, null, 4), v = new Float32Array(4 * H);
      for (let k = 0; k < 4; k++) { let s = 0; const e = Array.from({length: TF}, (_, t) => w[t * 4 + k] + p.p[t * 4 + k]), mx = Math.max(...e); for (let t = 0; t < TF; t++) s += e[t] = Math.exp(e[t] - mx); for (let t = 0; t < TF; t++) for (let j = 0; j < H; j++) v[k * H + j] += g[t * H + j] * e[t] / s; }
      const o = mat(v, 1, 4 * H, p.o, p.b, 37), mx = Math.max(...o), s = Math.log(o.reduce((a, b) => a + Math.exp(b - mx), 0)) + mx; for (let i = 0; i < 37; i++) l[i] += (o[i] - s) / head.nets.length;
      const len = Math.hypot(...v) * Math.sqrt(head.nets.length); for (let i = 0; i < v.length; i++) z[n * 4 * H + i] = v[i] / len;
    });
    return {l, z};
  }

  /* ---------- a kid's own voice: one print per symbol ---------- */
  const pack = z => { const b = new Uint8Array(z.length); z.forEach((v, i) => { b[i] = Math.max(0, Math.min(255, Math.round(v * 330 + 128))); }); return btoa(String.fromCharCode(...b)); };
  const open = s => { const b = atob(s), z = new Float32Array(b.length); let q = 0; for (let i = 0; i < b.length; i++) { z[i] = (b.charCodeAt(i) - 128) / 330; q += z[i] * z[i]; } q = Math.sqrt(q) || 1; return z.map(v => v / q); };
  const taught = vo => vo && vo.ver === VER ? vo : null;
  function scores(e, group, vo) { // log scores of the symbols in this level, best first
    const v = taught(vo), idx = group.map(c => ORDER.indexOf(c)), sim = group.map(c => v && v[c] ? open(v[c]).reduce((a, b, i) => a + b * e.z[i], 0) : null), have = sim.filter(q => q !== null), mean = have.reduce((a, b) => a + b, 0) / have.length;
    return group.map((c, i) => ({c, s: e.l[idx[i]] + (have.length >= group.length * .7 ? TAUGHT * (sim[i] === null ? mean : sim[i]) : 0)})).sort((a, b) => b.s - a.s);
  }

  /* ---------- the microphone ---------- */
  let ctx = null, stream = null, src = null, proc = null, sink = null, buf = new Float32Array(SR * 4), pos = 0, floor = .004, on = null, token = 0, level = 0, hush = 0;
  function feed(x, rate) { // any rate -> 16 kHz (two low-pass filters come first, see mic()), then find where a sound starts and ends
    const k = rate / SR, n = Math.floor((x.length + feed.rest) / k); let s = 0; for (let i = 0; i < n; i++) { const a = Math.max(0, Math.round(i * k - feed.rest)), b = Math.min(x.length, Math.max(a + 1, Math.round((i + 1) * k - feed.rest))); let v = 0; for (let j = a; j < b; j++) v += x[j]; v /= b - a || 1; buf[pos++ % buf.length] = v; s += v * v; }
    feed.rest = x.length + feed.rest - n * k; const e = Math.sqrt(s / (n || 1)), dt = n / SR; level = level * .6 + e * .4; if (!on || pos < hush) return; const c = on, th = Math.max(.008, floor * 3.2);
    if (!c.at) { floor += (Math.min(e, floor * 2) - floor) * Math.min(1, dt * 1.5); if (e > th) { c.at = pos - n; c.top = e; c.quiet = 0; } return; }
    c.top = Math.max(c.top, e); c.quiet = e < Math.max(th * .7, c.top * .08) ? c.quiet + dt : 0; const long = (pos - c.at) / SR;
    if (c.quiet > .26 || long > 1.6) { const a = c.at, l = long - c.quiet; c.at = 0; if (l < .07 || (long > 1.6 && !c.quiet && l > 2.4)) return; c.got(a); }
  }
  feed.rest = 0;
  function clipAt(a) { // 0.25 s before the sound, 1.73 s in all, silence after what was heard so far
    const x = new Float32Array(LEN), s = a - 4000; let top = 1e-9; for (let i = 0; i < LEN; i++) { const p = s + i; if (p >= 0 && p < pos && p > pos - buf.length) { x[i] = buf[p % buf.length]; top = Math.max(top, Math.abs(x[i])); } } for (let i = 0; i < LEN; i++) x[i] = x[i] / top * .5; return x;
  }
  async function mic() { // call from a tap the first time
    if (stream && stream.active && stream.getAudioTracks()[0].readyState === "live") { if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 600))]); return; }
    drop(); if (navigator.audioSession) try { navigator.audioSession.type = "play-and-record"; } catch (e) {}
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const go = ctx.resume();
    stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1}}); await Promise.race([go, new Promise(r => setTimeout(r, 600))]);
    src = ctx.createMediaStreamSource(stream); proc = ctx.createScriptProcessor(1024, 1, 1); sink = ctx.createGain(); sink.gain.value = 0; proc.onaudioprocess = e => feed(e.inputBuffer.getChannelData(0), ctx.sampleRate); const f = [.541, 1.307].map(q => { const b = ctx.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = 7400; b.Q.value = 20 * Math.log10(q); return b; }); src.connect(f[0]); f[0].connect(f[1]); f[1].connect(proc); proc.connect(sink); sink.connect(ctx.destination);
  }
  function close() { stop(); drop(); }
  function drop() { if (stream) stream.getTracks().forEach(t => t.stop()); for (const n of [src, proc, sink]) if (n) try { n.disconnect(); } catch (e) {} if (stream && navigator.audioSession) try { navigator.audioSession.type = "auto"; } catch (e) {} stream = src = proc = sink = null; }
  function stop() { token++; on = null; }
  const mute = sec => { hush = pos + sec * SR; if (on) on.at = 0; }; // ignores the game's own small sounds
  const why = e => e && e.message === "load" ? "model" : e && (e.name === "NotFoundError" || e.name === "OverconstrainedError") ? "nomic" : "blocked";
  /* Calls got({l, z}) for every sound until stop(). */
  async function hear(got, live, fail) {
    stop(); const me = token; try { await Promise.all([mic(), load()]); } catch (e) { if (me === token) fail(why(e)); return; } if (me !== token) return;
    if (!ctx || ctx.state !== "running") return fail("tap");
    on = {at: 0, got: async a => { const x = clipAt(a); let e; try { e = await embed(x); } catch (err) { return; } if (me === token) got(e); }}; live();
  }
  /* Same shape as Ear.listen(): wants = the symbols asked for, group = all symbols of the level, vo = this kid's taught voice.
     A symbol counts when it scores best, or nearly best (CONF) next to a sound that is easy to mix up. */
  function listen(wants, group, vo, on_, loose) {
    const left = wants.map((c, i) => ({c, i}));
    hear(e => { const s = scores(e, group, vo), best = s[0], hit = left.find(w => w.c === best.c) || left.find(w => best.s - s.find(q => q.c === w.c).s < CONF);
      if (hit) { left.splice(left.indexOf(hit), 1); if (!left.length) stop(); else mute(.5); on_.hit([hit.i], hit.c, left.length); } else if (loose) on_.partial(best.c); else { stop(); on_.miss(best.c); } }, on_.live, w => w === "tap" ? on_.tap() : on_.fail(w));
  }
  addEventListener("pagehide", close);
  return {can, load, listen, stop, mute, taught, close, hear, scores, embed, mels, pack, VER, ORDER, get level() { return level; }, get on() { return !!on; }, get works() { return !!(stream && stream.active && ses); }};
})();
