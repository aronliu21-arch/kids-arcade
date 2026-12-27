/* Two clocks for the dance: Beat (built-in practice music, any speed) and Tube (the real song inside the YouTube player).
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

  /* YouTube player. phase = seconds added to the start time by the beat tap. */
  var Y = window.Tube = { ready: false, state: -1, fail: "" }, pl, samples = [];
  function api() { return new Promise(function (ok, no) { if (window.YT && YT.Player) return ok(); var t = setTimeout(function () { no(new Error("slow")); }, 9000), old = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { clearTimeout(t); if (old) old(); ok(); }; var s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = function () { clearTimeout(t); no(new Error("offline")); }; document.head.appendChild(s); }); }
  Y.open = async function (box, song) {
    Y.close(); Y.ready = false; Y.fail = ""; samples = []; await api(); box.innerHTML = "<div></div>";
    return new Promise(function (ok, no) { var t = setTimeout(function () { Y.fail = "slow"; no(new Error("slow")); }, 12000);
      pl = Y.player = new YT.Player(box.firstChild, { width: "100%", height: "100%", videoId: song.yt, playerVars: { playsinline: 1, rel: 0, controls: 1, origin: location.origin }, events: { onReady: function () { clearTimeout(t); Y.ready = true; ok(); }, onStateChange: function (e) { Y.state = e.data; if (e.data === 1 && Y.want) { try { pl.setPlaybackRate(Y.want); } catch (x) { } Y.want = 0; } }, onError: function (e) { clearTimeout(t); Y.fail = "video " + e.data; no(new Error(Y.fail)); if (Y.onfail) Y.onfail(); } } }); });
  };
  /* rate: 1 = song speed; YouTube also offers .75 for slow practice. The player's own rate is read back in tick, so an unsupported rate just plays at song speed. */
  Y.rate = 1; Y.play = function (sec, rate, vol) { samples = []; Y.off = null; Y.began = false; Y.live = false; Y.want = rate || 1; try { pl.setPlaybackRate(rate || 1); pl.setVolume(vol || 100); } catch (e) { } pl.seekTo(Math.max(0, sec), true); pl.playVideo(); };
  Y.pause = function () { try { pl.pauseVideo(); } catch (e) { } };
  Y.close = function () { try { if (pl) pl.destroy(); } catch (e) { } pl = Y.player = null; Y.state = -1; Y.onfail = null; };
  /* The player reports its time in steps, always a little old: the smallest (now - time) of the last second is the true one. */
  Y.tick = function () { if (!pl || !pl.getCurrentTime) return; var n = performance.now(), gap = n - (Y._n || n), rt = pl.getPlaybackRate && pl.getPlaybackRate() || 1; Y._n = n;
    if (Y.state !== 1) { samples = []; Y.live = false; if (Y.off != null && Y.state !== 0) Y.off += gap; return; } /* paused or loading: the dance waits too */
    if (rt !== Y.rate) { Y.rate = rt; samples = []; Y.off = null; } var v = pl.getCurrentTime(); Y.began = true; if (Y._v === v) { return; } Y._v = v; samples.push([n, n - v * 1000 / rt]); while (samples.length > 1 && n - samples[0][0] > 1500) samples.shift(); var m = Math.min.apply(0, samples.map(function (s) { return s[1]; })); Y.off = Y.off == null || Math.abs(m - Y.off) > 180 ? m : Y.off + (m - Y.off) * .15; Y.live = samples.length > 1; };
  /* from = the beat of the show where this dance starts */
  Y.clock = function (song, phase, from) { var spb = 60 / song.bpm, s0 = song.start + phase + (from || 0) * spb; return { get spb() { return spb / Y.rate; }, beatAt: function (n) { return Y.off == null ? -99 : ((n - Y.off) / 1000 * Y.rate - s0) / spb; }, timeOf: function (b) { return Y.off == null ? Infinity : Y.off + (s0 + b * spb) * 1000 / Y.rate; } }; };
  /* taps: video seconds of each tap -> phase shift in seconds that puts beat 1 on the tapped beat grid */
  Y.phase = function (song, taps) { var spb = 60 / song.bpm, x = 0, y = 0; taps.forEach(function (t) { var a = (t - song.start) / spb * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); }); return { phase: Math.atan2(y, x) / 2 / Math.PI * spb, sure: Math.hypot(x, y) / taps.length }; };
})();
