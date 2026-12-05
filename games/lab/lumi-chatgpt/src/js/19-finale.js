const FINALE_DURATION = 60;
const FINALE_SCENES = [
  { at: 0, chapter: 1, world: 'hub', title: 'Two chapters, one team', caption: 'A hero and their first Lumi set out from Hearthome.' },
  { at: 5, chapter: 1, world: 'w1', caption: 'In Numberwood, the team won their first Knowledge Crystal.' },
  { at: 8, chapter: 1, world: 'w2', caption: 'At Coral Cove, the villagers got their memories back.' },
  { at: 11, chapter: 1, world: 'w3', caption: 'Up the icy summit, the team kept climbing.' },
  { at: 14, chapter: 1, world: 'w4', caption: 'The desert guardian yielded the fourth crystal.' },
  { at: 17, chapter: 1, world: 'w5', caption: 'Five crystals opened the Fog Citadel.' },
  { at: 19.5, chapter: 1, world: 'w6', caption: 'Wick tried again. The Great Lantern lit up.' },
  { at: 22, chapter: 2, world: 'c2w1', caption: 'They read the tide and won back the marsh bell.' },
  { at: 26, chapter: 2, world: 'c2w2', caption: 'They fixed the trail signs and found the Arborist’s clue.' },
  { at: 30, chapter: 2, world: 'c2w4', caption: 'They reset the rail yard and recovered the regulator.' },
  { at: 34, chapter: 2, world: 'c2w5', caption: 'They read the wind and crossed the rope bridges.' },
  { at: 38.5, chapter: 2, world: 'c2w3', caption: 'They aligned the lenses and tested the relay with the Astronomer.' },
  { at: 44, chapter: 2, kind: 'team', title: 'Your Lumi team', caption: 'Their levels, forms and names tell the story of how far they’ve come.' },
  { at: 56, chapter: 2, world: BEACON_VILLAGE, kind: 'end', title: 'Chapter 2 complete', caption: 'The Great Lantern shines. All five beacons answer Lantern Quay.' },
];

async function playFinale() {
  if (G.finale || !firstChapterDone() || !CHAPTER_TWO.every(id => S.bosses[id])) return;
  save();
  const previous = { mode: G.mode, busy: G.busy, focus: document.activeElement };
  const f = G.finale = { elapsed: 0, scene: null, page: -1, last: null, paused: false, done: false,
    party: [activeLumi(), ...S.party.filter(l => l !== activeLumi())].filter(Boolean).map(l => ({ ...l })) };
  G.mode = 'finale'; G.busy = true; G.path = []; G.after = null; showHUD(false);
  $('finale').hidden = false;
  $('finaleSkip').hidden = false;
  $('finalePause').hidden = false;
  $('finalePause').textContent = 'Pause';
  $('finaleDone').hidden = true;
  $('finaleProgress').value = 0;
  $('finaleTitle').textContent = FINALE_SCENES[0].title;
  $('finaleRoster').textContent = '';
  Snd.init();
  const finished = new Promise(resolve => {
    const finish = () => resolve();
    $('finaleDone').onclick = finish;
    $('finaleSkip').onclick = finish;
    $('finalePause').onclick = () => {
      f.paused = !f.paused;
      f.last = null;
      $('finalePause').textContent = f.paused ? 'Resume' : 'Pause';
    };
    $('finale').onkeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish(); }
    };
  });
  $('finaleSkip').focus();
  await finished;
  $('finale').hidden = true;
  G.finale = null;
  G.mode = previous.mode; G.busy = previous.busy; showHUD(true); updateHUD();
  if (previous.focus?.isConnected && !previous.focus.closest('[hidden]')) previous.focus.focus();
  else $('btnQuest').focus();
}

function stepFinale(c, now) {
  const f = G.finale;
  if (!f.paused && !document.hidden && f.last !== null) {
    f.elapsed = Math.min(FINALE_DURATION, f.elapsed + Math.max(0, now - f.last) / 1000);
  }
  f.last = f.paused || document.hidden ? null : now;
  const scene = FINALE_SCENES.findLast(shot => shot.at <= f.elapsed);
  if (scene !== f.scene) {
    f.scene = scene;
    $('finaleChapter').textContent = scene.chapter === 1 ? 'Chapter 1 · The Great Lantern' : 'Chapter 2 · The Sleeping Beacons';
    $('finaleTitle').textContent = scene.title || WORLDS[scene.world].name;
    $('finaleCaption').textContent = scene.caption;
  }
  $('finaleProgress').value = f.elapsed;
  drawFinaleScene(c, scene, f);
  if (f.elapsed >= FINALE_DURATION && !f.done) {
    f.done = true;
    $('finaleSkip').hidden = true;
    $('finalePause').hidden = true;
    $('finaleDone').hidden = false;
    $('finaleDone').focus();
  }
}
document.addEventListener('visibilitychange', () => { if (G.finale) G.finale.last = null; });

function drawFinaleScene(c, scene, f) {
  const t = REDUCED ? 0 : Math.min(f.elapsed, FINALE_DURATION - .01);
  if (scene.kind === 'team') { drawFinaleTeam(c, f, t); return; }
  const { world } = scene;
  drawBattleBackdrop(c, world, t);
  const color = WORLDS[world].crystal || '#ffd88c';
  if (scene.kind === 'end') {
    c.fillStyle = '#397e8e'; c.fillRect(0, 319, W, 221);
    c.fillStyle = '#8b6349'; c.fillRect(0, 348, W, 57);
    for (let x = 0; x < W; x += 41) Art.rr(c, x, 348, 38, 54, 3, '#b48660');
    lantern(c, W / 2, 374, 1.9, true, false);
    CHAPTER_TWO.forEach((id, i) => {
      const x = 215 + i * 130, y = 192 + Math.abs(i - 2) * 26;
      Art.crystal(c, x, y, 18, WORLDS[id].crystal, t);
    });
  } else {
    const hero = heroLook({ badge: true, sceneArt: true, t, mood: 'happy' });
    Art.hero(c, 250, 378, 1.6, hero);
    const lumi = (scene.at === 0 ? S.party[0] : f.party[0]);
    if (lumi) Art.lumi(c, SPECIES[lumi.sp], 384, 382, 1.65, t, scene.at === 0 ? false : isEvo(lumi), false);
    const boss = WORLDS[world].boss;
    if (boss) Art.fog(c, { ...boss, boss: true }, 690, 361, 2.2, t);
    if (world === 'w6') lantern(c, W / 2 + 28, 304, 1.25, true, false);
    else if (world !== 'hub') Art.crystal(c, 520, 206, 22, color, t);
    if (world === 'hub') lantern(c, 690, 335, 1.35, false, false);
  }
  if (!REDUCED) {
    c.fillStyle = `rgba(18,13,25,${Math.max(0, 0.55 - (f.elapsed - scene.at) * 2)})`;
    c.fillRect(0, 0, W, H);
  }
}

function drawFinaleTeam(c, f, t) {
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#244059'); bg.addColorStop(1, '#34254f');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const perPage = Math.max(6, Math.ceil(f.party.length / 3));
  const pages = Math.max(1, Math.ceil(f.party.length / perPage));
  const page = Math.min(pages - 1, Math.floor((f.elapsed - 44) / (12 / pages)));
  const sincePage = f.elapsed - 44 - page * (12 / pages);
  const roster = f.party.slice(page * perPage, (page + 1) * perPage);
  if (f.page !== page) {
    f.page = page;
    $('finaleRoster').textContent = roster.map(l => `${lumiName(l)}, ${speciesName(l)}, level ${l.lv}`).join('. ');
  }
  const cols = Math.max(1, Math.min(roster.length, Math.max(3, Math.ceil(roster.length / 3))));
  const rows = Math.ceil(roster.length / cols);
  const width = Math.min(240, 880 / cols - 10), height = Math.min(150, 330 / Math.max(1, rows) - 10);
  const size = Math.min(1.18, height / 120, width / 140);
  roster.forEach((l, i) => {
    const row = Math.floor(i / cols), rowCount = Math.min(cols, roster.length - row * cols);
    const x = W / 2 + (i % cols - (rowCount - 1) / 2) * (width + 10);
    const y = 254 + (row - (rows - 1) / 2) * (height + 10);
    const evolved = isEvo(l), sp = SPECIES[l.sp];
    Art.rr(c, x - width / 2, y - height / 2, width, height, 11, '#191b36', evolved ? '#f5bc78' : '#727997', 2);
    if (evolved) Art.star(c, x - width / 2 + 12, y - height / 2 + 12, 5, '#ffe19a');
    const glow = !REDUCED && evolved && sincePage < 1.15;
    if (glow) {
      const amount = clamp((sincePage - .25) / .65, 0, 1);
      c.save(); c.globalAlpha = 1 - amount;
      Art.lumi(c, sp, x, y + height / 2 - 39, size, t, false, false);
      c.globalAlpha = amount;
      Art.lumi(c, sp, x, y + height / 2 - 39, size, t, true, false);
      c.restore();
    } else Art.lumi(c, sp, x, y + height / 2 - 39, size, t, evolved, false);
    c.textAlign = 'center'; c.fillStyle = '#fff5de'; c.font = '800 17px system-ui';
    c.fillText(lumiName(l), x, y + height / 2 - 22, width - 8);
    c.font = '700 12px system-ui'; c.fillStyle = '#d0def5';
    c.fillText(`${speciesName(l)} · Lv ${l.lv}`, x, y + height / 2 - 7, width - 8);
  });
}
