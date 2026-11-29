/* ===== Bilingual text helpers: Chinese with zhuyin ruby + English ===== */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
/* Taiwan textbook zhuyin: a vertical column to the RIGHT of the character, tone mark to the right of the column, light tone ˙ on top */
function zyHTML(ch, z) {
  var light = z.charAt(0) === "˙", tone = "";
  if (light) z = z.slice(1);
  if (/[ˊˇˋ]$/.test(z)) { tone = z.slice(-1); z = z.slice(0, -1); }
  var col = (light ? "<i class='zl'>˙</i>" : "") + z.split("").map(function (c) { return "<i>" + c + "</i>"; }).join("");
  return "<span class='zc'>" + ch + "<span class='zy' aria-hidden='true'><span class='zb'>" + col + "</span>" + (tone ? "<span class='zt'>" + tone + "</span>" : "") + "</span></span>";
}
var chineseWords = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh-TW", { granularity: "word" }) : null;
function speakButton(text, content, lang) {
  return '<button type="button" class="speakWord" lang="' + lang + '" data-speak-word="' + esc(text) + '">' + content + '</button>';
}
function englishWords(text) {
  return String(text).replace(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*|[^]/gu, function (token) {
    return /^[\p{L}\p{N}]/u.test(token) ? speakButton(token, esc(token), "en-US") : esc(token);
  });
}
function zh(text, tappable) {
  return String(text).replace(/[一-鿿]+|[^一-鿿]+/g, function (run) {
    if (!/[一-鿿]/.test(run)) return tappable ? englishWords(run) : esc(run);
    // per-character readings, with known phrases (ZYR) overriding inside longer runs (polyphones like 數學, 銀行)
    var zs = [], i, k;
    for (i = 0; i < run.length; i++) zs[i] = ZYC[run[i]];
    for (k in ZYR) for (i = run.indexOf(k); i >= 0; i = run.indexOf(k, i + 1)) ZYR[k].split(" ").forEach(function (z, j) { zs[i + j] = z; });
    var letters = Array.from(run, function (letter, index) {
      return zs[index] ? zyHTML(letter, zs[index]) : letter;
    });
    if (!tappable) return letters.join("");
    var words = chineseWords ? Array.from(chineseWords.segment(run)) :
      Array.from(run, function (segment, index) { return { segment: segment, index: index }; });
    return words.map(function (word) {
      return speakButton(word.segment, letters.slice(word.index, word.index + word.segment.length).join(""), "zh-TW");
    }).join("");
  });
}
/* A two-line label: Chinese (with zhuyin) over English */
function bi(z, e, cls) { return "<span class='bi " + (cls || "") + "'><span class='z'>" + zh(personalText(z)) + "</span><span class='e'>" + esc(personalText(e)) + "</span></span>"; }
function readWords(z, e) {
  return "<span class='bi'><span class='z'>" + zh(personalText(z), true) +
    "</span><span class='e'>" + englishWords(personalText(e)) + "</span></span>";
}
function dialogueReplay(z, e, pitch) {
  return '<button type="button" class="btn white dialogueAudio" aria-label="再聽一次 · Read aloud" data-dialogue-zh="' +
    esc(z) + '" data-dialogue-en="' + esc(e) + '" data-dialogue-pitch="' + (pitch || 1) + '">🔊</button>';
}
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function A(name) { return (/^(hero-[BG][1-5]_(body|neutral|happy|determined)|crew\/[a-z]+)$/.test(name) ? "art/" : "assets/") + name + ".webp"; }

/* Read-aloud through the shared Dino World voice */
var Read = {
  on: true,
  lang: "both", // "both" | "zh" | "en": which language the voice reads
  LANGS: { both: ["中+EN", "中文和英文", "Chinese and English"], zh: ["中文", "只讀中文", "Chinese only"], en: ["EN", "只讀英文", "English only"] },
  setLang: function (l) {
    this.lang = l; DB.settings = DB.settings || {}; DB.settings.lang = l; DB.save();
    $("#bLang").textContent = this.LANGS[l][0];
    var t = this.LANGS[l]; this.pair(t[1], t[2]);
  },
  pair: function (z, e, pitch, onEnd) {
    if (!this.on) { if (onEnd) onEnd(); return; }
    this.say(z, e, pitch, onEnd);
  },
  say: function (z, e, pitch, onEnd) {
    if (KAKit.muted() || !window.KAVoice) { if (onEnd) onEnd(); return; }
    z=personalText(z); e=personalText(e);
    if (this.lang === "zh" && z) e = ""; else if (this.lang === "en" && e) z = "";
    this.speak([[e, "en-US"], [z, "zh-TW"]].filter(function (p) { return p[0]; }), { pitch: pitch || 1, onEnd: onEnd });
  },
  speak: function (parts, opts) {
    if (!window.KAVoice || !parts.length) { if (opts.onEnd) opts.onEnd(); return; }
    var duration = parts.reduce(function (seconds, part) {
      return seconds + part[0].length / (part[1] === "zh-TW" ? 3.6 : 10);
    }, 1.2);
    var duckId = Music.duck(duration);
    var done = function () {
      Music.unduck(duckId);
      if (opts.onEnd) opts.onEnd();
    };
    try { KAVoice.sayParts(parts, Object.assign({}, opts, { onEnd: done })); } catch (error) { done(); }
  },
  stop: function () {
    try { window.KAVoice && KAVoice.stop(); } catch (e) {}
    Music.unduck();
  }
};
