const animal = document.querySelector('#animal');
const parts = document.querySelector('#parts');
const step = document.querySelector('#step');
const hint = document.querySelector('#hint');
const crossing = document.querySelector('#crossing');
const basketFill = document.querySelector('#basket-fill');
const bridge = document.querySelector('#bridge');
const props = document.querySelector('#props');
const marker = document.querySelector('#chapter-label');
const voice = new Audio();
const animalSound = new Audio();
// A single narration gate for recorded clips, shared Mandarin speech and animal-call prompts.
let narrationId = 0, narrationBusy = false, narrationEnd = [], narrationTimer = 0;
function unlockNarration(id, ok = true) {
  if (id !== narrationId) return;
  clearTimeout(narrationTimer); narrationBusy = false;
  document.body.classList.remove('aw-listening');
  const pending = narrationEnd.splice(0);
  pending.forEach(fn => { if (id === narrationId) fn(ok); });
}
function beginNarration() {
  const id = ++narrationId;
  narrationEnd = []; clearTimeout(narrationTimer);
  narrationBusy = true; document.body.classList.add('aw-listening');
  // Fail open if a media device cannot report completion.
  narrationTimer = setTimeout(() => unlockNarration(id, false), 90000);
  return id;
}
function cancelNarration() {
  ++narrationId; narrationEnd = []; clearTimeout(narrationTimer);
  narrationBusy = false; document.body.classList.remove('aw-listening');
}
function afterNarration(fn) {
  if (narrationBusy) narrationEnd.push(fn);
  else { const id = narrationId; setTimeout(() => { if (id === narrationId) fn(true); }, 0); }
}
if (window.KAVoice) {
  const originalSay = KAVoice.say.bind(KAVoice), originalStop = KAVoice.stop.bind(KAVoice);
  KAVoice.say = (line, opts = {}) => {
    voice.pause(); const id = beginNarration();
    originalSay(line, { ...opts, onEnd: ok => { if (id !== narrationId) return; unlockNarration(id, ok); opts.onEnd?.(ok); } });
  };
  KAVoice.stop = () => { originalStop(); cancelNarration(); };
}
for (const name of ['pointerdown','pointerup','click','keydown']) {
  document.addEventListener(name, e => {
    if (!narrationBusy || !e.target.closest('main')) return;
    if (name === 'keydown' && !['Enter',' '].includes(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
}
const animalClips = ['fox', 'rabbit', 'beaver', 'squirrel', 'panda', 'goat', 'owl', 'giraffe', 'elephant'];

function playAnimalSound(species, then) {
  animalSound.pause();
  const id = then ? beginNarration() : null;
  const done = () => { if (!then || id !== narrationId) return; animalSound.onended = null; unlockNarration(id); then(); };
  animalSound.onended = then ? done : null;
  animalSound.onerror = then ? done : null;
  animalSound.src = 'animal-sounds/' + animalClips[species] + '.wav';
  animalSound.play().catch(done);
}
const colors = { 橘色: '#cf702e', 白色: '#fff1d5', 粉紅色: '#dc8c99', 棕色: '#985c35', 綠色: '#61804c', 黃色: '#e5b449', 米色: '#e2cda6' };
const shapes = { 三角形: 'triangle', 圓形: 'circle', 橢圓形: 'oval', 長方形: 'rectangle', 半圓形: 'semicircle', 正方形: 'square', 梯形: 'trapezoid' };
let chapterIndex = 0;
let currentClip = 'intro';
let motion;

// Lines rewritten after the narration was recorded: read with the shared voice instead of the old .wav.
const rewrittenClips = {
  'work-discovery-0': () => discoveries[0].cue,
  '0-solved': () => story.chapters[0].solved,
  'work-fox-reward': () => story.chapters[0].solved + ' ' + workshopSpeech['tutorial-build'],
  'work-quiz-1-0': () => story.chapters[1].question,
  'work-quiz-2-1': () => extraQuestions[2].cue,
  '1-play-0': () => story.chapters[1].rounds[0].cue,
  '1-play-1': () => story.chapters[1].rounds[1].cue
};

// Story 2 (chapter 3 on) has no recorded .wav files: its lines are read with the shared Dino World voice.
function unrecordedText(clip) {
  let m;
  if ((m = clip.match(/^book-(intro|finish)-(\d)$/))) return story.books[+m[2]][m[1]];
  const n = +((clip.match(/(\d)/) || [])[1]);
  if (!(n >= 3)) return null;
  const ch = story.chapters[n];
  if ((m = clip.match(/^work-guess-hint-\d$/))) return animalSoundHints[n];
  if (/^work-animal-fact-\d$/.test(clip)) return animalFacts[n];
  if (/^work-encounter-\d$/.test(clip)) return encounters[n];
  if ((m = clip.match(/^\d-play-(\d)$/))) return ch.rounds[+m[1]].cue;
  if (/^work-discovery-\d$/.test(clip)) return discoveries[n].cue;
  if ((m = clip.match(/^work-quiz-\d-(\d)$/))) return +m[1] === 0 ? ch.question : extraQuestions[n].cue;
  if ((m = clip.match(/^work-clue-\d-(\d)$/))) return discoveries[n].hints[+m[1]];
  if (/^work-learn-\d$/.test(clip)) return discoveries[n].feedback;
  if (/^\d-solved$/.test(clip)) return ch.solved;
  if ((m = clip.match(/^\d-hint-(\d)$/))) return ch.rounds[+m[1]].hint || ch.rounds[+m[1]].cue;
  return null;
}

function speak(clip) {
  voice.pause(); window.KAVoice?.stop();
  if (clip.startsWith('work-kav:')) { window.KAVoice?.say(clip.slice(9)); return; }
  if (rewrittenClips[clip]) { window.KAVoice?.say(rewrittenClips[clip]()); return; }
  const tts = unrecordedText(clip);
  if (tts) { window.KAVoice?.say(tts); return; }
  voice.src = (clip.startsWith('work-') ? 'workshop-voice/' : 'story-voice/') + clip + '.wav?v=story-shapes';
  const id = beginNarration();
  voice.onended = () => unlockNarration(id);
  const failed = () => { if (id !== narrationId || !narrationBusy) return; const pending = narrationEnd.slice(); if (hint.textContent && window.KAVoice) { KAVoice.say(hint.textContent); narrationEnd.push(...pending); } else unlockNarration(id, false); };
  voice.onerror = failed;
  voice.play().catch(failed);
}

// Story and workshop modes fit one screen: shrink the board (keeping its shape) until the page no longer scrolls.
function fitStoryBoard() {
  const b = document.querySelector('.board');
  b.style.maxWidth = '';
  if (!document.body.classList.contains('aw-fit') || b.classList.contains('animal-shelf')) return;
  const over = document.documentElement.scrollHeight - innerHeight;
  if (over > 0) b.style.maxWidth = Math.max(150, (b.offsetHeight - over - 2) * 1.8) + 'px';
}
document.body.classList.add('aw-story', 'aw-fit');
addEventListener('resize', fitStoryBoard);

function scene(title, message, clip, aloud = true) {
  requestAnimationFrame(fitStoryBoard);
  animal.onclick = null; props.onclick = null;
  animal.classList.remove('aw-story-touch'); props.classList.remove('aw-story-touch');
  animalSound.pause();
  animalSound.onended = null;
  voice.pause();
  window.KAVoice?.stop(); cancelNarration();
  step.textContent = title;
  hint.textContent = message;
  document.querySelector('#pattern-strip').hidden = true;
  document.querySelector('#stage')?.replaceChildren();
  currentClip = clip;
  if (aloud) speak(clip);
}

function choices(options, onChoose) {
  const restoreFocus = parts.contains(document.activeElement);
  parts.replaceChildren();
  options.forEach((option, index) => {
    const button = document.createElement('button');
    button.disabled = Boolean(option.disabled);
    if (option.locked) { button.classList.add('aw-locked'); const lock = document.createElement('span'); lock.className = 'aw-lock'; lock.textContent = '🔒'; button.append(lock); }
    if (option.preview) {
      button.classList.add('animal-option');
      if (option.status) button.setAttribute('aria-label', option.label + '，' + option.status);
    }
    if (option.shapeOnly || option.pictureOnly) {
      button.classList.add(option.shapeOnly ? 'shape-choice' : 'picture-choice');
      button.setAttribute('aria-label', option.label);
    } else {
      button.textContent = option.label;
    }
    if (option.color) {
      const tile = document.createElement('span');
      tile.className = 'tile ' + shapes[option.shape];
      tile.style.setProperty('--piece', colors[option.color]);
      tile.setAttribute('aria-hidden', 'true');
      button.prepend(tile);
    }
    if (option.icons) {
      // Felt art for the counting / size / pattern mini-games: [src, count, scale]. Falls back to the emoji if a file is missing.
      const picture = document.createElement('span');
      const [src, count = 1, scale = 1] = option.icons;
      picture.className = 'choice-picture icons' + (count > 1 || option.icons[3] ? ' many' : '');
      picture.style.setProperty('--s', scale);
      picture.style.setProperty('--n', count);
      picture.setAttribute('aria-hidden', 'true');
      for (let n = 0; n < count; n++) {
        const img = document.createElement('img');
        img.alt = ''; img.draggable = false; img.src = src;
        img.onerror = () => { picture.className = 'choice-picture'; picture.style.fontSize = scale + 'em'; picture.textContent = option.picture || ''; };
        picture.append(img);
      }
      button.prepend(picture);
      button.setAttribute('aria-label', option.label);
    } else if (option.art) {
      // Gemini art goes in story-items/<id>.png; until then the .svg placeholder shows.
      const picture = document.createElement('span');
      picture.className = 'choice-picture art';
      picture.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.src = 'story-items/' + option.art + '.png';
      img.onerror = () => {
        img.onerror = null;
        // Stories 2-3: no SVG stand-in, fall back to the emoji picture.
        if (option.picture) { picture.className = 'choice-picture'; picture.textContent = option.picture; }
        else img.src = 'story-items/' + option.art + '.svg';
      };
      picture.append(img);
      button.prepend(picture);
    } else if (option.picture || option.imageClass) {
      const picture = document.createElement('span');
      picture.className = option.imageClass ? 'activity-thumb ' + option.imageClass : 'choice-picture' + (option.picture === '🎀' ? ' blue-ribbon' : '');
      picture.textContent = option.picture || '';
      picture.setAttribute('aria-hidden', 'true');
      button.prepend(picture);
    }
    if (option.size) {
      const log = document.createElement('span');
      log.className = 'log ' + option.size;
      log.setAttribute('aria-hidden', 'true');
      button.prepend(log);
    }
    if (option.preview) button.prepend(option.preview);
    if (option.requirements) button.append(option.requirements);
    if (option.status) {
      const status = document.createElement('small');
      status.textContent = option.status;
      button.append(status);
    }
    if (options.length === 1) button.classList.add('primary');
    button.addEventListener('click', () => onChoose(index, button));
    parts.append(button);
  });
  if (restoreFocus) parts.firstElementChild?.focus();
}

function next(label, action) {
  choices([{ label, picture: /組裝/.test(label) ? '🧩' : /家園|森林/.test(label) ? '🏡' : /獎牌/.test(label) ? '🏅' : '▶' }], action);
}
function spokenAdvance(action) {
  next('▶', action);
  const b = parts.firstElementChild;
  afterNarration(ok => { if (ok && b?.isConnected && mode === 'story') action(); });
}
function touchStoryObject(el, action) {
  el.classList.add('aw-story-touch');
  el.onclick = () => { if (!narrationBusy && mode === 'story') action(); };
}


// Shuffle answer positions; returns [shuffled options, map from shown index to original index].
function shuffled(options) {
  const order = options.map((_, n) => n);
  for (let n = order.length - 1; n > 0; n--) { const k = Math.floor(Math.random() * (n + 1)); [order[n], order[k]] = [order[k], order[n]]; }
  return [order.map(n => options[n]), order];
}
// Two tries, then show the right answer: it glows and Milo taps it himself.
function revealAnswer(shownIndex) {
  const button = parts.children[shownIndex];
  if (button) button.classList.add('reveal');
}
function logAnswer(q, qid, given, expected, correct, tryNo) {
  try { window.KA?.answer({ q, qid, given, expected, correct, tryNo, topic: 'story' }); } catch {}
}

function incorrect(button, message) {
  hint.textContent = '再試一次！' + message;
  speak('retry');
  button.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 350 });
}

function move(to, lift = 38) {
  motion?.cancel();
  const from = animal.style.left;
  animal.style.left = to + '%';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  motion = animal.animate([
    { left: from, translate: '0 0' },
    { translate: '0 -' + lift + 'px' },
    { left: to + '%', translate: '0 0' }
  ], { duration: 450, easing: 'ease-in-out' });
}

function introduce(aloud = true) {
  const species = chapterIndex;
  animal.classList.add('hidden');
  marker.textContent = '聽聲音猜動物';
  scene('聽聽看，誰來了？', '聽聲音，再點一隻動物。', 'work-guess-animal', false);
  const book = bookOf(species);
  let misses = 0;
  const options = story.chapters.slice(book.start, book.end).map(({ name }, n) => ({
    label: name, preview: animalPreview(book.start + n), pictureOnly: true
  }));
  options.push({ label: '再聽一次', picture: '🔊' });
  choices(options, choice => {
    const picked = choice === options.length - 1 ? story.chapters.length : book.start + choice;
    if (picked === story.chapters.length) {
      voice.pause();
      playAnimalSound(species, () => speak('work-guess-animal'));
      return;
    }
    if (picked !== species) {
      hint.textContent = animalSoundHints[species];
      if (++misses >= 2) revealAnswer(species - book.start);
      playAnimalSound(species, () => speak('work-guess-hint-' + species));
      return;
    }
    revealAnimalFact(species);
  });
  if (aloud) playAnimalSound(species, () => speak('work-guess-animal'));
}

function revealAnimalFact(species) {
  const chapter = story.chapters[species];
  showAnimal(species);
  marker.textContent = '動物小發現';
  scene(chapter.name, animalFacts[species], 'work-animal-fact-' + species);
  spokenAdvance(revealEncounter);
  touchStoryObject(animal, revealEncounter);
}

function revealEncounter() {
  const chapter = story.chapters[chapterIndex];
  motion?.cancel();
  animal.className = 'fox ' + chapter.style;
  animal.setAttribute('aria-label', '木頭' + chapter.name);
  animal.style.left = '31%';
  showAnimal(chapterIndex);
  const book = bookOf(chapterIndex);
  board.dataset.storyArt = chapter.art || ['creek', 'garden', 'bridge'][chapterIndex];
  marker.textContent = chapter.name + '　' + (chapterIndex - book.start + 1) + '／' + (book.end - book.start);
  scene('遇見' + chapter.name, encounters[chapterIndex], 'work-encounter-' + chapterIndex);
  spokenAdvance(() => activity(0));
  touchStoryObject(animal, () => activity(0));
}

function crossCreek(index) {
  saved.activity = {chapter:chapterIndex,round:index}; save();
  const round = story.chapters[0].rounds[index];
  const rocks = [['圓形', 58], ['三角形', 72], ['長方形', 86]];
  const restoreFocus = crossing.contains(document.activeElement);
  let jumped = false, misses = 0;
  board.dataset.storyArt = 'creek';
  animal.style.top = '59%';
  scene('跳過形狀石頭', round.cue, '0-play-' + index);
  parts.replaceChildren();
  crossing.replaceChildren(...rocks.map(([shape, x], rock) => {
    const stone = document.createElement('button');
    stone.type = 'button';
    stone.className = 'story-stone ' + shapes[shape];
    stone.style.left = x + '%';
    stone.setAttribute('aria-label', shape + '石頭');
    stone.classList.toggle('visited', rock < index);
    stone.addEventListener('click', () => {
      if (jumped) return;
      if (shape !== round.shape) {
        hint.textContent = round.hint;
        if (++misses >= 2) crossing.children[rocks.findIndex(x => x[0] === round.shape)]?.classList.add('reveal');
        speak('work-rock-hint-' + index);
        stone.animate([{ rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 230 });
        return;
      }
      jumped = true;
      stone.classList.add('visited');
      move(x, 45);
      const nextStep = () => {
        if (mode !== 'story' || !stone.isConnected) return;
        if (index + 1 < rocks.length) crossCreek(index + 1);
        else {
          crossing.querySelectorAll('button').forEach(button => { button.disabled = true; });
          animal.style.left = '78%';
          animal.style.top = '83%';
          discover();
        }
      };
      if (motion?.playState === 'running') motion.finished.then(nextStep).catch(() => {});
      else nextStep();
    });
    return stone;
  }));
  if (restoreFocus) crossing.firstElementChild.focus({ preventScroll: true });
}

// v2.1: every mini-game is played inside the scene. Three big "stations" stand on the ground;
// Milo taps one, the game counts its pictures aloud, then the animal acts on the right one.
const stage = document.querySelector('#stage');
const zhNum = n => n <= 10 ? '零一二三四五六七八九十'[n] : n < 20 ? '十' + (n % 10 ? '零一二三四五六七八九'[n % 10] : '') : '零一二三四五六七八九'[Math.floor(n / 10)] + '十' + (n % 10 ? '零一二三四五六七八九'[n % 10] : '');
const sizeOf = { 短木頭: 'short', 中等木頭: 'medium', 長木頭: 'long', 短竹子: 'short', 中等竹子: 'medium', 長竹子: 'long' };
const stationX = [47, 68, 89];
const unitOf = src => /carrot|bamboo/.test(src) ? '根' : /firefly/.test(src) ? '隻' : /hurdle/.test(src) ? '個' : /bucket/.test(src) ? '桶' : '顆';

function iconImg(src, cls) {
  const img = document.createElement('img');
  img.src = src; img.alt = ''; img.draggable = false;
  if (cls) img.className = cls;
  return img;
}
// Pictures in rows of five, a little gap after each ten, so tens are easy to see.
function tenFrame(src, n) {
  const grid = document.createElement('div');
  grid.className = 'aw-frame' + (n > 15 ? ' dense' : '');
  for (let k = 0; k < n; k++) {
    const img = iconImg(src);
    if (k % 10 === 0 && k) img.classList.add('new-ten');
    grid.append(img);
  }
  return grid;
}
function roundOptions(round) {
  if (round.math) return round.values.map(v => ({ label: v + unitOf(round.src), value: v }));
  if (round.shapes) return round.shapes.map(shape => ({ label: shape + '石頭', shape }));
  return round.choices.map((label, n) => ({ label, icon: round.icons?.[n], size: sizeOf[label], picture: round.pictures?.[n] }));
}
function fillStation(card, option, round) {
  if (round.math) {
    const num = document.createElement('b');
    num.className = 'aw-num';
    num.textContent = round.math === 'count' ? '?' : option.value;
    card.append(num, tenFrame(round.src, option.value));
  } else if (option.shape) {
    const tile = document.createElement('span');
    tile.className = 'tile aw-stone ' + shapes[option.shape];
    card.append(tile);
  } else if (option.size) {
    const log = document.createElement('span');
    log.className = 'log aw-log ' + option.size + (/竹子/.test(option.label) ? ' bamboo' : '');
    card.append(log);
  } else if (option.icon) {
    const [src, count = 1, scale = 1] = option.icon;
    const box = document.createElement('div');
    box.className = 'aw-icons';
    box.style.setProperty('--s', scale);
    for (let k = 0; k < count; k++) box.append(iconImg(src));
    card.append(box);
  } else {
    const pic = document.createElement('span');
    pic.className = 'aw-emoji';
    pic.textContent = option.picture || option.label;
    card.append(pic);
  }
}
function showEquation(round) {
  const strip = document.querySelector('#pattern-strip');
  const bits = [];
  const num = t => Object.assign(document.createElement('b'), { textContent: t, className: 'eq' });
  if (round.sequence) round.sequence.forEach(src => bits.push(iconImg(src)));
  else if (round.math === 'count') bits.push(iconImg(round.src), num(round.a));
  else if (round.math) bits.push(iconImg(round.src), num(round.a), num(round.math === 'add' ? '＋' : '－'), num(round.b), num('＝'));
  else return;
  bits.push(Object.assign(document.createElement('b'), { textContent: '?' }));
  strip.replaceChildren(...bits);
  strip.hidden = false;
}
// Light up each picture in turn, then say the number.
function countUp(card, then) {
  const imgs = [...card.querySelectorAll('.aw-frame img')];
  if (!imgs.length) { then(); return; }
  const step = Math.min(160, 2000 / imgs.length);
  imgs.forEach((img, k) => setTimeout(() => img.classList.add('lit'), k * step));
  setTimeout(() => {
    if (!card.isConnected) return;
    const num = card.querySelector('.aw-num');
    if (num) num.textContent = imgs.length;
    voice.pause();
    window.KAVoice?.say(zhNum(imgs.length));
    afterNarration(() => { if (card.isConnected) then(); });
  }, imgs.length * step + 120);
}

function relatedMath(round) {
  const a = round.math === 'sub' ? round.a : Math.max(1, round.a - 1);
  const b = round.b || 0;
  const value = round.math === 'add' ? a+b : round.math === 'sub' ? a-Math.max(1,b-1) : a;
  const actualB = round.math === 'sub' ? Math.max(1,b-1) : b;
  const cue = round.math === 'count' ? '找一找剛好' + a + '個的那一堆。' : '再想一題，' + a + (round.math === 'add' ? '加' : '減') + actualB + '等於多少？';
  return {...round,a,b:actualB,values:[Math.max(0,value-1),value,value+1],answer:1,cue};
}
function teachMath(round, done) {
  const strip = document.querySelector('#pattern-strip');
  const value = round.values[round.answer];
  const demo = document.createElement('div'); demo.className = 'aw-math-demo';
  const add = round.math === 'add', sub = round.math === 'sub';
  const count = add ? round.a + round.b : round.a;
  const pics = tenFrame(round.src, count); demo.append(pics);
  const label = document.createElement('strong'); label.textContent = '?'; demo.append(label);
  strip.querySelector('.aw-math-demo')?.remove(); strip.append(demo);
  const imgs = [...pics.children];
  imgs.forEach((img,k) => { if (add && k >= round.a) img.classList.add('aw-added'); if(sub && k >= value) img.classList.add('aw-takeaway'); });
  const explanation = add ? zhNum(round.a)+'個加上'+zhNum(round.b)+'個，合起來是'+zhNum(value)+'個。' : sub ? '原本有'+zhNum(round.a)+'個，拿走'+zhNum(round.b)+'個，還有'+zhNum(value)+'個。' : '我們一起數，一共有'+zhNum(value)+'個。';
  hint.textContent = explanation; window.KAVoice?.say(explanation);
  imgs.forEach((img,k)=>setTimeout(()=>{ if(img.isConnected) img.classList.add('lit'); }, k*100));
  afterNarration(() => { label.textContent = value; demo.remove(); done(); });
}
function activity(index, practice = null) {
  saved.activity = {chapter:chapterIndex,round:index}; save();
  if (chapterIndex === 0) {
    crossCreek(index);
    return;
  }
  const chapter = story.chapters[chapterIndex];
  const round = practice || chapter.rounds[index];
  const clip = practice ? 'work-kav:' + round.cue : chapterIndex + '-play-' + index;
  scene(chapter.play, round.cue, clip);
  parts.replaceChildren();
  animal.style.left = '17%';
  showEquation(round);
  const options = roundOptions(round);
  const [shown, order] = shuffled(options);
  let misses = 0;
  let busy = false;
  touchStoryObject(animal, () => { if (!busy) speak(clip); });
  const qid = 'aw-' + chapterIndex + '-play-' + index;
  const cards = shown.map((option, k) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'aw-station' + (round.math ? ' math' : '');
    card.style.left = stationX[k] + '%';
    card.setAttribute('aria-label', round.math === 'count' ? '第' + (k + 1) + '堆' : option.label);
    fillStation(card, option, round);
    card.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      cards.forEach(c => c.querySelectorAll('.lit').forEach(i => i.classList.remove('lit')));
      const picked = order[k];
      const judge = () => {
        busy = false;
        if (!card.isConnected) return;
        const right = picked === round.answer;
        logAnswer(round.cue, qid, options[picked].label, options[round.answer].label, right, misses + 1);
        if (!right) {
          misses++;
          if (misses >= 2) {
            if (round.math) {
              teachMath(round, () => { if (card.isConnected) cards[order.indexOf(round.answer)].classList.add('reveal'); });
              return;
            }
            cards[order.indexOf(round.answer)].classList.add('reveal');
          }
          card.animate([{ rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 260 });
          const again = round.math ? '再試一次！' + (round.math === 'count' ? '找一找剛好 ' + round.a + ' 個的那一堆。' : '數一數，' + (misses >= 2 ? '發亮的那一堆就是答案，點點看！' : '哪一堆是答案？')) : '再試一次！' + (round.hint || '');
          hint.textContent = again;
          if (round.hint && !round.math) speak(chapterIndex + '-hint-' + index); else window.KAVoice?.say(again);
          return;
        }
        busy = true;
        win(card, k, round, () => {
          if (misses >= 2 && round.math && !practice) activity(index, relatedMath(round));
          else if (index + 1 < chapter.rounds.length) activity(index + 1);
          else { stage.replaceChildren(); discover(); }
        });
      };
      if (round.math) countUp(card, judge); else judge();
    });
    return card;
  });
  stage.replaceChildren(...cards);
  if (chapterIndex === 1 && round.math) {
    const helper = document.createElement('button');
    helper.className = 'aw-carrot-help'; helper.setAttribute('aria-label','一起數胡蘿蔔'); helper.append(iconImg('story-art/carrot.png'));
    helper.addEventListener('click', () => { if (!busy) teachMath(round, () => {}); });
    stage.append(helper);
  }
}

// The right answer: the card glows, its pictures hop over to the animal, and the animal jumps for joy.
function win(card, k, round, then) {
  card.classList.add('won');
  cardsDisabled(true);
  const cheer = round.math ? '答對了！' + zhNum(round.values[round.answer]) + unitOf(round.src) + '！' : '答對了！';
  hint.textContent = cheer;
  voice.pause();
  window.KAVoice?.say(cheer);
  playAnimalSound(chapterIndex);
  if (chapterIndex === 1) {
    basketFill.replaceChildren();
    const total = round.math ? round.values[round.answer] : 1;
    for(let n=0;n<total;n++) basketFill.append(iconImg('story-art/carrot.png'));
    basketFill.setAttribute('aria-label', total + '根胡蘿蔔');
  }
  if (chapterIndex === 2) bridge.append(document.createElement('i'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    const a = (chapterIndex === 1 ? basketFill : animal).getBoundingClientRect();
    [...card.querySelectorAll('img, .tile, .log, .aw-emoji')].slice(0, 12).forEach((el, n) => {
      const r = el.getBoundingClientRect();
      el.animate([{ translate: '0 0', scale: 1, opacity: 1 }, { translate: (a.left + a.width / 2 - r.left) + 'px ' + (a.top + a.height / 2 - r.top) + 'px', scale: .4, opacity: 0 }],
        { duration: 600, delay: 400 + n * 45, easing: 'ease-in', fill: 'forwards' });
    });
  }
  move(stationX[k] - 14, 70);
  setTimeout(() => { if (card.isConnected) move(17, 50); }, 1100);
  setTimeout(() => { if (!card.isConnected) return; afterNarration(() => { if (mode === 'story' && card.isConnected) { cardsDisabled(false); then(); } }); }, reduce ? 900 : 1900);
}
function cardsDisabled(on) { stage.querySelectorAll('.aw-station').forEach(c => { c.disabled = on; }); }

function showDiscovery() {
  const discovery = discoveries[chapterIndex];
  board.dataset.storyArt = story.chapters[chapterIndex].clueArt || ['ribbon', 'garden', 'bridge'][chapterIndex];
  props.className = 'story-picture-clue ' + (discovery.style || 'clue-' + chapterIndex);
  props.replaceChildren();
  props.setAttribute('aria-label', discovery.item);
}

function discover() {
  saved.activity = {chapter:chapterIndex,discovery:true}; save();
  const discovery = discoveries[chapterIndex];
  showDiscovery();
  scene(discovery.title, discovery.cue, 'work-discovery-' + chapterIndex);
  spokenAdvance(() => question());
  touchStoryObject(props, () => question());
}

function question(index = 0) {
  saved.activity = {chapter:chapterIndex,quiz:index}; save();
  const chapter = story.chapters[chapterIndex];
  const prompts = [
    { cue: chapter.question, options: chapter.answers, answer: chapter.correct },
    extraQuestions[chapterIndex]
  ];
  const prompt = prompts[index];
  const clip = 'work-quiz-' + chapterIndex + '-' + index;
  props.classList.toggle('follow-up', index === 1);
  scene((chapterIndex < 3 ? '森林小問題　' : '動物小問題　') + (index + 1) + '／' + prompts.length, prompt.cue, clip);
  const illustrations = discoveries[chapterIndex].answers?.[index];
  const pictures = discoveries[chapterIndex].pictures?.[index];
  const qOptions = prompt.options.map((label, answer) => ({
    label, art: illustrations?.[answer], picture: pictures?.[answer], pictureOnly: true
  }));
  const [qShown, qOrder] = shuffled(qOptions);
  let qMisses = 0;
  choices(qShown, shownPick => {
    const picked = qOrder[shownPick];
    logAnswer(prompt.cue, 'aw-' + chapterIndex + '-quiz-' + index, prompt.options[picked], prompt.options[prompt.answer], picked === prompt.answer, qMisses + 1);
    if (picked !== prompt.answer) {
      qMisses++;
      if (qMisses >= 2) revealAnswer(qOrder.indexOf(prompt.answer));
      hint.textContent = discoveries[chapterIndex].hints[index];
      speak('work-clue-' + chapterIndex + '-' + index);
      props.classList.remove('clue-pulse');
      void props.offsetWidth;
      props.classList.add('clue-pulse');
      return;
    }
    const complete = index === prompts.length - 1;
    if (complete) delete saved.activity; else saved.activity = {chapter:chapterIndex,quiz:index+1};
    saved.quiz = complete ? 0 : index + 1;
    if (complete) {
      saved.checkpoint = chapterIndex + 1;
      if (chapterIndex === 0 && saved.tutorial === 'story') saved.tutorial = 'build';
    }
    const reward = earnBricks(chapterIndex, complete);
    if (!complete) {
      scene('答對了！獲得 ' + reward + ' 塊積木', discoveries[chapterIndex].feedback, 'work-learn-' + chapterIndex);
      spokenAdvance(() => question(index + 1));
      return;
    }
    const tutorial = chapterIndex === 0 && saved.tutorial === 'build';
    if (tutorial) {
      scene('答對了！拿到小狐狸組裝圖', chapter.solved + ' ' + workshopSpeech['tutorial-build'], 'work-fox-reward');
      next('去組裝動物', () => openMode('workshop'));
      return;
    }
    scene('答對了！獲得 ' + reward + ' 塊積木', chapter.solved, chapterIndex + '-solved');
    const last = chapterIndex === bookOf(chapterIndex).end - 1;
    spokenAdvance(() => openMode('story'));
  });
}

function reset(aloud) {
  chapterIndex = 0;
  motion?.cancel();
  bridge.replaceChildren();
  props.className = '';
  props.replaceChildren();
  crossing.replaceChildren();
  basketFill.replaceChildren();
  board.dataset.storyArt = 'creek';
  props.removeAttribute('aria-label');
  animal.classList.add('hidden');
  marker.textContent = '第一章　星星燈不見了';
  foxCalls(aloud);
}

// v2.1 opening: the fox peeks out from behind a tree and calls Milo; tap it (or the big button) to begin.
function foxCalls(aloud = true) {
  const call = '洛明！快來幫我！';
  showAnimal(0);
  animal.style.left = '16%';
  animal.classList.add('aw-peek');
  rewrittenClips['fox-call'] = () => call;
  scene('小狐狸在叫你！', call, 'fox-call', false);
  if (aloud) playAnimalSound(0, () => window.KAVoice?.say(call));
  const tap = document.createElement('button');
  tap.type = 'button';
  tap.className = 'aw-tapfox';
  tap.setAttribute('aria-label', '點小狐狸');
  stage.replaceChildren(tap);
  const go = () => { animal.classList.remove('aw-peek'); introPages(story.introPages, 0, () => introduce()); };
  tap.addEventListener('click', go);
  next('幫小狐狸 ▶', go);
}
// Short spoken story pages with a small animation, instead of one long paragraph.
function introPages(pages, k, done, effect) {
  if (k >= pages.length) { stage.replaceChildren(); done(); return; }
  scene('第 ' + (k + 1) + ' 頁', pages[k], 'intro-page-' + k, false);
  voice.pause();
  window.KAVoice?.say(pages[k]);
  const fx = effect || (k === pages.length - 1 ? 'wind' : k === 0 ? 'lights' : 'lanterns');
  playEffect(fx);
  rewrittenClips['intro-page-' + k] = () => pages[k];
  spokenAdvance(() => introPages(pages, k + 1, done, effect));
}
function playEffect(kind) {
  const layer = document.createElement('div');
  layer.className = 'aw-fx aw-fx-' + kind;
  const pics = { wind: 'story-items/leaf.png', lights: 'story-items/sky-star.png', lanterns: 'story-items/sky-star.png', snow: 'story-items/snowflake.png', medals: 'story-items/medal-gold.png' }[kind];
  for (let n = 0; n < 9; n++) {
    const img = iconImg(pics);
    img.style.setProperty('--x', (5 + n * 11) + '%');
    img.style.setProperty('--d', (n * 0.23).toFixed(2) + 's');
    layer.append(img);
  }
  stage.replaceChildren(layer);
  if (kind === 'wind') { animal.classList.add('aw-shiver'); setTimeout(() => animal.classList.remove('aw-shiver'), 1500); }
}

// Opens a story's first page (Story 2 on): its intro, then the sound-guess for its first animal.
function startBook(k, aloud = true) {
  const book = story.books[k];
  chapterIndex = book.start;
  motion?.cancel();
  bridge.replaceChildren(); basketFill.replaceChildren(); crossing.replaceChildren();
  props.className = ''; props.replaceChildren(); props.removeAttribute('aria-label');
  board.dataset.storyArt = story.chapters[book.start].art;
  animal.classList.add('hidden');
  marker.textContent = '第' + '一二三'[k] + '個故事　' + book.title;
  const pages = book.intro.replace(/^洛明，/, '').split(/(?<=[。！])/).map(t => t.trim()).filter(Boolean);
  introPages(pages, 0, () => introduce(), k === 1 ? 'snow' : 'medals');
}

document.querySelector('#listen').addEventListener('click', () => { if (currentClip === 'work-guess-animal') playAnimalSound(chapterIndex, () => speak(currentClip)); else speak(currentClip); });

// v1.7 Story 3 finale: Milo hangs a medal on each of the 9 friends.
rewrittenClips['medal-start'] = () => '點一位朋友，幫牠掛上獎牌。';
rewrittenClips['medal-finish'] = () => story.medalFinish;
const medalNames = ['跳最高獎', '跑最快獎', '最會搭橋獎', '爬樹最快獎', '翻跟斗獎', '爬山冠軍', '眼睛最亮獎', '最高個子獎', '噴水最遠獎'];
function medalCeremony(aloud = true) {
  const given = new Set(saved.medalPlacements || []);
  board.dataset.storyArt = 'podium';
  animal.classList.add('hidden');
  marker.textContent = '頒獎台';
  scene('掛上獎牌', rewrittenClips['medal-start'](), 'medal-start', aloud);
  parts.replaceChildren();
  const stand = document.createElement('div');
  stand.className = 'medal-stand';
  story.chapters.forEach((chapter, n) => {
    const spot = document.createElement('button');
    spot.type = 'button';
    spot.className = 'medal-spot';
    spot.setAttribute('aria-label', chapter.name + '，' + medalNames[n]);
    spot.append(animalPreview(n));
    const tag = document.createElement('small');
    tag.textContent = chapter.name;
    spot.append(tag);
    if (given.has(n)) { spot.classList.add('has-medal'); const badge = document.createElement('span'); badge.className = 'medal-badge'; badge.textContent = '🥇'; spot.append(badge); }
    spot.addEventListener('click', () => {
      const line = chapter.name + '，' + medalNames[n] + '！';
      hint.textContent = line;
      if (!given.has(n)) {
        given.add(n); saved.medalPlacements = [...given]; save();
        spot.classList.add('has-medal');
        const medal = document.createElement('span');
        medal.className = 'medal-badge';
        medal.textContent = '🥇';
        medal.setAttribute('aria-hidden', 'true');
        spot.append(medal);
      }
      step.textContent = '掛上獎牌　' + given.size + '／9';
      voice.pause();
      playAnimalSound(n, () => window.KAVoice?.say(line));
      if (given.size === story.chapters.length) {
        saved.medals = true;
        save();
        setTimeout(() => {
          if (!stand.isConnected) return;
          afterNarration(() => { if (!stand.isConnected) return;
          scene('大家都有獎牌了！', story.medalFinish, 'medal-finish');
          next('再去冒險', () => { stand.remove(); saved.checkpoint = 0; saved.book = 0; saved.medalPlacements = []; save(); reset(true); });
          });
        }, 1600);
      }
    });
    stand.append(spot);
  });
  board.append(stand);
  requestAnimationFrame(fitStoryBoard);
}
window.__test = Object.assign(window.__test || {}, { medalCeremony });

// Felt backdrops for stories 2-3: use story-art/<name>.jpg when it exists, else the CSS stand-in.
(() => {
  const board = document.querySelector('.board');
  const felt = ['snow-forest','bamboo','snow-peak','snow-cave','night-forest','sports-field','tall-tree','river-field','podium'];
  const ok = {};
  const check = () => {
    const name = board.dataset.storyArt;
    board.classList.remove('aw-art');
    if (!felt.includes(name)) return;
    if (ok[name] === true) { board.classList.add('aw-art'); return; }
    if (ok[name] === false) return;
    const im = new Image();
    im.onload = () => { ok[name] = true; if (board.dataset.storyArt === name) board.classList.add('aw-art'); };
    im.onerror = () => { ok[name] = false; };
    im.src = 'story-art/' + name + '.jpg';
  };
  if (board) { new MutationObserver(check).observe(board, { attributes: true, attributeFilter: ['data-story-art'] }); check(); }
})();
