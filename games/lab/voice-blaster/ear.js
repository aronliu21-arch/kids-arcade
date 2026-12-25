/* The ear: browser speech recognition (Safari and Chrome tabs), and the check "was that the word?".
   It is NOT available in Home Screen apps on iPhone/iPad (WebKit bug 225298) or offline, so the game always has a tap mode.
   Checking is by sound, not by spelling: any character with the same syllable counts. Tones, ㄓ/ㄗ-type pairs and
   ㄣ/ㄥ are NOT judged, because recognizers guess those from context. */
"use strict";
const Ear = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const home = navigator.standalone === true || (ios && matchMedia("(display-mode: standalone)").matches);
  const SOUND = {}; for (const k in HEAR) for (const c of HEAR[k]) (SOUND[c] = SOUND[c] || []).push(k);
  const DIG = {1:"一",2:"二",3:"三",4:"四",5:"五",6:"六",7:"七",8:"八",9:"九"};
  const fold = z => z.replace(/[˙ˊˇˋ]/g, "").replace(/ㄓ/g, "ㄗ").replace(/ㄔ/g, "ㄘ").replace(/ㄕ/g, "ㄙ").replace(/ㄥ/g, "ㄣ");
  const tidy = t => String(t || "").replace(/1000萬/g, "千萬").replace(/[1-9]/g, d => DIG[d]).replace(/[^\u4e00-\u9fff]/g, "");
  // true if the heard text contains the word's syllables in a row (and is not a long list of guesses)
  function match(heard, zy) {
    const t = tidy(heard), want = zy.split(" ").map(fold); if (!t || t.length > want.length * 3 + 2) return false;
    for (let i = 0; i + want.length <= t.length; i++) if (want.every((w, k) => (SOUND[t[i + k]] || []).includes(w))) return true;
    return false;
  }
  let rec = null, token = 0, works = false;
  function stop() { token++; if (rec) { const r = rec; rec = null; r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch (e) {} } }
  /* Listens until something is said. on: {hit(text), miss(text), live(), partial(text), tap(), fail(reason)}
     tap() = the browser wants a finger tap before it listens again; fail() = voice cannot work here. */
  function listen(zy, on) {
    stop(); if (!SR) return on.fail("none"); const me = token; let quick = 0;
    const open = () => {
      if (me !== token) return; let r, said = "", err = "", t0 = Date.now(), done = false;
      try { r = new SR(); } catch (e) { return on.fail("none"); }
      rec = r; r.lang = "zh-TW"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      r.onstart = () => { if (me === token) on.live(); };
      r.onresult = e => { if (me !== token || done) return; works = true; let last = "", fin = false;
        for (let i = 0; i < e.results.length; i++) { const R = e.results[i]; for (let k = 0; k < R.length; k++) if (match(R[k].transcript, zy)) { done = true; stop(); return on.hit(tidy(R[k].transcript)); } last += R[0].transcript; fin = R.isFinal; }
        if (e.results.length > 1 && match(last, zy)) { done = true; stop(); return on.hit(tidy(last)); }
        said = last; if (fin && last.trim()) { done = true; stop(); return on.miss(tidy(last) || last.trim()); } if (last) on.partial(tidy(last)); };
      r.onerror = e => { err = e.error || "error"; };
      r.onend = () => { if (me !== token || done) return; rec = null;
        if (said.trim()) { stop(); return on.miss(tidy(said) || said.trim()); } // some browsers never mark the last result final
        if (err === "not-allowed" || err === "service-not-allowed") { if (works) return on.tap(); stop(); return on.fail("blocked"); }
        if (err === "audio-capture") { stop(); return on.fail("nomic"); }
        if (err === "network" || err === "language-not-supported") { stop(); return on.fail("network"); }
        quick = Date.now() - t0 < 700 ? quick + 1 : 0; if (quick >= 3) return on.tap(); // ends at once: needs a tap
        setTimeout(open, 200); };
      try { r.start(); } catch (e) { on.tap(); }
    };
    open();
  }
  return {can: !!SR && !(ios && home), home: ios && home, listen, stop, match, get works() { return works; }};
})();
