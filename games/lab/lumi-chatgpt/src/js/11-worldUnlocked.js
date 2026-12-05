// ---------- panels ----------
function worldUnlocked(id) { if (id === BEACON_VILLAGE) return firstChapterDone();
  if (chapterTwo(id)) return firstChapterDone() && CHAPTER_TWO.slice(0, CHAPTER_TWO.indexOf(id)).every(w => S.bosses[w]);
  const i = CHAPTER_ONE.indexOf(id);
  return i === 0 || (i > 0 && !!S.bosses[CHAPTER_ONE[i - 1]]); }
async function gatePanel() {
  Snd.play('tap');
  let h = '<h2>🌀 Teleport Gate</h2>';
  if (G.world !== 'hub') h += `<div class="worlds"><button class="wcard" data-w="hub"><span class="wi">🏡</span><b>Hearthome Village</b><small>Shop, healer and Elder Lumen</small></button></div>`;
  for (const id of WORLD_ORDER) {
    if (id === CHAPTER_ONE[0]) h += '<h3>Chapter 1 · The Great Lantern</h3><div class="worlds">';
    if (id === CHAPTER_TWO[0]) {
      h += '</div><h3>Chapter 2 · The Sleeping Beacons</h3><div class="worlds">';
      h += `<button class="wcard" data-w="${BEACON_VILLAGE}" ${firstChapterDone() && G.world !== BEACON_VILLAGE ? '' : 'disabled'}><span class="wi">⚓</span><b>Lantern Quay</b><small>Chapter 2 village · market, healer and camp games</small></button>`;
    }
    const w = WORLDS[id], open = worldUnlocked(id), done = !!S.bosses[id];
    h += `<button class="wcard${done ? ' done' : ''}" data-w="${id}" ${open && id !== G.world ? '' : 'disabled'}><span class="wi">${open ? w.icon : '🔒'}</span><b>${w.name}${done ? ' ✅' : ''}</b><small>${open ? w.blurb : 'Complete the previous land to unlock'}</small><i>Level ${w.lvl}+</i></button>`;
  }
  h += '</div>';
  const p = openPanel(h);
  $('panelBody').querySelectorAll('.wcard').forEach(b => b.addEventListener('click', () => closePanel(b.dataset.w)));
  const dest = await p;
  if (dest) await teleport(dest);
}
async function teleport(dest) {
  G.busy = true; Snd.play('warp');
  await tween(0.45, k => { G.fade = k; });
  loadWorld(dest); save();
  await tween(0.45, k => { G.fade = 1 - k; });
  G.fade = 0; G.busy = false;
  if (dest === BEACON_VILLAGE || chapterTwo(dest)) await introduceSupportLumi();
  const q = S.quests[dest];
  if (dest !== 'hub' && dest !== BEACON_VILLAGE && !q.accepted && !S.bosses[dest]) toast('❗ Talk to the villager with the ! mark');
}
async function introduceSupportLumi() {
  if (!firstChapterDone() || S.supportIntroSeen) return;
  G.busy = true;
  const support = supportLumi();
  const lineup = support
    ? `Your current pair is <b>${esc(lumiName(activeLumi()))}</b> in the lead and <b>${esc(lumiName(support))}</b> in support.`
    : 'You can catch a support Lumi in the tall grass southwest of Lantern Quay’s main path.';
  const intro = openPanel(`<h2>🐾 Wick’s tip · Bring a support Lumi</h2>
    <p>In Chapter 2, a lead and a support Lumi can fight beside you. ${lineup}</p>
    <p>Tap <b>Lumi Skills</b> in battle, then choose a skill from either Lumi. You still take one action per turn. Support skills deal 70% power, and both Lumis share skill cooldowns.</p>
    <p>Pick a support with a different element so you have more options against each guardian.</p>
    <div class="gaterow"><button class="big" id="btnSupportTeam">Open Team</button><button class="ghost dark" id="btnSupportContinue">Keep exploring</button></div>`, { noClose: true });
  $('btnSupportTeam').onclick = () => closePanel(true);
  $('btnSupportContinue').onclick = () => closePanel(false);
  const chooseTeam = await intro;
  S.supportIntroSeen = true;
  save();
  G.busy = false;
  if (chooseTeam) await teamPanel(false);
}
function weaponShopIcon(id) {
  return S.cls === 'knight' && WEAPONS[id].chapter === 2
    ? `<img class="ricon armor-icon" src="art/weapon-${id}.webp" alt="">`
    : `<canvas class="ricon" data-weapon="${id}"></canvas>`;
}
function shopRows(tab) {
  let h = '';
  if (tab === 'weapons') for (const [id, w0] of Object.entries(WEAPONS)) { const w = weaponLook(id, S.cls); if ((w.chapter === 2 && !firstChapterDone()) || (w.found && !S.weapons.includes(id))) continue; const own = S.weapons.includes(id), eq = S.weapon === id; h += `<div class="row">${weaponShopIcon(id)}<div><b>${w.name}</b><small>+${w.atk} attack${w.found ? ' · found treasure' : ''}</small>${perkList(w.perks)}</div>${eq ? '<em>Equipped</em>' : own ? `<button data-eq="weapon:${id}">Equip</button>` : `<button data-buy="weapon:${id}" ${S.gold >= w.price ? '' : 'disabled'}>🪙 ${w.price}</button>`}</div>`; }
  if (tab === 'armour') for (const [id, a] of Object.entries(ARMORS)) { if (a.chapter === 2 && !firstChapterDone()) continue; const own = S.armors.includes(id), eq = S.armor === id; h += `<div class="row"><img class="ricon armor-icon" src="art/armor-${a.icon || id}.webp" alt=""><div><b>${a.name}</b><small>+${a.hp} health · blocks ${a.def}</small>${perkList(a.perks)}</div>${eq ? '<em>Equipped</em>' : own ? `<button data-eq="armor:${id}">Equip</button>` : `<button data-buy="armor:${id}" ${S.gold >= a.price ? '' : 'disabled'}>🪙 ${a.price}</button>`}</div>`; }
  if (tab === 'items') h += `<div class="row"><span class="ri">🧪</span><div><b>Potion</b><small>Heals in battle · you have ${S.potion}</small></div><button data-buy="item:potion" ${S.gold >= 15 ? '' : 'disabled'}>🪙 15</button></div><div class="row"><span class="ri">🔮</span><div><b>Capture Orb</b><small>Catches a weak wild Lumi · you have ${S.orb}</small></div><button data-buy="item:orb" ${S.gold >= 20 ? '' : 'disabled'}>🪙 20</button></div>`;
  return h + supplyRows(tab, true);
}
function gearPanel(title, shop) {
  let tab = 'weapons';
  const render = () => {
    $('panelBody').innerHTML = `<h2>${title} <span class="coins">🪙 ${S.gold}</span></h2><div class="tabs">${[...['weapons', 'armour', 'items'], ...(firstChapterDone() ? Object.keys(SUPPLY_CATEGORIES) : [])].map(t => `<button class="tab${t === tab ? ' on' : ''}" data-tab="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div class="rows">${shop ? shopRows(tab) : bagRows(tab)}</div>`; drawMinis($('panelBody'));
    $('panelBody').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; Snd.play('tap'); render(); });
    $('panelBody').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.buy.split(':'); const price = k === 'weapon' ? WEAPONS[id].price : k === 'armor' ? ARMORS[id].price : k === 'supply' ? SUPPLIES[id].price : id === 'potion' ? 15 : 20; if (S.gold < price) return; S.gold -= price; if (k === 'weapon') { S.weapons.push(id); S.weapon = id; } else if (k === 'armor') { const full = S.hp >= maxHP(); S.armors.push(id); S.armor = id; if (full) S.hp = maxHP(); } else if (k === 'supply') { S.supplies[id] = supplyCount(id) + 1; } else S[id]++; Snd.play('coin'); save(); updateHUD(); render(); });
    $('panelBody').querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.eq.split(':'); S[k] = id; S.hp = Math.min(S.hp, maxHP()); Snd.play('tap'); save(); updateHUD(); render(); });
    $('panelBody').querySelectorAll('[data-train]').forEach(b => b.onclick = async () => {
      const id = b.dataset.train;
      if (!supplyCount(id)) return;
      S.supplies[id]--;
      closePanel();
      await trainingReward(SUPPLIES[id].xp);
    });
    $('panelBody').querySelectorAll('[data-use]').forEach(b => b.onclick = () => { if (S.potion < 1 || S.hp >= maxHP()) return; S.potion--; S.hp = Math.min(maxHP(), S.hp + Math.round(maxHP() * 0.5)); Snd.play('heal'); save(); updateHUD(); render(); });
  };
  const p = openPanel(''); render(); return p;
}
function bagRows(tab) {
  let h = '';
  if (tab === 'weapons') for (const id of S.weapons) { const w = weaponLook(id, S.cls); h += `<div class="row">${weaponShopIcon(id)}<div><b>${w.name}</b><small>+${w.atk} attack</small>${perkList(w.perks)}</div>${S.weapon === id ? '<em>Equipped</em>' : `<button data-eq="weapon:${id}">Equip</button>`}</div>`; }
  if (tab === 'armour') for (const id of S.armors) { const a = ARMORS[id]; h += `<div class="row"><img class="ricon armor-icon" src="art/armor-${a.icon || id}.webp" alt=""><div><b>${a.name}</b><small>+${a.hp} health · blocks ${a.def}</small>${perkList(a.perks)}</div>${S.armor === id ? '<em>Equipped</em>' : `<button data-eq="armor:${id}">Equip</button>`}</div>`; }
  if (tab === 'items') h += `<div class="row"><span class="ri">🧪</span><div><b>Potion × ${S.potion}</b><small>Heals half your health</small></div><button data-use="potion" ${S.potion && S.hp < maxHP() ? '' : 'disabled'}>Use</button></div><div class="row"><span class="ri">🔮</span><div><b>Capture Orb × ${S.orb}</b><small>Use in battle on a weak wild Lumi</small></div></div>`;
  return h + supplyRows(tab, false);
}
const shopPanel = () => gearPanel('🛒 Brom\'s Shop', true);
const bagPanel = () => gearPanel('🎒 Bag', false);
function teamPanel(inBattle) {
  const render = () => {
    const pairs = firstChapterDone() && !inBattle;
    const lead = activeLumi(), support = pairs ? supportLumi() : null;
    let h = `<h2>🐾 ${KIDS[S.kid].name}'s Lumis</h2>${pairs ? '<p class="hint">Choose a lead and a support for Chapter 2. Each can use its skills.</p>' : ''}<div class="rows">`;
    S.party.forEach((l, i) => { const sp = SPECIES[l.sp]; h += `<div class="row lumirow"><canvas data-lumi="${l.sp}" data-evo="${isEvo(l) ? 1 : 0}"></canvas><div><b>${lumiName(l)}${l.nick ? ` <i class="sp">the ${speciesName(l)}</i>` : ''} <span class="el el-${sp.el}">${sp.el}</span></b><small>Level ${l.lv}${isEvo(l) ? '' : ' · evolves at Level 6'}<br>${MOVES[l.sp].map((nm, t) => l.lv >= MOVE_LV[t] ? `${nm} ${movePower(l, t)}` : `🔒 Lv ${MOVE_LV[t]}`).join(' · ')}</small><div class="bar xp"><i style="width:${l.xp / lumiNeed(l.lv) * 100}%"></i></div></div><button class="ren" data-ren="${i}" aria-label="Give ${speciesName(l)} a name">✏️</button>${!inBattle && firstChapterDone() && isEvo(l) ? `<button data-replay="${i}" aria-label="Replay ${speciesName(l)} evolution">Replay ▶</button>` : ''}${l === lead ? `<em>${pairs ? 'Lead' : 'Active'}</em>` : `<button data-act="${i}">${pairs ? 'Set lead' : 'Choose'}</button>${pairs ? l === support ? '<em>Support</em>' : `<button data-support="${i}">Set support</button>` : ''}`}</div>`; });
    h += '</div><p class="hint">Fire beats Leaf · Leaf beats Water · Water beats Fire</p>';
    $('panelBody').innerHTML = h; drawMinis($('panelBody'));
    $('panelBody').querySelectorAll('[data-replay]').forEach(b => b.onclick = async () => {
      const { sp, nick } = S.party[+b.dataset.replay];
      closePanel(); G.busy = true;
      G.evolved = [{ sp, nick }];
      await playEvolutions();
      showHUD(true); G.busy = false;
      teamPanel(false);
    });
    $('panelBody').querySelectorAll('[data-act]').forEach(b => b.onclick = () => { const previous = S.party.indexOf(lead);
      S.active = +b.dataset.act;
      if (support === activeLumi()) S.support = previous;
      Snd.play('tap'); save(); if (inBattle) closePanel(); else render(); });
    $('panelBody').querySelectorAll('[data-support]').forEach(b => b.onclick = () => {
      S.support = +b.dataset.support;
      Snd.play('tap'); save(); render();
    });
    $('panelBody').querySelectorAll('[data-ren]').forEach(b => b.onclick = async () => { Snd.play('tap'); closePanel(); await nameLumi(S.party[+b.dataset.ren]); teamPanel(inBattle); });
  };
  const p = openPanel(''); render(); return p;
}
// Ask for a Lumi's nickname: type one, or tap a suggestion.
function nameLumi(l) {
  const sp = SPECIES[l.sp]; let pick = l.nick || '';
  const render = () => {
    $('panelBody').innerHTML = `<h2>Name your ${speciesName(l)}</h2><div class="nameRow"><canvas data-lumi="${l.sp}" data-evo="${isEvo(l) ? 1 : 0}"></canvas><input id="nickIn" type="text" maxlength="12" autocomplete="off" placeholder="${speciesName(l)}" value="${pick}" aria-label="Lumi name"></div><div class="pills">${NICKS[sp.el].map(n => `<button class="pill${pick === n ? ' on' : ''}" data-nick="${n}">${n}</button>`).join('')}</div><div class="gaterow"><button id="nickSkip" class="ghost dark">No name</button><button id="nickOk" class="big">Keep this name</button></div>`;
    drawMinis($('panelBody'));
    $('nickIn').oninput = () => { pick = cleanNick($('nickIn').value); };
    $('panelBody').querySelectorAll('[data-nick]').forEach(b => b.onclick = () => { pick = b.dataset.nick; Snd.play('tap'); render(); });
    $('nickOk').onclick = () => { l.nick = cleanNick(pick); Snd.play('ok'); save(); closePanel(); };
    $('nickSkip').onclick = () => { l.nick = ''; Snd.play('tap'); save(); closePanel(); };
  };
  const p = openPanel('', { noClose: true }); render(); return p;
}
function questPanel() {
  const w = WORLDS[G.world], q = S.quests[G.world] || {};
  let h = `<h2>📜 Quest Log</h2><div class="crys">${WORLD_ORDER.slice(0, 5).map(id => `<span class="${S.bosses[id] ? 'got' : ''}" style="--c:${WORLDS[id].crystal}">◆<small>${WORLDS[id].name}</small></span>`).join('')}</div>`;
  if (firstChapterDone()) {
    const beacons = CHAPTER_TWO.filter(id => S.bosses[id]).length;
    h += `<p><b>Chapter 2 · The Sleeping Beacons</b> · ${beacons}/${CHAPTER_TWO.length} lit.</p>`;
    if (beacons < CHAPTER_TWO.length) h += `<p>${STARWELL_REQUIREMENT}</p>`;
    else h += '<button id="btnFinaleReplay" class="big">▶ Replay the finale</button> ';
    h += '<button id="btnActivities" class="big">🎣 Wick’s Camp Games</button>';
  }
  if (chapterTwo(G.world) && !S.bosses[G.world]) {
    h += `<p><b>${w.name}</b> · ${beaconGateHint(G.world)}</p>`;
  } else if (G.world === BEACON_VILLAGE) {
    const nx = CHAPTER_TWO.find(id => !S.bosses[id]);
    h += nx ? `<p>Use the pier gate to reach ${WORLDS[nx].name}.</p>` : '<p>All five beacons are answering Lantern Quay.</p>';
  } else if (G.world === 'hub') { const nx = WORLD_ORDER.find(id => !S.bosses[id]); h += nx ? `<p><b>Next:</b> step through the gate to ${WORLDS[nx].name} (${WORLDS[nx].blurb}).</p>` : '<p>The Great Lantern is whole again. You saved Hearthome!</p>'; }
  else if (S.bosses[G.world]) h += `<p>✅ ${w.name} is saved.</p>`;
  else h += `<p><b>${w.name}:</b> ${w.problem}</p><p>${q.kills >= 3 ? '✅' : '⬜'} Defeat 3 Fog creatures (${Math.min(3, q.kills || 0)}/3)<br>⬜ Defeat ${w.boss.name}</p>`;
  h += `<p class="hint">Answers right first try: ${S.stats.first} · Questions answered: ${S.stats.asked} · Battles won: ${S.stats.wins}</p>`;
  const mem = WORLD_ORDER.slice(0, 5).filter(id => S.bosses[id]).map(id => LORE[id].memory);
  h += '<h3 class="memh">Memories of the boy in the fog</h3>' + (mem.length ? '<ol class="mems">' + mem.map(m => `<li><b>${m[0]}</b> ${m[1]}</li>`).join('') + '</ol>' : '<p class="hint">Beat a Fog boss to find the first memory.</p>');
  h += `<label class="chk"><input type="checkbox" id="optRead" ${S.readBtns ? 'checked' : ''}> Read buttons out loud before choosing them</label>`;
  const p = openPanel(h);
  const replay = $('btnFinaleReplay');
  if (replay) replay.onclick = () => { closePanel(); playFinale(); };
  const games = $('btnActivities');
  if (games) games.onclick = () => { closePanel(); campGames(); };
  $('optRead').onchange = e => { S.readBtns = e.target.checked; save(); }; return p;
}

// ---------- drawing ----------
// The magic mirror in Hearthome: an oval glass in a gold frame that shimmers.
function drawMirror(c, px, py, t) {
  const cx = px + TILE / 2, by = py + TILE - 6;
  Art.ell(c, cx, by + 2, 15, 4, 'rgba(0,0,0,.25)');
  if (Storybook.sprite(c, 'mirror', cx, by, 58, 37)) { Art.sparkle(c, cx + 10, by - 38, t, .3); return; }
  Art.rr(c, cx - 3, by - 10, 6, 12, 2, '#8d6e4a', Art.INK, 1.5); Art.ell(c, cx, by - 1, 11, 4, '#b5712c', Art.INK, 1.5);
  Art.ell(c, cx, by - 30, 14, 20, '#ffd43b', Art.INK, 2.2);
  const g = c.createLinearGradient(cx - 10, by - 48, cx + 10, by - 12); g.addColorStop(0, '#e7f5ff'); g.addColorStop(0.5 + Math.sin(t * 1.5) * 0.3, '#a5d8ff'); g.addColorStop(1, '#d0bfff');
  Art.ell(c, cx, by - 30, 10, 16, g); c.save(); c.globalAlpha = 0.7; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 4, by - 40); c.lineTo(cx - 1, by - 34); c.stroke(); c.restore();
  Art.star(c, cx, by - 52, 4, '#fff9db', Art.INK, 1); Art.sparkle(c, cx + 9, by - 40, t, 0.3); Art.sparkle(c, cx - 8, by - 22, t, 0.75);
}
const storybookOak = new Image();
storybookOak.src = 'art/enchanted-oak-v1.png';
function drawWorldTree(c, px, py, pal, t, x, y) {
  const region = beaconArtRegion(G.world);
  const propHeight = TILE * (region === 'marsh' ? 1 : 1.58);
  if (region && Storybook.sprite(c, 'beacon-prop-' + region, px + TILE / 2, py + TILE - 5, propHeight, TILE * 1.5, (x + y) % 2 === 1)) return;
  if (pal.tree !== 'round') {
    const name = Storybook.trees[pal.tree];
    const x0 = px + TILE / 2, y0 = py + TILE - 5;
    if (name && Storybook.sprite(c, name, x0, y0, TILE * 1.42, TILE * 1.32, (x + y) % 2 === 1)) return;
  }
  if (pal.tree !== 'round' || !storybookOak.complete || !storybookOak.naturalWidth) {
    Art.tree(c, px, py, TILE, pal, t, x, y);
    return;
  }
  const scale = .66 + Art.hash(x, y) * .10;
  const height = TILE * 2 * scale, width = height * storybookOak.naturalWidth / storybookOak.naturalHeight;
  const footX = px + TILE / 2, footY = py + TILE - 5;
  Art.ell(c, footX, footY - 1, width * .25, 4, 'rgba(18, 40, 25, .24)');
  c.save(); c.translate(footX, footY);
  if ((x + y) % 2) c.scale(-1, 1);
  c.drawImage(storybookOak, -width / 2, -height, width, height);
  c.restore();
}

function drawWorld(c) {
  const w = WORLDS[G.world], pal = PAL[G.world], t = G.t, cx = Math.round(G.cam.x), cy = Math.round(G.cam.y);
  c.fillStyle = Art.shade(pal.g1, -0.45); c.fillRect(0, 0, W, H);
  const x0 = Math.floor(cx / TILE), y0 = Math.max(0, Math.floor(cy / TILE)), x1 = Math.min(23, x0 + 21), y1 = Math.min(15, y0 + 13);
  c.save(); c.translate(-cx, -cy);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const ch = G.grid[y][x]; Art.ground(c, 'TRH"'.includes(ch) ? '.' : ch, x * TILE, y * TILE, TILE, pal, t, x, y); }
  const list = [];
  for (let y = Math.max(0, y0 - 2); y <= y1; y++) for (let x = Math.max(0, x0 - 2); x <= x1; x++) {
    const ch = G.grid[y][x], px = x * TILE, py = y * TILE;
    if (ch === 'T') list.push([py + TILE - 5, () => drawWorldTree(c, px, py, pal, t, x, y)]);
    else if (ch === 'R') list.push([py + TILE - 6, () => Art.rock(c, px, py, TILE, pal)]);
    else if (ch === '"') { Art.tallGrass(c, px, py, TILE, pal, t, x, y, false); list.push([py + TILE + 1, () => Art.tallGrass(c, px, py, TILE, pal, t, x, y, true)]); }
    else if (ch === 'H' && tileAt(x - 1, y) !== 'H' && tileAt(x, y - 1) !== 'H') list.push([py + TILE * 2 - 4, () => Art.house(c, px, py, TILE, pal, ['#e03131', '#1c7ed6', '#f08c00', '#7048e8'][(x + y) % 4])]);
  }
  for (const e of G.ents) {
    if (e.gone) continue; const px = e.x * TILE, py = e.y * TILE, fx = px + TILE / 2, fy = py + TILE - 8;
    if (e.type === 'chest') list.push([fy, () => Art.chest(c, px, py, TILE, e.open, t)]);
    else if (e.type === 'hidden') list.push([py, () => Art.sparkle(c, fx + Math.sin(e.ph * 9) * 8, py + 26, t, e.ph)]);
    else if (e.type === 'gate') list.push([py + 2, () => Art.gate(c, px, py, TILE, t, G.world === 'hub' ? '#9775fa' : w.crystal)]);
    else if (e.type === 'mirror') list.push([fy, () => drawMirror(c, px, py, t)]);
    else if (e.type === 'station') list.push([fy, () => drawBeaconStation(c, fx, fy, w.crystal, !!S.quests[G.world].stations?.[e.id], t)]);
    else if (e.type === 'wall') list.push([fy, () => Art.fogWall(c, px, py, TILE, t)]);
    else if (e.type === 'npc') { const q = S.quests[G.world]; const v = e.role === 'giver' ? Object.assign({}, e.v, { mark: S.bosses[G.world] ? '' : q.accepted ? '…' : '!', sad: !S.bosses[G.world] }) : e.role === 'elder' && (!S.metElder || (S.crystals.length === 5 && !S.elderTold && !S.won)) ? Object.assign({}, e.v, { mark: '!' }) : e.v; list.push([fy, () => Art.villager(c, v, fx, fy, 0.9, t)]); }
    else if (e.type === 'fog') list.push([fy, () => Art.fog(c, e.def, fx, fy, 0.8, t)]);
    else if (e.type === 'boss') list.push([fy, () => Art.fog(c, e.def, fx, fy, 0.82, t)]);
  }
  const hx = G.fx * TILE + TILE / 2, hy = G.fy * TILE + TILE - 8;
  const l = activeLumi();
  if (l) { G.fol = G.fol || { x: hx - 30, y: hy }; const d = Math.hypot(hx - G.fol.x, hy - G.fol.y); if (d > 34) { G.fol.x += (hx - G.fol.x) * 0.09; G.fol.y += (hy - G.fol.y) * 0.09; } if (d > 300) { G.fol.x = hx - 30; G.fol.y = hy; } list.push([G.fol.y - 1, () => Art.lumi(c, SPECIES[l.sp], G.fol.x, G.fol.y, 0.62, t, isEvo(l), hx < G.fol.x)]); }
  list.push([hy, () => Art.hero(c, hx, hy, 0.62, heroLook({ walk: G.walking, runTime: G.runTime, facing: G.facing }))]);
  list.sort((a, b) => a[0] - b[0]); for (const d of list) d[1]();
  // name badge last so nothing covers it
  const nm = KIDS[S.kid].name.toUpperCase(); c.font = '900 11px system-ui'; c.textAlign = 'center'; const bw = c.measureText(nm).width + 12;
  Art.rr(c, hx - bw / 2, hy - 80, bw, 16, 8, KIDS[S.kid].col, '#fff', 1.5); c.fillStyle = '#fff'; c.fillText(nm, hx, hy - 68);
  if (G.path.length) { const [tx, ty] = G.path[G.path.length - 1]; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(tx * TILE + TILE / 2, ty * TILE + TILE / 2 + 6, 13 + Math.sin(t * 8) * 2, 6, 0, 0, 6.283); c.stroke(); }
  c.restore();
  // soft vignette
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, G.world === 'w6' ? 'rgba(10,5,30,.55)' : 'rgba(20,20,50,.28)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
