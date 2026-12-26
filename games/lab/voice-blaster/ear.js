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
  const FOLDED = {}, parts = z => FOLDED[z] || (FOLDED[z] = z.split(" ").map(fold));
  const tidy = t => String(t || "").replace(/1000萬/g, "千萬").replace(/[1-9]/g, d => DIG[d]).replace(/[^\u4e00-\u9fff]/g, "");
  /* Which of the wanted words were said? wants = list of lists of readings (any reading counts). Returns their positions.
     Long words (4 syllables or more) may have one syllable misheard. A long list of guesses is not accepted. */
  function match(heard, wants) {
    const t = tidy(heard), all = wants.reduce((n, w) => n + parts(w[0]).length, 0), out = []; if (!t || t.length > all * 3 + 3) return out;
    wants.forEach((w, n) => { if (w.some(z => { const p = parts(z), slack = p.length >= 4 ? 1 : 0; for (let i = 0; i + p.length <= t.length; i++) { let bad = 0; for (let k = 0; k < p.length && bad <= slack; k++) if (!(SOUND[t[i + k]] || []).includes(p[k])) bad++; if (bad <= slack) return true; } return false; })) out.push(n); });
    return out;
  }
  let rec = null, token = 0, works = false;
  function stop() { token++; if (rec) { const r = rec; rec = null; r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch (e) {} } }
  /* Listens until every wanted word is said, or something else is said.
     on: {hit(positions, text, left), miss(text), live(), partial(text), tap(), fail(reason)}. loose = a wrong word is only reported, listening goes on.
     tap() = the browser wants a finger tap before it listens again; fail() = voice cannot work here. */
  function listen(wants, on, loose) {
    stop(); if (!SR) return on.fail("none"); const me = token, open_ = wants.map((w, i) => ({w, i})); let quick = 0, idle = 0, still = 0, stuck = 0; const need = Math.min(...wants.map(w => parts(w[0]).length));
    const take = txt => { const got = match(txt, open_.map(o => o.w)); if (!got.length) return false; const ids = got.map(g => open_[g].i); for (const g of got.reverse()) open_.splice(g, 1); if (!open_.length) stop(); on.hit(ids, tidy(txt), open_.length); return true; };
    // Phones can take seconds to call a result final, so words that stop changing count as finished.
    const settle = (txt, r) => { clearTimeout(still); if (loose || !txt) return; still = setTimeout(() => { if (me === token && rec === r) { stop(); on.miss(txt); } }, txt.length < need ? 1300 : 800); };
    // Phones sometimes stop answering without saying so: start again.
    const alive = (r, ms) => { clearTimeout(idle); idle = setTimeout(() => { if (me !== token || rec !== r) return; r.onresult = r.onerror = r.onend = r.onstart = null; try { r.abort(); } catch (e) {} rec = null; if (++stuck > 3) return on.tap(); setTimeout(open, 120); }, ms); };
    const open = () => {
      if (me !== token) return; let r, said = "", err = "", t0 = Date.now(), done = false, got = false;
      try { r = new SR(); } catch (e) { return on.fail("none"); }
      rec = r; r.lang = "zh-TW"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      r.onstart = () => { if (me === token) { alive(r, 12000); on.live(); } };
      r.onresult = e => { if (me !== token || done) return; works = true; stuck = 0; alive(r, 8000); let last = "", fin = false, any = false;
        for (let i = 0; i < e.results.length; i++) { const R = e.results[i]; for (let k = 0; k < R.length; k++) { if (take(R[k].transcript)) any = true; if (me !== token) return; } last += R[0].transcript; fin = R.isFinal; }
        if (!any && e.results.length > 1 && take(last)) any = true; if (me !== token) return; if (any) got = true;
        said = last; if (fin && last.trim()) { if (got || loose) { if (!got) on.partial(tidy(last)); said = ""; return; } done = true; stop(); return on.miss(tidy(last) || last.trim()); } if (last && !got) { on.partial(tidy(last)); if (!fin) settle(tidy(last), r); } };
      r.onerror = e => { err = e.error || "error"; };
      r.onend = () => { if (me !== token || done) return; rec = null; clearTimeout(idle); clearTimeout(still);
        if (said.trim() && !got && !loose) { stop(); return on.miss(tidy(said) || said.trim()); } // some browsers never mark the last result final
        if (err === "not-allowed" || err === "service-not-allowed") { if (works) return on.tap(); stop(); return on.fail("blocked"); }
        if (err === "audio-capture") { stop(); return on.fail("nomic"); }
        if (err === "network" || err === "language-not-supported") { stop(); return on.fail("network"); }
        quick = Date.now() - t0 < 700 ? quick + 1 : 0; if (quick >= 3) return on.tap(); // ends at once: needs a tap
        setTimeout(open, quick ? 200 * quick : 60); };
      alive(r, 4000); try { r.start(); } catch (e) { on.tap(); }
    };
    open();
  }
  return {tidy, can: !!SR && !(ios && home), home: ios && home, listen, stop, match, get works() { return works; }, get on() { return !!rec; }};
})();
