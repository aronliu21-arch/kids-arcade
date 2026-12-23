// 動物家園 play layer (v1.5): picture toolbar, needs bubbles, feed / shower / sleep,
// ball, dance party and hide-and-seek, plus (v1.5) moods you can see (round belly, mud,
// sleepy droop), heart bars, home love levels with decorations, petting, tickles,
// a special trick for every species and friends visiting from other homes. Loaded after workshop.js and replaces its
// text-button home menu. New lines are spoken with the shared Dino World voice (KAVoice).
(() => {
  const ART = name => 'home-items/' + name;
  // Felt art from Gemini goes in home-items/<id>.png; until then the .svg placeholder shows.
  function itemImage(id) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    const cached = preloaded.get(ART(id + '.png')); img.src = cached?.complete && cached.naturalWidth ? cached.src : ART(id + '.png');
    img.onerror = () => { img.onerror = null; img.src = ART(id + '.svg'); };
    return img;
  }

  const ITEMS = [
    { id: 'food', label: '吃東西', drag: true },
    { id: 'shower', label: '洗澡', drag: true },
    { id: 'bed', label: '睡覺', drag: true },
    { id: 'pet', label: '摸摸', drag: true },
    { id: 'ball', label: '丟球' },
    { id: 'trick', label: '特技' },
    { id: 'music', label: '跳舞' },
    { id: 'hide', label: '躲貓貓' },
    { id: 'visit', label: '朋友來玩' },
    { id: 'house', label: '搬家' }
  ];
  // Warm both tool pages and landmark artwork before the first home visit.
  const preloaded = new Map();
  function warm(src, fallback) { const im = new Image(); if (fallback) im.onerror = () => { im.onerror = null; im.src = fallback; }; im.src = src; preloaded.set(src, im); }
  for (const id of [...ITEMS.map(x => x.id), 'story', 'brick', 'acorn', 'bamboo', 'grass', 'beetle', 'leaf', 'watermelon']) warm(ART(id + '.png'), ART(id + '.svg'));
  for (const id of ['forest','grassland','mountain']) warm(id + '.jpg');
  const NEEDS = {
    food: name => name + '肚子餓了！拿東西給牠吃。',
    shower: name => name + '身上髒髒的，幫牠洗澡！',
    bed: name => name + '好睏喔，帶牠去睡覺。',
    ball: name => name + '想玩球！丟球給牠。'
  };
  const WANT = { food: '吃東西', shower: '洗澡', bed: '睡覺', ball: '玩球' };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = list => list[Math.floor(Math.random() * list.length)];
  let lastLine = '';
  let play = freshPlay();
  function freshPlay() {
    return { needs: new Map(), needTimer: 0, ball: null, dance: null, hide: null, sleepTimers: new Map(), timers: [], snore: new Map(), visit: null, taps: null, tick: 0, busy: new Set() };
  }
  function later(fn, ms) { const id = setTimeout(fn, ms); play.timers.push(id); return id; }

  // ---------- voice + sound ----------
  function say(text, opts) {
    lastLine = text;
    try { voice.pause(); } catch (e) {}
    if (window.KAVoice) KAVoice.say(text, opts);
  }
  function line(title, text) {
    step.textContent = title;
    hint.textContent = text;
    say(text);
  }
  document.querySelector('#listen').addEventListener('click', event => {
    if (mode !== 'homes' || !lastLine) return;
    event.stopImmediatePropagation();
    say(lastLine);
  }, true);
  // Recorded story / workshop clips and the shared voice must never talk over each other.
  // game.js owns speech cancellation and the narration gate for all modes.

  let ctx;
  function audio() {
    try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
    return ctx;
  }
  function tone(freq, start, dur, type = 'sine', vol = .16, slideTo) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  function noise(start, dur, freq = 1200, vol = .2, q = 1) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + start;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  const sfx = {
    pop: () => tone(520, 0, .12, 'sine', .18, 900),
    boing: () => tone(220, 0, .35, 'triangle', .2, 520),
    munch: () => { for (let i = 0; i < 3; i++) noise(i * .22, .1, 900, .35, 2); },
    splash: () => { noise(0, 1.4, 2600, .12, .6); for (let i = 0; i < 6; i++) tone(700 + Math.random() * 600, .1 + i * .18, .12, 'sine', .07, 1500); },
    shake: () => noise(0, .5, 1800, .14, 1),
    kick: () => { tone(120, 0, .15, 'sine', .35, 60); noise(0, .06, 3000, .15); },
    tada: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .14)),
    rustle: () => noise(0, .45, 3500, .12, .8),
    lullaby: () => [659, 587, 523, 587, 659, 659, 659].forEach((f, i) => tone(f, i * .42, .5, 'sine', .08)),
    yawn: () => tone(330, 0, .8, 'sine', .12, 180),
    count: n => tone(440 + n * 110, 0, .25, 'triangle', .15),
    purr: () => { for (let k = 0; k < 6; k++) tone(70 + (k % 2) * 8, k * .09, .1, 'sawtooth', .05); },
    giggle: () => [880, 990, 880, 1050, 940].forEach((f, k) => tone(f, k * .09, .08, 'sine', .12, f * 1.2)),
    sneeze: () => { tone(600, 0, .25, 'sine', .1, 900); noise(.28, .3, 2200, .35, .7); },
    spit: () => { noise(0, .12, 1500, .3, 2); tone(300, 0, .12, 'square', .05, 150); },
    burp: () => tone(110, 0, .35, 'sawtooth', .12, 80),
    rumble: () => { tone(90, 0, .45, 'sawtooth', .07, 70); tone(75, .3, .4, 'sawtooth', .06, 60); },
    snore: () => { noise(0, .7, 400, .1, .8); tone(95, 0, .7, 'sine', .05, 80); },
    whoosh: () => noise(0, .45, 900, .18, .5),
    thud: () => tone(140, 0, .2, 'sine', .3, 60),
    dig: () => { for (let k = 0; k < 4; k++) noise(k * .16, .1, 700, .25, 1.5); },
    knock: () => [0, .22, .44].forEach(t => { tone(180, t, .08, 'square', .12, 120); noise(t, .05, 900, .2, 2); }),
    levelUp: () => [523, 659, 784, 1047, 1319].forEach((f, k) => { tone(f, k * .12, .5, 'triangle', .14); tone(f / 2, k * .12, .5, 'sine', .08); })
  };

  // ---------- helpers ----------
  const located = () => saved.animals.map((_, i) => i).filter(i => saved.animals[i].habitat === habitat);
  const nameOf = i => animalName(saved.animals[i], i);
  const toyAt = i => resident(i);
  function pos(i) {
    const toy = toyAt(i);
    return toy ? { x: parseFloat(toy.style.left), y: parseFloat(toy.style.top) } : { x: 50, y: 60 };
  }
  function burst(i, kind, count = 6) {
    const toy = toyAt(i); if (!toy) return;
    for (let n = 0; n < count; n++) {
      const bit = document.createElement('span');
      bit.className = 'hp-fx hp-' + kind;
      bit.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      bit.style.setProperty('--d', (n * 90) + 'ms');
      bit.style.left = (20 + Math.random() * 60) + '%';
      toy.append(bit);
      bit.addEventListener('animationend', () => bit.remove(), { once: true });
      later(() => bit.remove(), 2600);
    }
  }
  function wiggle(i, frames, duration) {
    if (reduced || !toyAt(i)) return;
    const a = toyAt(i).animate(frames, { duration, easing: 'ease-in-out' });
    careMotion.push(a);
    return a;
  }
  const hop = h => [0, -h, 0, -h * .6, 0].map(o => ({ translate: '0 ' + o + 'px' }));
  const shakeNo = [{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '-7deg' }, { rotate: '0deg' }];
  function animalNoise(i) { try { playAnimalSound(saved.animals[i].species); } catch (e) {} }

  // ---------- v1.5 real feelings: faces that change and the animal's own voice ----------
  // Each animal gets a mouth, brows, blush and a tear inside its head. feel() swaps the face for a
  // moment (happy, laugh, yum, love, surprise, sad, sleepy, yuck) and plays the species' own
  // recorded call, pitched and repeated to match the feeling.
  function addFace(toy) {
    const head = toy?.querySelector('.head');
    if (!head || head.querySelector('.hp-mouth')) return;
    ['hp-brows', 'hp-blush', 'hp-mouth', 'hp-tear'].forEach(c => { const s = document.createElement('span'); s.className = c; head.append(s); });
  }
  const callBuffers = {};
  function loadCall(species) {
    const c = audio(); if (!c) return Promise.resolve(null);
    const clip = (typeof animalClips !== 'undefined' ? animalClips : ['fox', 'rabbit', 'beaver'])[species];
    if (!clip) return Promise.resolve(null);
    callBuffers[clip] ??= fetch('animal-sounds/' + clip + '.wav').then(r => r.arrayBuffer())
      .then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).catch(() => null);
    return callBuffers[clip];
  }
  // rate = pitch/speed, times = repeats, gap = seconds between repeats, len = seconds of the clip used
  const VOICE = {
    happy: { rate: 1.25, times: 1, gap: 0, len: .8, vol: .9 },
    laugh: { rate: 1.6, times: 4, gap: .17, len: .22, vol: .8 },
    yum: { rate: 1.12, times: 2, gap: .3, len: .3, vol: .8 },
    love: { rate: 1.05, times: 2, gap: .55, len: .6, vol: .6 },
    surprise: { rate: 1.75, times: 1, gap: 0, len: .35, vol: 1 },
    sad: { rate: .68, times: 1, gap: 0, len: 1.2, vol: .6 },
    sleepy: { rate: .55, times: 1, gap: 0, len: 1.1, vol: .4 },
    yuck: { rate: .85, times: 2, gap: .2, len: .2, vol: .8 }
  };
  function speakFeel(i, feeling) {
    const v = VOICE[feeling]; if (!v) return;
    loadCall(saved.animals[i]?.species).then(buf => {
      const c = audio(); if (!buf || !c) { animalNoise(i); return; }
      for (let k = 0; k < v.times; k++) {
        const src = c.createBufferSource(); src.buffer = buf;
        src.playbackRate.value = v.rate * (1 + (k % 2) * .06);
        const g = c.createGain(); const t = c.currentTime + .02 + k * (v.gap + v.len / v.rate);
        g.gain.setValueAtTime(v.vol, t); g.gain.linearRampToValueAtTime(0, t + v.len / v.rate + .05);
        src.connect(g).connect(c.destination);
        src.start(t, 0, v.len);
      }
    });
  }
  function feel(i, feeling, ms = 1800, quiet) {
    const toy = toyAt(i); if (!toy) return;
    addFace(toy);
    clearTimeout(toy._feelT);
    toy.dataset.feel = feeling;
    if (!quiet) speakFeel(i, feeling);
    toy._feelT = setTimeout(() => { if (toy.dataset.feel === feeling) delete toy.dataset.feel; }, ms);
  }
  function feelEl(el, feeling, ms = 1800) {
    if (!el) return; addFace(el); clearTimeout(el._feelT); el.dataset.feel = feeling;
    el._feelT = setTimeout(() => { delete el.dataset.feel; }, ms);
  }

  // ---------- v1.5 moods you can see ----------
  // Each animal keeps four moods (0–100). They drop slowly over real time, a need bubble pushes
  // one down, and caring pushes it back up. Low moods show on the animal: hungry tummy rumble,
  // mud spots, a sleepy droop. Happy moods add up to the home's love level.
  const STAT_OF = { food: 'food', shower: 'clean', bed: 'sleep', ball: 'fun' };
  function mood(i) {
    const a = saved.animals[i];
    if (!a.mood) a.mood = { food: 70, clean: 72, sleep: 75, fun: 65 };
    return a.mood;
  }
  function bump(i, stat, n) { const m = mood(i); m[stat] = Math.max(0, Math.min(100, m[stat] + n)); }
  function joy(i) { const m = mood(i); return (m.food + m.clean + m.sleep + m.fun) / 4; }
  function decay() {
    const now = Date.now();
    const mins = Math.min(240, (now - (saved.moodAt || now)) / 60000);
    saved.moodAt = now;
    if (mins < .2) return;
    saved.animals.forEach((_, i) => {
      const m = mood(i);
      m.food = Math.max(15, m.food - mins * 2);
      m.clean = Math.max(15, m.clean - mins * 1.2);
      m.sleep = Math.max(20, m.sleep - mins);
      m.fun = Math.max(15, m.fun - mins * 1.6);
    });
  }
  function paintMood(i) {
    const toy = toyAt(i); if (!toy) return;
    addFace(toy);
    const m = mood(i);
    const need = play.needs.get(i);
    const sleeping = play.sleepTimers.has(i);
    toy.classList.toggle('hp-full', m.food > 88);
    toy.classList.toggle('hp-hungry', need === 'food' && !sleeping);
    toy.classList.toggle('hp-tired', (need === 'bed' || m.sleep < 30) && !sleeping);
    toy.classList.toggle('hp-bouncy', need === 'ball' && !sleeping);
    let mud = toy.querySelector('.hp-mud');
    const dirt = Math.max(0, Math.min(1, (45 - m.clean) / 25));
    if (dirt > 0) {
      if (!mud) { mud = document.createElement('span'); mud.className = 'hp-mud'; toy.append(mud); }
      mud.style.opacity = (.35 + dirt * .65).toFixed(2);
    } else mud?.remove();
  }
  const paintAll = () => located().forEach(paintMood);
  // A row of five hearts that fills up, shown for a moment after caring, so Milo sees the effect.
  function showHearts(i, before) {
    const toy = toyAt(i); if (!toy) return;
    toy.querySelector('.hp-hearts')?.remove();
    const bar = document.createElement('span');
    bar.className = 'hp-hearts';
    const now = Math.round(joy(i) / 20), was = before == null ? now : Math.round(before / 20);
    for (let k = 0; k < 5; k++) {
      const h = document.createElement('i');
      if (k < now) h.className = 'on' + (k >= was ? ' new' : '');
      bar.append(h);
    }
    toy.append(bar);
    later(() => bar.remove(), 2800);
  }
  function cared(i, stat, n, love = 1) {
    const before = joy(i);
    bump(i, stat, n);
    paintMood(i);
    showHearts(i, before);
    addLove(love);
  }

  // ---------- v1.5 home love levels ----------
  // Caring and playing fill the home's heart. Each level adds something pretty to that home for good.
  const LOVE_AT = [6, 16, 30, 50, 75];
  const LOVE_LINE = [
    '家園長出小花了！',
    '蝴蝶飛來玩了！',
    '掛上彩色小旗子了！',
    '天上出現彩虹了！',
    '螢火蟲亮晶晶，家園最漂亮了！'
  ];
  const loveOf = h => (saved.homeLove || {})[h] || 0;
  const levelOf = h => LOVE_AT.filter(t => loveOf(h) >= t).length;
  function addLove(n) {
    if (mode !== 'homes' || !n) return;
    saved.homeLove ??= {};
    const before = levelOf(habitat);
    saved.homeLove[habitat] = loveOf(habitat) + n;
    const after = levelOf(habitat);
    save();
    paintLove(after > before);
    if (after > before) levelUp(after);
  }
  function paintLove(pulse) {
    let meter = board.querySelector('.hp-love');
    if (!meter) {
      meter = document.createElement('div');
      meter.className = 'hp-love';
      meter.setAttribute('aria-hidden', 'true');
      meter.innerHTML = '<span class="hp-love-heart"><b></b></span><span class="hp-love-dots"></span>';
      board.append(meter);
    }
    const level = levelOf(habitat), p = loveOf(habitat);
    const lo = LOVE_AT[level - 1] || 0, hi = LOVE_AT[level];
    const fill = hi ? (p - lo) / (hi - lo) : 1;
    meter.querySelector('b').style.height = Math.round(fill * 100) + '%';
    meter.querySelector('.hp-love-dots').innerHTML = LOVE_AT.map((_, k) => '<i class="' + (k < level ? 'on' : '') + '"></i>').join('');
    if (pulse && !reduced) meter.animate([{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], { duration: 700 });
    else if (!reduced) meter.querySelector('.hp-love-heart').animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 350 });
    paintDeco(level);
  }
  function paintDeco(level, fresh) {
    let deco = board.querySelector('.hp-deco');
    if (!deco) {
      deco = document.createElement('div');
      deco.className = 'hp-deco';
      deco.setAttribute('aria-hidden', 'true');
      board.insertBefore(deco, residents);
    }
    if (Number(deco.dataset.level || 0) === level) return;
    deco.dataset.level = level;
    deco.replaceChildren();
    const add = (cls, css, text = '') => {
      const el = document.createElement('span');
      el.className = 'hp-d ' + cls;
      Object.entries(css).forEach(([k, v]) => (k.startsWith('--') ? el.style.setProperty(k, v) : (el.style[k] = v)));
      if (text.endsWith('.png')) el.append(pic('home-items/' + text, '')); else el.textContent = text;
      deco.append(el);
      if (fresh && !reduced) el.animate([{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1.2 }, { scale: 1 }], { duration: 900, delay: Math.random() * 500, fill: 'backwards' });
      return el;
    };
    if (level >= 4) add('hp-rainbow', {});
    if (level >= 3) for (let k = 0; k < 11; k++) add('hp-flag', { left: (4 + k * 9) + '%', '--c': ['#e8475f', '#f5a623', '#ffd43b', '#5cb85c', '#4a90d9', '#946bad'][k % 6], '--t': (Math.sin(k / 10 * Math.PI) * 4) + '%' });
    if (level >= 1) [6, 19, 33, 52, 67, 81, 94].forEach((x, k) => add('hp-flower', { left: x + '%', animationDelay: k * -.4 + 's' }, ['deco-daisy.png', 'deco-tulip.png'][k % 2]));
    if (level >= 2) [0, 1, 2].forEach(k => add('hp-fly hp-fly' + k, {}, ['deco-fly1.png', 'deco-fly2.png'][k % 2]));
    if (level >= 5) for (let k = 0; k < 6; k++) add('hp-firefly', { left: (8 + Math.random() * 84) + '%', top: (25 + Math.random() * 55) + '%', animationDelay: (Math.random() * -3) + 's' }, 'deco-firefly.png');
  }
  function levelUp(level) {
    paintDeco(level, true);
    sfx.levelUp();
    const big = document.createElement('div');
    big.className = 'hp-levelup';
    big.innerHTML = '<span>♥</span>';
    board.append(big);
    later(() => big.remove(), 2400);
    located().forEach((i, n) => { later(() => { wiggle(i, hop(34), 700); burst(i, 'heart', 4); feel(i, 'laugh', 2200, n > 0); }, n * 120); });
    later(() => line('家園變漂亮了！', LOVE_LINE[level - 1] + '動物朋友好開心，送你三塊積木！'), 900);
    later(() => rewardBricks(3), 1800);
  }

  // ---------- v1.5 special tricks (one per species) ----------
  // Keyed by the chapter's style so new species from Story 2 and 3 can add their own entry.
  const TRICKS = {
    'fox-look': { snack: 'home-items/food.png', snackName: '水果', play: foxPounce,
      fact: '小狐狸聽到草地下面有小聲音，就高高跳起來，撲！這叫做狐狸撲跳。' },
    'rabbit-look': { snack: 'story-art/carrot.png', snackName: '胡蘿蔔', play: rabbitDig,
      fact: '小兔子很會挖洞！牠挖了一條地道，從另一邊跑出來囉！' },
    'beaver-look': { snack: 'story-items/twig.png', snackName: '嫩樹枝', play: beaverDam,
      fact: '河狸把木頭一根一根疊起來，蓋成小水壩。蓋好了，用尾巴啪一聲！' },
    'squirrel-look': { snack: 'home-items/acorn.svg', snackName: '橡果', play: squirrelStash,
      fact: '松鼠把橡果埋進土裡藏起來。冬天到了，牠記得在哪裡，再挖出來吃！' },
    'panda-look': { snack: 'home-items/bamboo.svg', snackName: '竹子', play: pandaRoll,
      fact: '熊貓圓滾滾的，最喜歡在地上翻跟斗，咕嚕咕嚕滾一圈！' },
    'goat-look': { snack: 'home-items/grass.svg', snackName: '青草', play: goatClimb,
      fact: '山羊一步一步跳上高高的石頭，站在最上面也不會滑倒！' },
    'owl-look': { snack: 'home-items/beetle.svg', snackName: '小甲蟲', play: owlTurn,
      fact: '貓頭鷹的頭可以轉好大一圈，不用轉身體，就能看到後面！' },
    'giraffe-look': { snack: 'home-items/leaf.svg', snackName: '嫩葉', play: giraffeReach,
      fact: '長頸鹿伸長脖子，吃到最高的樹葉，別人都搆不到！' },
    'elephant-look': { snack: 'home-items/watermelon.svg', snackName: '西瓜', play: elephantSpray,
      fact: '大象用長鼻子吸水，再噗——噴出來洗澡，好涼快！' }
  };
  const kindOf = i => TRICKS[story.chapters[saved.animals[i].species]?.style] || { snack: 'home-items/food.png', snackName: '點心', play: spinTrick, fact: '轉圈圈！' };
  function fxText(i, text, cls, dx = 0, dy = 0) {
    const toy = toyAt(i); if (!toy) return;
    const el = document.createElement('span');
    el.className = 'hp-pop ' + (cls || '');
    el.textContent = text;
    el.style.setProperty('--dx', dx + 'px');
    el.style.setProperty('--dy', dy + 'px');
    toy.append(el);
    later(() => el.remove(), 1800);
    return el;
  }
  function pic(src, cls) {
    const img = document.createElement('img');
    img.alt = ''; img.draggable = false; img.className = cls;
    // Felt-art PNG first for the six snacks; the drawn SVG stays as fallback.
    if (/home-items\/(acorn|bamboo|grass|beetle|leaf|watermelon)\.svg$/.test(src)) {
      img.onerror = () => { img.onerror = null; img.src = src; };
      img.src = src.replace(/\.svg$/, '.png');
    } else img.src = src;
    return img;
  }
  function onBoard(cls, x, y, text) {
    const el = document.createElement('span');
    el.className = 'hp-onboard ' + cls;
    el.style.left = x + '%'; el.style.top = y + '%';
    if (text) el.textContent = text;
    board.append(el);
    play.timers.push(setTimeout(() => el.remove(), 4200));
    return el;
  }
  function foxPounce(i, done) {
    const p = pos(i);
    const dir = p.x > 60 ? -1 : 1;
    const leaf = onBoard('hp-target', p.x + dir * 16, p.y);
    leaf.append(pic('story-items/leaf.png', ''));
    sfx.rustle();
    wiggle(i, [{ scale: '1 1' }, { scale: '1.15 .8' }, { scale: '1.15 .8' }], 600);
    later(() => {
      sfx.whoosh();
      const toy = toyAt(i);
      toy.style.left = (p.x + dir * 16) + '%';
      if (!reduced) toy.animate([{ left: p.x + '%', translate: '0 0', rotate: '0deg' }, { translate: '0 -130px', rotate: (dir * -25) + 'deg', offset: .45 }, { left: (p.x + dir * 16) + '%', translate: '0 0', rotate: (dir * 20) + 'deg' }], { duration: 900, easing: 'ease-in-out' });
    }, 650);
    later(() => { sfx.thud(); leaf.remove(); burst(i, 'leaf', 8); fxText(i, '撲！', 'hp-big'); done(); }, 1550);
  }
  function rabbitDig(i, done) {
    const p = pos(i);
    const toy = toyAt(i);
    onBoard('hp-hole', p.x, p.y);
    sfx.dig();
    wiggle(i, [{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '-10deg' }, { rotate: '0deg' }], 700);
    burst(i, 'dirt', 8);
    later(() => { if (!reduced) toy.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 50%', opacity: 0 }], { duration: 450, fill: 'forwards' }); }, 750);
    const nx = p.x > 50 ? 15 + Math.random() * 20 : 65 + Math.random() * 20;
    const ny = 60 + Math.random() * 25;
    later(() => {
      toy.getAnimations().forEach(a => a.cancel());
      toy.style.left = nx + '%'; toy.style.top = ny + '%';
      onBoard('hp-hole', nx, ny);
      sfx.pop(); sfx.boing();
      if (!reduced) toy.animate([{ translate: '0 50%', opacity: 0 }, { translate: '0 -40px', opacity: 1, offset: .6 }, { translate: '0 0', opacity: 1 }], { duration: 650 });
      const c = pic('story-art/carrot.png', 'hp-snack'); toy.append(c); later(() => c.remove(), 1400);
      done();
    }, 1900);
  }
  function beaverDam(i, done) {
    const p = pos(i);
    const dx = p.x > 60 ? -11 : 11;
    for (let k = 0; k < 3; k++) {
      later(() => {
        const log = onBoard('hp-log', p.x + dx, p.y - k * 4.5);
        log.style.setProperty('--r', (k % 2 ? 6 : -6) + 'deg');
        sfx.thud();
        wiggle(i, hop(16), 400);
      }, k * 550);
    }
    later(() => { sfx.splash(); burst(i, 'bubble', 8); fxText(i, '啪！', 'hp-big'); wiggle(i, [{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '0deg' }], 400); done(); }, 1750);
  }
  function squirrelStash(i, done) {
    const p = pos(i);
    const dx = p.x > 60 ? -10 : 10;
    const nut = onBoard('hp-target', p.x + dx, p.y);
    nut.append(pic('home-items/acorn.svg', ''));
    sfx.rustle();
    wiggle(i, [{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '-12deg' }, { rotate: '0deg' }], 800);
    burst(i, 'dirt', 8);
    later(() => { sfx.dig(); nut.animate([{ translate: '-50% -50%', opacity: 1 }, { translate: '-50% 10%', opacity: 0 }], { duration: 500, fill: 'forwards' }); onBoard('hp-hole', p.x + dx, p.y); }, 900);
    later(() => { sfx.pop(); wiggle(i, hop(26), 500); fxText(i, '藏好了！', 'hp-big'); done(); }, 1600);
  }
  function pandaRoll(i, done) {
    const p = pos(i);
    const toy = toyAt(i);
    const nx = p.x > 50 ? p.x - 22 : p.x + 22;
    const dir = nx > p.x ? 1 : -1;
    sfx.whoosh();
    if (!reduced) toy.animate([{ left: p.x + '%', rotate: '0deg' }, { left: nx + '%', rotate: (dir * 360) + 'deg' }], { duration: 1100, easing: 'ease-in-out' });
    toy.style.left = nx + '%';
    later(() => { sfx.thud(); burst(i, 'sparkle', 6); sfx.munch(); const b = pic('home-items/bamboo.svg', 'hp-snack'); toy.append(b); later(() => b.remove(), 1400); fxText(i, '咕嚕！', 'hp-big'); done(); }, 1150);
  }
  function goatClimb(i, done) {
    const p = pos(i);
    for (let k = 0; k < 3; k++) {
      later(() => {
        const rock = onBoard('hp-log', p.x + (k - 1) * 6, p.y - k * 5);
        rock.style.setProperty('--r', '0deg');
        rock.style.background = '#8e877c';
        sfx.boing();
        wiggle(i, hop(28 + k * 14), 450);
      }, k * 520);
    }
    later(() => { sfx.tada(); fxText(i, '咩～到山頂了！', 'hp-big'); burst(i, 'sparkle', 6); done(); }, 1700);
  }
  function owlTurn(i, done) {
    const head = toyAt(i)?.querySelector('.head');
    const hoot = () => { tone(420, 0, .28, 'sine', .14, 380); tone(360, .34, .4, 'sine', .14, 330); };
    hoot();
    if (head && !reduced) head.animate([{ rotate: '0deg' }, { rotate: '-170deg' }, { rotate: '-170deg' }, { rotate: '0deg' }], { duration: 1500, easing: 'ease-in-out' });
    later(() => { hoot(); fxText(i, '咕咕！我看到後面了！', 'hp-big'); burst(i, 'sparkle', 6); done(); }, 1550);
  }
  function giraffeReach(i, done) {
    const p = pos(i);
    const leaf = onBoard('hp-target', p.x + 4, Math.max(8, p.y - 34));
    leaf.append(pic('home-items/leaf.svg', ''));
    sfx.whoosh();
    if (!reduced) toyAt(i)?.animate([{ scale: '1 1' }, { scale: '1 1.35', translate: '0 -8%' }, { scale: '1 1.35', translate: '0 -8%' }, { scale: '1 1' }], { duration: 1500, easing: 'ease-in-out' });
    later(() => { sfx.munch(); leaf.remove(); burst(i, 'leaf', 6); fxText(i, '最高的葉子，好好吃！', 'hp-big'); }, 800);
    later(done, 1550);
  }
  function elephantSpray(i, done) {
    sfx.rumble();
    wiggle(i, [{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], 500);
    later(() => { sfx.splash(); burst(i, 'bubble', 12); fxText(i, '噗——洗澡囉！', 'hp-big'); }, 550);
    later(() => { sfx.giggle(); wiggle(i, hop(24), 450); done(); }, 1700);
  }
  function spinTrick(i, done) { sfx.pop(); wiggle(i, [{ rotate: '0deg' }, { rotate: '720deg' }], 1000); burst(i, 'sparkle', 8); later(done, 900); }
  function doTrick(i) {
    if (i == null || i < 0 || !toyAt(i) || play.busy.has(i)) return;
    stopDance(); stopBall();
    if (play.sleepTimers.has(i)) wake(i, true);
    selectToy(i);
    play.busy.add(i);
    feel(i, 'surprise', 1500);
    const kind = kindOf(i);
    line(nameOf(i) + '的特技', kind.fact);
    kind.play(i, () => { play.busy.delete(i); feel(i, 'laugh', 2000); later(() => { cared(i, 'fun', 12, 2); burst(i, 'heart', 4); }, 500); });
  }

  // ---------- v1.5 petting and tickles ----------
  function petTick(i, session) {
    if (!toyAt(i)) return;
    session.ticks = (session.ticks || 0) + 1;
    session.who = i;
    burst(i, 'heart', 1);
    if (session.ticks % 2) sfx.purr();
    if (!reduced) toyAt(i).animate([{ scale: '1 1' }, { scale: '1.06 .94' }, { scale: '1 1' }], { duration: 300 });
    if (session.ticks === 1 && play.sleepTimers.has(i)) wake(i, true);
    if (session.ticks === 4) { toyAt(i).classList.add('hp-bliss'); feel(i, 'love', 2600); line(nameOf(i), rand(['好舒服喔～', nameOf(i) + '最喜歡被摸摸了！', '呼嚕嚕～再摸一下！'])); }
  }
  function endPet(session) {
    const i = session.who;
    if (i == null || !toyAt(i)) return;
    later(() => toyAt(i)?.classList.remove('hp-bliss'), 1500);
    if (session.ticks >= 4) cared(i, 'fun', 15, 1);
  }
  function tickle(i) {
    play.taps = null;
    sfx.giggle();
    feel(i, 'laugh', 2200);
    wiggle(i, [{ rotate: '0deg', translate: '0 0' }, { rotate: '-90deg', translate: '0 -10px', offset: .25 }, { rotate: '-180deg', translate: '0 0', offset: .5 }, { rotate: '-270deg', translate: '0 -10px', offset: .75 }, { rotate: '-360deg', translate: '0 0' }], 1300);
    burst(i, 'heart', 6);
    fxText(i, '哈哈哈！', 'hp-big');
    line(nameOf(i), rand(['哈哈哈！好癢好癢！', '不要搔我癢啦，哈哈哈！', nameOf(i) + '笑到在地上滾來滾去！']));
    cared(i, 'fun', 8, 1);
  }

  // ---------- v1.5 friends visit from other homes ----------
  function makeVisitor(g) {
    const item = saved.animals[g];
    showAnimal(item.species, item.color, true, item.pieceColors);
    const v = animal.cloneNode(true);
    animal.classList.add('hidden');
    v.removeAttribute('id');
    v.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    v.classList.remove('hidden');
    v.classList.add('hp-visitor');
    v.setAttribute('role', 'img');
    v.setAttribute('aria-label', nameOf(g));
    const w = residents.querySelector('.resident')?.style.width;
    if (w) v.style.width = w;
    residents.append(v);
    addFace(v);
    v.classList.add('hp-walk');
    later(() => v.classList.remove('hp-walk'), 2600);
    return v;
  }
  function startVisit() {
    if (play.visit) return;
    stopDance(); stopBall();
    const host = selected >= 0 ? selected : located()[0];
    if (host == null) return;
    const others = saved.animals.map((_, i) => i).filter(i => saved.animals[i].habitat !== habitat).sort(() => Math.random() - .5);
    if (!others.length) {
      line('朋友來玩', '別的家園還沒有朋友。去組裝一隻新動物，再請牠來玩！');
      return;
    }
    if (play.sleepTimers.has(host)) wake(host, true);
    const guests = others.slice(0, 2);
    const hp = pos(host);
    play.visit = { els: [], guests, host };
    sfx.knock();
    guests.forEach((g, n) => {
      const el = makeVisitor(g);
      const fromLeft = n === 0 ? hp.x > 50 : hp.x <= 50;
      const tx = Math.max(8, Math.min(92, hp.x + (fromLeft ? -14 : 14) * (n + 1)));
      const ty = Math.min(92, hp.y + n * 4);
      el.style.left = tx + '%'; el.style.top = ty + '%';
      if (!reduced) el.animate([{ left: (fromLeft ? -10 : 110) + '%', translate: '0 0' }, { translate: '0 -14px', offset: .25 }, { translate: '0 0', offset: .5 }, { translate: '0 -12px', offset: .75 }, { left: tx + '%', translate: '0 0' }], { duration: 1600, delay: 500 + n * 400, fill: 'backwards' });
      el.addEventListener('click', e => { e.stopPropagation(); feelEl(el, 'happy'); try { playAnimalSound(saved.animals[g].species); } catch (err) {} if (!reduced) el.animate(hop(30), { duration: 600 }); say(nameOf(g) + '說：你好！'); });
      play.visit.els.push(el);
    });
    const names = guests.map(nameOf).join('和');
    line('叩叩叩！', '叩叩叩！' + names + '從別的家園來找' + nameOf(host) + '玩了！');
    later(() => {
      wiggle(host, hop(30), 700); feel(host, 'happy', 2200); play.visit?.els.forEach(el => feelEl(el, 'happy', 2200));
      play.visit?.els.forEach(el => { const b = document.createElement('span'); b.className = 'hp-fx hp-heart'; el.append(b); later(() => b.remove(), 1600); });
      visitGame(rand(['hug', 'chase', 'picnic']));
    }, 2500);
  }
  function visitGame(kind) {
    const v = play.visit; if (!v) return;
    const host = v.host, hp = pos(host);
    const guestEl = v.els[0], g = v.guests[0];
    if (kind === 'hug') {
      line('抱抱', nameOf(host) + '和' + nameOf(g) + '抱一抱，好朋友！');
      guestEl.style.left = (hp.x + (parseFloat(guestEl.style.left) > hp.x ? 7 : -7)) + '%';
      if (!reduced) guestEl.animate([{ scale: '1 1' }, { scale: '1.1 .9' }, { scale: '1 1' }], { duration: 600, delay: 200 });
      burst(host, 'heart', 8); sfx.tada(); feel(host, 'love', 2200); feelEl(guestEl, 'love', 2200);
    } else if (kind === 'chase') {
      line('追追跑', '來玩追追跑！' + nameOf(g) + '追' + nameOf(host) + '！');
      [0, 1, 2].forEach(k => later(() => {
        if (!play.visit) return;
        const x = 15 + Math.random() * 70, y = 55 + Math.random() * 35;
        travel(host, x, y, 800);
        guestEl.style.left = Math.max(5, x - 9) + '%'; guestEl.style.top = y + '%';
        sfx.boing();
      }, k * 1100));
      [0, 1100, 2200].forEach(t => later(() => { feel(host, 'laugh', 900, t > 0); feelEl(guestEl, 'happy', 900); }, t));
      later(() => { burst(host, 'heart', 5); sfx.giggle(); }, 3400);
    } else {
      line('野餐', nameOf(host) + '請' + nameOf(g) + '吃' + kindOf(host).snackName + '，一起野餐！');
      const sn = pic(kindOf(host).snack, 'hp-snack'); toyAt(host)?.append(sn); later(() => sn.remove(), 1400);
      later(() => { sfx.munch(); burst(host, 'crumb', 5); feel(host, 'yum', 1600); feelEl(guestEl, 'yum', 1600); }, 700);
      later(() => { sfx.tada(); burst(host, 'heart', 6); }, 1800);
    }
    later(endVisit, 7000);
  }
  function endVisit(quiet) {
    const v = play.visit; if (!v) return;
    play.visit = null;
    if (!quiet) { feel(v.host, 'sad', 1600); v.els.forEach(el => feelEl(el, 'sad', 1600)); later(() => feel(v.host, 'happy', 1800, true), 1700); }
    v.els.forEach((el, n) => {
      if (quiet || reduced) { el.remove(); return; }
      const out = parseFloat(el.style.left) > 50 ? 112 : -12;
      el.classList.add('hp-walk');
      el.animate([{ translate: '0 0' }, { translate: '0 -14px', offset: .2 }, { left: out + '%', translate: '0 0' }], { duration: 1300, delay: n * 250, fill: 'forwards' }).finished.then(() => el.remove()).catch(() => el.remove());
    });
    if (quiet) return;
    line('掰掰！', '掰掰！下次再來玩！' + nameOf(v.host) + '好開心！');
    cared(v.host, 'fun', 18, 3);
    later(() => rewardBricks(1), 1200);
  }

  // ---------- v1.5 lively bodies: ears, head, eyes, tail and legs move ----------
  // CSS keeps every animal breathing and blinking; every few seconds one awake animal also
  // flicks its ears, tilts its head, looks around or wags its tail. Walking moves the legs.
  const LIFE = ['hp-ear', 'hp-tilt', 'hp-look', 'hp-wag', 'hp-ear', 'hp-stretch'];
  function idleLife() {
    if (play.hide || play.dance) return;
    const awake = located().filter(i => !play.sleepTimers.has(i) && !play.busy.has(i));
    if (!awake.length) return;
    [rand(awake), awake.length > 3 ? rand(awake) : null].forEach(i => {
      const toy = i == null ? null : toyAt(i); if (!toy) return;
      const cls = rand(LIFE);
      toy.classList.add(cls);
      later(() => toy.classList.remove(cls), 1400);
    });
  }
  const baseTravel = travel;
  travel = function (index, x, y, duration, delay = 0) {
    const toy = resident(index);
    toy?.classList.add('hp-walk');
    if (toy) setTimeout(() => toy.classList.remove('hp-walk'), duration + delay);
    return baseTravel(index, x, y, duration, delay);
  };

  // ---------- v1.5 wrong item: a funny reaction first ----------
  function silly(i, item) {
    if (item === 'food') { feel(i, 'yuck', 1600); sfx.spit(); burst(i, 'crumb', 6); fxText(i, '呸！', 'hp-big'); wiggle(i, [{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '0 0' }], 400); }
    else if (item === 'shower') { feel(i, 'surprise', 1400); sfx.sneeze(); burst(i, 'bubble', 7); later(() => fxText(i, '哈啾！', 'hp-big'), 250); wiggle(i, [{ scale: '1 1' }, { scale: '.9 1.12', offset: .4 }, { scale: '1.12 .88', offset: .6 }, { scale: '1 1' }], 700); }
    else if (item === 'bed') { feel(i, 'laugh', 1400); sfx.boing(); later(sfx.boing, 350); wiggle(i, hop(36).concat(hop(30)), 900); fxText(i, '彈彈彈！', 'hp-big'); }
  }

  // ---------- needs bubbles ----------
  function drawNeed(i) {
    const toy = toyAt(i); if (!toy) return;
    toy.querySelector('.hp-need')?.remove();
    const need = play.needs.get(i); if (!need) return;
    const bubble = document.createElement('span');
    bubble.className = 'hp-need';
    // Near the top of a short board the bubble would be cut off: put it beside the animal instead.
    const top = parseFloat(toy.style.top) / 100 * board.clientHeight - toy.offsetHeight;
    if (top < toy.offsetHeight * .75) bubble.classList.add(parseFloat(toy.style.left) > 70 ? 'hp-need-left' : 'hp-need-right');
    bubble.append(itemImage(need));
    toy.append(bubble);
  }
  function scheduleNeed(delay) {
    clearTimeout(play.needTimer);
    play.needTimer = setTimeout(addNeed, delay ?? 9000 + Math.random() * 9000);
  }
  function addNeed(forced) {
    if (mode !== 'homes' || play.hide || play.dance) return scheduleNeed();
    if (play.needs.size) return scheduleNeed();
    const free = located().filter(i => !play.sleepTimers.has(i));
    if (!free.length) return scheduleNeed();
    const i = forced ?? rand(free);
    const need = rand(Object.keys(NEEDS));
    play.needs.set(i, need);
    const stat = STAT_OF[need];
    mood(i)[stat] = Math.min(mood(i)[stat], 28);
    drawNeed(i);
    paintMood(i);
    if (need === 'food') sfx.rumble();
    speakFeel(i, need === 'bed' ? 'sleepy' : need === 'ball' ? 'happy' : 'sad');
    wiggle(i, hop(18), 600);
    later(() => line(nameOf(i), NEEDS[need](nameOf(i))), 700);
    pulseTool(need);
  }
  function pulseTool(id) {
    if (parts.classList.contains('hp-bar') && id && !parts.querySelector('[data-item="' + id + '"]') && ITEMS.some(i => i.id === id)) {
      toolPage = MAIN.includes(id) ? 0 : 1;
      showToolbar();
    }
    parts.querySelectorAll('.hp-tool').forEach(b => b.classList.toggle('hp-want', b.dataset.item === id));
  }
  function meetNeed(i, item) {
    const need = play.needs.get(i);
    if (!need) return 'none';
    if (need !== item) return 'wrong';
    play.needs.delete(i);
    drawNeed(i);
    pulseTool(null);
    later(() => { burst(i, 'heart', 7); sfx.tada(); rewardBricks(2); addLove(2); feel(i, 'happy', 2200, true); }, 900);
    scheduleNeed();
    return 'met';
  }
  function wrongItem(i, item) {
    const need = play.needs.get(i);
    silly(i, item);
    later(() => { wiggle(i, shakeNo, 600); sfx.shake(); }, 800);
    line(nameOf(i), '不是這個喔。' + nameOf(i) + '想要' + WANT[need] + '！');
    pulseTool(need);
    const bubble = toyAt(i)?.querySelector('.hp-need');
    bubble?.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 500, iterations: 2 });
  }

  // ---------- care actions ----------
  function wake(i, quiet) {
    clearTimeout(play.sleepTimers.get(i));
    play.sleepTimers.delete(i);
    const toy = toyAt(i); if (!toy) return;
    toy.classList.remove('sleeping');
    toy.querySelectorAll('.hp-zzz, .hp-dream').forEach(z => z.remove());
    clearInterval(play.snore.get(i)); play.snore.delete(i);
    if (!quiet) { bump(i, 'sleep', 100); paintMood(i); }
    if (saved.animals[i].care === '睡著了。') { saved.animals[i].care = ''; save(); }
    if (!quiet) {
      sfx.yawn();
      feel(i, 'sleepy', 900, true); later(() => feel(i, 'happy', 1800), 900);
      wiggle(i, [{ scale: '1 1' }, { scale: '.92 1.12' }, { scale: '1.05 .95' }, { scale: '1 1' }], 900);
      line(nameOf(i), nameOf(i) + '睡飽了，伸個懶腰！精神好好！');
      later(() => { showHearts(i); burst(i, 'sparkle', 5); }, 900);
    }
  }
  function startSnore(i) {
    const toy = toyAt(i); if (!toy) return;
    if (!toy.querySelector('.hp-dream')) { const d = document.createElement('span'); d.className = 'hp-dream'; d.textContent = rand(['★', '♥', '☾']); toy.append(d); }
    clearInterval(play.snore.get(i));
    play.snore.set(i, setInterval(() => { if (mode === 'homes' && play.sleepTimers.has(i)) sfx.snore(); }, 2600));
  }
  function give(item, i) {
    if (i == null || i < 0 || !toyAt(i)) return;
    if (play.hide) return;
    if (item === 'ball') { startBall(i); return; }
    selectToy(i);
    if (play.sleepTimers.has(i) && item !== 'bed') wake(i, true);
    const result = meetNeed(i, item);
    if (result === 'wrong') { wrongItem(i, item); return; }
    if (item === 'food' && result === 'none' && mood(i).food > 90) {
      sfx.burp();
      wiggle(i, shakeNo, 600);
      feel(i, 'yuck', 1500, true);
      line(nameOf(i), rand(['吃不下了，肚子好飽！', nameOf(i) + '摸摸圓圓的肚子：吃太飽了！']));
      return;
    }
    const name = nameOf(i);
    const toy = toyAt(i);
    if (item === 'food') {
      sfx.munch(); later(sfx.munch, 700);
      wiggle(i, [{ scale: '1 1' }, { scale: '1.12 .86' }, { scale: '1 1' }, { scale: '1.1 .88' }, { scale: '1 1' }, { scale: '1.08 .9' }, { scale: '1 1' }], 1400);
      const kind = kindOf(i);
      const snack = pic(kind.snack, 'hp-snack'); toy.append(snack);
      later(() => snack.remove(), 1400);
      toy.classList.add('hp-eating'); later(() => toy.classList.remove('hp-eating'), 1500);
      feel(i, 'yum', 2200);
      burst(i, 'crumb', 5);
      saved.animals[i].care = '吃飽了！';
      cared(i, 'food', 45, 1);
      if (mood(i).food > 88) later(() => { sfx.burp(); fxText(i, '嗝～', 'hp-big'); }, 1700);
      line(name, rand(['好好吃！謝謝洛明！', '嗯～' + kind.snackName + '好香喔！' + name + '吃飽了。', '喀滋喀滋！' + name + '最喜歡吃' + kind.snackName + '！']));
      if (saved.tutorial === 'care') finishTutorial();
    } else if (item === 'shower') {
      sfx.splash();
      feel(i, 'surprise', 1500);
      later(() => feel(i, 'happy', 2000), 1700);
      const rain = document.createElement('span'); rain.className = 'hp-rain'; toy.append(rain);
      later(() => rain.remove(), 1600);
      burst(i, 'bubble', 8);
      wiggle(i, [{ rotate: '0deg' }, { rotate: '8deg' }, { rotate: '-8deg' }, { rotate: '6deg' }, { rotate: '0deg' }], 1200);
      later(() => { sfx.shake(); wiggle(i, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], 500); burst(i, 'sparkle', 6); }, 1650);
      saved.animals[i].care = '洗乾淨了！';
      const wasMuddy = mood(i).clean < 45;
      later(() => { bump(i, 'clean', 100); paintMood(i); burst(i, 'drop', 10); toy.classList.add('hp-clean'); later(() => toyAt(i)?.classList.remove('hp-clean'), 9000); cared(i, 'clean', 0, 1); }, 1650);
      line(name, wasMuddy ? '嘩啦嘩啦！泥巴沖掉了！甩一甩，' + name + '變得香香的！' : '嘩啦嘩啦！甩一甩，' + name + '洗得香香的！');
    } else if (item === 'bed') {
      if (play.sleepTimers.has(i)) { wake(i); return; }
      sfx.lullaby();
      feel(i, 'sleepy', 1200);
      toy.classList.add('sleeping');
      const z = document.createElement('span'); z.className = 'hp-zzz'; z.textContent = 'z z z'; toy.append(z);
      const bed = itemImage('bed'); bed.className = 'hp-zzz hp-bed'; toy.append(bed);
      startSnore(i);
      paintMood(i);
      addLove(1);
      saved.animals[i].care = '睡著了。';
      play.sleepTimers.set(i, later(() => wake(i), 14000));
      line(name, '晚安，' + name + '。噓，輕輕的。點一下就能叫醒牠。');
    }
    save();
  }
  function finishTutorial() {
    saved.tutorial = 'return';
    save();
    later(() => {
      line('吃飽囉！', '吃飽囉！現在點故事燈，去找下一個動物朋友，收集更多積木。');
      showToolbar();
      parts.querySelector('.hp-story')?.classList.add('hp-want');
    }, 2200);
  }

  function selectToy(i) {
    if (i === selected) return;
    resident(selected)?.classList.remove('selected');
    selected = i;
    resident(i)?.classList.add('selected');
  }

  // Tapping an animal: wake it, find it, or a happy reaction.
  activateResident = function (i) {
    audio();
    if (play.hide) { findAnimal(i); return; }
    selectToy(i);
    if (play.sleepTimers.has(i)) { wake(i); return; }
    if (play.dance) {
      feel(i, 'laugh', 1000);
      wiggle(i, [{ rotate: '0deg' }, { rotate: '360deg' }], 700); burst(i, 'note', 3);
      const c = ++play.dance.combo;
      sfx.count(c % 8);
      fxText(i, String(c), 'hp-num');
      if (c % 5 === 0) { sfx.tada(); located().forEach(n => burst(n, 'confetti', 6)); say(rand(['好棒！', '轉得好快！', '大家一起轉！', '再來再來！'])); }
      return;
    }
    const now = Date.now();
    play.taps = play.taps && play.taps.i === i && now - play.taps.t < 1600 ? { i, t: now, n: play.taps.n + 1 } : { i, t: now, n: 1 };
    if (play.taps.n >= 3 && !play.needs.get(i)) { tickle(i); return; }
    const need = play.needs.get(i);
    if (need) {
      feel(i, need === 'bed' ? 'sleepy' : need === 'ball' ? 'happy' : 'sad', 1600);
      wiggle(i, hop(14), 500);
      later(() => line(nameOf(i), NEEDS[need](nameOf(i))), 600);
      pulseTool(need);
      return;
    }
    feel(i, 'happy', 1800);
    const react = rand(['jump', 'spin', 'giggle']);
    if (react === 'jump') { sfx.boing(); wiggle(i, hop(40), 750); }
    if (react === 'spin') { sfx.pop(); wiggle(i, [{ rotate: '0deg' }, { rotate: '-360deg' }], 800); }
    if (react === 'giggle') { wiggle(i, [{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 600); }
    burst(i, 'heart', 3);
    toyAt(i)?.classList.add('hp-wag'); later(() => toyAt(i)?.classList.remove('hp-wag'), 1600);
    later(() => line(nameOf(i), rand(['嘻嘻，好癢喔！', nameOf(i) + '好開心！', '再摸摸我！', nameOf(i) + '喜歡洛明！', '連點三下，可以搔' + nameOf(i) + '癢喔！'])), 650);
  };

  // ---------- ball ----------
  function startBall(forAnimal) {
    stopDance();
    if (play.ball) { kickBall(); return; }
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'hp-ball';
    el.setAttribute('aria-label', '球');
    el.append(itemImage('ball'));
    board.append(el);
    play.ball = { el, x: 50, y: 70, kicks: 0, chasing: 0 };
    placeBall(forAnimal != null ? Math.min(88, pos(forAnimal).x + 18) : 50, 72, true);
    sfx.boing();
    line('丟球囉！', '丟球囉！大家快去追！把球拖到別的地方，或點一下球踢出去。');
    ballDrag(el);
    later(chaseBall, 600);
  }
  function placeBall(x, y, drop) {
    const b = play.ball; if (!b) return;
    b.x = Math.max(8, Math.min(92, x)); b.y = Math.max(40, Math.min(90, y));
    b.el.style.left = b.x + '%'; b.el.style.top = b.y + '%';
    if (drop && !reduced) b.el.animate([{ translate: '-50% -260%' }, { translate: '-50% -50%' }, { translate: '-50% -110%' }, { translate: '-50% -50%' }], { duration: 650, easing: 'ease-in' });
  }
  function kickBall() {
    const b = play.ball; if (!b) return;
    sfx.kick();
    const x = b.x > 50 ? 15 + Math.random() * 25 : 60 + Math.random() * 25;
    const y = 55 + Math.random() * 30;
    const from = { left: b.el.style.left, top: b.el.style.top };
    placeBall(x, y);
    if (!reduced) b.el.animate([{ ...from, rotate: '0deg' }, { left: b.el.style.left, top: b.el.style.top, rotate: '540deg' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
    later(chaseBall, 450);
  }
  function chaseBall() {
    const b = play.ball; if (!b || mode !== 'homes') return;
    const runners = located().filter(i => !play.sleepTimers.has(i));
    if (!runners.length) return;
    const token = ++b.chasing;
    let first = null;
    runners.forEach((i, n) => {
      const side = pos(i).x < b.x ? -6 : 6;
      const trip = travel(i, b.x + side + (n % 2 ? 2 : -2), Math.min(92, b.y + 6 + n * 2), 900 + n * 260, n * 120);
      const arrive = () => {
        if (token !== b.chasing || first != null) return;
        first = i;
        const met = meetNeed(i, 'ball') === 'met';
        feel(i, 'happy', 1200, b.total % 2 === 1);
        b.kicks++;
        b.total = (b.total || 0) + 1;
        sfx.count(b.total);
        fxText(i, String(b.total), 'hp-num');
        if (met) line(nameOf(i), nameOf(i) + '玩到球了，好開心！');
        if (b.kicks < 5) kickBall();
        else {
          burst(i, 'heart', 4); burst(i, 'confetti', 8); sfx.tada();
          located().forEach(n => { bump(n, 'fun', 15); paintMood(n); });
          cared(i, 'fun', 10, 2);
          if (!met) line('好球！', '一、二、三、四、五！踢了' + b.total + '下，' + nameOf(i) + '踢得最好！');
        }
      };
      if (trip) trip.finished.then(arrive).catch(() => {}); else later(arrive, 900);
    });
  }
  function ballDrag(el) {
    let drag;
    el.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; el.setPointerCapture(e.pointerId); e.stopPropagation(); });
    el.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
      if (!drag.moved) return;
      const r = board.getBoundingClientRect();
      placeBall((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    });
    const end = e => {
      if (drag?.id !== e.pointerId) return;
      const moved = drag.moved; drag = undefined;
      if (moved) { sfx.pop(); play.ball.kicks = 0; chaseBall(); } else { play.ball.kicks = 0; kickBall(); }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', () => { drag = undefined; });
    el.addEventListener('click', e => e.stopPropagation());
  }
  function stopBall() { play.ball?.el.remove(); if (play.ball) play.ball.chasing++; play.ball = null; }

  // ---------- dance party ----------
  function startDance() {
    if (play.dance) { stopDance(); return; }
    stopBall();
    const ids = located();
    ids.forEach(i => wake(i, true));
    const c = audio();
    play.dance = { nodes: [], combo: 0 };
    line('跳舞囉！', '音樂開始，大家一起跳舞！點一點動物，牠會轉圈圈。');
    const beat = .3, bars = 8;
    const melody = [523, 659, 784, 659, 880, 784, 659, 523, 587, 698, 880, 698, 784, 659, 587, 523];
    const bass = [131, 131, 175, 196];
    if (c) {
      for (let n = 0; n < bars * 4; n++) {
        tone(melody[n % melody.length], .4 + n * beat, beat * .9, 'triangle', .07);
        if (n % 2 === 0) tone(bass[(n / 4 | 0) % 4], .4 + n * beat, beat * 1.8, 'sine', .14);
        noise(.4 + n * beat, .05, n % 2 ? 6000 : 200, n % 2 ? .05 : .2, 1);
      }
    }
    const length = (bars * 4 * beat + .6) * 1000;
    if (!reduced) ids.forEach((i, n) => {
      const a = toyAt(i)?.animate(
        n % 2 ? [{ translate: '0 0', rotate: '-8deg' }, { translate: '0 -18px', rotate: '0deg' }, { translate: '0 0', rotate: '8deg' }, { translate: '0 -18px', rotate: '0deg' }, { translate: '0 0', rotate: '-8deg' }]
              : [{ translate: '0 0', scale: '1 1' }, { translate: '0 -24px', scale: '.95 1.08' }, { translate: '0 0', scale: '1.08 .92' }],
        { duration: beat * (n % 2 ? 4000 : 2000), iterations: Math.ceil(length / (beat * (n % 2 ? 4000 : 2000))), delay: 400 });
      if (a) careMotion.push(a);
    });
    const notes = setInterval(() => ids.forEach(i => burst(i, 'note', 1)), 900);
    play.dance.notes = notes;
    play.dance.end = later(() => {
      const combo = play.dance?.combo || 0;
      stopDance(); sfx.tada();
      ids.forEach(i => { burst(i, 'heart', 4); burst(i, 'confetti', 6); bump(i, 'fun', 25); paintMood(i); });
      addLove(combo >= 5 ? 3 : 2);
      line('跳完了！', combo ? '跳得好棒！你讓大家轉了' + combo + '圈！' : '跳得好棒！大家好開心！');
      scheduleNeed(5000);
    }, length);
  }
  function stopDance() {
    if (!play.dance) return;
    clearInterval(play.dance.notes);
    clearTimeout(play.dance.end);
    play.dance = null;
    stopCareMotion();
  }

  // ---------- hide and seek ----------
  function startHide() {
    stopDance(); stopBall();
    const ids = located();
    if (!ids.length) return;
    ids.forEach(i => wake(i, true));
    play.needs.clear(); ids.forEach(drawNeed); pulseTool(null);
    stopCareMotion();
    // Spots: behind each landmark (peeking over its top) and in the foliage along the bottom edge.
    // A toy's left/top is its bottom-centre; landmarks are centred. Leave about a third of the toy peeking out.
    const toyH = (toyAt(ids[0])?.offsetHeight || 60) / board.clientHeight * 100;
    const spots = [...props.querySelectorAll('.landmark')].map(l => ({
      x: parseFloat(l.style.left), y: parseFloat(l.style.top) - parseFloat(l.style.height) / 2 + toyH * .62, landmark: l
    }));
    [12, 50, 88, 30, 70].forEach(x => spots.push({ x, y: 100 + toyH * .62 }));
    const order = spots.slice(0, 2).sort(() => Math.random() - .5).concat(spots.slice(2).sort(() => Math.random() - .5));
    play.hide = { hidden: new Map(), found: 0, total: ids.length };
    line('躲貓貓', '大家要躲起來囉！閉上眼睛，數到三！');
    const cover = document.createElement('div');
    cover.className = 'hp-cover';
    board.append(cover);
    [1, 2, 3].forEach(n => later(() => { cover.textContent = n; sfx.count(n); }, 2600 + (n - 1) * 900));
    later(() => {
      ids.forEach((i, n) => {
        const spot = order[n % order.length];
        const toy = toyAt(i); if (!toy) return;
        const round = Math.floor(n / order.length);
        toy.style.left = Math.max(4, Math.min(96, spot.x + round * 5 * (round % 2 ? 1 : -1))) + '%';
        toy.style.top = spot.y + '%';
        toy.classList.add('hp-hidden');
        if (spot.landmark) spot.landmark.classList.add('hp-cover-spot');
        play.hide.hidden.set(i, spot);
      });
    }, 3000);
    later(() => {
      cover.remove();
      sfx.rustle();
      line('找找看', '一、二、三！找找看，誰躲在哪裡？點一點樹叢和石頭。');
      rustleLoop();
    }, 2600 + 3 * 900);
  }
  function rustleLoop() {
    if (!play.hide) return;
    const left = [...play.hide.hidden.keys()];
    if (!left.length) return;
    const i = rand(left);
    wiggle(i, [{ rotate: '0deg' }, { rotate: '6deg' }, { rotate: '-6deg' }, { rotate: '0deg' }], 500);
    sfx.rustle();
    play.hide.hintCount = (play.hide.hintCount || 0) + 1;
    if (play.hide.hintCount % 2 === 0) sfx.giggle();
    if (play.hide.hintCount % 3 === 0) { animalNoise(i); line('聽聽看', '聽！' + nameOf(i) + '在叫你，牠躲在哪裡呢？'); }
    play.hide.loop = later(rustleLoop, 4500);
  }
  function findAnimal(i) {
    const h = play.hide; if (!h || !h.hidden.has(i)) return;
    const spot = h.hidden.get(i);
    h.hidden.delete(i);
    h.found++;
    const toy = toyAt(i);
    toy.classList.remove('hp-hidden');
    spot.landmark?.classList.remove('hp-cover-spot');
    const out = { x: Math.max(10, Math.min(90, spot.x + (spot.x > 50 ? -12 : 12))), y: spot.landmark ? Math.min(88, spot.y + 30) : 82 };
    travel(i, out.x, out.y, 600);
    sfx.pop(); later(() => sfx.count(h.found), 200);
    feel(i, 'surprise', 700); later(() => feel(i, 'laugh', 1500), 700);
    burst(i, 'sparkle', 6);
    fxText(i, '哈！', 'hp-big');
    later(() => wiggle(i, [{ rotate: '0deg' }, { rotate: '360deg' }], 700), 600);
    if (h.hidden.size) line('找到了！', '找到' + nameOf(i) + '了！還有' + h.hidden.size + '個朋友躲著喔。');
    else {
      later(() => { sfx.tada(); located().forEach(n => { burst(n, 'heart', 5); wiggle(n, hop(30), 700); }); }, 600);
      line('全部找到了！', '全部找到了！洛明好厲害！送你三塊積木。要再玩一次嗎？點躲貓貓。');
      later(() => { rewardBricks(3); located().forEach(n => { bump(n, 'fun', 20); paintMood(n); }); addLove(3); }, 1400);
      endHide();
    }
  }
  function endHide() {
    if (!play.hide) return;
    clearTimeout(play.hide.loop);
    board.querySelectorAll('.hp-hidden').forEach(t => t.classList.remove('hp-hidden'));
    props.querySelectorAll('.hp-cover-spot').forEach(l => l.classList.remove('hp-cover-spot'));
    board.querySelector('.hp-cover')?.remove();
    play.hide = null;
    scheduleNeed(8000);
  }
  // During hide-and-seek, tapping a landmark finds whoever is behind it; tapping grass does nothing.
  board.addEventListener('click', event => {
    if (mode !== 'homes' || !play.hide) return;
    const landmark = event.target.closest?.('.landmark');
    if (landmark) {
      event.stopPropagation();
      const behind = [...play.hide.hidden].find(([, spot]) => spot.landmark === landmark);
      if (behind) findAnimal(behind[0]);
      else { sfx.rustle(); landmark.animate([{ rotate: '0deg' }, { rotate: '3deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 400 }); line('沒有喔', '這裡沒有，再找找別的地方！'); }
    } else if (event.target === board) event.stopPropagation();
  }, true);

  // ---------- moving house (picture choices) ----------
  function movePicker() {
    const here = selected;
    if (here < 0) return;
    line('搬家', '要帶' + nameOf(here) + '搬到哪裡？點一張圖。');
    parts.replaceChildren();
    Object.keys(habitats).filter(id => id !== habitat).forEach(id => {
      const b = document.createElement('button');
      b.className = 'hp-tool hp-place';
      b.setAttribute('aria-label', habitats[id]);
      b.style.backgroundImage = "url('" + id + ".jpg')";
      b.addEventListener('click', () => {
        if (play.busy.has(here)) return;
        play.busy.add(here);
        const toy = toyAt(here);
        say(nameOf(here) + '說：掰掰！我要搬到' + habitats[id] + '囉！');
        feel(here, 'sad', 1400);
        const go = () => { play.busy.delete(here); moveAnimalHome(here, id); };
        if (!toy || reduced) { go(); return; }
        const out = parseFloat(toy.style.left) > 50 ? 115 : -15;
        toy.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '12deg' }, { rotate: '0deg' }], { duration: 700 });
        later(() => { const a = toy.animate([{ translate: '0 0' }, { translate: '0 -20px', offset: .2 }, { left: out + '%', translate: '0 0' }], { duration: 1100, fill: 'forwards' }); a.finished.then(go).catch(go); }, 700);
      });
      parts.append(b);
    });
    const back = document.createElement('button');
    back.className = 'hp-tool';
    back.setAttribute('aria-label', '返回');
    back.innerHTML = '<span class="hp-back">↩</span>';
    back.addEventListener('click', showToolbar);
    parts.append(back);
  }

  // ---------- toolbar ----------
  function itemDrag(button, id) {
    let drag;
    button.addEventListener('pointerdown', e => {
      if (!e.isPrimary) return;
      audio();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) return;
      if (!drag.ghost) { drag.ghost = itemImage(id); drag.ghost.className = 'hp-ghost'; document.body.append(drag.ghost); }
      drag.ghost.style.left = e.clientX + 'px';
      drag.ghost.style.top = e.clientY + 'px';
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.resident');
      residents.querySelectorAll('.hp-over').forEach(t => t.classList.remove('hp-over'));
      over?.classList.add('hp-over');
      if (id === 'pet' && over) {
        drag.pet ??= {};
        const step = Math.hypot(e.clientX - (drag.px ?? e.clientX), e.clientY - (drag.py ?? e.clientY));
        drag.dist = (drag.dist || 0) + step;
        if (drag.dist > 55) { drag.dist = 0; petTick(Number(over.dataset.resident), drag.pet); }
      }
      drag.px = e.clientX; drag.py = e.clientY;
    });
    const end = e => {
      if (drag?.id !== e.pointerId) return;
      const d = drag; drag = undefined;
      residents.querySelectorAll('.hp-over').forEach(t => t.classList.remove('hp-over'));
      if (!d.ghost) { if (e.type === 'pointerup') use(id); return; }
      d.ghost.remove();
      if (id === 'pet') { if (d.pet?.ticks) endPet(d.pet); else say('把小手放在動物身上，來回摸一摸！'); return; }
      const over = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('.resident');
      if (over) give(id, Number(over.dataset.resident));
      else say('拖到動物身上喔！');
    };
    button.addEventListener('pointerup', end);
    button.addEventListener('pointercancel', end);
  }
  function use(id) {
    audio();
    if (id === 'music') return startDance();
    if (id === 'hide') return play.hide ? null : startHide();
    if (play.hide) { say('先把躲起來的朋友找出來！'); return; }
    if (id === 'house') return movePicker();
    if (id === 'trick') return doTrick(selected >= 0 ? selected : located()[0]);
    if (id === 'visit') return startVisit();
    if (id === 'pet') {
      const i = selected >= 0 ? selected : located()[0];
      if (i == null) return;
      line('摸摸', '把小手拖到' + nameOf(i) + '身上，來回摸一摸！');
      pulseTool('pet');
      const s = {}; [0, 1, 2, 3].forEach(k => later(() => petTick(i, s), k * 260)); later(() => endPet(s), 1300);
      return;
    }
    if (id === 'ball') return startBall(selected);
    const target = [...play.needs.entries()].find(([, need]) => need === id)?.[0] ?? selected;
    give(id, target);
  }
  // v2.1: four big everyday tools first; the rest sit behind a "more" button.
  const MAIN = ['food', 'pet', 'shower', 'ball'];
  let toolPage = 0;
  function showToolbar() {
    parts.replaceChildren();
    parts.classList.add('hp-bar');
    parts.classList.toggle('hp-page2', toolPage === 1);
    ITEMS.filter(item => MAIN.includes(item.id) === (toolPage === 0)).forEach(item => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hp-tool';
      b.dataset.item = item.id;
      b.setAttribute('aria-label', item.label);
      b.append(itemImage(item.id));
      if (item.drag) itemDrag(b, item.id);
      else b.addEventListener('click', () => use(item.id));
      parts.append(b);
    });
    if (saved.tutorial === 'return') {
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'hp-tool hp-story';
      s.setAttribute('aria-label', '繼續故事');
      s.append(itemImage('story'));
      s.addEventListener('click', () => openMode('story'));
      parts.append(s);
    }
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'hp-tool hp-more';
    more.setAttribute('aria-label', toolPage ? '回到常用' : '更多');
    more.textContent = toolPage ? '◀' : '⋯';
    more.addEventListener('click', () => { toolPage = 1 - toolPage; showToolbar(); });
    parts.append(more);
    const want = [...play.needs.values()][0];
    if (want) pulseTool(want);
  }

  // Replaces workshop.js's text menu.
  showHomeActions = function (ids, aloud = true) {
    if (selected < 0) {
      parts.classList.remove('hp-bar');
      scene('這裡還沒有動物', workshopSpeech.empty, 'work-empty', aloud);
      next('組裝動物', () => openMode('workshop'));
      return;
    }
    showToolbar();
    ids.forEach(drawNeed);
    if (saved.tutorial === 'care') {
      line(nameOf(selected), '這是' + nameOf(selected) + '的新家！牠肚子餓了，把下面的食物拖給牠吃。');
      play.needs.set(selected, 'food');
      drawNeed(selected);
      pulseTool('food');
    } else if (aloud) {
      line(habitats[habitat], rand(['歡迎回家！點一點動物，或是把下面的東西拖給牠。', '動物朋友在等你！摸摸牠，或丟球給牠玩。']));
    } else {
      step.textContent = habitats[habitat];
      hint.textContent = '';
    }
    scheduleNeed(saved.tutorial === 'care' ? 60000 : 5000);
  };
  selectResident = function (i) { selectToy(i); };

  // Keep needs and sleepers when homes() re-renders the residents (e.g. after a move).
  const baseHomes = homes;
  homes = function (aloud) {
    document.body.classList.add('hp-homes');
    baseHomes(aloud);
    habitatTabs();
    located().filter(i => saved.animals[i].care === '睡著了。').forEach(i => {
      const toy = toyAt(i); if (!toy) return;
      const z = document.createElement('span'); z.className = 'hp-zzz'; z.textContent = 'z z z'; toy.append(z);
      const bed = itemImage('bed'); bed.className = 'hp-zzz hp-bed'; toy.append(bed);
      play.sleepTimers.set(i, later(() => wake(i), 9000));
      startSnore(i);
    });
    decay();
    paintAll();
    paintLove();
    clearInterval(play.tick);
    play.tick = setInterval(() => { if (mode !== 'homes') return; decay(); paintAll(); save(); idleLife(); }, 4000);
    save();
  };
  function habitatTabs() {
    modeOptions.querySelectorAll('[data-habitat-destination]').forEach(b => {
      const id = b.dataset.habitatDestination;
      b.classList.add('hp-habitat-tab');
      b.style.backgroundImage = "url('" + id + ".jpg')";
      b.addEventListener('click', () => say(habitats[id]), { once: true });
    });
  }

  const baseClear = clearBoard;
  clearBoard = function () {
    clearTimeout(play.needTimer);
    play.timers.forEach(clearTimeout);
    play.sleepTimers.forEach(clearTimeout);
    if (play.dance) clearInterval(play.dance.notes);
    play.ball?.el.remove();
    if (play.ball) play.ball.chasing++;
    if (play.hide) clearTimeout(play.hide.loop);
    board.querySelector('.hp-cover')?.remove();
    play.snore.forEach(clearInterval);
    clearInterval(play.tick);
    endVisit(true);
    board.querySelectorAll('.hp-love, .hp-deco, .hp-onboard, .hp-levelup').forEach(n => n.remove());
    play = freshPlay();
    parts.classList.remove('hp-bar');
    document.body.classList.remove('hp-homes');
    window.KAVoice?.stop();
    baseClear();
  };

  // Pictures on the top tabs so Milo can find his way without reading.
  document.querySelectorAll('[data-mode]').forEach(tab => {
    tab.classList.add('hp-tab', 'hp-tab-' + tab.dataset.mode);
  });
  document.querySelector('#listen').classList.add('hp-listen');

  // ---------- more animals: repeat patterns, bricks from caring, 30 per map ----------
  const CAP = 30;
  const countIn = id => saved.animals.filter(a => a.habitat === id).length;
  const roomy = () => Object.keys(habitats).find(id => countIn(id) < CAP);

  // Every animal of a species gets its own look: a main colour (body, paws, head) and an accent
  // colour (ears, tail and the rest). Eleven colours give 121 looks per species, more than the
  // 90 animals three full maps can hold. workshop.js had only six colours and refused repeats,
  // which is what stopped Milo at about one animal per species.
  const EXTRA = [['黃色', '#e5b449'], ['紅色', '#c9483b'], ['白色', '#f3e6cc'], ['灰色', '#9a948a'], ['黑色', '#4a3f38']];
  EXTRA.forEach(([name, hex]) => {
    if (!workshopColors.some(c => c.name === name)) workshopColors.push({ name, paint: hex });
    paint[name] = hex;
  });
  Object.assign(colors, { 紫色: '#946bad', 藍色: '#679dbb', 紅色: '#c9483b', 灰色: '#9a948a', 黑色: '#4a3f38' });
  colors.白色 = '#f3e6cc';
  const recorded = new Set(palettes.slice(0, 3).flat().map(c => c.name));
  const baseVoiceKey = pieceVoiceKey;
  pieceVoiceKey = function (species, part, color) {
    return recorded.has(color) && species < 3 ? baseVoiceKey(species, part, color) : 'kav:' + pieceCue(species, part, color);
  };

  const MAIN_PARTS = 3;
  const lookOf = item => [item.pieceColors?.[0] ?? item.color, item.pieceColors?.[MAIN_PARTS] ?? item.color].join('|');
  const usedLooks = species => new Set(saved.animals.filter(a => a.species === species).map(lookOf));
  function looksFor(species) {
    const own = palettes[species].map(c => c.name);
    const names = [...own, ...workshopColors.map(c => c.name).filter(n => !own.includes(n))];
    const used = usedLooks(species);
    const mainsUsed = new Set([...used].map(l => l.split('|')[0]));
    const list = [];
    names.forEach((main, m) => names.forEach((accent, a) => {
      if (used.has(main + '|' + accent)) return;
      // Fresh main colours first (they look the most different), two-tone before solid.
      list.push({ main, accent, rank: (mainsUsed.has(main) ? 1000 : 0) + (main === accent ? 500 : 0) + m * 12 + ((a - m + names.length) % names.length) });
    }));
    return list.sort((x, y) => x.rank - y.rank);
  }
  const patternOf = (species, { main, accent }) => recipeFor(species).map((_, i) => (i < MAIN_PARTS ? main : accent));
  function affordable(species, pattern) {
    const need = {};
    recipeFor(species).forEach(({ shape }, i) => { const k = shape + '|' + pattern[i]; need[k] = (need[k] || 0) + 1; });
    return Object.entries(need).every(([k, n]) => { const [shape, color] = k.split('|'); return brickCount(shape, color) >= n; });
  }
  planBuild = function (species, prefix = [], oneColor) {
    for (const look of looksFor(species)) {
      if (oneColor && (look.main !== oneColor || look.accent !== oneColor)) continue;
      const pattern = patternOf(species, look);
      if (prefix.some((c, i) => pattern[i] !== c)) continue;
      if (affordable(species, pattern)) return pattern;
    }
    return null;
  };

  function rewardBricks(count) {
    if (!saved.unlocked.length) return;
    const could = saved.unlocked.some(s => planBuild(s));
    // Work toward one new look at a time, so caring for animals soon adds up to a whole new friend.
    let goal = saved.brickGoal;
    if (!goal || !saved.unlocked.includes(goal.species) || usedLooks(goal.species).has(goal.main + '|' + goal.accent)) {
      const species = rand(saved.unlocked);
      const look = looksFor(species)[0];
      goal = saved.brickGoal = look && { species, main: look.main, accent: look.accent };
    }
    if (!goal) return;
    const pattern = patternOf(goal.species, goal);
    const recipe = recipeFor(goal.species);
    for (let n = 0; n < count; n++) {
      const want = {};
      recipe.forEach(({ shape }, i) => { const k = shape + '|' + pattern[i]; want[k] = (want[k] || 0) + 1; });
      const missing = Object.entries(want).find(([k, c]) => { const [shape, color] = k.split('|'); return brickCount(shape, color) < c; });
      const [shape, color] = (missing ? missing[0] : rand(Object.keys(want))).split('|');
      addBrick(shape, color);
    }
    if (affordable(goal.species, pattern)) saved.brickGoal = null;
    save();
    const tab = document.querySelector('[data-mode=workshop]');
    const fly = itemImage('brick'); fly.className = 'hp-fly';
    const from = board.getBoundingClientRect(), to = tab.getBoundingClientRect();
    fly.style.left = from.left + from.width / 2 + 'px'; fly.style.top = from.top + from.height / 2 + 'px';
    document.body.append(fly);
    const go = fly.animate([{ scale: .6, opacity: 0 }, { scale: 1.4, opacity: 1, offset: .25 },
      { left: to.left + to.width / 2 + 'px', top: to.top + to.height / 2 + 'px', scale: .5, opacity: .9 }], { duration: reduced ? 10 : 1300, easing: 'ease-in', fill: 'forwards' });
    go.finished.then(() => fly.remove()).catch(() => fly.remove());
    later(sfx.pop, 1200);
    if (!could && saved.unlocked.some(s => planBuild(s)) && roomy()) {
      tab.classList.add('hp-want');
      later(() => say('積木夠了！點積木，去組裝一隻新動物吧！'), 2600);
    }
  }
  document.querySelector('[data-mode=workshop]').addEventListener('click', e => e.currentTarget.classList.remove('hp-want'));

  const baseWorkshop = workshop;
  workshop = function (aloud) {
    if (!roomy()) {
      board.classList.add('workbench');
      line('家園住滿了', '三個家園都住滿了，每個家園可以住' + CAP + '隻動物。去家園和牠們玩吧！');
      next('動物家園', () => openMode('homes'));
      return;
    }
    baseWorkshop(aloud);
  };
  const baseFinish = finishAssembly;
  finishAssembly = function (species, color, pieceColors) {
    const home = countIn('forest') < CAP ? 'forest' : roomy() || 'forest';
    baseFinish(species, color, pieceColors);
    saved.animals[saved.animals.length - 1].habitat = home;
    save();
  };
  assemblyDone = function () {
    const home = saved.animals[saved.animals.length - 1]?.habitat || 'forest';
    if (home === 'forest') scene('組裝完成！', workshopSpeech.done, 'work-done');
    else line('組裝完成！', '組裝完成！森林住滿了，新朋友要住在' + habitats[home] + '。');
    parts.replaceChildren();
    parts.classList.add('hp-bar');
    const goHome = document.createElement('button');
    goHome.className = 'hp-tool hp-place';
    goHome.setAttribute('aria-label', '去' + habitats[home] + '看牠');
    goHome.style.backgroundImage = "url('" + home + ".jpg')";
    goHome.addEventListener('click', () => { habitat = home; openMode('homes'); });
    const again = document.createElement('button');
    again.className = 'hp-tool';
    again.setAttribute('aria-label', '再組一隻');
    again.append(itemImage('brick'));
    again.addEventListener('click', () => openMode('workshop'));
    parts.append(goHome, again);
  };
  const baseMove = moveAnimalHome;
  moveAnimalHome = function (index, destination) {
    if (saved.animals[index].habitat !== destination && countIn(destination) >= CAP) {
      line('住滿了', habitats[destination] + '已經住滿' + CAP + '隻動物了，換一個地方吧！');
      return;
    }
    baseMove(index, destination);
  };

  // Spread up to 30 animals over the meadow and shrink them only as much as needed.
  const baseRender = renderResidents;
  renderResidents = function (indices) {
    baseRender(indices);
    const toys = [...residents.querySelectorAll('.resident')];
    const n = toys.length;
    if (!n) return;
    toys.forEach(t => { t.style.width = ''; });
    const W = board.clientWidth, H = board.clientHeight;
    const top = .3, bottom = .95;
    const usableW = W * .9, usableH = H * (bottom - top);
    const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * usableW / usableH / 1.1))));
    const rows = Math.ceil(n / cols);
    const cellW = usableW / cols, cellH = usableH / rows;
    const natural = toys[0].getBoundingClientRect().width;
    const w = Math.max(44, Math.min(natural, cellW * .95, cellH * 1.5));
    toys.forEach((toy, k) => {
      const row = Math.floor(k / cols), col = k % cols;
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const shift = (cols - inRow) / 2 + (row % 2 ? .18 : -.18) * (cols > 1);
      const x = 5 + (col + .5 + shift) * cellW / W * 100;
      const y = (top + (row + 1) * (bottom - top) / rows) * 100 - (rows === 1 ? 18 + (col % 2) * 8 : 0);
      toy.style.left = Math.max(4, Math.min(96, x)) + '%';
      toy.style.top = Math.min(95, y) + '%';
      if (n > 6) toy.style.width = w + 'px';
    });
  };

  // Test hook for automated playtests.
  window.__test = {
    state: () => ({ mode, habitat, selected, needs: [...play.needs], ball: Boolean(play.ball), dance: Boolean(play.dance), hide: play.hide && play.hide.hidden.size }),
    give, use, addNeed, findAnimal, rewardBricks, planBuild: s => planBuild(s), looksFor,
    doTrick, startVisit, tickle, addLove, mood, joy, love: () => ({ points: loveOf(habitat), level: levelOf(habitat) }),
    pet: i => { const s = {}; for (let k = 0; k < 5; k++) petTick(i, s); endPet(s); }
  };
})();
