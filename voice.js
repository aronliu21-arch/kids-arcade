/* Shared read-aloud voice for every Liu Kids Arcade game (same voices as Dino World).
   - Picks the best installed voice: Premium > Enhanced > other; Chinese prefers Taiwan (Lilian Premium first), then Hong Kong, then mainland.
   - One Chinese-voice choice per device, shared by all games (localStorage key 'dinoworld.zhvoice').
   - Reading: English rate .88, Chinese rate .8, pitch 1.15 (a character can pass its own pitch).
   - A sentence with any Chinese is read by the Chinese voice in one go (it reads English words too); quotes/symbols are not read aloud.

   Loading this file is enough for older games: every speechSynthesis.speak() then uses these voices.
   Use in a game (games/<name>/index.html, or games/lab/<name>/index.html → adjust the ../):
     <script src="../../voice.js"></script>
     KAVoice.say('Hello!')                       // auto-picks the language
     KAVoice.say('你好!', {pitch:1.5})           // higher voice for a small character
     KAVoice.sayParts([['Hello','en-US'],['你好','zh-TW']], {onEnd(){...}})   // read both languages in turn
     KAVoice.stop()
     KAVoice.mandarinOnly(true)                  // this game never uses a Cantonese voice, even if one was picked elsewhere
     KAVoice.picker()                            // opens the "Chinese voice" chooser (put a 🗣 button on the start screen)
*/
(function () {
  if (window.KAVoice) return;
  const KEY = 'dinoworld.zhvoice', cache = {};
  // Cantonese voices (zh-HK, yue) read Chinese in Cantonese. A game that calls KAVoice.mandarinOnly(true) never uses or lists them.
  let mandarin = false; const isYue = v => /^(zh[-_]hk|yue|zh[-_]hant[-_]hk|zh[-_]mo)/i.test(v.lang || '');
  const hasTTS = () => 'speechSynthesis' in window;
  function score(v, l) {
    const lang = (v.lang || '').replace('_', '-'), id = ((v.name || '') + ' ' + (v.voiceURI || '')).toLowerCase(); let sc = 0;
    if (mandarin && l === 'zh-TW' && isYue(v)) return -1;
    if (lang === l) sc += 100; else if (l === 'zh-TW' && /^zh-(hk|hant)/i.test(lang)) sc += 60; else if (lang.slice(0, 2) === l.slice(0, 2)) sc += 40; else return -1;
    if (/premium/.test(id)) sc += 30; else if (/enhanced|neural|natural|online/.test(id)) sc += 20; if (/compact/.test(id)) sc -= 15; if (/eloquence|novelty|synthesis\.voice\.|\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|grandma|grandpa|rocko|shelley|sandy|reed|eddy|flo)\b/.test(id)) sc -= 90;
    if (l === 'zh-TW' && /lilian/.test(id)) sc += 200; if (l === 'zh-TW' && /mei-?jia/.test(id)) sc += 5;
    if (l === 'en-US' && /samantha|ava|zoe|allison|google us/.test(id)) sc += 5; if (v.localService) sc += 1; return sc;
  }
  const picked = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  function zhVoices() { try { return speechSynthesis.getVoices().filter(v => /^(zh|yue)/i.test(v.lang || '') && !(mandarin && isYue(v))).sort((a, b) => score(b, 'zh-TW') - score(a, 'zh-TW')); } catch (e) { return []; } }
  function voiceFor(l) {
    if (cache[l] !== undefined) return cache[l];
    try {
      const vs = speechSynthesis.getVoices();
      if (l === 'zh-TW' && picked()) { const v = vs.find(v => v.voiceURI === picked()); if (v && !(mandarin && isYue(v))) return (cache[l] = v); }
      let best = null, bs = -1; for (const v of vs) { const s = score(v, l); if (s > bs) { bs = s; best = v; } }
      if (vs.length) cache[l] = best; return best;
    } catch (e) { return null; }
  }
  try { speechSynthesis.onvoiceschanged = () => { for (const k in cache) delete cache[k]; }; } catch (e) {}
  const clean = t => String(t || '').replace(/[”」』]/g, ', ').replace(/[“"「『*_~#—–]/g, ' ').replace(/…/g, ', ')
    .replace(/([,,。!?!?.:])(\s*,)+/g, '$1').replace(/(,\s*){2,}/g, ', ').replace(/\s+/g, ' ').trim();
  const langOf = t => /[一-鿿]/.test(t) ? 'zh-TW' : 'en-US';
  // opts.cast: list of preferred English voice names for a character (best installed match wins); opts.rate overrides speed
  function castVoice(names) {
    try { const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang || '')); let best = null, bs = -1;
      names.forEach((n, i) => vs.forEach(v => { const id = ((v.name || '') + ' ' + (v.voiceURI || '')).toLowerCase();
        if (id.indexOf(n.toLowerCase()) < 0) return; const s = (names.length - i) * 100 + score(v, (v.lang || 'en-US').replace('_', '-')); if (s > bs) { bs = s; best = v; } }));
      return best; } catch (e) { return null; } }
  // Piano lessons can request installed voices: avoid network startup latency while honoring a saved Chinese voice.
  function fastVoice(l) {
    if (l === 'zh-TW' && picked()) return voiceFor(l);
    try { const vs = speechSynthesis.getVoices(); let best = null, bs = -1;
      for (const v of vs) { const lang = (v.lang || '').replace('_','-').toLowerCase(); if (!v.localService || lang !== l.toLowerCase()) continue; const s = score(v,l); if (s > bs) { bs = s; best = v; } }
      return best || voiceFor(l);
    } catch(e) { return voiceFor(l); }
  }
  function utter(text, l, pitch, opts) {
    opts = opts || {};
    const u = new SpeechSynthesisUtterance(text); u.lang = l; const v = (l === 'zh-TW' && opts.localMandarin) || (l === 'en-US' && opts.cast && castVoice(opts.cast)) || (opts.fastLocal ? fastVoice(l) : voiceFor(l));
    if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
    u.rate = opts.rate || (l === 'en-US' ? .88 : .8); u.pitch = pitch || 1.15; try { u.__ka = 1; } catch (e) {} return u;
  }
  // Speech rules (from the user's iPhone tests + ChatGPT/Gemini review, Dec 2026):
  // - the first sentence is spoken synchronously, inside the tap that asked for it (no microtasks, no timers);
  // - at most one cancel() per tap: hush() followed by say() cancels once (the `cancelled` flag);
  // - parts of a bilingual line are spoken one after another (next starts on the previous one's end);
  // - onEnd fires exactly once, and never for a sentence that a newer one replaced;
  // - watchdogs: no start within 3 s or no end long after -> give up and call onEnd(false) so a game never hangs;
  // - never a silent/volume-0 utterance (it never ends on some devices and blocks everything).
  let seq = 0, active = null, guard = null, cancelled = false;
  // Add &kavdebug=1 to a game's address to see a live speech log at the bottom of the screen (for phone testing).
  const DBG = /[?&]kavdebug=1/.test(location.search); let dbgEl = null; const t0 = performance.now();
  const st = () => { try { const s = speechSynthesis; return ' [' + (s.speaking ? 'S' : '-') + (s.pending ? 'P' : '-') + (s.paused ? 'Z' : '-') + ']'; } catch (e) { return ''; } };
  function dbg(m) { if (!DBG) return; try { if (!dbgEl) { dbgEl = document.createElement('div'); dbgEl.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:28vh;overflow:hidden;background:#000c;color:#0f0;font:11px/1.3 ui-monospace,Menlo,monospace;z-index:2147483000;pointer-events:none;padding:3px 6px;white-space:pre'; document.body.appendChild(dbgEl); }
    dbgEl.textContent = ((performance.now() - t0) / 1000).toFixed(2) + ' ' + m + '\n' + dbgEl.textContent.split('\n').slice(0, 14).join('\n'); } catch (e) {} }
  try { speechSynthesis.getVoices(); } catch (e) {} // start loading the voice list early
  function invalidate() {
    ++seq; clearTimeout(guard);
    const hadActive = !!active;
    if (active) { active.onstart = active.onend = active.onerror = null; active = null; }
    if (!hasTTS()) return;
    const s = speechSynthesis;
    if (!cancelled && (hadActive || s.speaking || s.pending || s.paused)) { cancelled = true; dbg('cancel' + st()); try { s.cancel(); } catch (e) {} }
  }
  function sayParts(parts, opts) {
    opts = opts || {};
    invalidate();
    const token = seq;
    const list = (parts || []).map(p => [clean(p[0]), p[1] || langOf(p[0])]).filter(p => /[\p{L}\p{N}]/u.test(p[0]));
    let index = 0, finished = false, allOk = true;
    const finish = ok => { if (token !== seq || finished) return; finished = true; clearTimeout(guard); active = null; if (opts.onEnd) setTimeout(() => { if (token === seq) opts.onEnd(ok); }, 30); };
    if (!hasTTS() || !list.length) { finish(false); return; }
    const next = () => {
      if (token !== seq || finished) return;
      if (index >= list.length) { finish(allOk); return; }
      const p = list[index++]; let u = null; let requestedAt = performance.now();
      const fail = () => {
        if (token !== seq || finished) return;
        if (u) u.onstart = u.onend = u.onerror = null;
        active = null; cancelled = true; dbg('GAVE UP ' + p[0].slice(0, 12)); try { speechSynthesis.cancel(); } catch (e) {}
        allOk = false; clearTimeout(guard);
        // A failed English utterance must not silently discard the Chinese part.
        guard = setTimeout(next, 150);
      };
      try {
        u = utter(p[0], p[1], opts.pitch, opts); active = u;
        u.onstart = () => { if (token !== seq || active !== u) return; dbg('START +' + Math.round(performance.now()-requestedAt) + 'ms ' + p[0].slice(0, 12)); clearTimeout(guard); guard = setTimeout(fail, Math.max(12000, p[0].length * 800 + 5000)); };
        u.onend = () => { if (token !== seq || active !== u) return; dbg('end ' + p[0].slice(0, 12)); clearTimeout(guard); active = null; next(); };
        u.onerror = e => { dbg('ERROR ' + (e && e.error) + ' ' + p[0].slice(0, 12)); if (token !== seq || active !== u) return; fail(); };
        // iPhone: an utterance can get stuck un-started after a cancel; one cancel() un-sticks it (seen on device).
        // So: no start after 1.2 s -> cancel and say it again once; still nothing after 3 s more -> give up.
        let retried = false;
        const retry = () => {
          if (token !== seq || active !== u || retried) return fail();
          retried = true; dbg('retry ' + p[0].slice(0, 12));
          u.onstart = u.onend = u.onerror = null;
          try { speechSynthesis.cancel(); } catch (e) {}
          const u2 = utter(p[0], p[1], opts.pitch, opts); const o = u; u = u2; active = u2;
          u2.onstart = o.__onstart; u2.onend = o.__onend; u2.onerror = o.__onerror;
          guard = setTimeout(fail, 3000);
          setTimeout(() => { if (token !== seq || active !== u2) return; try { cancelled = false; if (speechSynthesis.paused) speechSynthesis.resume(); requestedAt = performance.now(); speechSynthesis.speak(u2); } catch (e) { fail(); } }, 150);
        };
        u.__onstart = u.onstart; u.__onend = u.onend; u.__onerror = u.onerror;
        guard = setTimeout(retry, Number.isFinite(opts.startTimeout) ? Math.max(500, Math.min(1200, opts.startTimeout)) : opts.fastLocal && u.voice && u.voice.localService ? 900 : 1200);
        if (speechSynthesis.paused) speechSynthesis.resume();
        cancelled = false;
        dbg('speak ' + p[0].slice(0, 12) + st());
        speechSynthesis.speak(u);
      } catch (e) { fail(); }
    };
    next();
  }
  const say = (text, opts) => sayParts([[text, langOf(clean(text))]], opts);
  const stop = () => { invalidate(); };
  function picker() {
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,system-ui,"PingFang TC",sans-serif';
    const btn = 'display:block;width:100%;margin:6px 0;min-height:50px;border:0;border-radius:12px;font:inherit;font-size:16px;text-align:left;padding:0 14px;cursor:pointer';
    const draw = () => {
      const vs = zhVoices(), cur = voiceFor('zh-TW');
      m.innerHTML = `<div style="background:#fff;color:#222;border-radius:18px;padding:16px;max-width:460px;width:100%"><h2 style="margin:0 0 4px">🗣 中文聲音 Chinese voice</h2>
        <p style="margin:0 0 8px;color:#666;font-size:14px">Used by all the kids' games on this device. Tap to hear it. 所有遊戲共用。點一下試聽。</p>
        <div style="max-height:50vh;overflow:auto">${vs.length ? vs.map((v, i) => `<button data-i="${i}" style="${btn};background:${cur && v.voiceURI === cur.voiceURI ? '#d3f9d8' : '#f1f3f5'}">${cur && v.voiceURI === cur.voiceURI ? '✓ ' : ''}${v.name.replace(/</g, '&lt;')} <small>(${v.lang})</small></button>`).join('') : '<p>No Chinese voices on this device yet. Download one in Settings → Accessibility → Spoken Content → Voices → Chinese (Lilian Premium is best).</p>'}</div>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:10px"><button id="kavAuto" style="${btn};width:auto;background:#f1f3f5">Auto (best) 自動</button><button id="kavDone" style="${btn};width:auto;background:#e8590c;color:#fff">Done 完成</button></div></div>`;
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const v = vs[+b.dataset.i]; try { localStorage.setItem(KEY, v.voiceURI); } catch (e) {} delete cache['zh-TW']; say('從前從前,有一隻小恐龍。'); draw(); });
      m.querySelector('#kavAuto').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} delete cache['zh-TW']; draw(); };
      m.querySelector('#kavDone').onclick = () => m.remove();
    };
    draw(); document.body.appendChild(m);
  }
  window.KAVoice = { mandarinOnly: on => { mandarin = !!on; for (const k in cache) delete cache[k]; }, say, sayParts, stop, picker, voiceFor, zhVoices, langOf, castVoice };
  // Older games call speechSynthesis.speak() themselves: give every utterance the shared voice too
  // (their own speed and character pitch stay as they are; quotes/symbols are not read aloud).
  if (hasTTS() && !speechSynthesis.__ka) {
    try {
      const orig = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = function (u) {
        try {
          if (u && typeof u.text === 'string' && !u.__ka) {
            const c = clean(u.text); if (c && /[\p{L}\p{N}]/u.test(c)) u.text = c;
            const l = (/^(zh|yue)/i.test(u.lang || '') || /[一-鿿]/.test(u.text)) ? 'zh-TW' : (/^en/i.test(u.lang || '') || !u.lang ? 'en-US' : '');
            if (l) { const v = voiceFor(l); if (v) { u.voice = v; if (v.lang) u.lang = v.lang; } }
          }
        } catch (e) {}
        return orig(u);
      };
      speechSynthesis.__ka = true;
    } catch (e) {}
  }
})();
