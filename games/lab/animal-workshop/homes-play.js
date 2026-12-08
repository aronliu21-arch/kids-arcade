// 動物家園 play layer (v1.1): picture toolbar, needs bubbles, feed / shower / sleep,
// ball, dance party and hide-and-seek. Loaded after workshop.js and replaces its
// text-button home menu. New lines are spoken with the shared Dino World voice (KAVoice).
(() => {
  const ART = name => 'home-items/' + name;
  // Felt art from Gemini goes in home-items/<id>.png; until then the .svg placeholder shows.
  function itemImage(id) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.src = ART(id + '.png');
    img.onerror = () => { img.onerror = null; img.src = ART(id + '.svg'); };
    return img;
  }

  const ITEMS = [
    { id: 'food', label: '吃東西', drag: true },
    { id: 'shower', label: '洗澡', drag: true },
    { id: 'bed', label: '睡覺', drag: true },
    { id: 'ball', label: '丟球' },
    { id: 'music', label: '跳舞' },
    { id: 'hide', label: '躲貓貓' },
    { id: 'house', label: '搬家' }
  ];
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
    return { needs: new Map(), needTimer: 0, ball: null, dance: null, hide: null, sleepTimers: new Map(), timers: [] };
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
  const baseSpeak = speak;
  speak = function (clip) {
    window.KAVoice?.stop();
    if (clip.startsWith('work-kav:')) { try { voice.pause(); } catch (e) {} window.KAVoice?.say(clip.slice(9)); return; }
    baseSpeak(clip);
  };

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
    count: n => tone(440 + n * 110, 0, .25, 'triangle', .15)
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
    drawNeed(i);
    animalNoise(i);
    wiggle(i, hop(18), 600);
    later(() => line(nameOf(i), NEEDS[need](nameOf(i))), 700);
    pulseTool(need);
  }
  function pulseTool(id) {
    parts.querySelectorAll('.hp-tool').forEach(b => b.classList.toggle('hp-want', b.dataset.item === id));
  }
  function meetNeed(i, item) {
    const need = play.needs.get(i);
    if (!need) return 'none';
    if (need !== item) return 'wrong';
    play.needs.delete(i);
    drawNeed(i);
    pulseTool(null);
    later(() => { burst(i, 'heart', 7); sfx.tada(); rewardBricks(2); }, 900);
    scheduleNeed();
    return 'met';
  }
  function wrongItem(i) {
    const need = play.needs.get(i);
    wiggle(i, shakeNo, 600);
    sfx.shake();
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
    toy.querySelectorAll('.hp-zzz').forEach(z => z.remove());
    if (saved.animals[i].care === '睡著了。') { saved.animals[i].care = ''; save(); }
    if (!quiet) {
      sfx.yawn();
      wiggle(i, [{ scale: '1 1' }, { scale: '.92 1.12' }, { scale: '1.05 .95' }, { scale: '1 1' }], 900);
      line(nameOf(i), nameOf(i) + '睡飽了，伸個懶腰！');
    }
  }
  function give(item, i) {
    if (i == null || i < 0 || !toyAt(i)) return;
    if (play.hide) return;
    if (item === 'ball') { startBall(i); return; }
    selectToy(i);
    if (play.sleepTimers.has(i) && item !== 'bed') wake(i, true);
    const result = meetNeed(i, item);
    if (result === 'wrong') { wrongItem(i); return; }
    const name = nameOf(i);
    const toy = toyAt(i);
    if (item === 'food') {
      sfx.munch(); later(sfx.munch, 700);
      wiggle(i, [{ scale: '1 1' }, { scale: '1.12 .86' }, { scale: '1 1' }, { scale: '1.1 .88' }, { scale: '1 1' }, { scale: '1.08 .9' }, { scale: '1 1' }], 1400);
      const snack = itemImage('food'); snack.className = 'hp-snack'; toy.append(snack);
      later(() => snack.remove(), 1400);
      burst(i, 'crumb', 5);
      saved.animals[i].care = '吃飽了！';
      line(name, rand(['好好吃！謝謝洛明！', '嗯～好香喔！' + name + '吃飽了。', '喀滋喀滋！' + name + '最喜歡吃這個！']));
      if (saved.tutorial === 'care') finishTutorial();
    } else if (item === 'shower') {
      sfx.splash();
      const rain = document.createElement('span'); rain.className = 'hp-rain'; toy.append(rain);
      later(() => rain.remove(), 1600);
      burst(i, 'bubble', 8);
      wiggle(i, [{ rotate: '0deg' }, { rotate: '8deg' }, { rotate: '-8deg' }, { rotate: '6deg' }, { rotate: '0deg' }], 1200);
      later(() => { sfx.shake(); wiggle(i, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], 500); burst(i, 'sparkle', 6); }, 1650);
      saved.animals[i].care = '洗乾淨了！';
      line(name, '嘩啦嘩啦！甩一甩，' + name + '洗得香香的！');
    } else if (item === 'bed') {
      if (play.sleepTimers.has(i)) { wake(i); return; }
      sfx.lullaby();
      toy.classList.add('sleeping');
      const z = document.createElement('span'); z.className = 'hp-zzz'; z.textContent = 'z z z'; toy.append(z);
      const bed = itemImage('bed'); bed.className = 'hp-zzz hp-bed'; toy.append(bed);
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
    animalNoise(i);
    if (play.dance) { wiggle(i, [{ rotate: '0deg' }, { rotate: '360deg' }], 700); burst(i, 'note', 3); return; }
    const need = play.needs.get(i);
    if (need) {
      wiggle(i, hop(14), 500);
      later(() => line(nameOf(i), NEEDS[need](nameOf(i))), 600);
      pulseTool(need);
      return;
    }
    const react = rand(['jump', 'spin', 'giggle']);
    if (react === 'jump') { sfx.boing(); wiggle(i, hop(40), 750); }
    if (react === 'spin') { sfx.pop(); wiggle(i, [{ rotate: '0deg' }, { rotate: '-360deg' }], 800); }
    if (react === 'giggle') { wiggle(i, [{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 600); }
    burst(i, 'heart', 3);
    later(() => line(nameOf(i), rand(['嘻嘻，好癢喔！', nameOf(i) + '好開心！', '再摸摸我！', nameOf(i) + '喜歡洛明！'])), 650);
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
        if (meetNeed(i, 'ball') === 'met') line(nameOf(i), nameOf(i) + '玩到球了，好開心！');
        else if (b.kicks % 2 === 0) line(nameOf(i), rand([nameOf(i) + '踢到球了！', '碰！' + nameOf(i) + '把球踢走囉！', nameOf(i) + '最快！']));
        animalNoise(i);
        b.kicks++;
        if (b.kicks < 4) kickBall();
        else { burst(i, 'heart', 4); }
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
    play.dance = { nodes: [] };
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
    play.dance.end = later(() => { stopDance(); sfx.tada(); ids.forEach(i => burst(i, 'heart', 4)); line('跳完了！', '跳得好棒！大家好開心！'); scheduleNeed(5000); }, length);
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
    sfx.pop(); later(sfx.boing, 200);
    animalNoise(i);
    burst(i, 'sparkle', 6);
    if (h.hidden.size) line('找到了！', '找到' + nameOf(i) + '了！還有' + h.hidden.size + '個朋友躲著喔。');
    else {
      later(() => { sfx.tada(); located().forEach(n => { burst(n, 'heart', 5); wiggle(n, hop(30), 700); }); }, 600);
      line('全部找到了！', '全部找到了！洛明好厲害！送你三塊積木。要再玩一次嗎？點躲貓貓。');
      later(() => rewardBricks(3), 1400);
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
      b.addEventListener('click', () => { moveAnimalHome(here, id); say(nameOf(here) + '搬到' + habitats[id] + '囉！'); });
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
    });
    const end = e => {
      if (drag?.id !== e.pointerId) return;
      const d = drag; drag = undefined;
      residents.querySelectorAll('.hp-over').forEach(t => t.classList.remove('hp-over'));
      if (!d.ghost) { if (e.type === 'pointerup') use(id); return; }
      d.ghost.remove();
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
    if (id === 'ball') return startBall(selected);
    const target = [...play.needs.entries()].find(([, need]) => need === id)?.[0] ?? selected;
    give(id, target);
  }
  function showToolbar() {
    parts.replaceChildren();
    parts.classList.add('hp-bar');
    ITEMS.forEach(item => {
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
    });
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
  const recorded = new Set(palettes.flat().map(c => c.name));
  const baseVoiceKey = pieceVoiceKey;
  pieceVoiceKey = function (species, part, color) {
    return recorded.has(color) ? baseVoiceKey(species, part, color) : 'kav:' + pieceCue(species, part, color);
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
    give, use, addNeed, findAnimal, rewardBricks, planBuild: s => planBuild(s), looksFor
  };
})();
