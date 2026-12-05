// Chapter 2 stock. Armour uses the established silhouettes for its visual tiers.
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
  reedmail: { name: 'Reedmail', hp: 64, def: 8, tier: 2, icon: 'chain', price: 470, chapter: 2, perks: ['thorns', 'guard'] },
  moonplate: { name: 'Moonplate', hp: 82, def: 11, tier: 3, icon: 'crystal', price: 730, chapter: 2, perks: ['guard'] },
  starweave: { name: 'Starweave Armour', hp: 105, def: 14, tier: 4, icon: 'dawn', price: 1040, chapter: 2, perks: ['guard', 'sunrise'] },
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
    return `<div class="row"><span class="ri">${item.icon}</span><div><b>${item.name} × ${count}</b><small>${item.detail}</small></div>${action}</div>`;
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
  fishing: ['🎣 Fishing', 'Wait for a bite and reel it in.'],
  trail: ['🦶 Trail Memory', 'Remember the sequence of four trail markers.'],
  market: ['🧺 Market Math', 'Give three customers the right change.'],
  sprint: ['🦋 Meadow Sprint', 'Catch ten butterflies before time runs out.'],
  listening: ['🔊 Echo’s Listening Lab', 'Listen to an English word and find its match.'],
};
async function campGames() {
  const menu = openPanel(`<h2>Wick’s Camp Games</h2><p>Win coins and train ${lumiName(activeLumi())}.</p><div class="worlds">${Object.entries(CAMP_GAMES).map(([id, [name, detail]]) => `<button class="wcard" data-game="${id}"><b>${name}</b><small>${detail}</small></button>`).join('')}</div>`);
  $('panelBody').querySelectorAll('[data-game]').forEach(b => b.onclick = () => closePanel(b.dataset.game));
  const game = await menu;
  if (game) await playCampGame(game);
}
async function playCampGame(game) {
  const panel = openPanel(`<h2>${CAMP_GAMES[game][0]}</h2><div id="campStage"></div>`);
  const stage = $('campStage');
  let timer, rounds = 0, bonus = 0;
  const show = (msg, choices) => {
    stage.innerHTML = `<p role="status">${msg}</p><div class="pills"></div>`;
    for (const [label, action] of choices) {
      const b = document.createElement('button');
      b.className = 'pill';
      if (game === 'fishing' || game === 'sprint' || label === 'Hear word') b.dataset.campDirect = '';
      b.textContent = label; b.onclick = action;
      stage.lastElementChild.append(b);
    }
  };
  const win = () => closePanel('win');
  const retry = msg => show(msg, [['Try again', start], ['Camp games', () => closePanel('menu')]]);
  const start = () => {
    rounds = 0; bonus = 0;
    if (game === 'fishing') {
      const cast = id => {
        const tackle = SUPPLIES[id];
        if (tackle) { S.supplies[id]--; save(); }
        bonus = tackle?.bonus || 0;
        show('Waiting for a bite…', []);
        timer = setTimeout(() => {
          if (!stage.isConnected) return;
          Snd.play('tap');
          show('The bobber dipped! Reel now!', [['Reel in!', win]]);
          timer = setTimeout(() => { if (stage.isConnected) retry('The fish got away.'); }, (tackle?.window || 2200));
        }, rnd(1600, 3900));
      };
      show('Cast, then reel when the bobber dips.', [
        ['Cast without bait', () => cast(null)],
        ...['bait', 'lure'].filter(supplyCount).map(id => [SUPPLIES[id].name, () => cast(id)]),
      ]);
    } else if (game === 'trail') {
      const signs = ['🍄 Mushroom', '🌿 Fern', '🪨 Stone', '🌼 Flower'];
      const path = Array.from({ length: 4 }, () => signs[Math.floor(Math.random() * signs.length)]);
      const pick = () => show(`Marker ${rounds + 1} of 4`, signs.map(sign => [sign, () => {
        if (sign !== path[rounds]) return retry('That trail leads back to camp.');
        if (++rounds === path.length) win(); else pick();
      }]));
      show(path.join(' → '), [['Follow the trail', pick]]);
    } else if (game === 'sprint') {
      const dash = () => {
        const butterfly = Math.floor(Math.random() * 4);
        show(`Catch the butterfly! ${rounds}/10`, Array.from({ length: 4 }, (_, i) => [
          i === butterfly ? '🦋 Catch' : ['🌾 Reeds', '🌷 Flowers', '🍀 Clover', '🍃 Leaves'][i],
          () => { if (i === butterfly) { if (++rounds === 10) win(); else dash(); } },
        ]));
      };
      show('Catch ten butterflies in 14 seconds.', [['Start', () => {
        timer = setTimeout(() => { if (stage.isConnected) retry('Time is up.'); }, 14000);
        dash();
      }]]);
    } else {
      const challenge = () => {
        const options = game === 'market'
          ? (() => { const price = 3 + Math.floor(Math.random() * 15); return [20 - price, 21 - price, 18 - price, 23 - price]; })()
          : shuffleCamp(['lantern', 'marsh', 'beacon', 'moonlight', 'canopy', 'river']).slice(0, 4);
        const answer = options[0];
        const choices = shuffleCamp([...options]).map(option => [option, () => {
          if (option !== answer) return retry(game === 'market' ? 'Check the change and try again.' : 'That was a different word.');
          if (++rounds === 3) win(); else challenge();
        }]);
        if (game === 'listening') choices.unshift(['Hear word', () => { Snd.init(); Snd.say(answer); }]);
        show(game === 'market' ? `Round ${rounds + 1}/3 · The price is ${20 - answer}. What is the change from 20?` : `Round ${rounds + 1}/3 · Hear the word and choose it.`, choices);
      };
      challenge();
    }
  };
  start();
  const outcome = await panel;
  clearTimeout(timer);
  if (outcome === 'win') await trainingReward(game === 'fishing' ? 60 : 90, (game === 'fishing' ? 12 : 28) + bonus);
  if (outcome === 'menu' || outcome === 'win') campGames();
}
