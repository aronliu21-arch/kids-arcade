{
  const ONE = Object.keys(KIDS)[0], KEY = `babalynotes.${ONE}.v1` /* one child per game */;
  const $ = s => document.querySelector(s), stage = $('#stage');
  const ROUND = { read: 5, write: 3, train: 4, lab: 3, speak: 3, boss: 5 };
  try { if (window.KA && !KA.kid) KA.setKid(ONE); } catch (e) {} // opened without the arcade menu
  let save = { [ONE]: {}, ...(window.SEED || {}) }; // save[kid][itemId] = { n: times answered, m: 1 when missed }
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const S = { kid: ONE, screen: 'who', items: [], i: 0, pts: 0, log: [], modal: null };
  let writer = null, clock = 0, audio = null;

  /* ---- items: every question in the game has a stable id, so misses can come back in the boss ---- */
  const key = { read: d => d.a, write: d => d.c, train: d => d.w.join(''), lab: d => d.f + d.q.join(''), speak: d => d.id };
  /* New lessons arrive as packs, one per class. Until its class is over a pack is only a Preview; after that its questions join the stages.
     A pack added late is over already, so it goes straight to the stages. */
  const PACKS = KIDS[ONE].packs || [], over = p => Date.now() >= new Date(p.class.length > 10 ? p.class : p.class + 'T23:59:59').getTime();
  const ALL = Object.fromEntries(Object.keys(key).map(kind => {
    const used = new Set(), list = [], add = (d, p) => { let id = `${kind}:${key[kind](d)}`; if (p && used.has(id)) id += '@' + p.id; used.add(id); list.push({ kind, d, id, p, n: list.length + 1 }); };
    (KIDS[ONE][kind] || []).forEach(d => add(d)); PACKS.forEach(p => (p[kind] || []).forEach(d => add(d, p))); return [kind, list];
  }));
  const bank = (kid, kind) => (ALL[kind] || []).filter(x => !x.p || over(x.p));
  const rec = id => save[S.kid][id] || { n: 0, m: 0 };
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  /* No repeats: a stage serves only questions not yet seen in the current lap (rec.l = the lap a question was last served in its own stage).
     When none are left the child is told, and a new lap starts only if they ask. Missed questions come back only in the boss. */
  const LAPS = `babalynotes.${ONE}.laps`; let laps = {};
  try { laps = JSON.parse(localStorage.getItem(LAPS) || '{}') || {}; } catch (e) {}
  const lap = kind => laps[kind] || 1, seenIn = r => r.l || (r.n ? 1 : 0);
  const choose = (kind, n) => bank(S.kid, kind).filter(x => seenIn(rec(x.id)) < lap(kind)).sort((a, b) => (b.p ? b.p.class : '') > (a.p ? a.p.class : '') ? 1 : (b.p ? b.p.class : '') < (a.p ? a.p.class : '') ? -1 : 0).slice(0, n); // the newest class first, last quarter after that
  const again = kind => { laps[kind] = lap(kind) + 1; try { localStorage.setItem(LAPS, JSON.stringify(laps)); } catch (e) {} };
  const put = (item, m) => { const r = rec(item.id); save[S.kid][item.id] = { n: r.n + 1, m, l: S.screen === 'boss' ? seenIn(r) : lap(item.kind) }; store(); };
  const played = () => ['read', 'write', 'train', 'lab'].flatMap(k => bank(S.kid, k)).filter(x => rec(x.id).n);
  const missed = () => played().filter(x => rec(x.id).m);
  /* Scores for the Baba page. Only single words and question numbers are sent, never lesson sentences.
     Talks and "I said it" go as progress, not answers: the game can't check them, and right answers earn money. */
  /* Card-pack money: $1 when a question is right on its very first answer, once per question, never for a later try or replay.
     `first` remembers every question that has had its first answer, even if the child leaves before the second try. A reset keeps it.
     tracker.js pays for any right answer, so an answer that earns nothing puts the balance back. */
  const FIRST = `babalynotes.${ONE}.first`; let first = {};
  try { first = JSON.parse(localStorage.getItem(FIRST) || '{}') || {}; } catch (e) {}
  const seal = (it, wrong) => {
    if (wrong && !rec(it.id).m) put(it, 1); // a miss counts even if the child leaves now
    if (!first[it.id]) { first[it.id] = 1; try { localStorage.setItem(FIRST, JSON.stringify(first)); } catch (e) {} }
  };
  function answer(it, o) {
    const pay = o.correct && o.tryNo === 1 && !first[it.id] && !rec(it.id).n, keys = ['cp.earned.' + KA.kid, 'cp.half.' + KA.kid];
    const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, was = keys.map(get);
    KA.answer(o); seal(it, !o.correct);
    if (!pay) keys.forEach((k, i) => { if (get(k) !== was[i]) try { was[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, was[i]); } catch (e) {} });
    S.paid = pay && get(keys[0]) !== was[0];
  }
  const TOPIC = { read: 'Reading words', train: 'Reading sentences', lab: 'Science questions', write: 'Writing characters' };
  function tell(it, given, ok, tryNo) {
    if (!window.KA) return;
    const n = it.n, one = it.kind === 'read' ? it.d.a : it.kind === 'write' ? it.d.c : '';
    answer(it, { q: one ? `${it.kind === 'read' ? 'Word' : 'Write'}: ${one}` : `${it.kind === 'train' ? 'Sentence' : 'Science'} ${n}`, qid: `${it.kind}-${n}`, given, expected: one, correct: ok, tryNo, topic: TOPIC[it.kind] });
  }
  function mark(item, ok) { // ok: right on the first try
    const second = item.kind === 'read' || item.kind === 'train' ? +S.right : 0;
    Report.add(S.kid, item.id, ok ? 2 : second, S.screen === 'boss');
    put(item, ok ? 0 : 1);
    S.log[S.i] = ok; S.pts += ok ? 2 : item.kind === 'write' ? 1 : second; // 2 first try, 1 second try or written with help, 0 missed
  }
  /* ---- preview before class: meet the words, hear a few sentences, guess the topic. No scores. ---- */
  const PREVIEW_PAY = { dollars: 25, perDay: 1 }; // fixed pay for finishing a preview: each lesson once, at most this many a day
  const DAILY = 30; // minutes a day, preview and review together. Shown on the stage map; it never stops the game
  const recall = (k, or) => { try { return JSON.parse(localStorage.getItem(`babalynotes.${ONE}.${k}`)) || or; } catch (e) { return or; } }, retain = (k, v) => { try { localStorage.setItem(`babalynotes.${ONE}.${k}`, JSON.stringify(v)); } catch (e) {} };
  let seenPre = recall('preview', {}); // pack id -> { i: next card, done: time finished }
  // One lesson a night, for the next day's class: a lesson opens the day before its class. Missed last night, it stays open on the class day until the afternoon; from then on only tomorrow's counts.
  const EVENING = 16, waiting = () => PACKS.filter(p => !over(p) && !(seenPre[p.id] || {}).done);
  const daysTo = p => { const n = new Date(); n.setHours(12, 0, 0, 0); return Math.round((dayOf(p) - n) / 864e5); };
  const toPreview = () => waiting().filter(p => daysTo(p) === 1 || daysTo(p) === 0 && new Date().getHours() < EVENING);
  const opensNext = () => { const p = waiting().find(p => daysTo(p) > 1); return p && new Date(dayOf(p) - 864e5); }; // the evening the next lesson opens
  const cardsOf = p => [
    ...[...p.read.map(d => ({ t: d.a, w: d.w, e: d.e })), ...p.write.map(d => ({ t: d.p, w: '', e: d.e, c: d.c }))].slice(0, 10).map(d => ({ kind: 'meet', d })),
    ...p.train.slice(0, 3).map(d => ({ kind: 'line', d })), { kind: 'guess', d: p.guess },
  ].map((x, i) => ({ ...x, id: `preview:${p.id}:${i}` }));
  const dayOf = p => new Date(p.class.slice(0, 10) + 'T12:00'), dateText = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), dayText = p => dateText(dayOf(p)), dayZh = p => '星期' + '日一二三四五六'[dayOf(p).getDay()];
  // `paid` remembers which lessons were paid and on what day, also after a reset. Returns the dollars paid.
  const paidToday = () => Object.values(recall('previewPaid', {})).filter(d => d === new Date().toDateString()).length >= PREVIEW_PAY.perDay;
  function payPreview(p) {
    const paid = recall('previewPaid', {}), at = 'cp.earned.' + ONE;
    if (paid[p.id] || paidToday()) return 0;
    try { const have = Number(localStorage.getItem(at) || 0); if (!Number.isSafeInteger(have) || have < 0) return 0; paid[p.id] = new Date().toDateString(); retain('previewPaid', paid); localStorage.setItem(at, String(have + PREVIEW_PAY.dollars)); return PREVIEW_PAY.dollars; } catch (e) { return 0; }
  }
  /* Minutes played today: only while the game is on screen and in use. */
  const today = () => new Date().toDateString(), spent = () => { const t = recall('time', {}); return t.d === today() ? t : { d: today(), preview: 0, review: 0 }; }, minutes = () => { const t = spent(); return Math.floor((t.preview + t.review) / 60); };
  let touched = 0; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, true);
  let offered; setInterval(() => { const o = [...toPreview(), { id: opensNext() }].map(p => p.id).join(); if (S.screen === 'home' && !S.modal && offered !== undefined && o !== offered) render(); offered = o; }, 20000); // the stage map follows the clock
  setInterval(() => { if (document.hidden || S.screen === 'who' || S.screen === 'home' || !(S.run || Date.now() - touched < 90000)) return; const t = spent(); t[S.screen === 'preview' ? 'preview' : 'review'] += 5; retain('time', t); }, 5000);

  const kid = () => KIDS[S.kid], item = () => S.items[S.i], stageOf = id => id === 'preview' ? { id, zh: '課前預習', en: 'Preview' } : STAGES.find(s => s.id === id);

  /* ---- sound ---- */
  const TALK = 45; // seconds for one recording
  const zh = (t, c = '') => `<span class="zh ${c}">${z(t)}</span>`;
  // The lessons are Mandarin: never a Cantonese voice, even one saved by another game. With no Mandarin voice, stay silent and say how to add one.
  try { KAVoice.mandarinOnly(true); } catch (e) {}
  const noMandarin = () => { try { return speechSynthesis.getVoices().length > 0 && !KAVoice.zhVoices().length; } catch (e) { return false; } };
  const say = (t, onEnd) => {
    if (S.asking || S.run) return; // never over a recording
    if (noMandarin()) { if (!S.modal && !S.toldVoice) { S.toldVoice = true; S.modal = 'voice'; render(); } return; }
    clearTimeout(later); try { if (Array.isArray(t)) KAVoice.sayParts(t, onEnd ? { onEnd } : undefined); else KAVoice.say(t, onEnd ? { onEnd } : undefined); } catch (e) { onEnd?.(false); }
  };
  // Read the explanation once the right or wrong sound has finished. Anything else that speaks, or leaving, cancels it.
  let later = 0;
  const teach = it => { hush(); later = setTimeout(() => { if (item() === it) say(explain(it)); }, 500); };
  // The finished train waits until the sentence has been read aloud, then a moment more for the child, and only then drives off.
  // With no voice, or a voice that fails, it waits for a slow reading time instead.
  function teachTrain(it) {
    hush(); const t0 = Date.now(), n = it.d.w.join('').length, here = () => item() === it && S.done && S.right && !S.gone && $('.track');
    const go = () => { if (!here()) return; if (S.modal === 'voice') return void setTimeout(go, 2500); S.gone = true; $('.track').classList.add('go'); };
    const at = ms => setTimeout(go, Math.max(0, t0 + ms - Date.now()));
    later = setTimeout(() => {
      if (!here()) return;
      if (noMandarin()) { say(explain(it)); return void at(3000 + n * 400); }
      say(explain(it), ok => at(ok ? Math.max(Date.now() - t0 + 1500, 1000 + n * 300) : 3000 + n * 400));
    }, 500);
    at(20000 + n * 1000);
  }
  const hush = () => { clearTimeout(later); try { KAVoice.stop(); } catch (e) {} };
  function beep(notes) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .1;
        o.frequency.value = f; o.type = 'triangle';
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24);
      });
    } catch (e) {}
  }
  const good = () => beep([523, 659, 784]), bad = () => beep([196, 165]);

  /* ---- shared pieces ---- */
  const btn = (act, t, go = '') => `<button class="btn ${go}" data-act="${act}">${t}</button>`;
  const fb = (m, e, b = '') => `<div class="fb pop" role="status"><div class="m">${zh(m, m.length > 24 ? 'small' : '')}<span class="en">${e}</span></div><div style="display:flex;gap:14px">${b}</div></div>`;
  const nextBtn = () => (S.paid ? '<span class="cash">+$1</span>' : '') + btn('next', S.i < S.items.length - 1 ? '下一題 Next ▶' : '完成 Finish ▶', 'go');
  const listen = btn('hear', '聽 Listen');
  function top() {
    const s = stageOf(S.screen), n = S.items.length;
    const right = S.screen === 'boss'
      ? `<div class="pipbox"><div class="hp" aria-label="Boss health">${S.items.map((_, i) => `<i class="${S.log[i] !== undefined ? 'x' : ''}"></i>`).join('')}</div></div>`
      : n > 1 ? `<div class="pipbox"><div class="pips">${S.items.map((_, i) => `<i class="${S.log[i] === true ? 'y' : S.log[i] === false ? 'n' : ''}"></i>`).join('')}</div></div>` : '';
    return `<div class="top"><button class="back" data-act="home">◀ Back</button><div class="t">${zh(s.zh)}<small>${s.en}</small></div></div>${S.kind === 'write' || S.kind === 'name' || S.kind === 'lab' ? `<div class="hud" style="right:auto;left:${S.kind === 'lab' ? 60 : 56}px;top:${S.kind === 'lab' ? 414 : 560}px">${right}</div>` : `<div class="hud">${right}</div>`}`;
  }

  const heardFb = (m, e) => fb(m, e, listen + (S.heard ? nextBtn() : ''));

  const nameZh = w => [...w.n].map((c, i) => w.r ? Zh.plain(glyph(c, w.r[i])) : zs([...w.n])[i]);

  /* ---- question types ---- */
  const Q = {
    read(q) {
      // The empty gap is always the same width, so its size never gives the answer away.
      const [a, b] = q.s.split('▢'), [p, w, r] = zs([a, q.a, b]), long = q.s.length > 24 ? ' long' : '';
      const ask = `<p class="zh gap${long}">${p}<span class="blank${S.done ? ' full' : ''}" style="min-width:${S.done ? q.a.length * 1.28 + .5 : 5.6}em">${S.done ? w : ''}</span>${r}</p>`;
      const f = S.done ? fb(`${q.a}：${q.w}`, q.e, nextBtn()) : S.tries ? fb(`提示：${q.w}`, 'Almost! Read the hint and try once more.', listen) : fb('哪一個放得進去？', 'Which one fits the gap?', listen);
      return `<div class="ask"><div>${ask}</div></div><div class="act"><div class="opts">${options(q)}</div></div>${f}`;
    },
    write(w) {
      const f = S.done ? fb('寫得很好！', `${w.p} means “${w.e}”.`, nextBtn()) : S.phase ? fb('不看字，自己寫！', 'Now write it from memory. Miss twice and a hint shows.', listen) : fb('用手指寫寫看！', 'First, trace it one stroke at a time.', listen);
      return `<div class="ask"><p class="zh big">${S.phase && !S.done ? '？' : z(w.c)}</p><p class="zh" style="font-size:42px;line-height:1.4">${S.phase && !S.done ? zs([...w.p]).map((h, i) => [...w.p][i] === w.c ? '□' : h).join('') : z(w.p)}</p><p class="en">${w.e}</p><div class="btns">${btn('demo', '看筆順 Show me')}${btn('again', '重寫 Again')}</div></div><div class="act"><div id="pad" class="pad"></div></div>${f}`;
    },
    // The child's own name, once in every writing round. Never scored as a question, never paid.
    name(w) {
      const cs = [...w.n], show = cs.map((c, i) => `<span class="${S.done ? '' : i === S.nth ? 'now' : i > S.nth ? 'wait' : ''}">${S.done || S.guide || i < S.nth ? nameZh(w)[i] : '？'}</span>`).join('');
      const f = S.done ? fb('名字寫好了！', 'That is your name!', nextBtn()) : S.guide ? fb('先寫自己的名字！', 'First, write your name. Follow the gray lines.', listen) : fb('先寫自己的名字！', 'First, write your name from memory. Miss twice and a hint shows.', listen);
      return `<div class="ask"><p class="zh myname n${cs.length}">${show}</p><p class="en">My name</p><div class="btns">${btn('demo', '看筆順 Show me')}${btn('again', '重寫 Again')}</div></div><div class="act"><div id="pad" class="pad"></div></div>${f}`;
    },
    train(t) {
      const cars = t.w.map((_, i) => { const w = S.placed[i]; return w === undefined ? `<button class="car empty" disabled aria-label="Empty car">${i + 1}</button>` : `<button class="car zh${S.done ? ' ok' : ''}" data-back="${i}">${S.carz[w]}</button>`; }).join('');
      const f = S.done ? fb(S.right ? '火車出發！' : '正確的句子在這裡。', t.e, nextBtn()) : S.tries ? fb('順序不對，再試一次。', 'Not that order. One more try.', listen) : fb('把車廂排成一句話。', 'Tap the cars in order to build the sentence.', listen);
      return `<div class="ask"><div class="track${S.gone ? ' go' : ''}">${ENGINE}${cars}</div></div><div class="act"><div class="cargo">${S.cars.map((w, i) => `<button class="opt zh${S.placed.includes(i) || S.done ? ' used' : ''}" data-car="${i}">${word(S.carz[i], w)}</button>`).join('')}</div></div>${f}`;
    },
    lab(q) {
      const act = !S.done ? `<div class="opts">${options(q)}</div>` : `<div class="why">${S.phase ? zh(q.w) : zh('為什麼？大聲說說看！')}</div>`;
      const f = !S.done ? fb('先猜猜看！', 'Guess first. A wrong guess is fine.', listen) : S.phase ? fb('你剛才說得一樣嗎？', q.e, nextBtn()) : fb(S.right ? '你猜對了！' : `原來是「${q.a}」。`, 'Say why out loud, then check.', btn('why', '看答案 Check', 'go'));
      return `<div class="ask">${zs(q.q).map(l => `<p class="zh">${l}</p>`).join('')}</div><div class="exp">${svg(548, 388, FIG[q.f](S.done))}</div><div class="act">${act}</div>${f}`;
    },
    speak(s) {
      const tick = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 21l9 9L34 9" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const cues = s.c.map(([c, e], i) => `<button class="cue${S.cues.includes(i) ? ' on' : ''}" data-cue="${i}"><span class="zh zc">${z(c)}</span><span class="en">${e}</span>${tick}</button>`).join('');
      return `<div class="ask"><p class="zh ttl">${z(s.t)}</p><p class="en">${s.e}. Talk for up to ${TALK} seconds.</p><div class="btns">${micBtns(btn('hear', '聽題目 Listen'))}</div></div><div class="act"><div class="cues">${cues}</div></div>${micText('說到了就點一下。', 'Tap a card when you have said it.')}`;
    },
    // Preview cards. Next appears after the card has been read aloud, so finishing means listening.
    meet(w) {
      return `<div class="ask"><p class="zh" style="font-size:${w.t.length > 4 ? 52 : w.t.length > 2 ? 66 : 92}px;line-height:1.35">${z(w.t)}</p><p class="en">${w.e}</p></div><div class="act"><div class="why">${zh(w.w || `「${w.t}」的「${w.c}」。`)}</div></div>${heardFb('跟著唸一次！', 'Listen, then say it out loud.')}`;
    },
    line(t) { return `<div class="ask"><p class="zh gap">${z(t.w.join(''))}</p></div><div class="act"><div class="why en">${t.e}</div></div>${heardFb('聽一聽，再跟著唸。', 'Listen, then read it out loud.')}`; },
    guess(q) {
      const f = S.done ? fb('上課的時候找答案！', 'Look for the answer in class.', nextBtn()) : fb('猜猜看！', 'Guess. There is no wrong answer today.', listen);
      return `<div class="ask"><p class="zh gap">${z(q.q)}</p><p class="en">${q.e}</p></div><div class="act"><div class="opts">${q.o.map(([c, e], i) => `<button class="opt two${S.guess === i ? ' ok' : ''}" data-guess="${i}">${word(z(c), c)}<span class="en">${e}</span></button>`).join('')}</div></div>${f}`;
    },
    // Boss finisher: say a sentence with a word that was missed.
    say(w) {
      const no = !S.done && !S.run ? `<button class="opt k" style="font-size:34px" data-said="0">還不會 Not yet</button>` : '';
      return `<div class="ask"><p class="en">Say a sentence with</p><p class="zh" style="font-size:${w.length > 2 ? 56 : 96}px;line-height:1.4">${z(w)}</p></div><div class="act"><div class="opts mic">${micBtns(listen)}${no}</div></div>${micText('最後一擊！大聲說一句話。', 'Final hit! Record one sentence.')}`;
    },
  };
  const word = (h, t) => `<span class="o zh" data-n="${[...t].length}" style="--h:${Math.ceil([...t].length / 2)}">${h}</span>`;
  const options = q => S.opts.map(o => `<button class="opt zh${S.done && o === q.a ? ' ok' : S.picked.includes(o) ? ' no' : ''}" data-pick="${o}">${word(z(o), o)}</button>`).join('');

  /* ---- recording: takes wait on this device (IndexedDB) until a grown-up scores them, and are never uploaded ---- */
  const micBtns = extra => S.done ? (S.take ? btn('play', '▶ 聽錄音 Play') : '') + btn('talk', S.take ? '再錄一次 Redo' : '再說一次 Again')
    : S.asking ? '<span class="en">請按「允許」 Tap Allow</span>'
    : S.run ? `<span class="timer${S.live ? ' rec' : ''}" id="clock">${S.left}</span>${btn('stop', '說完了 Done', 'go')}`
    : btn('talk', '● 開始錄音 Record', 'go') + extra;
  const micText = (m, e) => S.done ? (S.take ? fb('錄好了！聽聽看。', 'Recorded! Listen back, redo it, or go on.', nextBtn()) : fb('說得好！', 'The microphone is off, so a grown-up will ask you to say it again.', nextBtn())) : fb(m, e);
  const Takes = (() => {
    let p = null, list = [];
    const db = () => p = p || new Promise((yes, no) => { const r = indexedDB.open('babalynotes-' + ONE, 1); r.onupgradeneeded = () => r.result.createObjectStore('takes', { keyPath: 'id' }); r.onsuccess = () => yes(r.result); r.onerror = () => { p = null; no(r.error); }; });
    const run = async (mode, f) => { const d = await db(); return new Promise((yes, no) => { const t = d.transaction('takes', mode), q = f(t.objectStore('takes')); t.oncomplete = () => yes(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
    return {
      list: () => list,
      load: async () => { try { list = (await run('readonly', s => s.getAll())).sort((a, b) => a.t - b.t); } catch (e) {} },
      save: t => { list = [...list.filter(x => x.id !== t.id), t]; return run('readwrite', s => s.put(t)).catch(() => {}); }, // one waiting take per topic; a redo replaces it
      drop: id => { list = list.filter(x => x.id !== id); return run('readwrite', s => s.delete(id)).catch(() => {}); },
      clear: () => { list = []; return run('readwrite', s => s.clear()).catch(() => {}); },
    };
  })();
  const Mic = (() => {
    let rec = null, stream = null, player = null, url = '', turn = 0;
    const mode = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
    const shut = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; mode('playback'); };
    return {
      // true: recording; false: no microphone, so the child just talks; null: the child left meanwhile
      async start() {
        const my = ++turn;
        try {
          if (!window.MediaRecorder || !navigator.mediaDevices) return false;
          mode('play-and-record'); const st = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (my !== turn) { st.getTracks().forEach(t => t.stop()); return null; }
          stream = st; rec = new MediaRecorder(st, { audioBitsPerSecond: 64000 }); rec.parts = []; rec.ondataavailable = e => { if (e.data.size) rec && rec.parts.push(e.data); }; rec.start(); return true;
        } catch (e) { if (my !== turn) return null; rec = null; shut(); return false; }
      },
      stop: () => new Promise(yes => {
        const r = rec; rec = null; if (!r) return yes(null);
        const parts = r.parts; r.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
        r.onstop = async () => { shut(); const b = new Blob(parts, { type: r.mimeType }); yes(b.size > 200 ? { buf: await b.arrayBuffer(), type: r.mimeType } : null); };
        try { r.stop(); } catch (e) { shut(); yes(null); }
      }),
      cancel() { turn++; const r = rec; rec = null; if (r) { r.onstop = null; try { r.stop(); } catch (e) {} } shut(); this.quiet(); },
      play(t) { this.quiet(); hush(); url = URL.createObjectURL(new Blob([t.buf], { type: t.type })); player = new Audio(url); player.play().catch(() => {}); },
      quiet() { if (player) { player.pause(); URL.revokeObjectURL(url); player = null; } },
    };
  })();
  const starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.700 1.700 7.200L12 17.600 5.700 21.500l1.700-7.200L2 9.600 9 9z" fill="#ffd400" stroke="#111" stroke-width="1.300" stroke-linejoin="round"/></svg>';
  function scoreCard() {
    const t = Takes.list()[0], it = t.word ? null : bank(ONE, 'speak').find(x => x.id === t.id), n = S.scored.length;
    return `<div class="modal"><div class="card" role="dialog" aria-label="Score"><p class="p">Recording ${n + 1} of ${n + Takes.list().length} · ${new Date(t.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
      <p class="h zh">${z(t.word || (it ? it.d.t : ''))}</p><p class="p">${t.word ? 'One sentence with this word' : it ? it.d.c.map(c => c[1]).join(' ') : ''}</p>
      <div class="btns">${t.buf ? btn('hearTake', '▶ 聽錄音 Play', 'go') : '<span class="p">No recording. Ask for it out loud.</span>'}</div>
      <div class="stars">${[1, 2, 3].map(k => `<button data-star="${k}" aria-label="${k} point${k > 1 ? 's' : ''}">${starSvg.repeat(k)}</button>`).join('')}</div><p class="p">1, 2 or 3 points</p>${btn('home', 'Score later')}</div></div>`;
  }

  /* ---- scenes ---- */
  function scene() {
    const boss = S.screen === 'boss', k = S.kind;
    const face = boss ? svg(400, 400, BOSS, at(50, 94, 370, 370)) : img(kid().face, S.kid === 'nora' ? at(34, 66, 392) : at(70, 62, 350));
    const halo = `<span style="${at(-40, 0, 620, 500)}background:radial-gradient(closest-side,#fff 66%,transparent)"></span>`;
    if (k === 'write' || k === 'name') return `<div class="scene">${panel(20, 20, 1140, 654, [[0, 0], [1140, 0], [1140, 590], [0, 654]], rays('74%', '44%'), `<span style="${at(0, 0, 520, 654)}background:#fff;clip-path:polygon(0 0,520px 0,440px 100%,0 100%)"></span>`)}${boss ? svg(400, 400, BOSS, at(330, 480, 180, 180)) : ''}</div>`;
    if (k === 'train') return `<div class="scene">${panel(20, 20, 1140, 480, [[0, 0], [1140, 0], [1140, 420], [0, 480]], '#fff', `<span style="${at(0, 0, 1140, 250)}background:${dots}"></span><span style="${at(0, 250, 1140, 160)}background:#fff"></span><span style="${at(0, 396, 1140, 12)}background:#111"></span><span style="${at(0, 408, 1140, 20)}background:repeating-linear-gradient(90deg,#111 0 22px,#fff 22px 54px)"></span>${svg(1140, 250, '<path d="M0 250 180 90l90 90 150-140 190 210zM560 250l190-150 90 70 130-110 190 190z" fill="#fff" stroke="#111" stroke-width="6"/>', at(0, 0))}`)}${boss ? svg(400, 400, BOSS, at(900, 100, 150, 150)) : ''}</div>`;
    if (k === 'lab') return `<div class="scene">${panel(20, 20, 1140, 480, [[0, 0], [1140, 0], [1140, 440], [0, 480]], dots, `<span style="${at(0, 0, 560, 480)}background:#fff;clip-path:polygon(0 0,560px 0,500px 100%,0 100%)"></span>`)}${boss ? svg(400, 400, BOSS, at(400, 350, 140, 140)) : ''}</div>`;
    const tall = k === 'speak' ? 392 : 390;
    const bub = `<svg viewBox="0 0 640 400" preserveAspectRatio="none" style="${at(k === 'speak' ? 466 : 476, 40, 660, tall)}"><path d="M40 196 8 262 86 236C150 382 560 382 616 214 664 40 420 8 300 16 140 24 20 84 40 196Z" fill="#fff" stroke="#111" stroke-width="7" stroke-linejoin="round"/></svg>`;
    return `<div class="scene">${panel(20, 20, 1140, 480, [[0, 0], [1140, 0], [1140, 420], [0, 480]], boss ? `repeating-conic-gradient(from 0deg at 24% 54%,#111 0 3deg,#ffd400 3deg 6deg)` : rays('24%', '54%'), halo)}<div id="face">${face}</div>${bub}</div>`;
  }

  function who() {
    const name = KIDS[ONE].name, nora = ONE === 'nora';
    return `<div class="scene">${panel(20, 20, 1140, 780, [[0, 0], [1140, 0], [1140, 780], [0, 780]], rays('32%', '48%'), `<span style="${at(-30, 20, 760, 760)}background:radial-gradient(closest-side,#fff 70%,transparent)"></span>${img(KIDS[ONE].face, nora ? at(50, 96, 640) : at(76, 90, 580))}`, `data-kid="${ONE}" aria-label="Start"`)}
    <div style="${at(690, 236, 430)}pointer-events:none;text-align:center;display:flex;flex-direction:column;align-items:center;gap:34px"><span style="font:400 108px/1 Bangers;background:#111;color:#fff;padding:16px 34px 4px;transform:rotate(-3deg)">${name}</span><span style="font:400 78px/1 Bangers;background:#ffd400;border:7px solid #111;padding:14px 24px 4px;transform:rotate(2deg)">BabalyNotes</span><span class="btn go" style="border:6px solid #111;box-shadow:9px 9px 0 #111;font-size:40px;min-height:96px;padding:0 44px">開始 Start ▶</span></div></div>
    <div class="credit" style="right:36px;bottom:36px;text-align:right">筆順：中華民國教育部《國字標準字體筆順學習網》 stroke-order.learningweb.moe.edu.tw<br>注音：教育部《國語辭典簡編本》</div>
    <button class="btn" data-act="gate" style="${at(980, 44, 150)}box-shadow:none;font-size:20px">Reset ⟲</button>
    <button class="btn go" data-act="gate" data-goal="report" style="${at(726, 44, 230)}box-shadow:none;font-size:24px">Parent report</button>
    <button class="btn" data-act="voice" style="${at(726, 116, 230)}box-shadow:none;font-size:22px">🗣 聲音 Voice</button>`;
  }

  function home() {
    const t = (x, y, s, c = '#111', bg = '#fff', f = 58) => `<span style="${at(x, y)}display:flex;flex-direction:column;align-items:flex-start;gap:8px"><span class="k" style="font-size:${f}px;line-height:1;white-space:nowrap;color:${c};-webkit-text-stroke:10px ${bg};paint-order:stroke fill">${s.zh}</span><span style="font-size:${f < 50 ? 18 : 23}px;line-height:1;background:${c};color:${bg};padding:7px 12px 5px;white-space:nowrap">${s.en} · ${s.ske}</span></span>`;
    const a = s => `data-stage="${s.id}" aria-label="${s.zh} ${s.en}"`;
    const cnt = (k, x, y) => { const b = bank(S.kid, k), n = b.filter(q => rec(q.id).n && !rec(q.id).m).length; return `<span class="cnt" style="left:${x}px;top:${y}px">${n}/${b.length}</span>`; };
    const pre = toPreview(), nextDay = opensNext(), min = minutes(), full = min >= DAILY;
    const [r, w, tr, lab, sp, bo] = STAGES, m = missed().length;
    const face = img(kid().face, S.kid === 'nora' ? at(200, 40, 440) : at(262, 26, 340));
    return `<div class="scene">
    ${panel(20, 20, 690, 440, [[0, 0], [690, 0], [600, 440], [0, 440]], rays('62%', '55%'), `<span style="${at(150, 0, 520, 440)}background:radial-gradient(closest-side,#fff 62%,transparent)"></span>${face}${t(28, 316, r)}${cnt('read', 28, 274)}`, a(r))}
    ${panel(630, 20, 530, 440, [[90, 0], [530, 0], [530, 440], [0, 440]], '#fff', `${pre.length || nextDay ? '' : `<span class="k" style="${at(124, -4)}font-size:260px;line-height:1.1">字</span>`}${t(56, 322, w, '#111', '#fff', 50)}${cnt('write', 60, 274)}`, a(w))}
    ${panel(20, 478, 300, 322, [[0, 0], [300, 0], [250, 322], [0, 322]], dots, `${svg(300, 200, `<path d="M40 90h110v60H40zM150 40h70v110h-70z" fill="#fff" ${L}/><path d="M165 56h40v34h-40zM60 50h22v40H60z" fill="#111"/><circle cx="70" cy="156" r="20" fill="#fff" ${L}/><circle cx="126" cy="156" r="20" fill="#fff" ${L}/><circle cx="190" cy="156" r="20" fill="#fff" ${L}/>`, at(0, 0))}${t(18, 222, tr, '#111', '#fff', 37)}${cnt('train', 18, 18)}`, a(tr))}
    ${panel(284, 478, 320, 322, [[52, 0], [270, 0], [320, 322], [0, 322]], '#ffd400', `${svg(320, 200, `<path d="M130 24h60M142 24v58L92 176q-6 16 12 16h112q18 0 12-16L178 82V24" fill="#fff" stroke="#111" stroke-width="8" stroke-linejoin="round"/><path d="M118 142h84l20 40q2 6-6 6H104q-8 0-6-6z" fill="#111"/>`, at(0, 0))}${t(36, 222, lab, '#111', '#ffd400', 33)}${cnt('lab', 196, 18)}`, a(lab))}
    ${panel(570, 478, 290, 322, [[0, 0], [290, 0], [240, 322], [50, 322]], '#111', `${svg(290, 200, `<circle cx="112" cy="110" r="32" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="7"><path d="M160 66q32 44 0 88M188 44q52 66 0 132M216 24q70 86 0 172"/></g>`, at(0, 0))}${t(54, 222, sp, '#fff', '#111', 32)}${cnt('speak', 34, 18)}`, a(sp))}
    ${panel(824, 478, 336, 322, [[52, 0], [336, 0], [336, 322], [0, 322]], rays('55%', '35%'), `${svg(400, 400, BOSS, at(92, 12, 200, 200))}${t(32, 222, bo, '#111', '#fff', 38)}${m ? `<span class="cnt" style="right:24px;top:18px">${m} to beat</span>` : ''}`, a(bo))}
    <div style="${at(44, 44)}display:flex;gap:12px;align-items:flex-start"><h1 style="font:400 56px/1 Bangers;background:#ffd400;border:5px solid #111;padding:10px 18px 2px;transform:rotate(-3deg)">BabalyNotes</h1></div>
    <span class="mins${full ? ' full' : ''}" style="${at(44, 140)}">${full ? '✓ ' : ''}今天 ${min} / ${DAILY} 分</span>
    <div style="${at(0, 0, 1180, 0)}">${pre.length ? `<button class="btn go pre" data-act="preview" style="${at(752, 104, 388, 156)}"><span class="zh">${z('課前預習')}</span><span>Preview · ${dayText(pre[0])}${paidToday() || recall('previewPaid', {})[pre[0].id] ? '' : ` · $${PREVIEW_PAY.dollars}`}</span>${pre.length > 1 ? `<i>${pre.length}</i>` : ''}</button>` : nextDay ? `<div class="prewait" style="${at(752, 104, 388, 156)}"><span class="zh">${z('課前預習')}</span><span>Next preview opens ${dateText(nextDay)}</span></div>` : ''}${Takes.list().length ? `<button class="btn go" data-act="gate" data-goal="score" style="${at(870, 30, 280)}box-shadow:none;font-size:22px">大人打分數 Score ${Takes.list().length}</button>` : ''}<button class="btn" data-act="who" style="${at(950, 392, 190)}box-shadow:none;font-size:24px">◀ Start</button></div></div>`;
  }

  function modal() {
    if (S.modal === 'result') {
      const n = nextStage(), max = S.items.length * 2, win = S.screen === 'boss';
      const miss = S.items.filter((x, i) => S.log[i] === false && x.kind !== 'say');
      const words = miss.map(x => x.kind === 'write' ? x.d.c : x.kind === 'train' ? x.d.w[x.d.w.length - 1].replace(/[。！？]/, '') : x.d.a);
      return `<div class="modal"><div class="card pop" role="dialog" aria-label="Result">${win ? svg(400, 400, BOSS, 'width:120px;height:120px;transform:rotate(160deg)') : ''}<p class="h">${kid().name}，${zh(win ? '你打敗大魔王了！' : '你好棒！')}</p><p class="p">${S.pts} / ${max} points</p>${words.length ? `<p class="p">Coming back in the boss stage</p><p class="zh" style="font-size:32px;line-height:1.3">${words.map(z).join('　')}</p>` : ''}<div class="btns">${btn('chain', `Next: ${n.en} ▶`, 'go')}${btn('home', 'Home')}</div></div></div>`;
    }
    if (S.modal === 'gate') return `<div class="modal"><div class="card pop" role="dialog" aria-label="Grown-ups only"><p class="h">Grown-ups only</p><p class="p">${S.sum[0]} × ${S.sum[1]} = ?</p><div class="btns">${S.sum[2].map(n => `<button class="btn" data-sum="${n}">${n}</button>`).join('')}</div>${btn('close', 'Cancel')}</div></div>`;
    if (S.modal === 'wipe') return `<div class="modal"><div class="card pop" role="dialog" aria-label="Reset"><p class="h">Clear ${KIDS[ONE].name}’s progress?</p><p class="p">This clears the game on this iPad and the parent report. It can't be undone.</p><div class="btns"><button class="btn" data-wipe="${ONE}">Clear it</button>${btn('close', 'Keep it', 'go')}</div></div></div>`;
    if (S.modal === 'score') return scoreCard();
    if (S.modal === 'previewed') { const n = toPreview()[0], later = opensNext(); return `<div class="modal"><div class="card pop" role="dialog" aria-label="Preview finished"><p class="h">${kid().name}，${zh('預習完成！')}</p>${S.bonus ? `<span class="cash big">+$${S.bonus}</span>` : ''}<p class="p">You are ready for ${dayText(S.pack)}. Listen for these words in class.${n && paidToday() ? ` Do the next preview tomorrow to earn $${PREVIEW_PAY.dollars} again.` : !n && later ? ` The next preview opens ${dateText(later)}.` : ''}</p><p class="zh" style="font-size:32px;line-height:1.4;white-space:normal">${cardsOf(S.pack).filter(x => x.kind === 'meet').slice(0, 5).map(x => `<span style="white-space:nowrap">${z(x.d.t)}</span>`).join('　')}</p><div class="btns">${btn('chain', `Next: ${STAGES[0].en} ▶`, 'go')}${n ? btn('preview', `Preview ${dayText(n)}`) : ''}${btn('close', 'Home')}</div></div></div>`; }
    if (S.modal === 'adult') return `<div class="modal"><div class="card pop" role="dialog" aria-label="Get a grown-up"><p class="h">${zh('去找大人來聽！')}</p><p class="p">Go get a grown-up to listen and give you points. No one free? Your recordings will wait here.</p><div class="btns">${btn('gate" data-goal="score', '我是大人 I’m a grown-up', 'go')}${btn('chain', `Next: ${nextStage('speak').en} ▶`)}${btn('close', 'Home')}</div></div></div>`;
    if (S.modal === 'scored') { const p = S.scored.reduce((a, b) => a + b, 0); return `<div class="modal"><div class="card pop" role="dialog" aria-label="Points"><p class="h">${KIDS[ONE].name}，${zh('你好棒！')}</p><p class="p">${p} / ${S.scored.length * 3} points</p><div class="btns">${btn('chain', `Next: ${nextStage('speak').en} ▶`, 'go')}${btn('close', 'Home')}</div></div></div>`; }
    if (S.modal === 'empty') { const s = stageOf(S.empty); return `<div class="modal"><div class="card pop" role="dialog" aria-label="All done"><p class="h">${zh('新題目全部完成了！')}</p><p class="p">You finished every new question in ${s.en}. Playing again repeats them and earns no money.</p><div class="btns">${btn('chain', `Next: ${nextStage(S.empty).en} ▶`, 'go')}${btn('lap', '再玩一次 Play again')}${btn('close', 'Home')}</div></div></div>`; }
    if (S.modal === 'voice') return `<div class="modal"><div class="card" role="dialog" aria-label="Voice"><p class="h">${zh('找不到中文聲音')}</p><p class="p">This device has no Mandarin voice, so the game stays silent instead of reading in Cantonese.</p><p class="p">Grown-ups: open Settings, then Accessibility, then Read &amp; Speak (or Spoken Content), then Voices, then Chinese. Download a Taiwan voice and open the game again.</p><div class="btns">${btn('close', 'OK', 'go')}</div></div></div>`;
    if (S.modal === 'clear') return `<div class="modal"><div class="card pop" role="dialog" aria-label="Boss"><p class="h">${zh('大魔王不在！')}</p><p class="p">No missed questions right now. The boss comes back when you miss one.</p><div class="btns">${btn('chain', `Next: ${nextStage('boss').en} ▶`, 'go')}${btn('close', 'Home')}</div></div></div>`;
    return `<div class="modal"><div class="card pop" role="dialog" aria-label="Boss"><p class="h">${zh('先去別關練習！')}</p><p class="p">The boss uses words from the other stages. Play one of them first.</p><div class="btns">${btn('close', 'OK', 'go')}</div></div></div>`;
  }

  const nextStage = (id = S.screen) => { const i = STAGES.findIndex(s => s.id === id); return STAGES[(i + 1) % STAGES.length]; };

  function render() {
    const play = S.screen !== 'who' && S.screen !== 'home';
    S.kind = play ? item().kind : '';
    stage.className = `B ${{ meet: 'read meet', line: 'read line', guess: 'read guess', name: 'write name' }[S.kind] || (play ? S.kind : S.screen)}`;
    stage.innerHTML = (S.screen === 'who' ? who() : S.screen === 'home' ? home() : scene() + top() + Q[S.kind](item().d)) + (S.modal ? modal() : '');
    Zh.mark(stage);
    if ((S.kind === 'write' || S.kind === 'name') && !S.modal) startPad();
    squeeze(); Report.draw();
  }
  // Shrink long Chinese text, one size per row, until every piece fits its box.
  function squeeze() {
    const wide = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; };
    // Answer choices grow as large as the row allows. Long ones go on two lines when that makes the row clearly bigger.
    for (const [box, part, gap, cap] of [['.opts:not(.mic)', '.opt', 14, 76], ['.cargo', '.opt', 0, 66], ['.track', '.car', 8, 44], ['.lab .ask', '.zh', 0, 34]]) {
      const el = $(box), k = stage.getBoundingClientRect().width / 1180;
      if (!el) continue;
      const parts = [...el.querySelectorAll(part)], choice = part === '.opt', long = choice ? parts.filter(e => e.querySelector('.o').dataset.n > 4) : [];
      const tall = e => [...e.children].reduce((h, c) => h + c.offsetHeight, 0) > e.clientHeight - 8;
      const bad = () => el.scrollWidth > el.clientWidth + (choice ? 1 : 14) || parts.some(e => wide(e) > e.clientWidth * k - gap * k || choice && tall(e));
      const best = two => { long.forEach(e => e.classList.toggle('wrap', two)); for (let f = cap; ; f--) { parts.forEach(e => { e.style.fontSize = f + 'px'; }); if (f <= 22 || !bad()) return f; } };
      const one = best(false);
      if (one < 52 && long.length && best(true) < one + 6) best(false);
    }
  }
  document.fonts?.addEventListener?.('loadingdone', () => squeeze());

  /* ---- writing pad ---- */
  function startPad() {
    const el = $('#pad'), size = el.clientWidth, it = item(), mine = it.kind === 'name', w = mine ? { c: [...it.d.n][S.nth] } : it.d;
    writer = HanziWriter.create(el, w.c, {
      width: size, height: size, padding: 26, charDataLoader: (c, yes, no) => { Strokes.get(c).then(yes, no); },
      onLoadCharDataError: () => { if (item() === it) { const p = $('.write .fb .m'); if (p) p.innerHTML = '需要網路才能寫這個字。<span class="en">Connect to Wi-Fi once to load this character. Tap Back to play another stage.</span>'; } }, showOutline: mine ? S.guide || S.done : !S.phase || S.done, showCharacter: S.done,
      strokeColor: '#111', drawingColor: '#111', drawingWidth: 26, outlineColor: '#d8d8d8', highlightColor: '#ffb400', strokeAnimationSpeed: 1.2, delayBetweenStrokes: 160,
    });
    const node = el.querySelector('svg'), g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    // The stage is scaled to fit the iPad, so map finger positions from the real on-screen box.
    node.getScreenCTM = () => { const r = node.getBoundingClientRect(), m = node.createSVGMatrix(); m.a = r.width / size; m.d = r.height / size; m.e = r.left; m.f = r.top; return m; };
    g.setAttribute('d', `M${size / 2} 0V${size}M0 ${size / 2}H${size}`); g.setAttribute('stroke', '#c9c9c9'); g.setAttribute('stroke-width', 2); g.setAttribute('stroke-dasharray', '12 10');
    node.prepend(g);
    if (!S.done) quiz();
  }
  function quiz() {
    const it = item();
    if (it.kind === 'name') return writer.quiz({
      leniency: 1.3, showHintAfterMisses: 2, onMistake: () => { if (++S.slip === 3) S.help = true; bad(); }, onCorrectStroke: () => beep([660]),
      onComplete: () => { good(); setTimeout(() => { if (item() !== it || S.done) return; S.slip = 0; if (S.nth < [...it.d.n].length - 1) { S.nth++; return render(); } S.done = true; S.log[S.i] = true; S.pts += S.help ? 1 : 2; retain('name', recall('name', 0) + 1); render(); teach(it); }, 650); },
    });
    writer.quiz({
      leniency: 1.3, showHintAfterMisses: 2,
      onMistake: () => { if (S.phase && ++S.slip === 3) seal(it, true); bad(); },
      onCorrectStroke: () => beep([660]),
      onComplete: () => {
        good();
        if (S.phase) { tell(it, S.slip < 3 ? 'From memory' : 'Needed help', S.slip < 3, 1); mark(it, S.slip < 3); }
        setTimeout(() => { if (item() !== it) return; if (S.phase) S.done = true; else S.phase = 1; render(); if (S.done) teach(it); }, 650);
      },
    });
  }

  /* ---- flow ---- */
  function stopClock() { clearInterval(clock); S.run = false; }
  function fresh() {
    const it = item();
    Object.assign(S, { gone: false, nth: 0, help: false, guide: !recall('name', 0), heard: false, guess: -1, paid: false, tries: 0, picked: [], take: null, kept: false, asking: false, live: false, done: false, right: false, phase: 0, slip: 0, placed: [], cues: [], left: TALK, run: false });
    if (it.kind === 'read' || it.kind === 'lab') S.opts = shuffle([it.d.a, ...it.d.o]);
    if (it.kind === 'train') do S.cars = shuffle(it.d.w); while (S.cars.join() === it.d.w.join());
    if (it.kind === 'train') { const read = zs(it.d.w); S.carz = S.cars.map(c => read[it.d.w.indexOf(c)]); }
    if (S.screen === 'boss' && it.kind === 'write') S.phase = 1;
  }
  function open(screen) {
    stopClock(); hush(); Mic.cancel(); S.modal = null;
    if (screen === 'home' || screen === 'who') { S.screen = screen; return render(); }
    let items;
    if (screen === 'boss') {
      const pool = shuffle(missed());
      if (!pool.length) { S.screen = 'home'; S.empty = 'boss'; S.modal = played().length ? 'clear' : 'locked'; return render(); }
      items = pool.slice(0, ROUND.boss - 1);
      const w = items.find(x => x.kind === 'read') || items.find(x => x.kind === 'write');
      if (w) items.push({ kind: 'say', d: w.kind === 'read' ? w.d.a : w.d.p, id: 'say' });
    } else {
      items = choose(screen, ROUND[screen]);
      if (!items.length) { S.screen = 'home'; S.empty = screen; S.modal = 'empty'; return render(); }
      if (screen === 'write' && KIDS[ONE].me) items.unshift({ kind: 'name', d: KIDS[ONE].me, id: 'name' });
    }
    Object.assign(S, { screen, items, i: 0, pts: 0, log: [] }); fresh(); render(); say(spoken(item()));
  }
  function startPreview() {
    const p = toPreview()[0]; if (!p) return open('home');
    stopClock(); hush(); Mic.cancel(); S.modal = null;
    const items = cardsOf(p), i = Math.min((seenPre[p.id] || {}).i || 0, items.length - 1);
    Object.assign(S, { screen: 'preview', pack: p, items, i, pts: 0, log: items.slice(0, i).map(() => true), bonus: 0 }); fresh(); render(); present(item());
  }
  // Read a preview card aloud. Next is offered when the reading ends, or after about the same time when the device cannot speak.
  function present(it) {
    if (it.kind === 'guess') return say(spoken(it));
    const t0 = Date.now(), text = spoken(it), done = () => { if (item() !== it || S.heard) return; const w = 4000 - (Date.now() - t0); if (w > 0) return void setTimeout(done, w); S.heard = true; render(); };
    setTimeout(done, 3000 + text.length * 450); say(text, done);
  }
  function endPreview() {
    const p = S.pack; seenPre[p.id] = { i: 0, done: Date.now() }; retain('preview', seenPre); S.bonus = payPreview(p); S.empty = 'boss';
    try { KA.progress({ where: 'Preview', pct: 100, detail: `Class ${dayText(p)}: preview finished` }); } catch (e) {}
    S.screen = 'home'; S.modal = 'previewed'; good(); render();
  }
  function settle(ok) { S.done = true; S.right = ok; if (ok) good(); else bad(); }
  function hitBoss() { if (S.screen === 'boss') { const f = $('#face'); if (f) f.classList.add('hit'); } }
  function pick(o) {
    if (S.done || S.picked.includes(o)) return;
    const it = item(), ok = o === it.d.a; S.picked.push(o); S.tries++;
    tell(it, it.kind === 'read' ? o : ok ? 'Right guess' : 'Wrong guess', ok, S.tries);
    if (it.kind === 'lab') { settle(ok); mark(it, ok); render(); return teach(it); }
    if (ok || S.tries === 2) { settle(ok); mark(it, ok && S.tries === 1); } else bad();
    render();
    if (S.done) { hitBoss(); teach(it); } else $('.opt.no').classList.add('shake');
  }
  function place(i) {
    if (S.done || S.placed.includes(i)) return;
    const it = item(), W = it.d.w; S.placed.push(i); beep([440]);
    if (S.placed.length === W.length) {
      const ok = S.placed.every((c, k) => S.cars[c] === W[k]); S.tries++; tell(it, ok ? 'Right order' : 'Wrong order', ok, S.tries);
      if (ok || S.tries === 2) { settle(ok); mark(it, ok && S.tries === 1); S.placed = W.map(w => S.cars.indexOf(w)); render(); if (ok) teachTrain(it); else teach(it); return; }
      bad(); render(); $('.track').classList.add('shake'); S.lock = setTimeout(() => { if (item() === it && !S.done) { S.placed = []; render(); } }, 700); return;
    }
    render();
  }
  // What is read aloud when a question appears, and again by Listen. It must never give the answer away: the gap stays a gap,
  // and the train's words are read in the mixed order on screen.
  // The explanation, read once the question is finished. Never after a first miss: that would give away the second try.
  const explain = it => ({
    read: () => [[`${it.d.s.replace('▢', it.d.a)} ${it.d.a}的意思是：${it.d.w}`]],
    write: () => [[it.d.p], [it.d.e, 'en-US']], name: () => [[it.d.n]],
    train: () => [[(S.right ? '' : '正確的句子是：') + it.d.w.join('')]],
    lab: () => [[S.phase ? it.d.w : (S.right ? '你猜對了！' : `原來是「${it.d.a}」。`) + '為什麼？大聲說說看！']],
  })[it.kind]();
  const spoken = it => ({ meet: () => it.d.w ? `${it.d.t}。${it.d.w}${it.d.t}。` : `${it.d.t}。${it.d.t}的${it.d.c}。${it.d.t}。`, line: () => `${it.d.w.join('')}${it.d.w.join('')}`, guess: () => it.d.q + it.d.o.map(o => o[0]).join('，') + '。', read: () => it.d.s.replace('▢', '，什麼，'), write: () => it.d.p, name: () => '寫自己的名字。' + it.d.n + '。', train: () => '把車廂排成一句話。' + S.cars.map(w => w.replace(/[，。！？、；：]+$/, '')).join('，'), lab: () => it.d.q.join(''), say: () => '用這個詞說一句話：' + it.d, speak: () => it.d.t + '。' + it.d.c.map(c => c[0]).join('') })[it.kind]();
  const acts = {
    home: () => open('home'), who: () => open('who'), chain: () => open(nextStage(S.modal === 'result' ? S.screen : S.empty).id), lap: () => { again(S.empty); open(S.empty); },
    close: () => { S.modal = null; render(); },
    gate: d => { if (d) S.goal = d.goal; const a = 112 + Math.floor(Math.random() * 700), b = 12 + Math.floor(Math.random() * 80), p = a * b; S.sum = [a, b, shuffle([p, p + 10, p - 100, p + 90])]; S.modal = 'gate'; render(); },
    hear: () => { S.toldVoice = false; say(spoken(item())); },
    voice: () => { if (noMandarin()) { S.modal = 'voice'; render(); } else KAVoice.picker(); },
    why: () => { S.phase = 1; say(explain(item())); render(); },
    preview: () => startPreview(),
    next: () => {
      hush(); Mic.quiet();
      if (S.screen === 'preview') { S.log[S.i] = true; if (S.i === S.items.length - 1) return endPreview(); S.i++; seenPre[S.pack.id] = { i: S.i }; retain('preview', seenPre); fresh(); render(); return present(item()); }
      if (S.screen === 'speak' && S.i === S.items.length - 1) { S.screen = 'home'; S.empty = 'speak'; S.modal = 'adult'; } else if (S.i < S.items.length - 1) { S.i++; fresh(); render(); return say(spoken(item())); } else S.modal = 'result'; render(); },
    demo: () => { if (S.done) return; const it = item(); if (it.kind === 'name') S.help = true; else if (S.phase) { S.slip = 9; seal(it, true); } writer.cancelQuiz(); writer.animateCharacter({ onComplete: () => setTimeout(() => { if (item() === it && !S.done) { writer.hideCharacter(); quiz(); } }, 500) }); },
    again: () => { if (S.done) return; S.nth = 0; S.phase = S.screen === 'boss' ? 1 : 0; render(); },
    talk: async () => {
      if (S.asking || S.run) return;
      const it = item(); hush(); stopClock(); Mic.quiet(); Object.assign(S, { asking: true, left: TALK, done: false }); render();
      const live = await Mic.start(); if (live === null || item() !== it) return;
      Object.assign(S, { asking: false, live, run: true }); render();
      clock = setInterval(() => { S.left--; const c = $('#clock'); if (c) c.textContent = S.left; if (S.left <= 0) acts.stop(); }, 1000);
    },
    stop: async () => {
      if (!S.run) return; stopClock(); const it = item(), a = await Mic.stop(); if (item() !== it) return;
      const t = { id: it.kind === 'say' ? 'say:' + it.d : it.id, t: Date.now(), ...(it.kind === 'say' ? { word: it.d } : {}), ...(a || {}) };
      S.take = a ? t : null; S.done = true; Takes.save(t);
      if (!S.kept) { S.kept = true; if (it.kind === 'say') { S.log[S.i] = true; S.pts += 2; } else { put(it, 0); S.log[S.i] = true; } }
      good(); render();
    },
    play: () => { if (S.take) Mic.play(S.take); },
    hearTake: () => Mic.play(Takes.list()[0]),
  };
  stage.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.act) acts[d.act](d);
    else if (d.sum) { if (+d.sum === S.sum[0] * S.sum[1]) { S.modal = S.goal === 'report' ? null : S.goal === 'score' ? 'score' : 'wipe'; S.scored = []; S.empty = 'speak'; render(); if (S.goal === 'report') Report.open(); } else { bad(); acts.gate(); } }
    else if (d.wipe) { save[d.wipe] = {}; store(); laps = {}; seenPre = {}; retain('preview', seenPre); try { localStorage.removeItem(LAPS); } catch (e) {} Report.reset(d.wipe); Takes.clear(); S.modal = null; render(); }
    else if (d.kid) { S.kid = d.kid; open('home'); }
    else if (d.stage) open(d.stage);
    else if (d.guess) { if (S.done) return; S.guess = +d.guess; S.done = true; good(); render(); }
    else if (d.pick) pick(d.pick);
    else if (d.car) place(+d.car);
    else if (d.back) { if (!S.done && S.placed.length < item().d.w.length) { S.placed.splice(+d.back, 1); render(); } }
    else if (d.cue) { const i = +d.cue; S.cues = S.cues.includes(i) ? S.cues.filter(x => x !== i) : [...S.cues, i]; beep([660]); render(); }
    else if (d.star) {
      const t = Takes.list()[0], n = +d.star; if (!t || S.modal !== 'score') return;
      Mic.quiet(); S.scored.push(n); Report.add(ONE, t.word ? 'say' : t.id, n, !!t.word);
      try { KA.progress({ where: 'Feelings Radio', pct: Math.round(n / 3 * 100), detail: `${t.word ? 'Boss sentence' : `Talk ${bank(ONE, 'speak').findIndex(x => x.id === t.id) + 1}`}: ${n} of 3 points` }); } catch (e) {}
      Takes.drop(t.id); good(); if (!Takes.list().length) S.modal = 'scored'; render();
    }
    else if (d.said) { S.log[S.i] = false; S.modal = 'result'; render(); }
  });
  function fit() { const s = Math.min(innerWidth / 1180, innerHeight / 820); stage.style.transform = `translate(${(innerWidth - 1180 * s) / 2}px,${(innerHeight - 820 * s) / 2}px) scale(${s})`; }
  addEventListener('resize', fit); fit();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; hush(); if (S.run) acts.stop(); });
  Report.extra = () => { const m = minutes(), n = PACKS.filter(p => (seenPre[p.id] || {}).done).length; return `${m} of ${DAILY} minutes today.${PACKS.length ? ` Previews finished: ${n} of ${PACKS.length}.` : ''}`; };
  Report.bank = bank; Report.start(save, seen => { // progress saved on another device or link
    let add = 0; for (const id in seen) if (!save[ONE][id]) { save[ONE][id] = seen[id]; add++; }
    if (add) { store(); if (S.screen === 'who' || S.screen === 'home') render(); }
  }); render();
  Takes.load().then(() => { if (S.screen === 'home') render(); });
  if (location.hash === '#report' && Report.small()) Report.open();
  window.__test = { say, spoken, Takes, S, open, render, item, save: () => save, bank, toPreview, waiting };
}
