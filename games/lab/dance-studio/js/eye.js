/* The eye: camera + MediaPipe body tracking + "does Nora's pose match the coach's pose?".
   Angles are measured exactly like the ones in data.js, on the mirrored picture. */
(function () {
  var E = window.Eye = { state: "off", msg: "", hist: [], cur: null, lag: 180, sim: null, frames: 0 }, vid, lm = null, lastV = -1, gen = 0, keep = null;
  var VER = "0.10.14", URL_ = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@" + VER, MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, deg = 180 / Math.PI;
  E.start = async function (video) {
    vid = E.vid = video; if (E.state === "loading" || E.state === "ok") return E.state === "ok"; var g = ++gen; E.state = "loading"; E.msg = "";
    try {
      var s = await KACam.open(vid, function () { return g === gen; }); if (!s) return false;
      var mod = await import(URL_ + "/vision_bundle.mjs"), fs = await mod.FilesetResolver.forVisionTasks(URL_ + "/wasm"); if (g !== gen) return false;
      var o = { baseOptions: { modelAssetPath: MODEL, delegate: "GPU" }, runningMode: "VIDEO", numPoses: 3, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 }, m;
      try { m = await mod.PoseLandmarker.createFromOptions(fs, o); } catch (e) { o.baseOptions.delegate = "CPU"; m = await mod.PoseLandmarker.createFromOptions(fs, o); }
      if (g !== gen) { m.close(); return false; }
      lm = m; E.state = "ok"; return true;
    } catch (e) { if (g !== gen) return false; E.stop(); E.state = "fail"; E.msg = e && e.name === "NotAllowedError" ? "denied" : e && e.name === "NotFoundError" ? "nocam" : String(e && e.message || e).slice(0, 90); return false; }
  };
  E.stop = function () { gen++; if (vid && vid.srcObject) { vid.srcObject.getTracks().forEach(function (t) { t.stop(); }); vid.srcObject = null; } if (lm) { try { lm.close(); } catch (e) { } lm = null; } E.state = "off"; E.cur = null; E.hist = []; lastV = -1; };
  addEventListener("pagehide", E.stop);
  /* which of the people in view is the dancer: the one we followed, else the biggest and most central */
  function choose(list) {
    var best = null, bs = -1e9; list.forEach(function (p) { var a = p[11], b = p[12], c = p[23], d = p[24], x = (a.x + b.x) / 2, size = Math.abs((c.y + d.y) / 2 - (a.y + b.y) / 2), s = size * 3 - Math.abs(x - .5); if (keep && performance.now() - keep.t < 1500) s = size * .6 - Math.abs(x - keep.x) * 4; if (s > bs) { bs = s; best = p; } });
    if (best) keep = { x: (best[11].x + best[12].x) / 2, t: performance.now() }; return best;
  }
  /* landmarks (camera picture, 0..1) -> body measurements. asp = picture width / height */
  E.measure = function (p, asp) {
    var q = p.map(function (l) { return { x: (1 - l.x) * asp, y: l.y, v: l.visibility == null ? 1 : l.visibility }; });
    var s = { asp: asp, p: q }, mx = (q[11].x + q[12].x) / 2, my = (q[11].y + q[12].y) / 2, hx = (q[23].x + q[24].x) / 2, hy = (q[23].y + q[24].y) / 2;
    s.mx = mx; s.my = my; s.tor = Math.max(.02, Math.hypot(mx - hx, my - hy)); s.sw = Math.max(s.tor * .45, Math.abs(q[11].x - q[12].x));
    [["L", -1, 11, 13, 15, 23, 25, 27], ["R", 1, 12, 14, 16, 24, 26, 28]].forEach(function (k) {
      var sg = k[1], sh = q[k[2]], el = q[k[3]], wr = q[k[4]], hp = q[k[5]], kn = q[k[6]];
      s[k[0]] = { u: Math.atan2(sg * (el.x - sh.x), el.y - sh.y) * deg, f: Math.atan2(sg * (wr.x - el.x), wr.y - el.y) * deg, ul: Math.hypot(el.x - sh.x, el.y - sh.y) / s.tor, fl: Math.hypot(wr.x - el.x, wr.y - el.y) / s.tor, v: Math.min(el.v, wr.v), wx: sg * (wr.x - mx) / s.sw, wy: (wr.y - my) / s.tor, knee: (kn.y - hp.y) / s.tor, kv: Math.min(kn.v, hp.v) };
    });
    s.hands = Math.hypot(q[15].x - q[16].x, q[15].y - q[16].y) / s.sw; s.feet = Math.abs(q[27].x - q[28].x) / s.sw; s.fv = Math.min(q[27].v, q[28].v);
    s.top = q[0].y; s.kneesIn = q[25].y < 1.02 && q[26].y < 1.02 && Math.min(q[25].v, q[26].v) > .4; s.feetIn = q[27].y < 1.02 && q[28].y < 1.02 && s.fv > .4;
    s.move = 0; return s;
  };
  function diff(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  function fit(d) { return clamp((68 - d) / 44, 0, 1); } /* 24 degrees off is still full marks, 68 is zero */
  function isHip(a) { return a.u === 42 && a.f === -52; }
  /* -> {s: 0..1, L, R: 0..1 for colouring, tip: [english, chinese] for the worst part} */
  E.score = function (pose, m) {
    if (!m) return { s: 0, L: 0, R: 0, tip: null };
    var tips = [], r = { L: 1, R: 1 }, s;
    if (pose.join) {
      var j = clamp((1.7 - m.hands) / .9, 0, 1), wy = (m.L.wy + m.R.wy) / 2, hh = clamp((.95 - Math.abs(wy - pose.jh)) / .6, 0, 1); r.L = r.R = s = Math.min(j, hh) * .6 + (j + hh) * .2;
      if (j < hh) tips.push([j, "Hands together", "兩手合起來"]); else tips.push([hh, wy > pose.jh ? "Hands higher" : "Hands lower", wy > pose.jh ? "手高一點" : "手低一點"]);
    } else if (pose.x) {
      ["L", "R"].forEach(function (k) { var a = m[k]; r[k] = clamp((.75 - a.wx) / .5, 0, 1) * clamp((1.15 - Math.abs(a.wy - .35)) / .7, 0, 1); }); s = Math.min(r.L, r.R) * .5 + (r.L + r.R) * .25; tips.push([s, "Cross your arms on your chest", "雙手在胸前交叉"]);
    } else {
      ["L", "R"].forEach(function (k) {
        var a = m[k], t = pose[k], du = diff(a.u, t.u), df = diff(a.f, t.f), fore = t.fz > .3 ? .6 : 1, nm = k === "L" ? ["left", "左手"] : ["right", "右手"];
        if (isHip(t)) { /* hand on hip: elbow out, or simply a relaxed low arm */ var ok = a.wy > -.15 && a.u < 88 && a.u > -60 && a.wx < 1.35; r[k] = ok ? 1 : a.wy > -.4 && a.u < 100 ? .6 : .25; if (!ok) tips.push([r[k], "Put your " + nm[0] + " hand on your hip", nm[1] + "叉腰"]); return; }
        var su = fit(du), sf = t.fz > .3 ? fit(Math.max(0, df - 14)) : fit(df); if (a.fl < .22 && t.fz > .3) sf = Math.max(sf, .8); /* forearm points at the camera */
        r[k] = Math.min(su, sf) * .6 + (su + sf) * .2; if (a.v < .35) r[k] = Math.max(r[k], .4);
        var up = ((t.u - a.u + 540) % 360) - 180 > 0; if (su <= sf) tips.push([su, (up ? "Lift your " + nm[0] + " arm higher" : "Bring your " + nm[0] + " arm lower"), nm[1] + (up ? "高一點" : "低一點")]);
        else tips.push([sf, (Math.abs(t.f - t.u) < 25 ? "Make your " + nm[0] + " arm straight" : "Bend your " + nm[0] + " elbow more"), nm[1] + (Math.abs(t.f - t.u) < 25 ? "伸直" : "彎一點")]);
      });
      s = Math.min(r.L, r.R) * .6 + (r.L + r.R) * .2;
    }
    ["L", "R"].forEach(function (k) { if (!((pose["k" + k] || 0) > .5)) return; var o = k === "L" ? "R" : "L", kn = m[k].kv > .3 ? clamp((m[o].knee - m[k].knee - .1) / .32, 0, 1) : .5; s = s * .45 + kn * .55; r["k" + k] = kn; tips.push([kn - .1, "Lift your " + (k === "L" ? "left" : "right") + " knee higher", (k === "L" ? "左" : "右") + "膝再高一點"]); });
    if (pose.w > .12 && m.fv > .4) { var wd = clamp((m.feet - .7) / .7, 0, 1); s = s * .85 + wd * .15; tips.push([wd + .15, "Feet wider apart", "腳張開一點"]); }
    tips.sort(function (a, b) { return a[0] - b[0]; }); r.s = s; r.tip = tips[0] && tips[0][0] < .75 ? [tips[0][1], tips[0][2]] : null; return r;
  };
  /* what stops us from checking? */
  E.trouble = function () {
    if (E.state !== "ok" && !E.sim) return "off"; var c = E.cur; if (!c || performance.now() - c.t > 900) return "none";
    if (c.m.sw > .62 || c.m.tor > .52) return "close"; if (!c.m.kneesIn) return "knees"; return "";
  };
  E.tick = function () {
    var now = performance.now(), got = null, asp = 4 / 3;
    if (E.sim) { if (now - (E._s || 0) < 33) return; E._s = now; got = E.sim(now); }
    else {
      if (!lm || E.state !== "ok" || vid.readyState < 2 || vid.currentTime === lastV) return; lastV = vid.currentTime; KACam.tick(vid); asp = vid.videoWidth / vid.videoHeight;
      try { var r = lm.detectForVideo(KACam.input(vid), now); got = choose(r.landmarks || []); E.people = (r.landmarks || []).length; } catch (e) { E.msg = String(e).slice(0, 90); return; }
    }
    E.frames++; if (!got) { if (E.cur && now - E.cur.t > 900) E.cur = null; return; }
    var m = E.measure(got, asp), last = E.hist[E.hist.length - 1]; if (last && now - last.t < 200) { var a = 0;[15, 16, 13, 14, 25, 26, 0].forEach(function (i) { a += Math.hypot(m.p[i].x - last.m.p[i].x, m.p[i].y - last.m.p[i].y); }); m.move = a / m.tor / Math.max(.02, (now - last.t) / 1000); }
    E.cur = { t: now, m: m }; E.hist.push(E.cur); while (E.hist.length && now - E.hist[0].t > 9000) E.hist.shift();
  };
  /* best match inside a time window (ms, performance clock) */
  E.best = function (pose, from, to) { var b = null; for (var i = E.hist.length - 1; i >= 0; i--) { var h = E.hist[i]; if (h.t < from) break; if (h.t > to) continue; var r = E.score(pose, h.m); if (!b || r.s > b.s) b = r; } return b; };
  E.moved = function (from, to) { var a = 0, n = 0; E.hist.forEach(function (h) { if (h.t >= from && h.t <= to) { a += h.m.move; n++; } }); return n ? a / n : 0; };
  /* Delay finder: picture-to-TV-to-kid-to-camera delay is learned from how well each delay explains the poses. Works for HDMI (small) and casting (large). */
  var LAGS = [], acc = []; for (var l = 0; l <= 1400; l += 70) { LAGS.push(l); acc.push(0); } var nAcc = 0;
  E.learn = function (pose, T) { var row = LAGS.map(function (l) { var b = E.best(pose, T + l - 110, T + l + 110); return b ? b.s : 0; }), mx = Math.max.apply(0, row), mn = Math.min.apply(0, row); if (mx < .6 || mx - mn < .25) return; nAcc++; for (var i = 0; i < acc.length; i++) acc[i] = acc[i] * .93 + row[i];
    if (nAcc < 6) return; var bi = 0, bv = -1; for (i = 0; i < acc.length; i++) { var v = acc[i] * (1 - Math.abs(LAGS[i] - E.lag) * .00012); if (v > bv) { bv = v; bi = i; } } /* middle of the plateau around the best */ var lo = bi, hi = bi; while (lo > 0 && acc[lo - 1] > acc[bi] * .97) lo--; while (hi < acc.length - 1 && acc[hi + 1] > acc[bi] * .97) hi++; E.lag += clamp((LAGS[lo] + LAGS[hi]) / 2 - E.lag, -140, 140) * .5; };
  E.resetLag = function (v) { E.lag = v == null ? 180 : v; nAcc = 0; for (var i = 0; i < acc.length; i++) acc[i] = 0; };
})();
