/* Dance Studio flow: start -> home (songs) -> song (steps) -> lesson / mix / show -> result */
(function () {
  var $ = function (i) { return document.getElementById(i); }, P = DATA.P, M = DATA.M, SONGS = DATA.SONGS, body = document.body;
  var kid = (new URLSearchParams(location.search).get("kid") || "nora").toLowerCase(), NAME = { nora: "Nora", lucas: "Lucas", milo: "Milo", tester: "Nora" }[kid] || "Nora";
  var db = KAKit.store("ka-dance-studio", { lang: "en", lag: 180 }), me = KAKit.kidData(db, kid); me.steps = me.steps || {}; Eye.lag = db.lag;
  var scr = "start", token = 0, run = null, cam = false, thumbs = {}, pose = { from: P.ready, to: P.ready, t: 0, d: 1 }, happy = 0, song = null, curT = 0;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, now = function () { return performance.now(); };
  var wait = function (ms, tk) { return new Promise(function (ok, no) { setTimeout(function () { tk === token ? ok() : no("left"); }, ms); }); };
  function html(id, h) { var e = $(id); if (e._h !== h) { e._h = h; e.innerHTML = h; } }
  function stars(n) { return '<span class="stars">' + "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n) + "</span>"; }
  function bub(en, z) { return '<span class="b">' + en + (z ? " " + zh(z) : "") + "</span>"; }

  /* ---------- voice ---------- */
  function say(en, z, tk) {
    return new Promise(function (ok, no) { var t = db.lang === "zh" ? z : en, l = db.lang === "zh" ? "zh-TW" : "en-US", done = false, est = 900 + t.length * (l === "zh-TW" ? 260 : 75); Coach.talk(est / 1000);
      function fin() { if (done) return; done = true; Coach.shut(); tk == null || tk === token ? ok() : no("left"); }
      try { KAVoice.stop(); KAVoice.sayParts([[t, l]], { onEnd: fin }); } catch (e) { } setTimeout(fin, G.fast ? 60 : est + 1500); });
  }
  function call(p) { try { var t = db.lang === "zh" ? p.zh : p.call; KAVoice.stop(); KAVoice.say(t); Coach.talk(.5); } catch (e) { } }

  /* ---------- screens ---------- */
  function show(s) { token++; scr = s; body.dataset.scr = s; body.className = (/start|home|song|result/.test(s) ? "menu" : "play"); run = null; Beat.stop(); Song.close(); KAVoice.stop(); Coach.shut(); ["say", "big", "warn", "hint", "cards", "score", "title", "panel"].forEach(function (i) { html(i, ""); }); dwell = { el: null, t: 0, hold: now() + 1100 }; happy = 0; var t = document.querySelector(".tap"); if (t) t.remove(); }
  function theme(s) { document.documentElement.style.setProperty("--c", s ? s.color : "#7048e8"); }
  function key(s, i) { return s.id + "." + i; }
  function steps(s) { return s.parts.map(function (x, i) { return "p" + (i + 1); }).concat(["mix", "show"]); }
  function partOf(s, k) { return /^p\d/.test(k) ? s.parts[+k.slice(1) - 1] : [k]; }
  function got(s, i) { return me.steps[key(s, i)] || 0; }
  function nextOf(s) { var a = steps(s); for (var i = 0; i < a.length; i++) if (!got(s, a[i])) return a[i]; return null; }
  function today() { for (var i = 0; i < SONGS.length; i++) { var n = nextOf(SONGS[i]); if (n) return [SONGS[i], n]; } return [SONGS[0], "show"]; }
  function nameOf(st) { return /^p\d/.test(st) ? ["Part " + st.slice(1), "第" + "一二三"[st.slice(1) - 1] + "段"] : st === "mix" ? ["All together", "全部連起來"] : st === "show" ? ["Showtime", "表演時間"] : [M[st].en, M[st].zh]; }

  function start() {
    show("start"); theme(null);
    html("panel", '<h1>' + NAME + "'s Dance Studio" + zh("幼晴的舞蹈教室") + '</h1><ol class="set"><li><b>1</b><span>MacBook under the TV, joined by HDMI. Turn the TV to Game Mode if it has one.</span></li><li><b>2</b><span>Stand about 2 to 3 big steps back, so the camera sees your knees.</span></li><li><b>3</b><span>Copy the coach like a mirror: move the arm on the same side of the TV as hers.</span></li></ol><button class="big dw" id="go">▶ Start ' + zh("開始") + '</button><button class="sm" id="noc">Practice without the camera</button><p class="note">Coach model: VRM sample avatar © 2022 pixiv Inc., recoloured. Camera pictures and your song files stay on this computer.</p>');
    $("go").onclick = function () { KAKit.sfx("tap"); cam = true; Eye.start($("vid")).then(function (ok) { if (!ok && scr !== "start") { cam = false; warnCam(); } }); home(); };
    $("noc").onclick = function () { cam = false; home(); };
  }
  function warnCam() { html("warn", bub(Eye.msg === "denied" ? "The camera is blocked. Click the camera icon in the address bar and allow it, then reload." : Eye.msg === "nocam" ? "No camera found." : "The camera checker did not load. Check the internet, then reload.")); }
  function home() {
    show("home"); theme(null); html("title", NAME + "'s Dance Studio " + zh("選一首歌")); $("backT").textContent = "Exit"; html("score", '<span class="st">★ ' + total() + "</span>");
    var t = today(), nm = nameOf(t[1]);
    html("panel", '<button class="big dw" id="tod">▶ Today: ' + t[0].en + " · " + nm[0] + '</button>' + SONGS.map(function (s, i) { var n = steps(s).reduce(function (a, k) { return a + got(s, k); }, 0); return '<button class="song dw" style="--k:' + s.color + '" data-s="' + i + '"><span><big>' + s.en + "</big><small>" + s.by + '</small></span><span class="r">★ ' + n + " / " + steps(s).length * 3 + "</span></button>"; }).join("") + '<div class="row"><button class="sm" id="lang">🗣 ' + (db.lang === "zh" ? "中文" : "English") + '</button><button class="sm" id="voi">Voice</button><button class="sm" id="snd">' + (KAKit.muted() ? "🔇" : "🔊") + '</button><button class="sm" id="rst">Reset records</button></div>');
    $("tod").onclick = function () { open(t[0], t[1]); };
    document.querySelectorAll(".song").forEach(function (b) { b.onclick = function () { songScr(SONGS[+b.dataset.s], true); }; });
    $("lang").onclick = function () { db.lang = db.lang === "zh" ? "en" : "zh"; db.save(); $("lang").textContent = "🗣 " + (db.lang === "zh" ? "中文" : "English"); say("I will speak English.", "我會說中文。").catch(function () { }); };
    $("voi").onclick = function () { KAVoice.picker(); }; $("snd").onclick = function () { KAKit.muted(!KAKit.muted()); $("snd").textContent = KAKit.muted() ? "🔇" : "🔊"; };
    $("rst").onclick = function () { KAKit.resetGate({ kids: [kid === "tester" ? "nora" : kid], onReset: function () { me.steps = {}; me.stars = 0; db.lag = 180; Eye.resetLag(); db.save(); home(); } }); };
  }
  function total() { return SONGS.reduce(function (a, s) { return a + steps(s).reduce(function (b, k) { return b + got(s, k); }, 0); }, 0); }
  /* picking a song plays about 12 seconds of it, and the coach dances along; anything else the player does stops it */
  var pre = null;
  async function preview(s) {
    var tk = token, f = Song.info[s.id], end = 12, clock = null;
    if (f) try { await Song.open(s); await Song.play(f.start, 1); clock = Song.clock(s, 0); } catch (e) { if (tk !== token) return; Song.close(); }
    if (tk !== token) return; if (!clock) { Beat.start(s, 1, 0); clock = Beat; }
    pre = { clock: clock, tk: tk }; setTimeout(function () { if (tk !== token) return; if (clock === Beat) { Beat.stop(); pre = null; } else Song.fade(900, function () { if (tk === token) { Song.close(); pre = null; } }); }, end * 1000);
  }
  function songScr(s, play) {
    song = s; show("song"); theme(s); html("title", s.en + " <small>" + s.by + "</small>"); $("backT").textContent = "Songs"; var nx = nextOf(s) || "show", f = Song.info[s.id];
    html("panel", '<div class="steps">' + steps(s).map(function (k, i) { var n = nameOf(k); return '<button class="step dw' + (k === nx ? " next" : "") + (k === "show" ? " show" : "") + '" data-k="' + k + '"><span class="n">' + (k === "show" ? "🎤" : k === "mix" ? "∞" : i + 1) + '</span><span class="t">' + n[0] + " " + zh(n[1]) + (/^p/.test(k) ? "<small>" + partOf(s, k).map(function (m) { return M[m].en; }).join(" + ") + "</small>" : "") + "</span>" + stars(got(s, k)) + "</button>"; }).join("") + '</div><div class="row music"><button class="sm" id="add">🎵 ' + (f ? "Change the music" : "Add the real song (your own file)") + "</button>" + (f ? '<button class="sm" id="fix">Fix the beat</button><button class="sm" id="del">Remove</button>' : "") + '</div><p class="note" id="mnote">' + (f ? "Music: " + esc(f.name) : "No song file yet, so the studio beat plays.") + "</p>");
    $("add").onclick = function () { var i = document.createElement("input"); i.type = "file"; i.accept = "audio/*,.mp3,.m4a,.wav"; i.multiple = true; i.onchange = function () { addFiles(s, Array.from(i.files)); }; i.click(); };
    if (f) { $("fix").onclick = function () { fixBeat(s); }; $("del").onclick = function () { Song.remove(s).then(function () { songScr(s); }); }; }
    document.querySelectorAll(".step").forEach(function (b) { b.onclick = function () { open(s, b.dataset.k); }; });
    if (play) preview(s);
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  /* one or more files at once: each goes to the song its name matches, a single unknown name goes to the song on screen */
  async function addFiles(s, files) {
    if (!files.length) return; var tk = token, bad = [], n = 0; html("mnote", "Listening for the beat…");
    for (var i = 0; i < files.length; i++) { var g = files[i], hit = files.length === 1 ? s : SONGS.find(function (x) { return x.file.test(g.name); }); if (!hit) { bad.push(esc(g.name) + " does not match a song"); continue; } try { await Song.add(hit, g); n++; } catch (e) { bad.push(esc(g.name) + (/\.m4p$/i.test(g.name) ? " is a locked Apple Music download" : " could not be read")); } }
    if (tk !== token) return; songScr(s, n > 0); if (bad.length) html("mnote", bad.join(". ") + "."); else if (n > 1) html("mnote", n + " songs added."); else if (Song.info[s.id] && Song.info[s.id].sure < 1.6) html("mnote", "Added, but the beat was hard to hear. Tap Fix the beat to set it.");
  }
  async function fixBeat(s) { show("play"); var tk = token; $("backT").textContent = "Stop"; html("title", s.en + " · Fix the beat"); go(P.ready); try { await Song.open(s); await sync(s, tk); } catch (e) { if (e === "left") return; } songScr(s, true); }
  function open(s, k) { song = s; theme(s); KAKit.sfx("tap"); var p = k === "show" ? showtime(s) : k === "mix" ? mix(s) : lesson(s, k); p.catch(function (e) { if (e !== "left") { console.error(e); G.err = String(e && e.stack || e); } }); }

  /* ---------- cards ---------- */
  function card(p, cls) { var d = document.createElement("div"); d.className = "card " + (cls || ""); var t = p && thumbs[p.id]; if (t) { var c = document.createElement("canvas"); c.width = t.width; c.height = t.height; c.getContext("2d").drawImage(t, 0, 0); d.appendChild(c); } var x = document.createElement("div"); x.innerHTML = p ? p.en + (cls === "now" ? "<br>" + zh(p.zh) : "") : "Free dance! " + (cls === "now" ? zh("自由跳") : ""); d.appendChild(x); var u = document.createElement("u"); d.appendChild(u); return d; }
  function cards(list) { var f = $("cards"); f._h = null; f.innerHTML = ""; list.forEach(function (p, i) { f.appendChild(card(p, i === 0 ? "now" : "")); }); }
  function go(p, ms) { if (pose.to === p) return; pose = { from: pose.to, to: p, t: now(), d: ms || 320 }; }
  function big(h, cls) { var b = $("big"); b._h = null; b.innerHTML = '<span class="' + (cls || "") + '">' + h + "</span>"; b.className = ""; void b.offsetWidth; b.className = "pop"; b._t = now(); }

  /* ---------- one danced pass: items on a clock, scored by the camera ---------- */
  function dance(items, clock, o) {
    var tk = token; o = o || {};
    return new Promise(function (ok, no) {
      run = { items: items, clock: clock, score: !!o.score && (cam || Eye.sim), done: 0, learn: [], sum: 0, n: 0, skip: 0, combo: 0, best: 0, by: {}, cards: -1, call: o.call, i: -1, ok: ok, no: no, tk: tk, tap: o.tap, end: items.beats };
      cards(items.slice(0, 5).map(function (x) { return x.pose; }));
    });
  }
  function stepRun() {
    var r = run; if (!r) return; if (r.tk !== token) { run = null; return r.no("left"); }
    var t = now(), b = r.clock.beatAt(t), it = r.items; if (b <= -90) return;
    /* coach arrives ON the beat, so she starts moving a little early */
    var early = Math.min(.5, r.clock.spb * .85) / r.clock.spb, i = -1; for (var k = 0; k < it.length; k++) if (it[k].beat - early <= b) i = k; else break;
    if (i !== r.i) { r.i = i; if (i >= 0) { var x = it[i]; if (x.pose) { go(x.pose, early * r.clock.spb * 1000); if (r.call) call(x.pose); } cards(it.slice(i, i + 5).map(function (y) { return y.pose; })); if (x.move && x.move !== r.move) { r.move = x.move; html("say", bub(x.move.en, x.move.zh)); } if (!x.pose) html("say", bub("Free dance! Any moves you like", "自由跳")); } }
    if (i >= 0 && !it[i].pose) { var fr = [P.vUp, P.swayL, P.star, P.swayR, P.armsDown, P.fists], q = Math.floor(b / 2); if (r.fq !== q) { r.fq = q; go(fr[((q % 6) + 6) % 6], 260); } }
    if (b < 0) { var left = Math.ceil(-b); if (left <= 4 && r.cnt !== left) { r.cnt = left; big(left); } } else if (r.cnt) { r.cnt = 0; html("big", ""); }
    var u = document.querySelector(".card.now u"); if (u && i >= 0) u.style.width = clamp((b - it[i].beat) / it[i].len, 0, 1) * 100 + "%";
    if (r.score) {
      while (r.done < it.length) {
        var y = it[r.done], T = r.clock.timeOf(y.beat), len = y.len * r.clock.spb * 1000; if (!(t > T + Eye.lag + Math.min(y.pose ? 400 : 9e9, len * .7))) break; r.done++;
        if (!y.pose) { var mv = clamp(Eye.moved(T + Eye.lag, t) / 9, 0, 1); rate(r, mv, null, true); continue; }
        var h = Eye.best(y.pose, T + Eye.lag - Math.min(260, len * .3), T + Eye.lag + Math.min(390, len * .68)); if (!swaps(y.pose, it[r.done - 2]) && !swaps(y.pose, it[r.done])) r.learn.push([y.pose, T]); rate(r, h ? h.s : null, y);
      }
      while (r.learn.length && t > r.learn[0][1] + 1530) { var L = r.learn.shift(); Eye.learn(L[0], L[1]); }
    }
    if (b >= r.end && (!r.score || r.done >= it.length)) { run = null; if (r.score) { db.lag = Math.round(Eye.lag); db.save(); } r.ok(r); }
  }
  /* Left-right swaps can't teach the delay: dancing the wrong side on time looks the same as dancing the right side late. */
  function swaps(p, o) { return !!(o && o.pose && Math.abs(p.L.u - o.pose.R.u) + Math.abs(p.L.f - o.pose.R.f) + Math.abs(p.R.u - o.pose.L.u) + Math.abs(p.R.f - o.pose.L.f) < 20 && Math.abs(p.L.u - p.R.u) + Math.abs(p.L.f - p.R.f) + Math.abs((p.kL || 0) - (p.kR || 0)) * 90 > 40); }
  function rate(r, s, y, free) {
    if (s == null) { r.skip++; r.combo = 0; return; } r.sum += s; r.n++; if (y) { var m = r.by[y.move.id] = r.by[y.move.id] || [0, 0]; m[0] += s; m[1]++; }
    if (s >= .72) { r.combo++; big(free ? "Love it!" : "Perfect!", "p"); happy = now() + 900; KAKit.sfx("ding"); } else if (s >= .45) { r.combo++; big("Good!", "g"); KAKit.sfx("pop"); } else { r.combo = 0; big("Keep going!", "m"); }
    r.best = Math.max(r.best, r.combo); html("score", Math.round(r.sum / r.n * 100) + "%" + (r.combo > 2 ? ' <span class="st">×' + r.combo + "</span>" : ""));
  }
  function repeat(ids, beats) { var a = [], n = Math.max(1, Math.ceil(beats / DATA.build(ids).beats)); while (n--) a = a.concat(ids); return DATA.build(a); }

  /* ---------- lesson: teach each move of the part (watch, freeze, slowly with the beat), then dance only those moves to the real song ---------- */
  async function lesson(s, k) {
    show("play"); var tk = token, ids = partOf(s, k), runs = [], held = [], from = s.show.slice(0, s.show.indexOf(ids[0])), start = from.length ? DATA.build(from).beats : 0;
    $("backT").textContent = "Stop"; html("title", s.en + " · " + nameOf(k)[0]); go(P.ready); cards(DATA.build(ids).slice(0, 5).map(function (x) { return x.pose; }));
    if (ids.length > 1) await say("Let's learn " + ids.length + " moves. Then you dance them to the song.", "先學" + "兩三"[ids.length - 2] + "個動作，再跟著歌跳。", tk);
    demo(true); await songDance(s, DATA.build(ids), { rate: .75, from: start, call: true, watch: true, en: "Watch the whole dance", zh: "看教練", say: ids.length > 1 ? "First, watch me do them all." : "First, watch me." }, tk);
    for (var i = 0; i < ids.length; i++) await teach(s, ids[i], ids.length > 1 ? " · " + (i + 1) + " / " + ids.length : "", runs, held, tk);
    html("title", s.en + " · " + nameOf(k)[0]); html("score", ""); go(P.ready);
    runs.push(await songDance(s, repeat(ids, 32), { rate: .75, from: start, call: true, en: "With the song, slowly", zh: "跟著歌，慢慢跳", say: "Now dance " + (ids.length > 1 ? "those moves" : "it") + " with the song, a little slower." }, tk));
    runs.push(await songDance(s, repeat(ids, 32), { rate: 1, from: start, call: true, en: "At full speed", zh: "正常速度", say: "You've got it! Now at full speed." }, tk));
    var hs = held.filter(function (x) { return x != null; }), h = hs.length ? hs.reduce(function (a, b) { return a + b; }, 0) / hs.length : 0; finish(s, k, runs, hs.length ? h : null, !!Song.info[s.id]);
  }
  async function teach(s, id, count, runs, held, tk) {
    var mv = M[id], seq = [], seen = {}, slow = Math.min(.8, 60 * 2 / 1.7 / s.bpm); mv.seq.forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; seq.push(P[x[0]]); } });
    html("title", mv.en + " " + zh(mv.zh) + count); html("score", ""); cards(seq.slice(0, 5)); go(P.ready); demo(true);
    html("say", bub("Watch me first", "看教練")); await say(mv.tip, mv.tipZh, tk); await wait(200, tk);
    Beat.start(s, slow, -4); await dance(DATA.build([id]), Beat, { call: true }); Beat.stop(); demo(false);
    html("say", bub("Now you! Copy and hold", "停住")); await say("Now you. Copy each pose and hold it.", "換你了。跟我做，然後停住。", tk);
    for (var i = 0; i < seq.length; i++) held.push(await freeze(seq[i], seq.slice(i, i + 5), tk));
    go(P.ready); html("say", bub("With the beat, slowly", "跟著節拍，慢慢跳")); await say("Now with the beat, nice and slow.", "跟著節拍，慢慢跳", tk);
    Beat.start(s, slow, -8); runs.push(await dance(repeat([id], 16), Beat, { score: true, call: true })); Beat.stop(); await wait(300, tk);
  }

  /* demo: the coach has the whole stage while she shows a dance */
  function demo(on) { body.classList.toggle("demo", on); }
  /* ---------- dance to the family's song file, or to the studio beat when there is none ----------
     o: rate, from (beat of the show), call, watch (coach only, no score), en/zh label, say. Resolves with the scored run. */
  async function songDance(s, items, o, tk) {
    go(P.ready); cards(items.slice(0, 5).map(function (x) { return x.pose; })); html("say", bub(o.en, o.zh)); if (o.say) await say(o.say, o.zh, tk); var how = { score: !o.watch, call: o.call }, r;
    if (Song.info[s.id]) try {
      if (!Song.isOpen()) await Song.open(s);
      var f = Song.info[s.id], spb = 60 / f.bpm; G.from = o.from; G.clock = Song.clock(s, o.from); await Song.play(f.start + (o.from - 8) * spb - .4 * o.rate, o.rate, o.call ? .6 : 1); if (tk !== token) throw "left";
      r = await dance(items, G.clock, how); Song.pause(); if (o.watch) demo(false); return r;
    } catch (e) { if (tk !== token || e === "left") throw "left"; console.error(e); Song.close(); html("warn", bub("The song file did not play, so here is the studio beat.")); }
    Beat.start(s, o.rate, -8); r = await dance(items, Beat, how); Beat.stop(); if (o.watch) demo(false); return r;
  }
  function freeze(p, list, tk) {
    return new Promise(function (ok, no) {
      cards(list); go(p); call(p); var t0 = now(), hold = 0, last = t0, tries = 0, said = t0, bar = document.querySelector(".card.now u"), live = cam || Eye.sim;
      (function loop() {
        if (tk !== token) return no("left"); var t = now(), dt = t - last; last = t; if (bar && !bar.isConnected) bar = document.querySelector(".card.now u");
        if (!live) { if (bar) bar.style.width = clamp((t - t0) / 3200, 0, 1) * 100 + "%"; if (t - t0 > 3200) return ok(null); return requestAnimationFrame(loop); }
        var bad = Eye.trouble(); if (bad === "none" || bad === "off" || bad === "close") { t0 += dt; said = Math.max(said, t - 2500); return requestAnimationFrame(loop); }
        var r = Eye.score(p, Eye.cur.m); hold = r.s >= .66 && t - t0 > 350 ? hold + dt : Math.max(0, hold - dt * 1.5); if (bar) bar.style.width = clamp(hold / 650, 0, 1) * 100 + "%";
        if (hold >= 650) { html("hint", ""); big("Yes!", "p"); happy = t + 1000; KAKit.sfx("ding"); KA && KA.answer && KA.answer({ q: "Hold: " + p.en, qid: "hold-" + p.id, given: Math.round(r.s * 100) + "%", expected: "66%", correct: true, tryNo: tries ? 2 : 1, topic: "dance" }); return setTimeout(function () { ok(tries ? .5 : 1); }, 450); }
        if (r.tip && t - t0 > 1400) html("hint", bub(r.tip[0])); else html("hint", "");
        if (r.tip && t - said > 5200) { said = t; tries++; if (tries > 2) { html("hint", ""); say("Nice try! We will come back to that one.", "很好！等一下再試這個。").catch(function () { }); KA && KA.answer && KA.answer({ q: "Hold: " + p.en, qid: "hold-" + p.id, given: r.tip[0], expected: p.en, correct: false, tryNo: 2, topic: "dance" }); return setTimeout(function () { tk === token ? ok(.2) : no("left"); }, G.fast ? 50 : 2200); } say(r.tip[0], r.tip[1]).catch(function () { }); }
        requestAnimationFrame(loop);
      })();
    });
  }
  async function mix(s) {
    show("play"); var tk = token; $("backT").textContent = "Stop"; html("title", s.en + " · All together " + zh("全部連起來"));
    var r = await songDance(s, DATA.build(s.moves), { rate: .75, from: 0, call: true, en: "All together, a little slower", zh: "全部連起來", say: "Let's put every move together with the song. I will call them out." }, tk); finish(s, "mix", [r], null, !!Song.info[s.id]);
  }
  async function showtime(s) {
    show("play"); var tk = token; $("backT").textContent = "Stop"; html("title", s.en + " · Showtime " + zh("表演時間"));
    var r = await songDance(s, DATA.build(s.show), { rate: 1, from: 0, en: "Watch for the count", zh: "準備" }, tk); finish(s, "show", [r], null, !!Song.info[s.id]);
  }
  /* Fix the beat: tap along so the coach lands exactly on it */
  function sync(s, tk) {
    return new Promise(function (ok, no) {
      var taps = [], d = document.createElement("div"); d.className = "tap"; d.innerHTML = '<div>Tap the beat 12 times.<br>Press the space bar or the button each time you would clap.</div><button id="tapb">12</button><button class="sm dw" id="skip">Cancel</button>'; $("coachBox").appendChild(d); Song.play(Song.info[s.id].start, 1).catch(function () { end(null); }); html("say", "");
      function end(v) { removeEventListener("keydown", kd, true); d.remove(); if (tk !== token) return no("left"); Song.pause(); if (v != null) { Song.info[s.id].start = Math.max(0, Song.info[s.id].start + v); Song.save(s).catch(function () { }); } ok(); }
      function tap() { if (tk !== token) return end(null); if (!Song.live) return; taps.push((now() - Song.off) / 1000 * Song.rate); KAKit.sfx("tap"); $("tapb").textContent = 12 - taps.length; if (taps.length >= 12) { var r = Song.phase(s, taps.slice(2)); if (r.sure > .55) end(r.phase); else { taps = []; $("tapb").textContent = 12; d.firstChild.innerHTML = "Those taps were not even. Listen for the drum and try again."; } } }
      function kd(e) { if (e.code === "Space") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tap(); } }
      addEventListener("keydown", kd, true); $("tapb").onpointerdown = tap; $("skip").onclick = function () { end(null); };
      (function w() { if (tk !== token) return end(null); if (d.isConnected) setTimeout(w, 300); })();
    });
  }

  /* ---------- result ---------- */
  function finish(s, k, runs, held, tube) {
    var sum = 0, n = 0, skip = 0, best = 0, by = {}; runs.forEach(function (r) { sum += r.sum; n += r.n; skip += r.skip; best = Math.max(best, r.best); Object.keys(r.by).forEach(function (m) { by[m] = by[m] || [0, 0]; by[m][0] += r.by[m][0]; by[m][1] += r.by[m][1]; }); });
    var checked = n > 0 && skip <= n, v = n ? sum / n : 0; if (held != null) v = v * .75 + held * .25; var st = !checked ? 0 : v >= .7 ? 3 : v >= .5 ? 2 : v >= .33 ? 1 : 0, old = got(s, k), weak = null; Object.keys(by).forEach(function (m) { var a = by[m][0] / by[m][1]; if (a < .7 && (!weak || a < weak[1])) weak = [m, a]; }); if (weak && weak[0] === k) weak = null;
    if (st > old) me.steps[key(s, k)] = st; me.stars = total(); db.save();
    if (checked) { KA && KA.answer && KA.answer({ q: "Dance: " + s.en + " · " + nameOf(k)[0], qid: key(s, k), given: Math.round(v * 100) + "%", expected: "50%", correct: v >= .5, tryNo: 1, topic: "dance" }); KA && KA.progress && KA.progress({ where: s.en + " · " + nameOf(k)[0], pct: Math.round(total() / SONGS.reduce(function (a, x) { return a + steps(x).length * 3; }, 0) * 100), detail: total() + " stars, last " + Math.round(v * 100) + "%, delay " + Math.round(Eye.lag) + " ms" }); }
    show("result"); theme(s); $("backT").textContent = "Steps"; html("title", s.en + " · " + nameOf(k)[0]); go(st > 1 ? P.star : P.vUp, 400); happy = now() + 6000; var a = steps(s), at = a.indexOf(k), nx = at < 0 ? "p" + (s.parts.findIndex(function (x) { return x.indexOf(k) >= 0; }) + 1) : a[at + 1]; /* after practicing one move, go back to its part */
    var line = !checked ? (cam ? "I could not see you well enough to give stars. Step back so your knees show, and add more light." : "Practice finished! Turn on the camera next time to earn stars.") : st === 3 ? "Amazing dancing, " + NAME + "!" : st === 2 ? "Great work, " + NAME + "! One more go could make it three stars." : st === 0 ? "Nice try, " + NAME + "! Let's do that one again. Copy my arms." : "Good start, " + NAME + "! Try it again and watch my arms.";
    html("panel", '<div class="res">' + (checked ? stars(st) + "<p>" + Math.round(v * 100) + "% match · best streak " + best + "</p>" : "") + "<p>" + line + "</p>" + (weak ? "<p>Practice next: " + M[weak[0]].en + "</p>" : "") + '</div><button class="big dw" id="nx">▶ ' + (nx ? "Next: " + nameOf(nx)[0] : "Pick another song") + '</button><div class="row"><button class="sm dw" id="ag">🔁 Again ' + zh("再一次") + "</button>" + (weak ? '<button class="sm dw" id="wk">Practice ' + M[weak[0]].en + "</button>" : "") + "</div>");
    $("nx").onclick = function () { nx ? open(s, nx) : home(); }; $("ag").onclick = function () { open(s, k); }; if (weak) $("wk").onclick = function () { open(s, weak[0]); };
    if (st) KAKit.sfx("win"); say(line, !checked ? (cam ? "我看不清楚你。退後一點，讓膝蓋露出來。" : "練習完成！") : st === 3 ? "太棒了！" : st === 2 ? "很不錯！再跳一次，可以拿三顆星。" : "好的開始！再試一次，看我的手。").catch(function () { });
    G.last = { step: k, v: v, stars: st, skip: skip, n: n, held: held, by: by, tube: tube };
  }
  function back() { KAKit.sfx("tap"); if (scr === "home") { location.href = "../../../index.html" + location.search; } else if (scr === "song") home(); else if (song) songScr(song); else home(); }
  $("back").onclick = back;
  addEventListener("keydown", function (e) {
    if (e.key === "Escape" && scr !== "start" && scr !== "home") back();
    if (e.code === "Space" && !/BUTTON|INPUT/.test((document.activeElement || {}).tagName || "")) { var b = document.querySelector("#go,#tod,#nx,.step.next"); if (b) { e.preventDefault(); b.click(); } }
    if ((e.key === "[" || e.key === "]") && run && run.clock === G.clock && song && Song.info[song.id]) { Song.info[song.id].start += e.key === "[" ? -.03 : .03; Song.save(song).catch(function () { }); html("say", bub("Beat moved " + (e.key === "[" ? "earlier" : "later"))); }
  });

  /* ---------- hands-free buttons: raise a hand, hover, wait for the ring ---------- */
  var dwell = { el: null, t: 0, hold: 0 }, cx = 0, cy = 0;
  function hand(dt) {
    var c = $("cursor"), m = Eye.cur && Eye.cur.m, on = false, el = null, tap = document.querySelector(".tap");
    if (m && now() - Eye.cur.t < 400 && (body.classList.contains("menu") && scr !== "start" || tap) && !document.querySelector(".kk-m")) {
      var k = m.L.wy < m.R.wy ? "L" : "R", a = m[k]; if (a.wy < .45 && a.v > .4) { on = true; var w = m.p[k === "L" ? 15 : 16], tx = clamp(.5 + (w.x - m.mx) / m.sw / 4, .03, .97) * innerWidth, ty = clamp((a.wy + 1) / 1.4, .04, .96) * innerHeight, s = 1 - Math.pow(.0009, dt); cx += (tx - cx) * s; cy += (ty - cy) * s; }
    }
    c.classList.toggle("on", on); if (on) { c.style.transform = "translate(" + cx + "px," + cy + "px)"; el = document.elementFromPoint(cx, cy); el = el && el.closest && el.closest(".dw"); }
    if (el !== dwell.el) { if (dwell.el) dwell.el.classList.remove("hot"); dwell.el = el; dwell.t = now(); if (el) el.classList.add("hot"); }
    var g = el && now() > dwell.hold ? clamp((now() - Math.max(dwell.t, dwell.hold)) / 1300, 0, 1) : 0; $("ring").setAttribute("stroke-dasharray", g * 101 + " 101"); if (g >= 1) { dwell = { el: null, t: 0, hold: now() + 1500 }; el.classList.remove("hot"); el.click(); }
  }

  /* ---------- mirror ---------- */
  function mirror() {
    var c = $("mir"), w = c.clientWidth, h = c.clientHeight, x = c.getContext("2d"), v = $("vid"), d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    var m = Eye.cur && now() - Eye.cur.t < 500 ? Eye.cur.m : null, asp = m ? m.asp : v.videoWidth ? v.videoWidth / v.videoHeight : 4 / 3, k = Math.min(w / asp, h), ox = (w - asp * k) / 2, oy = (h - k) / 2;
    if (Eye.state === "ok" && v.readyState >= 2) { x.save(); x.translate(w, 0); x.scale(-1, 1); x.drawImage(v, ox, oy, asp * k, k); x.restore(); }
    else if (!Eye.sim) { x.fillStyle = "#fff"; x.font = "800 " + Math.max(13, h * .06) + "px system-ui"; x.textAlign = "center"; x.fillText(Eye.state === "loading" ? "Camera is starting…" : cam ? "No camera picture" : "Camera is off", w / 2, h / 2, w * .9); }
    if (!m) return; var target = body.classList.contains("play") ? pose.to : null, r = target ? Eye.score(target, m) : null, col = function (s) { return s == null ? "#b197fc" : s > .66 ? "#69db7c" : s > .4 ? "#ffd43b" : "#ff8787"; }, q = function (i) { return [ox + m.p[i].x * k, oy + m.p[i].y * k]; };
    x.lineCap = "round"; x.lineJoin = "round"; [["L", [11, 13, 15]], ["R", [12, 14, 16]], ["kL", [23, 25, 27]], ["kR", [24, 26, 28]]].forEach(function (g) { var a = g[1].filter(function (i) { return m.p[i].v > .35; }).map(q), leg = g[0][0] === "k"; if (a.length < 2) return; x.beginPath(); a.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.strokeStyle = "#150c38aa"; x.lineWidth = k * .034; x.stroke(); x.strokeStyle = leg && r && r[g[0]] == null ? "#ffffff99" : col(r ? r[g[0]] : null); x.lineWidth = k * .02; x.stroke(); });
  }
  var MSG = { none: ["I can't see you. Step in front of the camera", "找不到你"], close: ["Too close! Take a big step back", "太近了，往後退"], knees: ["Step back so I can see your knees", "往後退"] };
  function trouble() { if (!body.classList.contains("play") || !(cam || Eye.sim) || Eye.state === "loading") return; if (/studio beat/.test($("warn")._h || "")) return; var t = Eye.trouble(); if (t === "off") return cam && Eye.state === "fail" ? warnCam() : 0; if (t !== trouble.k) { trouble.k = t; trouble.t = now(); } html("warn", t && now() - trouble.t > 900 ? bub(MSG[t][0], MSG[t][1]) : ""); }

  var lastF = 0;
  function frame() {
    requestAnimationFrame(frame); var t = now(), dt = Math.min(.1, (t - lastF) / 1000); lastF = t; Song.tick(); Eye.tick(); stepRun(); trouble(); hand(dt); mirror();
    var bg = $("big"); if (bg._t && t - bg._t > 1100) { bg._t = 0; html("big", ""); }
    if (/start|home|song/.test(scr)) { var pb = pre && pre.tk === token ? pre.clock.beatAt(t) : -1, q = pb >= 0 ? Math.floor((pb + .5) / 2) : Math.floor(t / 1250), L = scr === "song" && song ? DATA.build(song.moves) : DATA.build(["ll1", "sh3", "ap4", "ll4"]); if (frame.q !== q) { frame.q = q; go(L[q % L.length].pose, 380); } }
    var k = clamp((t - pose.t) / pose.d, 0, 1); var over = (t - pose.t - pose.d) / 1000; k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; if (over > 0 && over < .8) k = 1 + .06 * Math.exp(-6 * over) * Math.sin(13 * over); /* small follow-through, so she dances instead of snapping */ var b = run ? run.clock.beatAt(t) : scr === "song" && pre && pre.tk === token ? pre.clock.beatAt(t) : null; Coach.draw(pose.from, pose.to, k, { beat: b == null || b < -90 ? null : ((b % 1) + 1) % 1, happy: t < happy, hop: pose.to.hop ? Math.sin(clamp((t - pose.t) / pose.d, 0, 1) * Math.PI) : 0, shiver: pose.to.shiver });
  }
  var G = window.G = { pose: function () { return pose; }, fast: false, err: "", open: open, home: home, song: songScr, finish: finish, addFiles: addFiles, db: db, setCam: function (v) { cam = v; }, thumbs: thumbs };
  window.__test = { state: function () { return { screen: scr, step: G.last && G.last.step, done: scr === "result", pose: pose.to.id, beat: run ? run.clock.beatAt(now()) : null }; }, solve: function () { Eye.sim = Eye.sim || G.robot; } };
  Song.init(SONGS); start(); frame();
  html("say", bub("Coach is on her way…")); Coach.load($("coach")).then(function (ok) { html("say", ok ? "" : bub("The 3D coach could not load. Try Chrome on the MacBook.")); if (!ok) return; 
    /* one card picture at a time, with a pause between them, so the start button works right away */
    var ks = Object.keys(P); (function next() { var k = ks.shift(); if (!k) { G.ready = true; return; } thumbs[k] = Coach.thumb(P[k], 180, 220); setTimeout(next, 0); })(); });
})();
