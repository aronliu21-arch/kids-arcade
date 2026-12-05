// Battles: every move is powered by a question. Two tries, then the answer is shown.
let QS = null;
function askQuestion(subject, label) {
  return new Promise(res => {
    const q = chapterTwo(subject)
      ? (S.kid === 'lucas' ? nextLucasBeaconQuestion(subject, S.seen) : nextBeaconQuestion(subject, S.seen))
      : Q.next(subject, S.kid, S.seen); S.stats.asked++;
    QS = { q, tries: 0, res, seq: [], done: false }; if (window.KA) { KA.setKid(S.kid); KA.shown(); }
    const sub = q.style ? { style: q.style, name: WORLDS[G.world].name } : Q.SUBJECTS[q.subject];
    $('qReadFull').hidden = !q.style;
    const read = () => Snd.say(q.easy ? `${q.q} Choices: ${q.choices.join('. ')}.` : q.q);
    $('qReadFull').onclick = read;
    $('qReadFull').setAttribute('aria-label', q.easy ? 'Read question and choices aloud' : 'Read question aloud');
    $('qReadFull').textContent = q.easy ? '🔊 Read to me' : '🔊';
    $('qStyle').textContent = `${label ? label + ' · ' : ''}${sub.style} · ${sub.name}`;
    wordify($('qText'), q.q); showBeaconQuestionVisual(q, subject); $('qWhy').hidden = true; $('qNext').hidden = true; $('qMsg').textContent = q.unordered ? 'Choose both correct tiles' : q.type === 'order' ? 'Tap them one by one' : 'Tap a word to hear it';
    $('qBig').hidden = !q.big; $('qBig').textContent = q.big || ''; $('qBig').className = (q.bigSmall ? 'small ' : '') + (q.sub ? 'hasSub' : ''); $('qSub').hidden = !q.sub; $('qSub').textContent = q.sub || '';
    const box = $('qChoices'); box.innerHTML = ''; box.className = q.type + (q.zh ? ' zh' : '') + (q.emoji ? ' emoji' : '') + (q.style ? ' beacon-choices' : '') + (q.easy ? ' beacon-easy' : ''); box.style.gridTemplateColumns = q.type === 'order' ? `repeat(${q.items.length}, 1fr)` : '';
    const items = q.type === 'order' ? q.items : q.choices;
    items.forEach((txt, i) => { const b = document.createElement('button'); b.className = 'choice'; b.textContent = q.type === 'tf' ? (i === 0 ? '✅ Fact' : '❌ Fib') : txt; if (q.type === 'mc' && !q.zh && !q.emoji && (q.easy || /[A-Za-z]{3}/.test(txt))) { const chip = document.createElement('span'); chip.className = 'sayChip'; chip.dataset.say = txt; chip.textContent = '🔊'; chip.setAttribute('aria-label', 'Hear this answer'); b.appendChild(chip); b.classList.add('hasChip'); }
      b.addEventListener('click', () => pickAnswer(i)); box.appendChild(b); });
    drawTries(); $('question').hidden = false;
    if (q.easy && !Snd.isMuted()) read();
  });
}
function drawTries() { $('qTries').textContent = QS.tries === 0 ? '● ●' : '● ○'; }
function pickAnswer(i) {
  if (!QS || QS.done) return; const q = QS.q, btns = [...$('qChoices').children];
  const _ka = (ok, given) => { try { try{window.KA && KA.answer({ q: String(q.q), qid: q.id, given, expected: q.type === 'order' ? q.correct.map(j => q.items[j]).join(' → ') : q.choices[q.answer], correct: ok, tryNo: QS.tries + 1, topic: q.type });}catch(e){} } catch (e) {} };
  if (q.type === 'order') {
    if (btns[i].classList.contains('locked')) return;
    if (q.unordered ? q.correct.includes(i) : i === q.correct[QS.seq.length]) { if (QS.seq.length + 1 === q.correct.length) _ka(true, q.correct.map(j => q.items[j]).join(' → '));
      QS.seq.push(i); btns[i].classList.add('locked'); btns[i].dataset.n = QS.seq.length; Snd.play('tap'); if (QS.seq.length === q.correct.length) finishQ(true); return; }
    _ka(false, QS.seq.map(j => q.items[j]).concat([q.items[i]]).join(' → ')); QS.tries++; drawTries(); Snd.play('bad'); QS.seq = []; btns.forEach(b => { b.classList.remove('locked'); delete b.dataset.n; }); shake($('qCard'));
    if (QS.tries >= 2) finishQ(false); else $('qMsg').textContent = q.unordered ? 'Try choosing both clues again.' : q.style ? 'Try the sequence again from the beginning.' : 'Not quite. Start again from the smallest!';
    return;
  }
  if (btns[i].disabled) return;
  _ka(i === q.answer, q.choices[i]);
  if (i === q.answer) { finishQ(true); return; }
  QS.tries++; drawTries(); Snd.play('bad'); btns[i].classList.add('wrong'); btns[i].disabled = true; shake($('qCard'));
  if (QS.tries >= 2) { finishQ(false); return; }
  $('qMsg').textContent = 'Not quite. One more try!';
  // Lucas gets a hint after one miss: one more wrong answer is removed.
  if (S.kid === 'lucas' && q.type === 'mc') { const extra = btns.findIndex((b, k) => k !== q.answer && !b.disabled); if (extra >= 0) { btns[extra].disabled = true; btns[extra].classList.add('faded'); $('qMsg').textContent = 'Hint: one wrong answer is gone. Try again!'; } }
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function finishQ(ok) {
  QS.done = true; const q = QS.q, btns = [...$('qChoices').children], first = ok && QS.tries === 0;
  if (q.type === 'order') q.correct.forEach((idx, n) => { btns[idx].classList.add('locked'); btns[idx].dataset.n = n + 1; }); else btns[q.answer].classList.add('right');
  btns.forEach(b => { b.disabled = true; });
  $('qWhy').hidden = false; wordify($('qWhy'), (ok ? (first ? '⭐ Perfect! ' : '👍 Got it! ') : 'The answer: ' + (q.type === 'order' ? '' : q.choices[q.answer] + '. ')) + q.why);
  setMood(ok ? 'happy' : 'sad', ok ? 1.8 : 3);
  if (ok) { Snd.play('ok'); S.stats.right++; if (first) S.stats.first++; $('qMsg').textContent = first ? 'Full power!' : 'Half power'; }
  else { $('qMsg').textContent = 'The move fizzled'; }
  const out = { ok, tries: QS.tries, mult: ok ? (first ? 1 : 0.5) : 0, pts: ok ? (first ? 2 : 1) : 0 };
  const close = () => { $('question').hidden = true; const r = QS.res; QS = null; addXP(out.pts * 2); save(); updateHUD(); r(out); };
  if (ok) setTimeout(close, G.fast ? 0 : 1500); else { $('qNext').hidden = false; $('qNext').onclick = () => { Snd.play('tap'); close(); }; }
}

// ---------- battle ----------
const worldIndex = () => Math.max(1, WORLD_ORDER.indexOf(G.world) + 1);
function makeFog(def) { const wi = worldIndex(), boss = !!def.boss; const hp = Math.round((22 + 17 * wi) * (boss ? 2.5 : 1)); if (chapterTwo(G.world)) {
    const stage = CHAPTER_TWO.indexOf(G.world);
    const health = (boss ? 440 : 205) + stage * (boss ? 100 : 42) +
      Math.max(0, S.lv - WORLDS[G.world].lvl) * (boss ? 10 : 5);
    const scaled = Math.round(health * (supportLumi() ? (boss ? 1.12 : 1.08) : 1));
    return { ...def, hp: scaled, max: scaled, atk: (boss ? 25 : 18) + 4 * stage,
      xp: (boss ? 300 : 130) + stage * 40, gold: (boss ? 240 : 65) + stage * 30, advanced: true };
  } return Object.assign({}, def, { hp, max: hp, atk: 3 + 2.5 * wi + (boss ? 2 : 0), xp: (10 + 6 * wi) * (boss ? 3 : 1), gold: (8 + 5 * wi) * (boss ? 4 : 1) }); }
function makeWild() { const w = WORLDS[G.world], sp = w.wild[Math.floor(Math.random() * w.wild.length)], wi = G.world === 'hub' ? 0.6 : G.world === BEACON_VILLAGE ? 3.5 : worldIndex();
  const hp = Math.round(G.world === BEACON_VILLAGE ? Math.max(55, 1.6 * heroAtk()) : 16 + 9 * wi); return { wild: true, sp, name: SPECIES[sp].name, el: SPECIES[sp].el, lv: w.wildLv, hp, max: hp, atk: 3 + 2.2 * wi, xp: Math.round(8 + 5 * wi), gold: 0 }; }
function wildBattle() { beginBattle(makeWild(), null); }
async function startBattle(ent) {
  if (ent.type === 'boss' && chapterTwo(G.world) && !beaconGateReady(G.world)) {
    await say(beaconGateHint(G.world), 'Wick');
    return;
  }
  if (ent.type === 'boss' && G.world === 'c2w3' && !starwellReady()) {
    await say(STARWELL_REQUIREMENT, 'Wick');
    return;
  }
  // The first time you meet a boss, it speaks before the fight.
  if (ent.type === 'boss' && !S.met[G.world]) { G.busy = true; setMood('surprised', 2.5); await say(LORE[G.world].intro, ent.def.name); S.met[G.world] = 1; save(); G.busy = false; }
  beginBattle(makeFog(ent.def), ent);
}
async function beginBattle(e, ent) {
  G.busy = true; Snd.play('battle');
  await tween(0.35, k => { G.fade = k; });
  G.mode = 'battle'; G.parts = [];
  G.B = { e, ent, support: chapterTwo(G.world) ? supportLumi() : null, sx: 0, subject: WORLDS[G.world].subject, hx: -300, ex: 300, lx: 0, eHit: 0, hHit: 0, shake: 0, eScale: 1, orb: null, lock: true, swing: 0, rest: [0, 0, 0, 0], fx: null, lastAnimations: {}, comboUsed: false, chill: false, guard: (ARMORS[S.armor].perks || []).includes('guard') };
  setMood(e.wild ? 'surprised' : 'determined', 1.6); $('battle').hidden = false; showHUD(false); setLog(e.advanced ? 'Alternate hero and Lumi attacks. Guard when the enemy charges.' : e.wild ? `A wild ${e.name} jumped out of the grass!` : e.boss ? `${e.name} blocks the way!` : `A ${e.name} drifts closer…`); renderMoves();
  tween(0.5, k => { G.B.hx = -300 * (1 - k); G.B.ex = 300 * (1 - k); });
  await tween(0.35, k => { G.fade = 1 - k; });
  G.fade = 0; G.busy = false; G.B.lock = false; renderMoves();
}
function playFx(name, s, t, dur) { const B = G.B; return tween(dur, k => { if (G.B === B) B.fx = k < 1 ? { name, k, s, t } : null; }); }
// Choose which learned skill to use. Stronger skills rest for a few turns after each use.
function movePanel() {
  const B = G.B, lead = activeLumi(), support = B.support;
  let h = `<h2>${support ? 'Choose one Lumi skill' : lumiName(lead) + '’s skills'}</h2>`;
  if (support) h += '<p class="hint">Both Lumis share skill cooldowns. Support attacks deal 70% power.</p>';
  for (const [l, isSupport] of [[lead, false], ...(support ? [[support, true]] : [])]) {
    const sp = SPECIES[l.sp], m = elemMult(sp.el, B.e.el), icon = { fire: '🔥', water: '💧', leaf: '🍃', star: '⭐' }[sp.el];
    if (support) h += `<h3>${icon} ${lumiName(l)} · ${isSupport ? 'Support' : 'Lead'}</h3>`;
    h += '<div class="rows">';
    MOVES[l.sp].forEach((name, t) => { const known = l.lv >= MOVE_LV[t], rest = B.rest[t]; h += `<div class="row${known ? '' : ' locked'}"><span class="ri">${'★'.repeat(t + 1)}</span><div><b>${known ? name : '???'}</b><small>${known ? `Power ${Math.round(movePower(l, t) * (isSupport ? .7 : 1))}${m > 1 ? ' · strong against this foe' : m < 1 ? ' · weak against this foe' : ''}${MOVE_REST[t] ? ` · rests ${MOVE_REST[t]} turns after use` : ''}` : `Learns at Level ${MOVE_LV[t]}`}</small></div>${!known ? '<em class="lock">🔒</em>' : rest ? `<em class="lock">Ready in ${rest}</em>` : `<button data-tier="${t}" data-caster="${isSupport ? "support" : "lead"}">Use</button>`}</div>`; });
    h += '</div>';
  }
  const p = openPanel(h);
  $('panelBody').querySelectorAll('[data-tier]').forEach(b => b.addEventListener('click', () => { Snd.play('tap'); closePanel({ tier: +b.dataset.tier, support: b.dataset.caster === 'support' }); }));
  return p;
}
// After a battle, play the evolution scene for any Lumi that reached Level 6. It cannot be skipped.
async function playEvolutions() {
  const list = G.evolved || []; G.evolved = [];
  for (const st of list) {
    const back = G.mode; G.mode = 'evolve'; G.evo = { st: Object.assign({}, st), k: 0 }; $('battle').hidden = true; showHUD(false);
    await new Promise(res => { G.evo.done = res; });
    G.evo = null; G.mode = back; if (back === 'battle') $('battle').hidden = false;
    setMood('happy', 4);
  }
}
// After a battle, show any skill a Lumi learned, with where to find it.
async function announceSkills() {
  const L = G.learned || []; G.learned = [];
  for (const [who, mv, tier] of L) { setMood('happy', 4); Snd.play('level'); burst(W / 2, 200, '#ffe066', 30); await say([`${'★'.repeat(tier + 1)} ${who} learned a new skill: ${mv}!`, `In battle, tap ${who}'s Skills button and choose ${mv}.`]); }
}
// Weapon powers that act after a hit lands.
async function weaponPowers(wp, dmg, r) {
  const B = G.B, e = B.e;
  if (wp.includes('drain') && S.hp < maxHP()) { const h = Math.max(1, Math.round(dmg * 0.25)); S.hp = Math.min(maxHP(), S.hp + h); floater(210, 200, '💚 +' + h, '#8ce99a', 24); updateHUD(); }
  if (wp.includes('chill') && e.hp > 0) { B.chill = true; burst(720, 300, '#c5f6fa', 14); floater(720, 250, '❄️ Frozen', '#c5f6fa', 22); }
  if (wp.includes('twin') && r.mult === 1 && e.hp > 0) { await wait(0.25); const k2 = weaponLook(S.weapon, S.cls).kind; await playFx(k2, [505, 330], [720, 300], 0.38); const d2 = Math.max(1, Math.round(dmg * 0.5)); Snd.play('hit'); e.hp = Math.max(0, e.hp - d2); B.eHit = 0.25; floater(740, 180, '⚡ -' + d2, '#ffe066', 28); }
}
function setLog(t) { $('bLog').textContent = t; }
function elemMult(a, d) { if (BEATS[a] === d) return 1.5; if (BEATS[d] === a) return 0.75; return 1; }
const captureLine = () => S.cls === 'ranger' ? 0.65 : 0.5;
function renderMoves() {
  const B = G.B; if (!B) return; const e = B.e, l = activeLumi(), sp = SPECIES[l.sp], m = elemMult(sp.el, e.el);
  const canCap = e.wild && S.orb > 0 && e.hp <= e.max * captureLine();
  const moves = [
    ['strike', { knight: '⚔️', mage: '🪄', ranger: '🏹' }[S.cls] || '⚔️', weaponLook(S.weapon, S.cls).name, `Power ${heroAtk()}`, true],
    ['skill', { fire: '🔥', water: '💧', leaf: '🍃', star: '⭐' }[sp.el], B.support ? 'Lumi Skills' : knownMoves(l) > 1 ? `${lumiName(l)}'s Skills` : MOVES[l.sp][0], B.support ? `${lumiName(l)} · ${lumiName(B.support)}` : (knownMoves(l) > 1 ? `${knownMoves(l)} skills` : `Power ${lumiPower(l)}`) + (m > 1 ? ' · strong!' : m < 1 ? ' · weak' : ''), true],
    ['combo', '✦', 'Combo Attack', B.comboUsed ? 'Used this battle' : '2 questions · once per battle', !B.comboUsed],
    ['capture', '🔮', 'Capture', !e.wild ? 'Wild Lumis only' : S.orb < 1 ? 'No orbs left' : canCap ? `${S.orb} orbs` : 'Weaken it first', canCap],
    ...(e.advanced ? [
      ['guard', '🛡️', 'Guard', B.charging ? 'Heavy strike incoming!' : 'Cuts the next hit', true],
      ...Object.entries(SUPPLIES).filter(([id, item]) => item.power && supplyCount(id))
        .map(([id, item]) => ['charm:' + id, item.icon, item.name, supplyCount(id) + ' left', !B.charm]),
    ] : []),
    ['potion', '🧪', 'Potion', S.potion ? `${S.potion} left` : 'None left', S.potion > 0 && S.hp < maxHP()],
    ...(chapterTwo(G.world) ? [] : [['swap', '🔁', 'Swap Lumi', lumiName(l), S.party.length > 1]]),
    ['run', '🏃', 'Run', e.boss ? 'No escape!' : 'Leave battle', !e.boss],
  ];
  $('bMoves').style.gridTemplateColumns = `repeat(${moves.length}, minmax(0, 1fr))`;
  $('bMoves').innerHTML = moves.map(m => `<button class="move m-${m[0]}" data-m="${m[0]}" ${m[4] && !B.lock ? '' : 'disabled'}>${m[0].startsWith('charm:') ? `<img class="move-icon" src="art/supply-${m[0].split(':')[1]}.webp" alt="">` : m[0] === 'guard' ? `<span class="combo-icon" aria-hidden="true">${m[1]}</span>` : m[0] === "combo" ? '<span class="combo-icon" aria-hidden="true">✦</span>' : `<img class="move-icon" src="art/${m[0] === "strike" && weaponLook(S.weapon, S.cls).art || "icon-" + m[0]}.webp" alt="">`}<b>${m[2]}</b><small>${m[3]}</small></button>`).join('');
  $('bMoves').querySelectorAll('button').forEach(b => b.addEventListener('click', () => doMove(b.dataset.m)));
}
function nextAttackAnimation(B, family) {
  const last = B.lastAnimations[family];
  const roll = Math.floor(Math.random() * (last === undefined ? 5 : 4));
  return B.lastAnimations[family] = last !== undefined && roll >= last ? roll + 1 : roll;
}
function playAttack(B, name, family, from, to, duration, color) {
  const variant = nextAttackAnimation(B, family);
  return tween(duration, k => {
    const arc = Math.sin(Math.PI * k);
    const rise = [0, arc * 10, arc * 52, Math.abs(Math.sin(3 * Math.PI * k)) * 16, arc * 25][variant];
    B.fx = k < 1 ? { name, variant, k, s: from, t: to, color, family, rise } : null;
  });
}
async function comboAttack(B) {
  const first = await askQuestion(B.subject, 'Combo 1 of 2');
  if (G.B !== B) return;
  const second = await askQuestion(B.subject, 'Combo 2 of 2');
  if (G.B !== B) return;
  if (!first.ok || !second.ok) { setLog('Combo missed. Both answers need to be correct.'); await wait(.65); return; }
  const sp = SPECIES[activeLumi().sp];
  const effect = ['Twin Comet', 'Prism Storm', 'Dawn Break'][Math.floor(Math.random() * 3)];
  let damage = Math.max(1, Math.round((heroAtk() + lumiPower(activeLumi()) * elemMult(sp.el, B.e.el)) * (1 + .35 * Math.min(first.mult, second.mult))));
  if (B.e.advanced) damage = Math.min(damage, Math.floor(B.e.max * 0.28));
  setLog(effect + '!');
  Snd.play('skill');
  await tween(1.15, k => {
    B.fx = k < 1 ? { combo: effect, k, s: [275,315], t: [720,300], color: Art.EL[sp.el] } : null;
    B.hx = Math.sin(Math.PI * k) * 47;
    B.lx = Math.sin(Math.PI * k) * 85;
  });
  B.e.hp = Math.max(0, B.e.hp - damage);
  B.eHit = .32; Snd.play('hit');
  burst(720, 260, Art.EL[sp.el], 24);
  floater(720, 205, '-' + damage, '#ffe6a2', 37);
  await wait(.35);
}
async function doMove(kind, tier) {
  const B = G.B; if (!B || B.lock) return; const e = B.e, n = KIDS[S.kid].name;
  Snd.play('tap');
  if (kind === 'swap') { if (!chapterTwo(G.world)) { await teamPanel(true); renderMoves(); } return; }
  let isSupport = false;
  if (kind === 'skill' && tier === undefined) {
    if (B.support || knownMoves(activeLumi()) > 1) {
      const choice = await movePanel();
      if (!choice || G.B !== B || B.lock) return;
      ({ tier, support: isSupport } = choice);
    } else tier = 0;
  }
  const caster = isSupport ? B.support : activeLumi();
  if (kind === 'skill' && (!MOVES[caster.sp][tier] || caster.lv < MOVE_LV[tier] || B.rest[tier])) return;
  if (kind.startsWith('charm:')) {
    const id = kind.split(':')[1];
    if (!e.advanced || B.charm || !SUPPLIES[id]?.power || !supplyCount(id)) return;
    S.supplies[id]--;
    B.charm = SUPPLIES[id];
    Snd.play('ok'); save(); renderMoves();
    setLog(B.charm.detail);
    return;
  }
  if (kind === 'combo' && B.comboUsed) return;
  B.lock = true;
  if (kind === 'combo') B.comboUsed = true;
  renderMoves();
  if (kind === 'run') { setLog(`${n} got away safely.`); await wait(0.6); return leaveBattle(); }
  if (kind === 'combo') await comboAttack(B);
  const r = ['combo', 'guard'].includes(kind) ? null : await askQuestion(B.subject);
  if (kind === 'strike' || kind === 'skill') {
    const l = caster, sp = SPECIES[l.sp];
    const mv = kind === 'skill' ? MOVES[l.sp][tier] : '';
    B.rest = B.rest.map(v => Math.max(0, v - 1));
    if (!r.ok) { setLog(kind === 'strike' ? `${n}'s swing missed!` : `${lumiName(l)}'s ${mv} fizzled!`); await wait(0.7); }
    else {
      const em = kind === 'skill' ? elemMult(sp.el, e.el) : 1;
      let dmg = Math.max(1, Math.round((kind === 'strike' ? heroAtk() : movePower(l, tier) * (isSupport ? .7 : 1)) * em * r.mult * rnd(0.92, 1.08)));
      const wp = kind === 'strike' ? (WEAPONS[S.weapon].perks || []) : [], lucky = wp.includes('lucky') && Math.random() < 0.25;
      if (wp.includes('boss') && e.boss) dmg = Math.round(dmg * 1.5);
      if (lucky) dmg *= 2;
      const resisted = e.advanced && B.lastAttack === kind;
      if (e.advanced) B.lastAttack = kind;
      if (resisted) dmg = Math.max(1, Math.round(dmg * 0.45));
      if (B.charm?.power === kind) { dmg = Math.round(dmg * 1.3); B.charm = null; }
      const key = kind === 'strike' ? 'hx' : isSupport ? 'sx' : 'lx', reach = kind === 'strike' ? 300 : 46;
      setMood('determined', 2);
      if (kind === 'strike') tween(0.3, k => { B.swing = -Math.sin(k * Math.PI) * 1.6; });
      await tween(0.2, k => { B[key] = k * reach; });
      if (kind === 'skill') { B.rest[tier] = MOVE_REST[tier]; Snd.play('skill'); await playAttack(B, sp.el + (tier + 1), isSupport ? 'support' : 'skill', [isSupport ? 475 : 391, isSupport ? 400 : 340], [720, 300], FX.DUR[tier + 1], Art.EL[sp.el]); if (tier >= 2) B.shake = tier === 3 ? 0.7 : 0.45; }
      else { const wk = weaponLook(S.weapon, S.cls).kind; await playAttack(B, wk, 'strike', [505, 330], [720, 300], wk === 'boomerang' ? 0.8 : 0.48, '#ffe7a5'); }
      Snd.play('hit'); e.hp = Math.max(0, e.hp - dmg); B.eHit = 0.25;
      burst(720, 280, kind === 'strike' ? '#fff' : Art.EL[sp.el], 18); floater(720, 210, '-' + dmg, r.mult === 1 ? '#ffe066' : '#fff', r.mult === 1 ? 34 : 26);
      if (lucky) floater(720, 160, '🍀 Lucky!', '#8ce99a', 26);
      if (wp.length) await weaponPowers(wp, dmg, r);
      setLog((kind === 'strike' ? `${n} attacks with the ${weaponLook(S.weapon, S.cls).name}!` : `${lumiName(l)} used ${mv}!`) + (em > 1 ? ' It is super strong!' : em < 1 ? ' It is not very strong…' : '') + (resisted ? ' The foe braced against the repeat!' : r.mult === 1 ? ' Full power!' : ''));
      await tween(0.25, k => { B[key] = (1 - k) * reach; });
      await wait(0.35);
    }
  } else if (kind === 'capture') {
    if (!r.ok) { setLog('The orb slipped! It was not thrown.'); await wait(0.7); }
    else {
      S.orb--; B.orb = { k: 0 }; await tween(0.5, k => { B.orb.k = k; });
      const caught = r.tries === 0 || Math.random() < 0.6;
      await tween(0.4, k => { B.eScale = 1 - k * 0.9; });
      if (caught) { Snd.play('capture'); burst(720, 300, '#e599f7', 30); B.orb = null; B.eScale = 0; return finishBattle('capture'); }
      Snd.play('bad'); B.orb = null; await tween(0.25, k => { B.eScale = 0.1 + k * 0.9; }); setLog(`${e.name} broke free! Answer first try for a sure catch.`); await wait(0.6);
    }
  } else if (kind === 'potion') {
    if (!r.ok) { setLog('The potion was not opened in time.'); await wait(0.7); }
    else { setMood('happy', 1.5); S.potion--; const heal = Math.round(maxHP() * (r.mult === 1 ? 0.6 : 0.35)); S.hp = Math.min(maxHP(), S.hp + heal); Snd.play('heal'); burst(210, 300, '#8ce99a', 18); floater(210, 220, '+' + heal, '#8ce99a'); setLog(`${n} drank a potion and healed ${heal}.`); updateHUD(); await wait(0.6); }
  }
  if (G.B !== B) return;
  if (e.hp <= 0) return finishBattle('win');
  if (e.boss && !B.half && e.hp <= e.max / 2) { B.half = true;
    if (G.world === 'c2w3') { e.el = SPECIES[activeLumi().sp].el; renderMoves(); }
    await say(LORE[G.world].half, e.name); }
  // Bosses telegraph their heavy hit one turn ahead.
  if (e.advanced && e.boss && !B.charging && ((B.turn = (B.turn || 0) + 1) % 3 === 0)) {
    B.charging = true;
    setLog(e.name + ' is preparing ' + (WORLDS[G.world].heavy || 'a heavy strike') + '. Guard now!');
    B.lock = false; renderMoves(); save();
    return;
  }
  // enemy turn
  await wait(0.25);
  let dmg = Math.max(1, Math.round(e.atk * rnd(0.85, 1.15)) - heroDef());
  if (B.charging) { dmg = Math.round(dmg * 2.4); B.charging = false; }
  if (kind === 'guard') dmg = Math.max(1, Math.round(dmg * 0.25));
  const ap = ARMORS[S.armor].perks || [];
  if (B.chill) { dmg = Math.max(1, Math.round(dmg / 2)); B.chill = false; }
  const blocked = B.guard; if (blocked) { dmg = 0; B.guard = false; }
  if (e.wild) {
    const effect = playAttack(B, 'tackle', 'enemy', [690,290], [215,300], .24, Art.EL[e.el]);
    await tween(.24, k => { B.ex = -k * 260; }); await effect;
  } else await playAttack(B, 'fogball', 'enemy', [690, 290], [215, 300], .55, '#c79afb');
  if (blocked) { Snd.play('ok'); burst(215, 300, '#7fe3ff', 20); floater(210, 220, '💎 Blocked!', '#c5f6fa', 26); setLog(`${n}'s Crystal Guard blocked the attack!`); }
  else { setMood('hurt', 1); Snd.play('hurt'); S.hp = Math.max(0, S.hp - dmg); B.hHit = 0.25; B.shake = 0.3; floater(210, 220, '-' + dmg, '#ff8787'); setLog(`${e.name} ${e.wild ? 'tackles' : 'hurls fog at'} ${n}!`); }
  updateHUD();
  if (!blocked && ap.includes('thorns')) { e.hp = Math.max(0, e.hp - 4); B.eHit = 0.2; floater(720, 200, '🌵 -4', '#ffd43b', 24); }
  if (e.wild) await tween(0.25, k => { B.ex = -(1 - k) * 260; }); else await wait(0.2);
  if (S.hp <= 0) return finishBattle('lose');
  if (e.hp <= 0) return finishBattle('win');
  if (ap.includes('sunrise') && S.hp < maxHP()) { const h = Math.max(1, Math.round(maxHP() * 0.1)); S.hp = Math.min(maxHP(), S.hp + h); floater(210, 190, '🌅 +' + h, '#ffd43b', 22); updateHUD(); }
  B.lock = false; renderMoves(); save();
}
