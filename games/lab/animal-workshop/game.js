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
const animalClips = ['fox', 'rabbit', 'beaver', 'squirrel', 'panda', 'goat', 'owl', 'giraffe', 'elephant'];

function playAnimalSound(species, then) {
  animalSound.pause();
  animalSound.onended = then || null;
  animalSound.src = 'animal-sounds/' + animalClips[species] + '.wav';
  animalSound.play().catch(() => {
    if (then && animalSound.onended === then) then();
  });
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
  'work-quiz-2-1': () => extraQuestions[2].cue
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
  voice.pause();
  if (rewrittenClips[clip]) { window.KAVoice?.say(rewrittenClips[clip]()); return; }
  const tts = unrecordedText(clip);
  if (tts) { window.KAVoice?.say(tts); return; }
  voice.src = (clip.startsWith('work-') ? 'workshop-voice/' : 'story-voice/') + clip + '.wav?v=story-shapes';
  voice.play().catch(() => {});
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
  animalSound.pause();
  animalSound.onended = null;
  voice.pause();
  step.textContent = title;
  hint.textContent = message;
  document.querySelector('#pattern-strip').hidden = true;
  currentClip = clip;
  if (aloud) speak(clip);
}

function choices(options, onChoose) {
  const restoreFocus = parts.contains(document.activeElement);
  parts.replaceChildren();
  options.forEach((option, index) => {
    const button = document.createElement('button');
    button.disabled = Boolean(option.disabled);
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
  choices([{ label }], action);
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
  const options = story.chapters.slice(book.start, book.end).map(({ name }, n) => ({
    label: name, preview: animalPreview(book.start + n), pictureOnly: true
  }));
  options.push({ label: '再聽一次', picture: '🔊' });
  choices(options, choice => {
    const picked = choice === options.length - 1 ? story.chapters.length : book.start + choice;
    if (picked === story.chapters.length) {
      voice.pause();
      playAnimalSound(species);
      return;
    }
    if (picked !== species) {
      hint.textContent = animalSoundHints[species];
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
  choices([{ label: '繼續探險', picture: '👣' }, { label: '再聽動物聲', picture: '🔊' }], picked => {
    if (picked === 0) revealEncounter();
    else {
      voice.pause();
      playAnimalSound(species);
    }
  });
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
  next('和牠一起玩', () => activity(0));
}

function crossCreek(index) {
  const round = story.chapters[0].rounds[index];
  const rocks = [['圓形', 58], ['三角形', 72], ['長方形', 86]];
  const restoreFocus = crossing.contains(document.activeElement);
  let jumped = false;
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

function activity(index) {
  if (chapterIndex === 0) {
    crossCreek(index);
    return;
  }
  const chapter = story.chapters[chapterIndex];
  const round = chapter.rounds[index];
  scene(chapter.play, round.cue, chapterIndex + '-play-' + index);
  const options = round.shapes
    ? round.shapes.map(shape => ({ label: shape + '石頭', shape, color: '灰色', shapeOnly: true }))
    : round.choices.map((label, n) => ({
      label, pictureOnly: true, icons: round.icons?.[n] && (round.icons.some(i => i[1] > 1) ? [round.icons[n][0], round.icons[n][1] || 1, round.icons[n][2] || 1, true] : round.icons[n]), picture: round.pictures?.[n] || { 紅番茄: '🍅', 地瓜: '🍠', 胡蘿蔔: '🥕', 石頭: '🪨', 樹枝: '🪵', 樹葉: '🍃', 小花: '🌼' }[label],
      size: { 短木頭: 'short', 中等木頭: 'medium', 長木頭: 'long', 短竹子: 'short', 中等竹子: 'medium', 長竹子: 'long' }[label] }));
  if (round.sequence) {
    const strip = document.querySelector('#pattern-strip');
    strip.replaceChildren(...round.sequence.map(src => { const i = document.createElement('img'); i.src = src; i.alt = ''; return i; }), Object.assign(document.createElement('b'), { textContent: '?' }));
    strip.hidden = false;
  }
  const [shown, order] = shuffled(options);
  let misses = 0;
  const qid = 'aw-' + chapterIndex + '-play-' + index;
  choices(shown, (shownPick, button) => {
    const picked = order[shownPick];
    logAnswer(round.cue, qid, options[picked].label, options[round.answer].label, picked === round.answer, misses + 1);
    if (picked !== round.answer) {
      misses++;
      if (misses >= 2) revealAnswer(order.indexOf(round.answer));
      if (round.hint) { hint.textContent = '再試一次！' + round.hint; speak(chapterIndex + '-hint-' + index); button.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 350 }); }
      else incorrect(button, round.cue);
      return;
    }
    if (chapterIndex === 1) {
      const carrot = document.createElement('img');
      carrot.src = 'story-art/carrot.png';
      carrot.alt = '';
      basketFill.append(carrot);
    }
    if (chapterIndex === 2) {
      bridge.append(document.createElement('i'));
    }
    move((chapterIndex === 1 ? [37, 44] : [55, 80])[index]);
    if (index + 1 < chapter.rounds.length) activity(index + 1);
    else discover();
  });
  if (round.scales && !round.icons) [...parts.children].forEach((b, n) => { const pic = b.querySelector('.choice-picture'); if (pic) pic.style.fontSize = round.scales[n] + 'em'; });
  if (/竹子/.test(round.choices?.join() || '')) parts.querySelectorAll('.log').forEach(log => log.classList.add('bamboo'));
}

function showDiscovery() {
  const discovery = discoveries[chapterIndex];
  board.dataset.storyArt = story.chapters[chapterIndex].clueArt || ['ribbon', 'garden', 'bridge'][chapterIndex];
  props.className = 'story-picture-clue ' + (discovery.style || 'clue-' + chapterIndex);
  props.replaceChildren();
  props.setAttribute('aria-label', discovery.item);
}

function discover() {
  const discovery = discoveries[chapterIndex];
  showDiscovery();
  scene(discovery.title, discovery.cue, 'work-discovery-' + chapterIndex);
  next('看看線索', () => question());
}

function question(index = 0) {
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
    saved.quiz = complete ? 0 : index + 1;
    if (complete) {
      saved.checkpoint = chapterIndex + 1;
      if (chapterIndex === 0 && saved.tutorial === 'story') saved.tutorial = 'build';
    }
    const reward = earnBricks(chapterIndex, complete);
    if (!complete) {
      scene('答對了！獲得 ' + reward + ' 塊積木', discoveries[chapterIndex].feedback, 'work-learn-' + chapterIndex);
      next('下一題', () => question(index + 1));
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
    next(last ? ['點亮星星燈', '迎接初雪', '頒發獎牌'][bookOf(chapterIndex).start / 3] : '繼續探險', () => openMode('story'));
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
  scene('星星燈不見了', story.intro, 'intro', aloud);
  next('開始探險', () => introduce());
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
  scene(book.title, book.intro, 'book-intro-' + k, aloud);
  next('開始探險', () => introduce());
}

document.querySelector('#listen').addEventListener('click', () => speak(currentClip));

// v1.7 Story 3 finale: Milo hangs a medal on each of the 9 friends.
rewrittenClips['medal-start'] = () => '點一位朋友，幫牠掛上獎牌。';
rewrittenClips['medal-finish'] = () => story.medalFinish;
const medalNames = ['跳最高獎', '跑最快獎', '最會搭橋獎', '爬樹最快獎', '翻跟斗獎', '爬山冠軍', '眼睛最亮獎', '最高個子獎', '噴水最遠獎'];
function medalCeremony(aloud = true) {
  const given = new Set();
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
    spot.addEventListener('click', () => {
      const line = chapter.name + '，' + medalNames[n] + '！';
      hint.textContent = line;
      if (!given.has(n)) {
        given.add(n);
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
          scene('大家都有獎牌了！', story.medalFinish, 'medal-finish');
          next('再去冒險', () => { stand.remove(); saved.checkpoint = 0; saved.book = 0; save(); reset(true); });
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
