// Checks the "Mandarin only" rule in every page that can speak. Usage: node tools/mandarin-check.mjs <base url> [path part]
// Each page is opened with fake device voices, a saved Cantonese choice and random taps; nothing may be spoken by a Cantonese voice.
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const pw = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : "playwright");
const chromium = pw.chromium || pw.default.chromium;
const base = process.argv[2] || "http://localhost:8765/", only = process.argv[3] || "";
const pages = execSync("git ls-files '*.html'", { encoding: "utf8" }).trim().split("\n")
  .filter((f) => f.includes(only) && /^(games|baba|index)/.test(f) && !f.includes("/src/"));
const V = (name, lang, voiceURI) => ({ name, lang, voiceURI, localService: true, default: false });
const en = V("Samantha", "en-US", "x.en.Samantha"), hk = V("Sinji (Premium)", "zh-HK", "x.premium.zh-HK.Sinji"), yue = V("Aasing", "yue-HK", "x.yue"), tw = V("Meijia", "zh-TW", "x.compact.zh-TW.Meijia"), cn = V("Tingting", "zh-CN", "x.compact.zh-CN.Tingting");
const cases = { taiwan: [en, hk, yue, tw, cn], mainland: [en, hk, cn], none: [en, hk, yue] };
const browser = await chromium.launch();
let bad = 0, spokeZh = 0; const mute = [], silent = [];
async function run(file, name) {
  let ctx; const limit = new Promise((r) => setTimeout(r, 45000, null)); // a page that hangs counts as not checked
  const out = await Promise.race([limit, visit(file, name, (c) => (ctx = c))]).catch(() => null);
  if (ctx) await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
  return out;
}
async function visit(file, name, opened) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: "block" }); opened(ctx);
  await ctx.route((u) => !u.href.startsWith(base), (r) => r.abort());
  const p = await ctx.newPage(); p.on("dialog", (d) => d.dismiss().catch(() => {}));
  await p.addInitScript(([vs, saved]) => {
    try { localStorage.setItem("dinoworld.zhvoice", saved); } catch (e) {}
    window.__spoke = []; window.__note = false; // the note may be tapped away by the random taps
    new MutationObserver(() => { if (document.getElementById("kavNoMandarin")) window.__note = true; }).observe(document, { childList: true, subtree: true });
    window.SpeechSynthesisUtterance = class extends EventTarget { constructor(t) { super(); this.text = t || ""; this.lang = ""; this.voice = null; for (const t of ["start", "end", "error"]) this.addEventListener(t, (e) => this["on" + t] && this["on" + t](e)); } };
    const fire = (u, t) => u.dispatchEvent(new Event(t));
    const s = { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => vs.slice(), cancel() {}, resume() {}, pause() {}, addEventListener() {}, removeEventListener() {},
      speak(u) { window.__spoke.push([u.text, u.lang, u.voice ? u.voice.lang : ""]); setTimeout(() => { fire(u, "start"); fire(u, "end"); }, 5); } };
    Object.defineProperty(window, "speechSynthesis", { value: s, configurable: true });
  }, [cases[name], hk.voiceURI]);
  await p.goto(base + file + "?kid=nora", { waitUntil: "domcontentloaded", timeout: 12000 }).catch(() => {});
  await p.waitForTimeout(500);
  await p.evaluate(async () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      const b = [...document.querySelectorAll("button,[onclick],[role=button],.kid,[data-kid]")].filter((x) => x.offsetParent && !/home|arcade|reset|回|重設/i.test(x.textContent + (x.getAttribute("aria-label") || "")));
      if (b.length) try { b[Math.floor(rnd() * b.length)].click(); } catch (e) {}
      await new Promise((r) => setTimeout(r, 40));
    }
  }).catch(() => {});
  // then speak directly, the way an old game would: a Chinese line, and a line forced onto a Cantonese voice
  const out = await p.evaluate(async (hk) => {
    if (typeof SpeechSynthesisUtterance === "undefined" || !window.__spoke) return null;
    const played = window.__spoke.slice(); let ended = 0;
    for (const force of [false, true]) { const u = new SpeechSynthesisUtterance("你好"); u.lang = force ? "zh-HK" : "zh-TW"; if (force) { u.voice = hk; u.__ka = 1; } u.onend = () => ended++; speechSynthesis.speak(u); }
    await new Promise((r) => setTimeout(r, 200));
    return { picked: localStorage.getItem("dinoworld.zhvoice"), note: window.__note, played, all: window.__spoke, ended, listed: speechSynthesis.getVoices().map((v) => v.lang) };
  }, hk).catch(() => null);
  return out;
}
const speaks = pages.filter((f) => execSync(`cat ${JSON.stringify(f)}`, { maxBuffer: 1e9 }).toString().match(/voice\.js|speechSynthesis|KAVoice/));
const jobs = speaks.flatMap((f) => Object.keys(cases).map((c) => [f, c]));
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let j; (j = jobs.shift());) {
    const [f, c] = j, o = await run(f, c); if (!o) { mute.push(f + " " + c); continue; }
    const want = { taiwan: "zh-TW", mainland: "zh-CN", none: null }[c], zh = o.all.filter(([t, l, v]) => /[一-鿿]/.test(t) || /^(zh|yue)/i.test(l) || /^(zh|yue)/i.test(v));
    const wrong = zh.filter(([, l, v]) => (want ? v !== want && (o.picked === hk.voiceURI || !/^zh/.test(v)) : true) || /hk|yue/i.test(l + v)), leak = o.listed.some((l) => /hk|yue/i.test(l));
    const n = o.played.filter(([t]) => /[一-鿿]/.test(t)).length; spokeZh += n; if (c === "taiwan" && !n) silent.push(f);
    if (wrong.length || leak || o.ended !== 2 || (c === "none") !== o.note) { bad++; console.log("BAD", f, c, "ended", o.ended, "note", o.note, "leak", leak, JSON.stringify(wrong.slice(0, 2))); }
  }
}));
console.log(`${speaks.length} pages, 3 voice sets each: ${bad} bad, ${mute.length} not checked`, mute.join("; "));
console.log(`Chinese lines spoken by the games themselves: ${spokeZh}. No Chinese heard in: ${silent.join(", ") || "none"}`);
await browser.close(); process.exit(bad || mute.length ? 1 : 0);
