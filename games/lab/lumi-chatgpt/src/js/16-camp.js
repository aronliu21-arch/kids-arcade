// Chapter 2 stock and camp activities.
Object.assign(WEAPONS, {
  reedsteel: { atk: 21, price: 460, chapter: 2, perks: ['chill'] },
  moonshard: { atk: 26, price: 740, chapter: 2, perks: ['drain'] },
  starwell: { atk: 31, price: 1020, chapter: 2, perks: ['twin'] },
});
Object.assign(WEAPON_LOOKS, {
  reedsteel: { knight: ['Reedsteel Spear', 'spear', '#40c9a2'], mage: ['Reedsteel Staff', 'staff', '#40c9a2'], ranger: ['Reedsteel Bow', 'bow', '#40c9a2'] },
  moonshard: { knight: ['Moonshard Blade', 'sword', '#c4abff'], mage: ['Moonshard Wand', 'wand', '#c4abff'], ranger: ['Moonshard Longbow', 'bow', '#c4abff'] },
  starwell: { knight: ['Starwell Hammer', 'hammer', '#8da9ff'], mage: ['Starwell Scepter', 'staff', '#8da9ff'], ranger: ['Starwell Crossbow', 'crossbow', '#8da9ff'] },
});
Object.assign(ARMORS, {
  reedmail: { name: 'Reedmail', hp: 64, def: 8, tier: 2, price: 470, chapter: 2, perks: ['thorns', 'guard'] },
  moonplate: { name: 'Moonplate', hp: 82, def: 11, tier: 3, price: 730, chapter: 2, perks: ['guard'] },
  starweave: { name: 'Starweave Armour', hp: 105, def: 14, tier: 4, price: 1040, chapter: 2, perks: ['guard', 'sunrise'] },
});
const SUPPLY_CATEGORIES = {
  treats: ['berry', 'biscuit'],
  charms: ['edge', 'spark'],
  tackle: ['bait', 'lure'],
};
const SUPPLIES = {
  berry: { name: 'Glowberry', icon: '🫐', price: 35, xp: 60, detail: '+60 XP for your active Lumi' },
  biscuit: { name: 'Moon Biscuit', icon: '🍪', price: 100, xp: 200, detail: '+200 XP for your active Lumi' },
  edge: { name: 'Hero Charm', icon: '⚔️', price: 32, power: 'strike', detail: 'Your next successful hero attack gains 30% damage.' },
  spark: { name: 'Lumi Charm', icon: '✨', price: 32, power: 'skill', detail: 'Your next successful Lumi skill gains 30% damage.' },
  bait: { name: 'Glowworm Bait', icon: '🪱', price: 15, window: 3000, bonus: 24, detail: 'Fishing · more time to reel and +24 coins per catch' },
  lure: { name: 'Silver Lure', icon: '🪝', price: 30, window: 4000, bonus: 45, detail: 'Fishing · widest reel window and +45 coins per catch' },
};
const supplyCount = id => S.supplies[id] || 0;
function supplyRows(tab, shop) {
  return (SUPPLY_CATEGORIES[tab] || []).map(id => {
    const item = SUPPLIES[id], count = supplyCount(id);
    const action = shop ? `<button data-buy="supply:${id}" ${S.gold < item.price ? 'disabled' : ''}>🪙 ${item.price}</button>`
      : item.xp ? `<button data-train="${id}" ${count ? '' : 'disabled'}>Feed ${lumiName(activeLumi())}</button>` : '';
    return `<div class="row"><img class="ricon armor-icon" src="art/supply-${id}.webp" alt=""><div><b>${item.name} × ${count}</b><small>${item.detail}</small></div>${action}</div>`;
  }).join('');
}
async function trainingReward(xp, gold = 0) {
  G.busy = true;
  S.gold += gold;
  addLumiXP(xp);
  save(); updateHUD();
  toast(`${lumiName(activeLumi())} gained ${xp} XP${gold ? ' · +' + gold + ' coins' : ''}!`);
  await playEvolutions();
  showHUD(true);
  await announceSkills();
  G.busy = false;
}

function shuffleCamp(options) {
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}
const CAMP_GAMES = {
  fishing: ['🎣 Fishing', 'Cast into the pond and tap the bobber when it splashes.'],
  trail: ['🦶 Trail Memory', 'Watch four markers light up, then follow their trail.'],
  market: ['🧺 Market Math', 'Build the right change with coins and serve three customers.'],
  sprint: ['🦋 Meadow Sprint', 'Catch ten butterflies that flutter between flowers.'],
  listening: ['🔊 Echo’s Listening Lab', 'Listen to an English word and find its match.'],
};
async function campGames() {
  const menu = openPanel(`<div class="camp-banner"><h2>Wick’s Camp Games</h2></div><p>Win coins and train ${lumiName(activeLumi())}.</p><div class="worlds">${Object.entries(CAMP_GAMES).map(([id, [name, detail]]) => `<button class="wcard" data-game="${id}"><b>${name}</b><small>${detail}</small></button>`).join('')}</div>`);
  $('panelBody').querySelectorAll('[data-game]').forEach(b => b.onclick = () => closePanel(b.dataset.game));
  const game = await menu;
  if (game) await playCampGame(game);
}
async function playCampGame(game) {
  const panel = openPanel(`<h2>${CAMP_GAMES[game][0]}</h2><div id="campStage" class="camp-stage camp-${game}"></div>`);
  const stage = $('campStage');
  const timers = new Set();
  let bonus = 0, rounds = 0;
  const later = (action, ms) => {
    const timer = setTimeout(() => { timers.delete(timer); if (stage.isConnected) action(); }, ms);
    timers.add(timer);
    return timer;
  };
  const button = (label, action, cls = 'pill') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.dataset.campDirect = '';
    b.textContent = label; b.onclick = action;
    return b;
  };
  const show = (message, art = '') => {
    stage.innerHTML = `<p class="camp-status" role="status">${message}</p><div class="camp-scene">${art}</div><div class="pills"></div>`;
    return stage.querySelector('.camp-scene');
  };
  const controls = (...buttons) => stage.querySelector('.pills').append(...buttons);
  const status = message => { stage.querySelector('.camp-status').textContent = message; };
  const win = () => closePanel('win');
  const retry = (message, start) => {
    Snd.play('bad'); status(message);
    stage.querySelector('.pills').replaceChildren(button('Try again', start), button('Camp games', () => closePanel('menu')));
  };

  const fishing = () => {
    show('Cast your line into the pond.', '<span class="camp-big" aria-hidden="true">🎣</span>');
    const cast = id => {
      const tackle = SUPPLIES[id];
      if (tackle && supplyCount(id)) { S.supplies[id]--; save(); }
      bonus = tackle?.bonus || 0;
      const scene = show('Watch the bobber…', '<span class="camp-line" aria-hidden="true"></span>');
      let biting = false;
      const bobber = button('🔴', () => {
        if (!biting) { status('Wait for the splash!'); return; }
        biting = false; bobber.disabled = true;
        scene.classList.add('camp-splash');
        bobber.textContent = '🐟'; status('You caught one!'); Snd.play('capture');
        later(win, 500);
      }, 'pill camp-bobber');
      bobber.setAttribute('aria-label', 'Reel in');
      scene.append(bobber);
      later(() => {
        biting = true; scene.classList.add('camp-ripple'); status('Splash! Tap the bobber now!'); Snd.play('tap');
        later(() => {
          if (!biting) return;
          biting = false; bobber.disabled = true;
          retry('The fish got away.', fishing);
        }, tackle?.window || 2200);
      }, rnd(1400, 3000));
    };
    controls(button('Cast without bait', () => cast(null)), ...['bait', 'lure'].filter(supplyCount)
      .map(id => button(`${SUPPLIES[id].name} × ${supplyCount(id)}`, () => cast(id))));
  };

  const trail = () => {
    rounds = 0;
    const signs = ['🍄 Mushroom', '🌿 Fern', '🪨 Stone', '🌼 Flower'];
    const path = Array.from({ length: 4 }, () => Math.floor(Math.random() * signs.length));
    let ready = false, watching = false;
    const scene = show('Watch the trail markers, then repeat their order.');
    scene.classList.add('camp-tiles');
    const tiles = signs.map((sign, i) => button(sign, () => {
      if (!ready) return;
      if (i !== path[rounds]) {
        ready = false; tiles.forEach(tile => { tile.disabled = true; });
        retry('That path loops back. Try another trail.', trail); return;
      }
      pulse(tiles[i]); Snd.play('ok');
      if (++rounds === path.length) { ready = false; status('You found the trail!'); later(win, 440); }
      else status(`Trail markers: ${rounds}/4`);
    }));
    const pulse = tile => {
      tile.classList.remove('camp-highlight');
      void tile.offsetWidth;
      tile.classList.add('camp-highlight');
      later(() => tile.classList.remove('camp-highlight'), 575);
    };
    scene.append(...tiles);
    controls(button('Show the trail', () => {
      if (watching || ready) return;
      watching = true;
      path.forEach((i, step) => later(() => {
        pulse(tiles[i]); status(`Marker ${step + 1}: ${signs[i]}`); Snd.play('tap');
      }, step * 700));
      later(() => { ready = true; watching = false; status('Your turn. Marker 1 of 4.'); }, 2800);
    }));
  };

  const market = () => {
    let trade = 0;
    const next = () => {
      const price = S.kid === 'lucas' ? 4 + Math.floor(Math.random() * 5) : 5 + Math.floor(Math.random() * 12);
      const paid = S.kid === 'lucas' ? 10 : 20;
      const stack = [];
      const scene = show(`Customer ${trade + 1}/3 · Price ${price} · Paid ${paid}`,
        `<span class="camp-big" aria-hidden="true">🧺</span><p class="camp-coins">Price ${price} · Paid ${paid}</p><p class="camp-coins" aria-live="polite">Change: 0 coins</p>`);
      const coins = scene.querySelector('[aria-live]');
      const render = () => {
        const amount = stack.reduce((sum, coin) => sum + coin, 0);
        coins.textContent = `Change: ${amount} coins ${'🪙'.repeat(stack.length)}`;
        coins.classList.remove('camp-highlight'); void coins.offsetWidth; coins.classList.add('camp-highlight');
        return amount;
      };
      controls(...[1,2,5].map(value => button(`+${value} 🪙`, () => {
        if (stack.length < 20) { stack.push(value); render(); Snd.play('coin'); }
      })), button('Undo coin', () => { stack.pop(); render(); }), button('Give change', () => {
        if (render() !== paid - price) { status('Check your coins and try again.'); Snd.play('bad'); return; }
        stage.querySelectorAll('button').forEach(b => { b.disabled = true; });
        status('Just right!'); Snd.play('ok');
        later(++trade === 3 ? win : next, 500);
      }));
    };
    next();
  };

  const sprint = () => {
    rounds = 0;
    show('Tap ten butterflies in 18 seconds.', '<span class="camp-big" aria-hidden="true">🦋</span>');
    controls(button('Start', () => {
      let active = true, target = -1, flight;
      const scene = show('Butterflies: 0/10', '<div class="camp-clock" aria-hidden="true"></div>');
      const field = document.createElement('div');
      field.className = 'camp-tiles camp-meadow';
      scene.append(field);
      const fly = () => {
        target = (target + 1 + Math.floor(Math.random() * (tiles.length - 1))) % tiles.length;
        tiles.forEach((tile, i) => {
          tile.textContent = i === target ? '🦋' : ['🌼','🌿','🌷'][i % 3];
          tile.classList.toggle('camp-flutter', i === target);
          tile.setAttribute('aria-label', i === target ? 'Catch butterfly' : `Flower ${i + 1}`);
        });
        flight = later(fly, 1650);
      };
      const tiles = Array.from({ length: 9 }, (_, i) => button('🌼', () => {
        if (!active || i !== target) return;
        clearTimeout(flight); timers.delete(flight);
        Snd.play('coin');
        if (++rounds === 10) { active = false; status('Ten butterflies!'); later(win, 440); }
        else { status(`Butterflies: ${rounds}/10`); fly(); }
      }));
      field.append(...tiles);
      fly();
      later(() => {
        if (!active) return;
        active = false; clearTimeout(flight); timers.delete(flight);
        tiles.forEach(b => { b.disabled = true; });
        retry(`Time! You caught ${rounds} of 10.`, sprint);
      }, 18000);
    }));
  };

  const listening = () => {
    rounds = 0;
    const words = { lantern:'🏮', river:'🌊', moon:'🌙', bell:'🔔', flower:'🌼', shell:'🐚', apple:'🍎', star:'⭐' };
    const questions = shuffleCamp(Object.keys(words)).slice(0, 3);
    const next = () => {
      const answer = questions[rounds], distractors = shuffleCamp(Object.keys(words).filter(w => w !== answer)).slice(0, 2);
      const scene = show(`Word ${rounds + 1} of 3. Listen, then pick the picture.`, '<span class="camp-big camp-speaker" aria-hidden="true">🔊</span>');
      const speaker = scene.firstElementChild;
      const hear = button('Hear word', () => {
        speaker.classList.remove('camp-highlight'); void speaker.offsetWidth; speaker.classList.add('camp-highlight');
        Snd.init(); Snd.say(answer);
        tiles.querySelectorAll('button').forEach(choice => { choice.disabled = false; });
      });
      controls(hear);
      const tiles = document.createElement('div');
      tiles.className = 'camp-tiles';
      scene.append(tiles);
      const choices = shuffleCamp([answer, ...distractors]).map(word => button(`${words[word]} ${word}`, () => {
        if (word !== answer) { status('Listen once more.'); Snd.play('bad'); return; }
        stage.querySelectorAll('button').forEach(b => { b.disabled = true; });
        speaker.textContent = '⭐'; status('You heard it!'); Snd.play('ok');
        later(++rounds === 3 ? win : next, 480);
      }));
      choices.forEach(choice => { choice.disabled = true; });
      tiles.append(...choices);
    };
    next();
  };

  ({ fishing, trail, market, sprint, listening })[game]();
  const outcome = await panel;
  timers.forEach(clearTimeout);
  if (outcome === 'win') {
    const xp = game === 'fishing' ? 60 : 90, gold = (game === 'fishing' ? 12 : 28) + bonus;
    await trainingReward(xp, gold);
    const result = openPanel(`<div class="camp-win"><div class="camp-big" aria-hidden="true">🏆</div><h2>Well played!</h2><p>+ ${gold} coins · + ${xp} Lumi XP</p><div class="gaterow"><button id="campAgain" class="big">Play again</button><button id="campMenu" class="ghost dark">All games</button></div></div>`);
    $('campAgain').onclick = () => closePanel('again');
    $('campMenu').onclick = () => closePanel('menu');
    const next = await result;
    if (next === 'again') playCampGame(game);
    if (next === 'menu') campGames();
  } else if (outcome === 'menu') campGames();
}
