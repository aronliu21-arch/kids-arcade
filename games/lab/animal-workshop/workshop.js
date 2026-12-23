const board = document.querySelector('.board');
const tray = document.querySelector('.tray');
const sandcastle = document.querySelector('#sandcastle');
const assemblyTarget = document.querySelector('#assembly-target');
const snapSound = new Audio('workshop-voice/work-snap.wav');
const modeOptions = document.querySelector('#mode-options');
const inventory = document.querySelector('#inventory');
const brickStock = document.querySelector('#brick-stock');
const residents = document.querySelector('#residents');
const care = document.querySelector('#care');
const tabs = [...document.querySelectorAll('[data-mode]')];
const aiTest = new URLSearchParams(location.search).get('kid') === 'ai-tester';
const storageKey = aiTest ? 'luoming-workshop-ai-tester-v1' : 'luoming-workshop-v1';
const paint = Object.fromEntries(palettes.flat().map(({ name, paint }) => [name, paint]));
Object.assign(colors, paint);
let saved = { bricks: {}, animals: [], unlocked: [], checkpoint: 0, tutorial: 'story' };
try {
  const previous = localStorage.getItem(storageKey);
  if (previous) saved = JSON.parse(previous);
} catch {}
// Earlier saves counted colors only. Preserve their totals and distribute them across the original reward animal’s recipe.
if (Object.values(saved.bricks).some(count => typeof count === 'number')) {
  const oldBricks = saved.bricks;
  saved.bricks = {};
  for (const [color, count] of Object.entries(oldBricks)) {
    const species = palettes.findIndex(pair => pair.some(paint => paint.name === color));
    const recipe = recipeFor(Math.max(0, species));
    for (let index = 0; index < count; index += 1) addBrick(recipe[index % recipe.length].shape, color);
  }
}
for (const animal of saved.animals) {
  if (!animal.name) animal.name = pickNames()[0][0];
}
let mode = 'story';
let habitat = 'forest';
let selected = -1;
let careMotion = [];
let assemblyInput;
let groupPlay;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
  const total = Object.keys(shapes).reduce((sum, shape) => sum + brickCount(shape), 0);
  inventory.textContent = '積木：' + total + ' 塊';
  if (!brickStock.hidden) showBrickStock();
}

function brickCount(shape, color) {
  const bin = saved.bricks[shape] || {};
  return color ? (bin[color] || 0) : Object.values(bin).reduce((sum, count) => sum + count, 0);
}

function addBrick(shape, color) {
  saved.bricks[shape] ??= {};
  saved.bricks[shape][color] = brickCount(shape, color) + 1;
}

function requiredShapes(species) {
  return recipeFor(species).reduce((counts, { shape }) => {
    counts[shape] = (counts[shape] || 0) + 1;
    return counts;
  }, {});
}

function hasRequiredBricks(species, color) {
  return Object.entries(requiredShapes(species)).every(([shape, count]) => brickCount(shape, color) >= count);
}

function existingPatterns(species) {
  const length = recipeFor(species).length;
  return saved.animals.filter(item => item.species === species).map(item =>
    Array.from({ length }, (_, index) => item.pieceColors?.[index] ?? item.color)
  );
}

function planBuild(species, prefix = [], oneColor) {
  if (!hasRequiredBricks(species, oneColor)) return null;
  const recipe = recipeFor(species);
  const patterns = existingPatterns(species);
  const names = oneColor ? [oneColor] : workshopColors.map(({ name }) => name);
  const remaining = (shape, color, chosen) => brickCount(shape, color) -
    chosen.filter((piece, index) => piece === color && recipe[index].shape === shape).length;
  if (prefix.some((color, index) => !names.includes(color) || remaining(recipe[index].shape, color, prefix.slice(0, index)) < 1)) return null;

  function search(chosen, matching) {
    if (chosen.length === recipe.length) return matching.length ? null : chosen;
    const { shape } = recipe[chosen.length];
    // Try a different color first. Skip any exact patterns already in the habitat.
    const last = chosen.at(-1);
    const ordered = [...names.filter(color => color !== last), ...names.filter(color => color === last)];
    for (const color of ordered) {
      if (remaining(shape, color, chosen) < 1) continue;
      const found = search([...chosen, color], matching.filter(pattern => pattern[chosen.length] === color));
      if (found) return found;
    }
    return null;
  }
  return search(prefix, patterns.filter(pattern => prefix.every((color, index) => pattern[index] === color)));
}


function earnBricks(species, complete) {
  const recipe = recipeFor(species);
  const half = Math.floor(recipe.length / 2);
  const reward = complete ? recipe.slice(saved.quizRewardSpecies === species ? half : 0) : recipe.slice(0, half);
  saved.quizRewardSpecies = complete ? null : species;
  if (complete && !saved.unlocked.includes(species)) saved.unlocked.push(species);
  for (const { shape } of reward) {
    for (const { name } of palettes[species]) addBrick(shape, name);
  }
  save();
  return reward.length * palettes[species].length;
}

function showAnimal(species, color, complete = true, pieceColors) {
  const chapter = story.chapters[species];
  animal.className = 'fox ' + chapter.style;
  animal.dataset.species = species;
  animal.setAttribute('aria-label', '木頭' + chapter.name);
  animal.style.setProperty('--paint', paint[color] || '');
  animal.classList.toggle('custom', Boolean(color || pieceColors));
  animal.classList.toggle('mixed', Boolean(pieceColors));
  animal.style.left = board.classList.contains('workbench') ? '50%' : '31%';
  animal.style.top = '';
  const recipe = recipeFor(species);
  animalParts.forEach(({ slot }) => {
    const index = recipe.findIndex(part => part.slot === slot);
    const element = document.getElementById(slot);
    element.style.setProperty('--part-paint', paint[pieceColors?.[index]] || '');
    element.classList.toggle('hidden', !complete || index < 0);
  });
}

function clearBoard() {
  window.KAVoice?.stop(); voice.pause(); animalSound.pause(); cancelNarration();
  animal.onclick = null; props.onclick = null;
  motion?.cancel();
  stopCareMotion();
  groupPlay = undefined;
  assemblyInput?.abort();
  assemblyTarget.hidden = true;
  board.dataset.habitat = 'forest';
  board.classList.remove('workbench', 'animal-shelf', 'habitat-view');
  sandcastle.hidden = true;
  document.querySelector('.resident-drag')?.remove();
  animal.classList.remove('aw-story-touch'); props.classList.remove('aw-story-touch');
  marker.style.left = '';
  board.after(tray);
  tray.append(parts);
  animal.classList.add('hidden');
  crossing.replaceChildren();
  basketFill.replaceChildren();
  delete board.dataset.storyArt;
  board.querySelector('.medal-stand')?.remove();
  bridge.replaceChildren();
  props.className = '';
  props.removeAttribute('aria-label');
  props.replaceChildren();
  residents.replaceChildren();
  board.querySelector('.aw-ghost')?.remove();
  document.querySelector('#stage')?.replaceChildren();
  document.querySelector('#pattern-strip').hidden = true;
  care.hidden = true;
  modeOptions.hidden = true;
  brickStock.hidden = true;
}

function openMode(target, aloud = true) {
  mode = target;
  document.body.classList.toggle('aw-story', mode === 'story');
  document.body.classList.toggle('aw-fit', mode !== 'homes');
  clearBoard();
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode)));
  if (mode === 'workshop') workshop(aloud);
  if (mode === 'homes') homes(aloud);
  if (mode === 'story') {
    if (saved.activity?.chapter === saved.checkpoint && saved.activity.chapter < story.chapters.length) {
      chapterIndex = saved.checkpoint;
      showAnimal(chapterIndex);
      const ch = story.chapters[chapterIndex];
      marker.textContent = ch.name;
      board.dataset.storyArt = ch.art || ['creek','garden','bridge'][chapterIndex];
      if (Number.isInteger(saved.activity.quiz)) { showDiscovery(); question(saved.activity.quiz); }
      else if (saved.activity.discovery) discover();
      else activity(Math.min(saved.activity.round, ch.rounds.length - 1));
      return;
    }
    const doneBook = story.books.findIndex(book => book.end === saved.checkpoint);
    if (saved.checkpoint >= story.chapters.length || (doneBook >= 0 && (saved.book || 0) <= doneBook && doneBook + 1 < story.books.length)) {
      const book = story.books[doneBook];
      marker.textContent = book.done;
      board.dataset.storyArt = book.finishArt;
      scene(book.finishTitle, doneBook ? book.finish : story.finish, doneBook ? 'book-finish-' + doneBook : 'finish', aloud);
      if (doneBook === story.books.length - 1) next('掛上獎牌', () => medalCeremony());
      else if (doneBook + 1 < story.books.length) {
        next('新故事：' + story.books[doneBook + 1].title, () => { saved.book = doneBook + 1; save(); startBook(doneBook + 1); });
      } else next('再去冒險', () => { saved.checkpoint = 0; saved.book = 0; save(); reset(true); });
    } else if (saved.tutorial === 'build' || saved.tutorial === 'care') {
      const building = saved.tutorial === 'build';
      marker.textContent = '第一章　動物工坊';
      scene('試試新的玩法', workshopSpeech[building ? 'tutorial-build' : 'tutorial-care'],
        'work-' + (building ? 'tutorial-build' : 'tutorial-care'), aloud);
      next(building ? '去組裝動物' : '去動物家園', () => openMode(building ? 'workshop' : 'homes'));
    } else if (saved.quiz > 0) {
      chapterIndex = saved.checkpoint;
      showAnimal(chapterIndex);
      marker.textContent = story.chapters[chapterIndex].name;
      showDiscovery();
      question(Math.min(saved.quiz, 1));
    } else if (saved.checkpoint > 0) {
      if (saved.tutorial === 'return') saved.tutorial = 'done';
      chapterIndex = saved.checkpoint;
      introduce(aloud);
    } else reset(aloud);
  }
}

function shapeBadge(shape, count) {
  const chip = document.createElement('span');
  const block = document.createElement('i');
  block.className = 'tile ' + shapes[shape];
  block.style.setProperty('--piece', '#a67b4d');
  block.setAttribute('aria-hidden', 'true');
  chip.append(block, String(count));
  chip.setAttribute('aria-label', shape + ' ' + count);
  return chip;
}

function showBrickStock(reserved = []) {
  brickStock.replaceChildren(...Object.keys(shapes).map(shape => {
    const available = brickCount(shape) - reserved.filter(piece => piece.shape === shape).length;
    return shapeBadge(shape, available);
  }));
}

function requirementsFor(species) {
  const list = document.createElement('span');
  list.className = 'recipe-shapes';
  for (const [shape, needed] of Object.entries(requiredShapes(species))) {
    const have = brickCount(shape);
    const badge = shapeBadge(shape, Math.min(have, needed) + '/' + needed);
    badge.classList.toggle('enough', have >= needed);
    list.append(badge);
  }
  return list;
}

function animalPreview(species) {
  const toy = animal.cloneNode(true);
  toy.removeAttribute('id');
  toy.removeAttribute('style');
  toy.removeAttribute('aria-label');
  toy.setAttribute('aria-hidden', 'true');
  toy.className = 'fox ' + story.chapters[species].style + ' animal-preview';
  toy.querySelectorAll('[id]').forEach(part => {
    const used = recipeFor(species).some(({ slot }) => slot === part.id);
    part.removeAttribute('id');
    part.removeAttribute('style');
    part.classList.toggle('hidden', !used);
  });
  return toy;
}

function workshop(aloud = true) {
  const draft = saved.assemblyDraft;
  if (draft && draft.colors.length < recipeFor(draft.species).length && planBuild(draft.species, draft.colors)) {
    board.classList.add('workbench');
    board.classList.remove('animal-shelf');
    board.after(tray); tray.append(parts); brickStock.hidden = false;
    showAnimal(draft.species, '', false, draft.colors);
    recipeFor(draft.species).slice(0, draft.colors.length).forEach(({slot}, i) => {
      const el = document.getElementById(slot); el.style.setProperty('--part-paint', paint[draft.colors[i]]); el.classList.remove('hidden');
    });
    guideAssembly(draft.species, draft.colors);
    return;
  }
  if (draft) { delete saved.assemblyDraft; save(); }
  board.classList.add('workbench', 'animal-shelf');
  board.before(tray);
  board.append(parts);
  marker.textContent = '木頭工作桌';
  brickStock.hidden = false;
  showBrickStock();
  const hasBuild = saved.unlocked.some(species => planBuild(species));
  const clip = hasBuild ? 'workshop' : saved.unlocked.length ? 'short' : 'locked';
  scene('選一隻想組裝的動物', workshopSpeech[clip], 'work-' + clip, aloud);
  const cards = story.chapters.map(({ name }, species) => {
    const unlocked = saved.unlocked.includes(species);
    const buildable = planBuild(species);
    return {
      label: name, preview: animalPreview(species), requirements: requirementsFor(species),
      locked: !unlocked || !buildable,
      status: !unlocked ? '等故事遇見牠' : !buildable ? (hasRequiredBricks(species) ? '需要其他顏色' : '還缺形狀積木') : '共 ' + recipeFor(species).length + ' 塊'
    };
  });
  if (!hasBuild) cards.push({ label: '去故事冒險' });
  choices(cards, species => {
    if (species === story.chapters.length) {
      openMode('story');
      return;
    }
    if (!saved.unlocked.includes(species) || !planBuild(species)) {
      const line = !saved.unlocked.includes(species) ? '先去故事冒險找' + story.chapters[species].name + '，就可以組裝牠囉！' : '還缺一些積木，去故事冒險收集積木吧！';
      hint.textContent = line; currentClip = 'work-kav:' + line;
      window.KAVoice?.say(line);
      const nav = document.querySelector('[data-mode="story"]'); nav.classList.add('aw-attention');
      setTimeout(() => nav.classList.remove('aw-attention'), 4500);
      return;
    }
    board.classList.remove('animal-shelf');
    board.after(tray);
    tray.append(parts);
    showAnimal(species, '', false, []);
    guideAssembly(species, []);
  });
  pageShelf();
}

// v1.7: 9 animals don't fit a phone screen, so small screens page the shelf one story (3 animals) at a time.
let shelfPage;
function pageShelf() {
  if (innerHeight >= 700 && innerWidth >= 600) return;
  const cards = [...parts.querySelectorAll('.animal-option')];
  const pages = story.books.length;
  if (shelfPage == null) shelfPage = Math.max(0, story.books.findIndex(book => cards.slice(book.start, book.end).some(card => !card.classList.contains('aw-locked'))));
  const show = () => {
    cards.forEach((card, n) => { card.hidden = n < story.books[shelfPage].start || n >= story.books[shelfPage].end; });
    label.textContent = (shelfPage + 1) + '／' + pages;
  };
  const arrow = (text, step) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shelf-page';
    button.textContent = text;
    button.setAttribute('aria-label', step < 0 ? '上一頁' : '下一頁');
    button.addEventListener('click', () => { shelfPage = (shelfPage + step + pages) % pages; show(); });
    return button;
  };
  const label = document.createElement('span');
  label.className = 'shelf-page-label';
  const nav = document.createElement('div');
  nav.className = 'shelf-pager';
  nav.append(arrow('◀', -1), label, arrow('▶', 1));
  parts.append(nav);
  show();
}

function guideAssembly(species, pieceColors) {
  const index = pieceColors.length;
  saved.assemblyDraft = { species, colors: [...pieceColors] }; save();
  const recipe = recipeFor(species);
  showBrickStock(pieceColors.map((color, part) => ({ shape: recipe[part].shape, color })));
  const color = planBuild(species, pieceColors)[index];
  assemble(species, color, index, [...pieceColors, color]);
}

function assemble(species, color, index, pieceColors) {
  const recipe = recipeFor(species);
  const { name, slot, shape } = recipe[index];
  const message = pieceCue(species, index, color);
  scene('一起組裝・' + name, message, 'work-' + pieceVoiceKey(species, index, color));
  const right = (index + species + 1) % 3;
  const other = color === '黃色' ? '紫色' : '黃色';
  const tiles = [[other, shape], [color, shape === '圓形' ? '三角形' : '圓形']];
  tiles.splice(right, 0, [color, shape]);
  assemblyInput?.abort();
  const input = new AbortController();
  assemblyInput = input;
  const { signal } = input;
  const slotElement = document.getElementById(slot);
  let placing = false, misses = 0;
  assemblyTarget.hidden = true;
  choices(tiles.map(([color, shape]) => ({ label: color + shape, color, shape, shapeOnly: true })), (picked, button) => {
    if (placing || narrationBusy) return;
    if (picked !== right) {
      misses++;
      const again = '找' + color + '的' + shape + '。';
      hint.textContent = again; window.KAVoice?.say(again);
      button.animate([{rotate:'-5deg'},{rotate:'5deg'},{rotate:'0deg'}], {duration:300});
      if (misses >= 2) revealAnswer(right);
      return;
    }
    placing = true;
    const source = button.firstElementChild.getBoundingClientRect();
    const startX = source.left + source.width / 2, startY = source.top + source.height / 2;
    slotElement.style.visibility = 'hidden'; slotElement.classList.remove('hidden');
    const destination = slotElement.getBoundingClientRect();
    slotElement.classList.add('hidden'); slotElement.style.visibility = '';
    const piece = floatingPiece(button, startX, startY);
    signal.addEventListener('abort', () => piece.remove(), { once: true });
    const animation = piece.animate([
      { left: startX + 'px', top: startY + 'px' },
      { left: destination.left + destination.width / 2 + 'px', top: destination.top + destination.height / 2 + 'px' }
    ], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 380, easing: 'ease-out' });
    animation.finished.then(() => {
      piece.remove(); if (signal.aborted) return;
      slotElement.style.setProperty('--part-paint', paint[color]); slotElement.classList.remove('hidden');
      snapSound.currentTime = 0; snapSound.play().catch(() => {});
      if (index + 1 === recipe.length) finishAssembly(species, color, pieceColors);
      else guideAssembly(species, pieceColors);
    }).catch(() => piece.remove());
  });
  const progress = document.createElement('div'); progress.className = 'aw-build-progress';
  progress.setAttribute('aria-label', index + ' / ' + recipe.length);
  for(let i=0; i<recipe.length; i++) { const dot = document.createElement('i'); dot.classList.toggle('done', i<index); progress.append(dot); }
  step.append(progress);
  buildHelper(species, index, parts.children[right], signal);
}
// v2.1 building helper: a see-through outline of the finished animal, and on the first piece a hand shows the two taps.
function buildHelper(species, index, rightButton, signal) {
  let ghost = board.querySelector('.aw-ghost');
  if (!ghost) {
    ghost = animalPreview(species);
    ghost.className = 'fox ' + story.chapters[species].style + ' aw-ghost';
    animal.before(ghost);
    // Match the real animal's box exactly (its id rules don't apply to the copy).
    const place = () => {
      if (!ghost.isConnected) return;
      const a = animal.getBoundingClientRect(), mat = board.getBoundingClientRect();
      ghost.style.transform = 'none';
      ghost.style.left = a.left - mat.left - board.clientLeft + 'px';
      ghost.style.top = a.top - mat.top - board.clientTop + 'px';
      ghost.style.width = a.width + 'px';
      ghost.style.height = a.height + 'px';
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(board);
    signal.addEventListener('abort', () => watch.disconnect(), { once: true });
  }
  if (index !== 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hand = document.createElement('div');
  hand.className = 'aw-hand';
  hand.textContent = '👆';
  hand.setAttribute('aria-hidden', 'true');
  signal.addEventListener('abort', () => hand.remove(), { once: true });
  afterNarration(() => { if (signal.aborted) return; document.body.append(hand); requestAnimationFrame(() => {
    const a = rightButton.getBoundingClientRect(), b = animal.getBoundingClientRect();
    const run = hand.animate([
      { left: a.left + a.width / 2 + 'px', top: a.top + a.height / 2 + 'px', scale: 1 },
      { scale: .8, offset: .2 }, { scale: 1, offset: .3 },
      { left: b.left + b.width / 2 + 'px', top: b.top + b.height / 2 + 'px', scale: 1, offset: .75 },
      { left: b.left + b.width / 2 + 'px', top: b.top + b.height / 2 + 'px', scale: .8 }
    ], { duration: 1800, iterations: 3, easing: 'ease-in-out' });
    run.finished.then(() => hand.remove()).catch(() => hand.remove());
    rightButton.addEventListener('click', () => hand.remove(), { once: true });
  }); });
}

function floatingPiece(button, x, y) {
  const piece = button.firstElementChild.cloneNode(true);
  piece.classList.add('floating-piece');
  piece.style.left = x + 'px';
  piece.style.top = y + 'px';
  document.body.append(piece);
  return piece;
}

function finishAssembly(species, color, pieceColors) {
  delete saved.assemblyDraft;
  assemblyInput?.abort();
  board.querySelector('.aw-ghost')?.remove();
  recipeFor(species).forEach(({ shape }, index) => { saved.bricks[shape][pieceColors?.[index] ?? color] -= 1; });
  const shades = new Set(pieceColors || [color]);
  const name = pickNames()[0][0];
  selected = saved.animals.push({ species, color: shades.size > 1 ? '混色' : [...shades][0], name, pieceColors, habitat: 'forest', care: '' }) - 1;
  if (saved.tutorial === 'build') saved.tutorial = 'care';
  save();
  nameAnimal(selected);
}

function pickNames(except = -1) {
  const used = new Set(saved.animals.filter((_, index) => index !== except).map(item => item.name));
  const names = animalNames.filter(([name]) => !used.has(name));
  if (names.length > 2) return names;
  const syllables = ['米', '豆', '莓', '木', '圓', '橘', '月', '星', '麥', '雨', '花', '雲', '葉', '桃', '果', '山', '雪', '松', '竹', '海', '石', '芽'];
  return names.concat(syllables.flatMap(first => syllables.map(last => [first + last, '⭐'])).filter(([name]) => !used.has(name)));
}

function nameAnimal(index, offset = 0) {
  const names = pickNames(index);
  const options = names.slice(offset, offset + 3);
  const mixed = saved.animals[index];
  scene('幫牠取名字', '點一個名字，聽聽看。', 'work-name');
  choices([...options.map(([label, picture]) => ({ label, picture })), { label: '看其他名字' }], picked => {
    if (picked === options.length) {
      nameAnimal(index, offset + options.length < names.length ? offset + options.length : 0);
      return;
    }
    const [name, picture] = options[picked];
    const key = animalNames.findIndex(([candidate]) => candidate === name);
    scene(picture + ' ' + name, '要叫牠「' + name + '」嗎？', key < 0 ? 'work-name' : 'work-name-' + key, key >= 0);
    if (key < 0 && 'speechSynthesis' in window) {
      window.KAVoice?.say(name);
    }
    choices([{ label: '就叫 ' + name, picture }, { label: '再選一個' }], choice => {
      if (choice === 1) {
        nameAnimal(index, offset);
      } else {
        mixed.name = name;
        save();
        assemblyDone();
      }
    });
  });
}

function assemblyDone() {
  scene('組裝完成！', workshopSpeech.done, 'work-done');
  choices([{ label: '去森林看牠' }, { label: '再組一隻' }], picked => {
    if (picked === 0) {
      habitat = 'forest';
      openMode('homes');
    } else openMode('workshop');
  });
}

function animalName(item, index) {
  return item.name || item.color + story.chapters[item.species].name + ' ' + (index + 1);
}

function renderResidents(indices) {
  residents.replaceChildren();
  const columns = Math.min(Math.max(indices.length, 1), 9);
  const rows = Math.ceil(indices.length / columns);
  indices.forEach((index, position) => {
    const item = saved.animals[index];
    showAnimal(item.species, item.color, true, item.pieceColors);
    const toy = animal.cloneNode(true);
    toy.removeAttribute('id');
    toy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    toy.classList.add('resident');
    toy.classList.toggle('selected', index === selected);
    toy.classList.toggle('sleeping', item.care === '睡著了。');
    toy.classList.toggle('medal', Boolean(saved.medals));
    const column = position % columns;
    const row = Math.floor(position / columns);
    toy.style.left = 9 + 82 * (column + .5) / columns + '%';
    toy.style.top = (rows <= 1 ? 41 + (column % 2) * 9 : 35 + 48 * row / Math.max(rows - 1, 1)) + '%';
    toy.dataset.resident = index;
    toy.setAttribute('role', 'button');
    toy.setAttribute('aria-label', animalName(item, index));
    toy.tabIndex = 0;
    enableHabitatDrag(toy, index);
    toy.addEventListener('click', () => activateResident(index, indices));
    toy.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activateResident(index, indices);
      }
    });
    residents.append(toy);
  });
  animal.classList.add('hidden');
}

function habitatFeatures(id = habitat) {
  saved.habitatLayouts ??= {};
  if (!saved.habitatLayouts[id]) {
    const flipped = Math.random() < .5;
    const jitter = () => Math.round(Math.random() * 10) - 5;
    const heights = { forest: [45, 66], grassland: [55, 62], mountain: [45, 68] }[id];
    saved.habitatLayouts[id] = features[id].map((feature, index) => ({
      x: ((index === 0) !== flipped ? 27 : 73) + jitter(),
      y: heights[index] + jitter()
    }));
    save();
  }
  return features[id].map((feature, index) => {
    const point = saved.habitatLayouts[id][index];
    const anchor = {
      pond: [0, .27], fruit: [.04, .35], hill: [-.10, -.19],
      sand: [-.14, .20], rocks: [0, .03], spring: [0, .24]
    }[feature.animation];
    return {
      ...feature, mapX: point.x, mapY: point.y,
      x: point.x + feature.width * anchor[0], y: point.y + feature.height * anchor[1],
      slideX: point.x + feature.width * .32, slideY: point.y + feature.height * .41
    };
  });
}

function enableHabitatDrag(toy, index) {
  let drag;
  let suppressClick = false;
  const destinations = () => [...modeOptions.querySelectorAll('[data-habitat-destination]')];
  toy.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    toy.setPointerCapture(event.pointerId);
  });
  toy.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 10) return;
    if (!drag.ghost) {
      stopCareMotion();
      const ghost = toy.cloneNode(true);
      ghost.classList.add('resident-drag');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.removeAttribute('tabindex');
      ghost.style.width = toy.getBoundingClientRect().width + 'px';
      document.body.append(ghost);
      toy.classList.add('being-moved');
      drag.ghost = ghost;
      suppressClick = true;
      destinations().forEach(button => button.classList.toggle('drop-target', button.dataset.habitatDestination !== habitat));
    }
    drag.ghost.style.left = event.clientX + 'px';
    drag.ghost.style.top = event.clientY + 'px';
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.drop-target');
    destinations().forEach(button => button.classList.toggle('drop-over', button === target));
  });
  function end(event) {
    if (drag?.id !== event.pointerId) return;
    const target = drag.ghost && event.type === 'pointerup' &&
      document.elementFromPoint(event.clientX, event.clientY)?.closest('.drop-target');
    drag.ghost?.remove();
    drag = undefined;
    toy.classList.remove('being-moved');
    destinations().forEach(button => button.classList.remove('drop-target', 'drop-over'));
    if (target) moveAnimalHome(index, target.dataset.habitatDestination);
  }
  toy.addEventListener('pointerup', end);
  toy.addEventListener('pointercancel', end);
  toy.addEventListener('lostpointercapture', end);
  toy.addEventListener('click', event => {
    if (!suppressClick) return;
    event.stopImmediatePropagation();
    suppressClick = false;
  }, { capture: true });
}

function homes(aloud = true) {
  stopCareMotion();
  groupPlay = undefined;
  care.hidden = true;
  board.dataset.habitat = habitat;
  board.classList.add('habitat-view');
  props.className = 'features';
  props.replaceChildren(...habitatFeatures().map(feature => {
    const landmark = document.createElement('button');
    landmark.type = 'button';
    landmark.addEventListener('click', () => {
      if (groupPlay) runTogether(feature);
      else if (selected >= 0) perform(feature);
    });
    landmark.className = 'landmark ' + feature.animation;
    landmark.style.width = feature.width + '%';
    landmark.style.height = feature.height + '%';
    const picture = document.createElement('img');
    picture.src = 'habitat-props/' + feature.animation + '.png';
    picture.alt = '';
    picture.draggable = false;
    landmark.append(picture);
    const caption = document.createElement('span');
    caption.textContent = feature.label;
    landmark.append(caption);
    landmark.setAttribute('aria-label', feature.label);
    landmark.style.left = (feature.mapX ?? feature.x) + '%';
    landmark.style.top = (feature.mapY ?? feature.y) + '%';
    return landmark;
  }));
  marker.textContent = habitats[habitat] + '・動物家園';
  modeOptions.hidden = false;
  modeOptions.replaceChildren(...Object.entries(habitats).map(([id, label]) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.dataset.habitatDestination = id;
    button.setAttribute('aria-pressed', String(id === habitat));
    button.addEventListener('click', () => { habitat = id; openMode('homes'); });
    return button;
  }));
  const located = saved.animals.map((_, index) => index).filter(index => saved.animals[index].habitat === habitat);
  if (!located.includes(selected)) selected = located[0] ?? -1;
  renderResidents(located);
  paintSandcastle();
  for (const landmark of props.children) landmark.disabled = selected < 0;
  showHomeActions(located, aloud);
}

function showHomeActions(located, aloud = true) {
  if (selected < 0) {
    scene('這裡還沒有動物', workshopSpeech.empty, 'work-empty', aloud);
    next('組裝動物', () => openMode('workshop'));
    return;
  }
  const item = saved.animals[selected];
  const partners = located.filter(index => index !== selected);
  const animals = located.map(index => ({ label: animalName(saved.animals[index], index) }));
  const actions = [...careActions.map(action => ({ label: action.label, picture: action.picture, run: () => perform(action) })),
    ...features[habitat].map(action => ({ label: action.label, imageClass: 'thumb-' + action.animation, run: () => perform(action) })),
    ...['追逐', '一起跳'].filter(() => partners.length).map(label => ({
      label, picture: label === '追逐' ? '🐾' : '🐇', run: () => choosePartner(label, partners)
    })),
    { label: '搬到別的家', picture: '🏡', run: relocate }
  ];
  if (animals.length > 1) actions.push({
    label: '選另一隻動物', picture: '🐾', run: () => choices(animals, index => selectResident(located[index], located))
  });
  const tutorial = saved.tutorial === 'care';
  scene(animalName(item, selected), tutorial ? workshopSpeech['tutorial-care'] : (item.care || workshopSpeech.home),
    tutorial ? 'work-tutorial-care' : 'work-home', aloud);
  if (saved.tutorial === 'return') actions.push({ label: '繼續故事', run: () => openMode('story') });
  choices(actions, index => actions[index].run());
}

function selectResident(index, located) {
  groupPlay = undefined;
  resident(selected)?.classList.remove('selected');
  selected = index;
  resident(selected).classList.add('selected');
  showHomeActions(located, false);
}

function activateResident(index, located) {
  if (groupPlay && (index === selected || index === groupPlay.partner)) {
    runTogether();
    playAnimalSound(saved.animals[index].species);
    return;
  }
  if (index !== selected) selectResident(index, located);
  perform(careActions[1], false);
  playAnimalSound(saved.animals[index].species);
}

function showCare(label) {
  care.hidden = false;
  care.textContent = label;
}

function resident(index) {
  return residents.querySelector('[data-resident="' + index + '"]');
}

function stopCareMotion() {
  for (const animation of careMotion) {
    if (animation.playState === 'running') {
      const toy = animation.effect.target;
      const current = getComputedStyle(toy);
      toy.style.left = current.left;
      toy.style.top = current.top;
    }
    animation.cancel();
  }
  careMotion = [];
  board.querySelectorAll('.habitat-effect').forEach(effect => effect.remove());
}

function animateResident(index, frames, duration, delay = 0) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const animation = resident(index).animate(frames, { duration, delay, fill: 'backwards', easing: 'ease-in-out' });
  careMotion.push(animation);
  return animation;
}

function travel(index, x, y, duration, delay = 0) {
  const toy = resident(index);
  const start = { left: toy.style.left, top: toy.style.top };
  toy.style.left = x + '%';
  toy.style.top = y + '%';
  return animateResident(index, [
    { ...start, translate: '0 0', offset: 0 },
    { translate: '0 -14px', offset: .25 },
    { translate: '0 0', offset: .5 },
    { translate: '0 -12px', offset: .75 },
    { left: toy.style.left, top: toy.style.top, translate: '0 0', offset: 1 }
  ], duration, delay);
}

function paintSandcastle() {
  sandcastle.dataset.level = saved.sandcastle || 0;
  sandcastle.hidden = habitat !== 'grassland' || !saved.sandcastle;
  if (!sandcastle.hidden) {
    const sand = habitatFeatures().find(feature => feature.animation === 'sand');
    sandcastle.style.left = sand.mapX + sand.width * .06 + '%';
    sandcastle.style.top = sand.mapY + sand.height * .09 + '%';
  }
}

function slideDown(index) {
  const toy = resident(index);
  const from = { left: toy.style.left, top: toy.style.top };
  const { slideX, slideY } = habitatFeatures().find(feature => feature.animation === 'hill');
  toy.style.left = slideX + (index === selected ? 0 : 3) + '%';
  toy.style.top = slideY + (index === selected ? 0 : 2) + '%';
  animateResident(index, [
    { ...from, rotate: '0deg' },
    { rotate: '13deg', offset: .55 },
    { left: toy.style.left, top: toy.style.top, rotate: '0deg' }
  ], 580);
}

function afterLandmark(index, trip, landmark) {
  const respond = () => {
    if (trip && !careMotion.includes(trip)) return;
    const toy = resident(index);
    if (!toy) return;
    const effect = document.createElement('span');
    effect.className = 'habitat-effect feature-' + landmark;
    effect.setAttribute('aria-hidden', 'true');
    if (landmark === 'pond' || landmark === 'spring') {
      const ripple = document.createElement('span');
      ripple.className = 'habitat-effect pond-ripple';
      ripple.style.left = toy.style.left;
      ripple.style.top = toy.style.top;
      if (trip) {
        board.append(ripple);
        ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
      }
    }
    if (landmark === 'hill') {
      slideDown(index);
      return;
    }
    if (landmark === 'sand') {
      saved.sandcastle = Math.min(3, (saved.sandcastle || 0) + 1);
      save();
      paintSandcastle();
    }
    if (landmark !== 'pond') toy.append(effect);
    const gestures = {
      pond: hopFrames(13),
      fruit: hopFrames(33),
      sand: [{ rotate: '0deg' }, { rotate: '10deg' }, { rotate: '-6deg' }, { rotate: '10deg' }, { rotate: '0deg' }],
      rocks: [{ rotate: '-12deg' }, { rotate: '14deg' }, { rotate: '-8deg' }, { rotate: '0deg' }],
      spring: hopFrames(7)
    };
    animateResident(index, gestures[landmark], 1000);
  };
  if (trip) trip.finished.then(respond).catch(() => {});
  else respond();
}

board.addEventListener('click', event => {
  if (mode !== 'homes' || selected < 0 || event.target !== board) return;
  const mat = board.getBoundingClientRect();
  const x = Math.max(5, Math.min(95, (event.clientX - mat.left) / mat.width * 100));
  const y = Math.max(26, Math.min(92, (event.clientY - mat.top) / mat.height * 100));
  if (groupPlay) {
    runTogether({ x, y });
    return;
  }
  stopCareMotion();
  care.hidden = true;
  resident(selected).classList.remove('sleeping');
  travel(selected, x, y, 1050);
});

function perform(action, aloud = true) {
  stopCareMotion();
  const tutorial = saved.tutorial === 'care' && action.animation === 'eat';
  saved.animals[selected].care = action.status;
  if (tutorial) {
    saved.tutorial = 'return';
    const continueStory = document.createElement('button');
    continueStory.textContent = '繼續故事';
    continueStory.addEventListener('click', () => openMode('story'));
    parts.append(continueStory);
  }
  save();
  scene(action.label, action.status + (tutorial ? ' 點「繼續故事」，去找小兔子。' : ''), 'work-' + (tutorial ? 'tutorial-return' : action.animation), aloud);
  if (action.x) care.hidden = true;
  else showCare(action.icon);
  const toy = resident(selected);
  toy.classList.toggle('sleeping', action.animation === 'sleep');
  if (action.x) {
    const trip = travel(selected, action.x, action.y, 930);
    afterLandmark(selected, trip, action.animation);
    return;
  }
  const gestures = {
    eat: [{ scale: '1 1' }, { scale: '1.12 .84' }, { scale: '1 1' }, { scale: '1.07 .9' }, { scale: '1 1' }],
    wash: [{ rotate: '0deg' }, { rotate: '10deg' }, { rotate: '-10deg' }, { rotate: '8deg' }, { rotate: '0deg' }],
    sleep: [{ rotate: '0deg' }, { rotate: '14deg', translate: '0 10px' }]
  };
  animateResident(selected, gestures[action.animation] || hopFrames(30), 780);
}

function hopFrames(height) {
  return [0, -height, 0, -height * .7, 0].map(offset => ({ translate: '0 ' + offset + 'px' }));
}

function choosePartner(label, partners) {
  scene(label, workshopSpeech.partner, 'work-partner');
  choices([...partners.map(index => ({ label: animalName(saved.animals[index], index) })), { label: '返回' }], choice => {
    if (choice === partners.length) {
      homes();
      return;
    }
    groupPlay = { label, partner: partners[choice], turns: 0 };
    const chase = label === '追逐';
    choices([{ label: chase ? '再跑一次' : '再跳一次', picture: chase ? '🐾' : '🐇' }, { label: '玩好了', picture: '✓' }], picked => {
      if (picked === 0) runTogether();
      else homes();
    });
    runTogether();
  });
}

function runTogether(destination) {
  const { label, partner } = groupPlay;
  const chase = label === '追逐';
  const first = groupPlay.turns++ === 0;
  const status = chase ? '兩隻動物你追我跑！' : '兩隻動物一起跳，好開心！';
  stopCareMotion();
  for (const index of [selected, partner]) {
    saved.animals[index].care = status;
    resident(index).classList.remove('sleeping');
  }
  save();
  scene(label, status + ' 點下方按鈕再玩一次，也可以點地標一起過去。', chase ? 'work-chase' : 'work-jump', first);
  showCare(chase ? '♪ ♪' : '♥ ♥');
  if (destination || chase) {
    const nextX = destination?.x ?? (groupPlay.turns % 2 ? 73 : 28);
    const nextY = destination?.y ?? 75;
    const gap = destination?.animation ? 4.5 : 12;
    const trail = nextX > 50 ? -gap : gap;
    const lead = travel(selected, nextX, nextY, 1140);
    const follow = travel(partner, nextX + trail, Math.min(nextY + 6, 90), 1140, 110);
    if (destination?.animation) {
      afterLandmark(selected, lead, destination.animation);
      afterLandmark(partner, follow, destination.animation);
    }
  } else {
    animateResident(selected, hopFrames(36), 810);
    animateResident(partner, hopFrames(30), 810, 65);
  }
}

function moveAnimalHome(index, destination) {
  selected = index;
  habitat = destination;
  saved.animals[index].habitat = destination;
  saved.animals[index].care = '搬到新家了！';
  save();
  openMode('homes', false);
  scene('搬到新家了！', '牠現在住在' + habitats[habitat] + '。', 'work-moved');
}

function relocate() {
  const destinations = Object.keys(habitats).filter(key => key !== habitat);
  scene('搬到別的家', workshopSpeech.move, 'work-move');
  choices([...destinations.map(id => ({ label: habitats[id] })), { label: '返回' }], choice => {
    if (choice === destinations.length) homes();
    else moveAnimalHome(selected, destinations[choice]);
  });
}

tabs.forEach(tab => tab.addEventListener('click', () => openMode(tab.dataset.mode)));
document.querySelector('#reset').textContent = '回到本頁';
document.querySelector('#reset').addEventListener('click', () => openMode(mode));
save();
openMode('story', false);
let firstGesture = !narrationBusy;
document.addEventListener('click', e => {
  if (!firstGesture || !e.target.closest('main')) return;
  firstGesture = false;
  if (e.target.closest('[data-mode]')) return;
  if (narrationBusy) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (currentClip === 'work-guess-animal') playAnimalSound(chapterIndex, () => speak(currentClip));
  else speak(currentClip);
}, true);
