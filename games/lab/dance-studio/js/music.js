/* Two clocks for the dance: Beat (built-in practice music, any speed) and Song (a song file the family owns, kept only in this browser).
   Both answer: beatAt(performance time) and timeOf(beat). */
(function () {
  var ctx, out, timer; function f(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function env(t, a, d, v) { var g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(out); return g; }
  function osc(type, m, t, d, v, cut) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = f(m); var g = env(t, .008, d, v); if (cut) { var l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = cut; o.connect(l).connect(g); } else o.connect(g); o.start(t); o.stop(t + d + .03); }
  function kick(t) { var o = ctx.createOscillator(), g = env(t, .003, .22, .7); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); o.connect(g); o.start(t); o.stop(t + .25); }
  var nb; function noise(t, d, v, hp) { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); var x = nb.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } var s = ctx.createBufferSource(), h = ctx.createBiquadFilter(); s.buffer = nb; h.type = "highpass"; h.frequency.value = hp; s.connect(h).connect(env(t, .002, d, v)); s.start(t); s.stop(t + d + .02); }
  var Beat = window.Beat = { on: false };
  Beat.start = function (song, rate, from) {
    Beat.stop(); ctx = KAKit.ac(); var spb = 60 / (song.bpm * rate); Beat.spb = spb; Beat.on = true; var muted = !ctx || KAKit.muted(), t0p = performance.now() + 250 - from * spb * 1000; Beat.t0 = t0p;
    Beat.beatAt = function (n) { return (n - t0p) / 1000 / spb; }; Beat.timeOf = function (b) { return t0p + b * spb * 1000; }; if (muted) return;
    out = ctx.createGain(); out.gain.value = .5; var cp = ctx.createDynamicsCompressor(); out.connect(cp).connect(ctx.destination); Beat._out = out;
    var next = from * 2, ch = song.chords;
    function sched() { if (!Beat.on) return; var off = ctx.currentTime - performance.now() / 1000; for (; ;) { var b = next / 2, t = Beat.timeOf(b) / 1000 + off; if (t > ctx.currentTime + .25) break; if (t > ctx.currentTime - .02) { t = Math.max(t, ctx.currentTime);
      var half = next % 2 !== 0, bi = Math.floor(b), c = ch[((Math.floor(b / 4) % 4) + 4) % 4], q = ((bi % 4) + 4) % 4;
      if (b < 0) { if (!half) osc("square", q === 0 ? 88 : 81, t, .07, .16); }
      else { if (!half) { kick(t); if (q % 2) noise(t, .16, .32, 1600); osc("triangle", c - 24, t, .28, .5); } else { noise(t, .05, .14, 7000); osc("sawtooth", c - 12, t, .16, .12, 900); }
        var mel = [12, 16, 19, 16, 24, 19, 16, 19][((next % 8) + 8) % 8], minor = c === 57 || c === 59 || c === 62; osc("triangle", c + mel - (minor && mel % 12 === 4 ? 1 : 0), t, .2, .11); if (!half && q === 0)[0, minor ? 3 : 4, 7].forEach(function (i) { osc("sawtooth", c + i, t, spb * 3.4, .05, 1400); }); } } next++; } }
    timer = setInterval(sched, 50); sched();
  };
  Beat.stop = function () { Beat.on = false; clearInterval(timer); if (Beat._out) { try { var g = Beat._out; g.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(function () { g.disconnect(); }, 400); } catch (e) { } Beat._out = null; } };

  /* ---------- the family's own song files. They live in this browser (IndexedDB) and are never uploaded. ---------- */
  var Y = window.Song = { info: {}, rate: 1, off: null }, au = null, url = "", samples = [], seq = 0;
  function idb() { return new Promise(function (ok, no) { var r = indexedDB.open("ka-dance-songs", 1); r.onupgradeneeded = function () { r.result.createObjectStore("songs"); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function store(mode, fn) { return idb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("songs", mode), q = fn(t.objectStore("songs")); t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { d.close(); no(t.error); }; }); }); }
  /* read what is saved: info[song id] = {name, bpm, start, sure} */
  Y.init = function (songs) { return Promise.all(songs.map(function (s) { return store("readonly", function (o) { return o.get(s.id); }).then(function (r) { if (r && r.blob) Y.info[s.id] = r.info; }); })).catch(function () { }); };
  Y.add = async function (song, file) {
    var data = await file.arrayBuffer(), info = await Y.analyse(song, data.slice(0)); info.name = file.name;
    var blob = new Blob([data], { type: file.type || "audio/mp4" }); await store("readwrite", function (o) { return o.put({ blob: blob, info: info }, song.id); });
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } Y.info[song.id] = info; return info;
  };
  Y.save = async function (song) { var r = await store("readonly", function (o) { return o.get(song.id); }); if (r) { r.info = Y.info[song.id]; await store("readwrite", function (o) { return o.put(r, song.id); }); } };
  Y.remove = async function (song) { await store("readwrite", function (o) { return o.delete(song.id); }); delete Y.info[song.id]; };
  /* Find the beat. The tempo is known to within a few percent, so fit the exact tempo and beat position to the drum hits,
     then start the dance where the music gets clearly bigger (nearly always the first beat of a section). */
  Y.analyse = async function (song, data) {
    var SR = 22050, H = 220, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, buf = await new OC(1, SR, SR).decodeAudioData(data), chs = [];
    for (var c = 0; c < buf.numberOfChannels; c++) chs.push(buf.getChannelData(c));
    var sr = buf.sampleRate, N = Math.floor(Math.min(buf.length, sr * 100) / H), lo = new Float32Array(N), all = new Float32Array(N), a = 1 - Math.exp(-2 * Math.PI * 130 / sr), l1 = 0, l2 = 0, i, j;
    for (i = 0; i < N; i++) { var el = 0, ea = 0; for (j = 0; j < H; j++) { var x = 0; for (c = 0; c < chs.length; c++) x += chs[c][i * H + j]; x /= chs.length; l1 += a * (x - l1); l2 += a * (l1 - l2); el += l2 * l2; ea += x * x; } lo[i] = Math.sqrt(el / H); all[i] = Math.sqrt(ea / H); }
    var env = new Float32Array(N), fps = sr / H, ml = 1e-9, ma = 1e-9; for (i = 0; i < N; i++) { ml += lo[i] / N; ma += all[i] / N; }
    for (i = 2; i < N; i++) env[i] = Math.max(0, lo[i] - lo[i - 2]) / ml + .5 * Math.max(0, all[i] - all[i - 2]) / ma;
    var best = null, BIN = 48;
    function fold(bpm) { var h = new Float32Array(BIN), p = 60 / bpm * fps, sum = 0; for (var q = 0; q < N; q++) { h[Math.floor(q % p / p * BIN) % BIN] += env[q]; sum += env[q]; } var m = 0, at = 0; for (q = 0; q < BIN; q++) { var v = h[(q + BIN - 1) % BIN] * .5 + h[q] + h[(q + 1) % BIN] * .5; if (v > m) { m = v; at = q; } } var A = h[(at + BIN - 1) % BIN], B = h[at], C = h[(at + 1) % BIN], w = A + B + C || 1; return { bpm: bpm, score: m / 2 / (sum / BIN || 1), ph: (at + .5 + (C - A) / w) / BIN * p }; }
    for (var b = song.bpm * .965; b <= song.bpm * 1.035; b += .04) { var f = fold(b); if (!best || f.score > best.score) best = f; }
    for (b = best.bpm - .04; b <= best.bpm + .04; b += .005) { f = fold(b); if (f.score > best.score) best = f; }
    var spb = 60 / best.bpm, first = (best.ph / fps - 1.5 / fps + spb) % spb, len = N / fps, pick = null, cum = new Float64Array(N + 1); for (i = 0; i < N; i++) cum[i + 1] = cum[i] + all[i];
    function mean(t0, t1) { var u = Math.max(0, Math.floor(t0 * fps)), v = Math.min(N, Math.floor(t1 * fps)); return v > u ? (cum[v] - cum[u]) / (v - u) : 0; }
    var top = Math.min(45, len * .4); for (var k = 8; ; k++) { var t = first + k * spb; if (pick && t > top) break; if (t > len) break; var gain = mean(t, t + 8 * spb) - mean(t - 8 * spb, t); if (!pick || gain > pick.gain) pick = { t: t, gain: gain }; }
    if (!pick) pick = { t: first }; else if (pick.gain < ma * .12) pick.t = first + 8 * spb; /* even from the start: begin after one count-in */
    return { bpm: best.bpm, start: pick.t, sure: best.score };
  };
  /* only the newest open counts: closing, or opening again, makes an unfinished one fail with "stale" */
  Y.open = async function (song) { Y.close(); var me = seq, r = await store("readonly", function (o) { return o.get(song.id); }); if (me !== seq) throw new Error("stale"); if (!r) throw new Error("no file"); url = URL.createObjectURL(r.blob); var el = au = new Audio(); el.preload = "auto"; el.preservesPitch = el.webkitPreservesPitch = true; await new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("slow")); }, 8000); el.oncanplay = function () { clearTimeout(t); ok(); }; el.onerror = function () { clearTimeout(t); no(new Error("cannot play")); }; el.src = url; }); if (me !== seq) throw new Error("stale"); };
  Y.isOpen = function () { return !!au; };
  Y.play = function (sec, rate, vol) { samples = []; Y.off = null; Y.live = false; Y.rate = rate || 1; au.currentTime = Math.max(0, sec); au.defaultPlaybackRate = au.playbackRate = Y.rate; au.volume = vol || 1; au.muted = KAKit.muted(); return au.play(); };
  Y.fade = function (ms, then) { var el = au, v0 = el ? el.volume : 0, t0 = performance.now(); (function f() { if (!el || el !== au) return; var k = (performance.now() - t0) / ms; if (k >= 1) return then(); el.volume = v0 * (1 - k); setTimeout(f, 40); })(); };
  Y.pause = function () { if (au) au.pause(); };
  Y.close = function () { seq++; if (au) { au.onerror = null; au.pause(); au.removeAttribute("src"); au = null; } if (url) URL.revokeObjectURL(url); url = ""; Y.off = null; };
  /* The audio clock moves in small steps, always a little old: the smallest (now - time) of the last second is the true one. */
  Y.tick = function () { if (!au) return; var n = performance.now(), gap = n - (Y._n || n), v = au.currentTime; Y._n = n; if (au.ended) return; if (au.paused) { samples = []; Y.live = false; if (Y.off != null) Y.off += gap; return; } if (Y._v === v) return; Y._v = v; samples.push([n, n - v * 1000 / Y.rate]); while (samples.length > 1 && n - samples[0][0] > 1500) samples.shift(); var m = Math.min.apply(0, samples.map(function (s) { return s[1]; })); Y.off = Y.off == null || Math.abs(m - Y.off) > 180 ? m : Y.off + (m - Y.off) * .15; Y.live = samples.length > 1; };
  /* from = the beat of the show where this dance starts */
  Y.clock = function (song, from) { var f = Y.info[song.id], spb = 60 / f.bpm; function s0() { return f.start + (from || 0) * spb; } return { get spb() { return spb / Y.rate; }, beatAt: function (n) { return Y.off == null ? -99 : ((n - Y.off) / 1000 * Y.rate - s0()) / spb; }, timeOf: function (b) { return Y.off == null ? Infinity : Y.off + (s0() + b * spb) * 1000 / Y.rate; } }; };
  /* taps: song seconds of each tap -> how far to move the start so the beat falls on the taps */
  Y.phase = function (song, taps) { var f = Y.info[song.id], spb = 60 / f.bpm, x = 0, y = 0; taps.forEach(function (t) { var a = (t - f.start) / spb * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }); return { phase: Math.atan2(y, x) / 2 / Math.PI * spb, sure: Math.hypot(x, y) / taps.length }; };
})();
