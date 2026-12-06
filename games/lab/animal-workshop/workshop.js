const board = document.querySelector('.board');
const modeOptions = document.querySelector('#mode-options');
const inventory = document.querySelector('#inventory');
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
let mode = 'story';
let habitat = 'forest';
let selected = -1;
let careMotion = [];

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
  const total = Object.values(saved.bricks).reduce((sum, count) => sum + count, 0);
  inventory.textContent = '積木：' + total + ' 塊';
}

function earnBricks(species, count) {
  if (count === 2 && !saved.unlocked.includes(species)) saved.unlocked.push(species);
  for (const color of palettes[species]) saved.bricks[color.name] = (saved.bricks[color.name] || 0) + count;
  save();
  return count * 2;
}

function showAnimal(species, color, complete = true) {
  const chapter = story.chapters[species];
  animal.className = 'fox ' + chapter.style;
  animal.setAttribute('aria-label', '木頭' + chapter.name);
  animal.style.setProperty('--paint', paint[color] || '');
  animal.classList.toggle('custom', Boolean(color));
  animal.style.left = '31%';
  for (const { slot } of recipe) document.getElementById(slot).classList.toggle('hidden', !complete);
}

function clearBoard() {
  motion?.cancel();
  careMotion.forEach(animation => animation.cancel());
  board.dataset.habitat = 'forest';
  board.classList.remove('workbench');
  animal.classList.add('hidden');
  lantern.classList.add('hidden');
  bridge.replaceChildren();
  props.className = '';
  props.replaceChildren();
  residents.replaceChildren();
  care.hidden = true;
  modeOptions.hidden = true;
}

function openMode(target, aloud = true) {
  mode = target;
  clearBoard();
  tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode)));
  if (mode === 'workshop') workshop(aloud);
  if (mode === 'homes') homes(aloud);
  if (mode === 'story') {
    if (saved.checkpoint >= story.chapters.length) {
      marker.textContent = '第一章完成';
      lantern.classList.remove('hidden');
      scene('星星燈亮了！', story.finish, 'finish', aloud);
      next('再去冒險', () => { saved.checkpoint = 0; save(); reset(true); });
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
      question(saved.quiz);
    } else if (saved.checkpoint > 0) {
      if (saved.tutorial === 'return') saved.tutorial = 'done';
      chapterIndex = saved.checkpoint;
      introduce(aloud);
    } else reset(aloud);
  }
}

function workshop(aloud = true) {
  board.classList.add('workbench');
  marker.textContent = '木頭工作桌';
  if (!saved.unlocked.length) {
    scene('還沒有組裝圖', workshopSpeech.locked, 'work-locked', aloud);
    next('去故事冒險', () => openMode('story'));
    return;
  }
  const keys = Object.keys(saved.bricks);
  const count = keys.map(color => color + ' ' + saved.bricks[color] + ' 塊').join('、');
  scene('選一隻想組裝的動物', workshopSpeech.workshop + ' 你的積木：' + count + '。', 'work-workshop', aloud);
  choices(saved.unlocked.map(index => ({ label: story.chapters[index].name })), picked => {
    const species = saved.unlocked[picked];
    scene('選積木顏色', workshopSpeech.workshop, 'work-workshop');
    choices(palettes[species].map(({ name }) => ({ label: name + '・' + (saved.bricks[name] || 0) + ' 塊', color: name, shape: '長方形' })), (colorIndex) => {
      const color = palettes[species][colorIndex].name;
      if ((saved.bricks[color] || 0) < recipe.length) {
        scene('積木還不夠', workshopSpeech.short, 'work-short');
        choices([{ label: '換個顏色' }, { label: '去故事冒險' }], index => index ? openMode('story') : workshop());
        return;
      }
      showAnimal(species, color, false);
      assemble(species, color, 0);
    });
  });
}

function assemble(species, color, index) {
  const { name, slot } = recipe[index];
  const shape = pieceShape(species, index);
  const message = pieceCue(species, index, color);
  scene('一起組裝・' + name, message, 'work-piece-' + species + '-' + index + '-' + palettes[species].findIndex(item => item.name === color));
  const right = (index + species + 1) % 3;
  const other = color === '黃色' ? '紫色' : '黃色';
  const tiles = [[other, shape], [color, shape === '圓形' ? '三角形' : '圓形']];
  tiles.splice(right, 0, [color, shape]);
  choices(tiles.map(([color, shape]) => ({ label: color + shape, color, shape, shapeOnly: true })), (picked, button) => {
    if (picked !== right) {
      incorrect(button, message);
      return;
    }
    document.getElementById(slot).classList.remove('hidden');
    if (index + 1 < recipe.length) {
      assemble(species, color, index + 1);
      return;
    }
    saved.bricks[color] -= recipe.length;
    selected = saved.animals.push({ species, color, habitat: 'forest', care: '' }) - 1;
    if (saved.tutorial === 'build') saved.tutorial = 'care';
    save();
    scene('組裝完成！', workshopSpeech.done, 'work-done');
    choices([{ label: '去森林看牠' }, { label: '再組一隻' }], picked => {
      if (picked === 0) {
        habitat = 'forest';
        openMode('homes');
      } else openMode('workshop');
    });
  });
}

function animalName(item, index) {
  return item.color + story.chapters[item.species].name + ' ' + (index + 1);
}

function renderResidents(indices) {
  residents.replaceChildren();
  indices.forEach((index, position) => {
    const item = saved.animals[index];
    showAnimal(item.species, item.color);
    const toy = animal.cloneNode(true);
    toy.removeAttribute('id');
    toy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    toy.classList.add('resident');
    toy.classList.toggle('selected', index === selected);
    toy.classList.toggle('sleeping', item.care === '睡著了。');
    toy.style.left = 20 + 60 * (position + 1) / (indices.length + 1) + '%';
    toy.style.top = (position % 2 === 0 ? 70 : 88) + '%';
    toy.dataset.resident = index;
    residents.append(toy);
  });
  animal.classList.add('hidden');
}

function homes(aloud = true) {
  board.dataset.habitat = habitat;
  props.className = 'features';
  props.replaceChildren(...features[habitat].map(feature => {
    const landmark = document.createElement('span');
    landmark.className = 'landmark ' + feature.animation;
    const caption = document.createElement('span');
    caption.textContent = feature.label;
    landmark.append(caption);
    landmark.style.left = feature.x + '%';
    landmark.style.top = feature.y + '%';
    return landmark;
  }));
  marker.textContent = habitats[habitat] + '・動物家園';
  modeOptions.hidden = false;
  modeOptions.replaceChildren(...Object.entries(habitats).map(([id, label]) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(id === habitat));
    button.addEventListener('click', () => { habitat = id; openMode('homes'); });
    return button;
  }));
  const located = saved.animals.map((_, index) => index).filter(index => saved.animals[index].habitat === habitat);
  if (!located.includes(selected)) selected = located[0] ?? -1;
  renderResidents(located);
  if (selected < 0) {
    scene('這裡還沒有動物', workshopSpeech.empty, 'work-empty', aloud);
    next('組裝動物', () => openMode('workshop'));
    return;
  }
  const item = saved.animals[selected];
  const partners = located.filter(index => index !== selected);
  const animals = located.map(index => ({ label: animalName(saved.animals[index], index) }));
  const actions = [...careActions.map(action => ({ label: action.label, run: () => perform(action) })),
    ...features[habitat].map(action => ({ label: action.label, run: () => perform(action) })),
    ...['追逐', '一起跳'].filter(() => partners.length).map(label => ({
      label, run: () => choosePartner(label, partners)
    })),
    { label: '搬到別的家', run: relocate }
  ];
  if (animals.length > 1) actions.push({
    label: '選另一隻動物', run: () => choices(animals, index => { selected = located[index]; homes(); })
  });
  const tutorial = saved.tutorial === 'care';
  scene(animalName(item, selected), tutorial ? workshopSpeech['tutorial-care'] : (item.care || workshopSpeech.home),
    tutorial ? 'work-tutorial-care' : 'work-home', aloud);
  if (saved.tutorial === 'return') actions.unshift({ label: '繼續故事', run: () => openMode('story') });
  choices(actions, index => actions[index].run());
}

function showCare(label) {
  care.hidden = false;
  care.textContent = label;
}

function animateResident(index, frames, duration) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const toy = residents.querySelector('[data-resident="' + index + '"]');
  careMotion.push(toy.animate(frames, { duration, easing: 'ease-in-out' }));
}

function perform(action) {
  careMotion.forEach(animation => animation.cancel());
  careMotion = [];
  saved.animals[selected].care = action.status;
  if (saved.tutorial === 'care' && action.animation === 'eat') saved.tutorial = 'return';
  save();
  homes(false);
  const tutorial = saved.tutorial === 'return' && action.animation === 'eat';
  scene(action.label, action.status + (tutorial ? ' 點「繼續故事」，去找小兔子。' : ''), 'work-' + (tutorial ? 'tutorial-return' : action.animation));
  showCare(action.icon);
  if (action.x) {
    const toy = residents.querySelector('[data-resident="' + selected + '"]');
    const from = { left: toy.style.left, top: toy.style.top };
    toy.style.left = action.x + '%';
    toy.style.top = action.y + '%';
    animateResident(selected, [from, { left: toy.style.left, top: toy.style.top }], 700);
    return;
  }
  const gestures = {
    eat: [{ scale: '1 1' }, { scale: '1.15 .83' }, { scale: '1 1' }],
    wash: [{ rotate: '0deg' }, { rotate: '10deg' }, { rotate: '-10deg' }, { rotate: '0deg' }],
    sleep: [{ rotate: '0deg' }, { rotate: '14deg', translate: '0 12px' }]
  };
  const toy = residents.querySelector('[data-resident="' + selected + '"]');
  toy.classList.toggle('sleeping', action.animation === 'sleep');
  animateResident(selected, gestures[action.animation] || [{ translate: '0 0' }, { translate: '0 -28px' }, { translate: '0 0' }], 700);
}

function choosePartner(label, partners) {
  scene(label, workshopSpeech.partner, 'work-partner');
  choices([...partners.map(index => ({ label: animalName(saved.animals[index], index) })), { label: '返回' }], choice => {
    if (choice === partners.length) {
      homes();
      return;
    }
    const partner = partners[choice];
    const chase = label === '追逐';
    const status = chase ? '兩隻動物你追我跑！' : '兩隻動物一起跳，好開心！';
    saved.animals[selected].care = status;
    saved.animals[partner].care = status;
    save();
    homes(false);
    scene(label, status, chase ? 'work-chase' : 'work-jump');
    showCare(chase ? '♪ ♪' : '♥ ♥');
    animateResident(selected, [{ translate: '0 0' }, { translate: chase ? '55px -16px' : '0 -32px' }, { translate: '0 0' }], 950);
    animateResident(partner, [{ translate: '0 0' }, { translate: chase ? '65px 12px' : '0 -42px' }, { translate: '0 0' }], 950);
  });
}

function relocate() {
  const destinations = Object.keys(habitats).filter(key => key !== habitat);
  scene('搬到別的家', workshopSpeech.move, 'work-move');
  choices([...destinations.map(id => ({ label: habitats[id] })), { label: '返回' }], choice => {
    if (choice === destinations.length) {
      homes();
      return;
    }
    habitat = destinations[choice];
    saved.animals[selected].habitat = habitat;
    saved.animals[selected].care = '搬到新家了！';
    save();
    openMode('homes', false);
    scene('搬到新家了！', '牠現在住在' + habitats[habitat] + '。', 'work-moved');
  });
}

tabs.forEach(tab => tab.addEventListener('click', () => openMode(tab.dataset.mode)));
document.querySelector('#reset').textContent = '回到本頁';
document.querySelector('#reset').addEventListener('click', () => openMode(mode));
save();
openMode('story', false);
