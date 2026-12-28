/* Answer log + parent report.
   Every answer is kept on this device first, then copied to the artifact's private database, so another device
   signed in to the same account can read it. One document per child, day and device:
   log/<kid>-<yyyymmdd>-<dev> = { kid, a: ["<epoch seconds>|<result>|<1 in the boss stage>|<item id>"] }
   result: 2 right first try, 1 right second try, 0 missed; speaking and boss sentences: 1-3 points from a grown-up.
   old/<kid>-<dev> = progress saved before the log existed (no dates, no counts); reset/<kid> = { at }. */
const Report = (() => {
  const ONE = Object.keys(KIDS)[0], KEY = `babalynotes.${ONE}.log`, DAY = 86400, now = () => Math.floor(Date.now() / 1000);
  const ymd = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  let L = null, db = null, state = 'wait', busy = false, timer = 0, wait = 2000; // state: wait | on | off
  const far = { log: {}, old: {}, reset: {} }, ready = {};
  const V = { open: false, kid: ONE, tab: 'skills', page: 0, watching: false, late: false };

  /* ---- this device ---- */
  function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.dev) L = x; } catch (e) {} return L; }
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }
  let restore = null;
  function start(save, fn) {
    restore = fn;
    if (!load()) {
      L = { dev: Math.random().toString(36).slice(2, 10), log: {}, old: {}, reset: {} };
      for (const kid in save) {
        const items = Object.entries(save[kid]).filter(([, r]) => r.n).map(([id, r]) => `${r.n}|${r.m}|${id}`);
        if (items.length) L.old[`${kid}-${L.dev}`] = { kid, at: now(), items };
      }
    }
    const today = `-${ymd(new Date())}-`;
    for (const id in L.log) if (L.log[id].sent === L.log[id].a.length && !id.includes(today)) delete L.log[id];
    keep(); connect();
  }
  function add(kid, id, r, boss) {
    load(); const k = `${kid}-${ymd(new Date())}-${L.dev}`, s = L.log[k] = L.log[k] || { kid, a: [], sent: 0 };
    s.a.push(`${now()}|${r}|${boss ? 1 : 0}|${id}`); keep(); later(2000); draw();
  }
  function reset(kid) { load(); L.reset[kid] = { at: now() }; keep(); later(0); draw(); }

  /* ---- private database ---- */
  async function connect() {
    try { db = window.claude && claude.use ? await claude.use('db') : null; } catch (e) { db = null; }
    state = db ? 'on' : 'off'; watch(); draw(); later(0);
  }
  const waiting = () => Object.values(L.log).reduce((n, s) => n + s.a.length - s.sent, 0);
  function later(ms) { clearTimeout(timer); timer = setTimeout(push, ms); }
  async function push() {
    if (!db || busy) return;
    busy = true;
    try {
      load();
      for (const kind of ['old', 'reset']) for (const id of Object.keys(L[kind])) if (!L[kind][id].sent) {
        const { sent, ...body } = L[kind][id];
        await db.doc(`${kind}/${id}`).set(body); load(); if (L[kind][id].at === body.at) L[kind][id].sent = 1; keep();
      }
      for (const id of Object.keys(L.log)) {
        const { kid, a, sent } = L.log[id];
        if (a.length === sent) continue;
        await db.doc(`log/${id}`).set({ kid, a }); load(); if (L.log[id]) L.log[id].sent = a.length; keep();
      }
      wait = 2000;
    } catch (e) { wait = Math.min(wait * 2, 60000); if (e && e.code === 'revoked') { db = null; state = 'off'; } }
    busy = false; draw();
    if (db && (waiting() || ['old', 'reset'].some(k => Object.values(L[k]).some(x => !x.sent)))) later(wait);
  }
  addEventListener('visibilitychange', () => { if (document.hidden && L) push(); });
  addEventListener('online', () => later(0));
  function watch() {
    if (!db || V.watching) return;
    V.watching = true; const late = setTimeout(() => { V.late = true; draw(); }, 10000);
    for (const kind in far) db.collection(kind).onSnapshot(s => {
      far[kind] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
      if (!s.metadata.fromCache) ready[kind] = true;
      if (ready.log && ready.old && ready.reset) { clearTimeout(late); V.late = false; if (restore) { const f = restore; restore = null; f(read(ONE).seen); } }
      draw();
    }, () => { V.late = true; draw(); });
  }

  /* ---- numbers ---- */
  function read(kid) {
    const at = x => +(x && x.at) || 0, since = Math.max(at(far.reset[kid]), at(L.reset[kid])), logs = { ...far.log };
    for (const id in L.log) if (!logs[id] || logs[id].a.length < L.log[id].a.length) logs[id] = L.log[id];
    const known = {}; for (const k of ['read', 'train', 'lab', 'write', 'speak']) for (const x of api.bank(kid, k)) known[x.id] = x;
    const all = Object.values(logs).filter(s => s.kid === kid).flatMap(s => s.a).map(s => { const [t, r, b, ...id] = String(s).split('|'); return { t: +t, r: +r, boss: b === '1', id: id.join('|') }; })
      .filter(x => x.t > since && (known[x.id] || x.id === 'say')).sort((a, b) => a.t - b.t);
    const old = {}; let oldAt = 0;
    for (const o of Object.values({ ...L.old, ...far.old })) if (o.kid === kid && o.at > since) {
      oldAt = Math.max(oldAt, o.at);
      for (const s of o.items) { const [, m, ...id] = String(s).split('|'), i = id.join('|'); if (known[i]) old[i] = Math.max(old[i] || 0, +m); }
    }
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(midnight); d.setDate(d.getDate() - 13 + i); return { d, key: ymd(d), n: 0 }; });
    for (const x of all) { const d = days.find(d => d.key === ymd(new Date(x.t * 1000))); if (d) d.n++; }
    const recent = all.filter(x => x.t * 1000 >= days[0].d.getTime());
    const skill = kind => {
      const a = recent.filter(x => x.id.startsWith(kind + ':')), bank = api.bank(kid, kind), seen = new Set([...Object.keys(old), ...all.map(x => x.id)]);
      return { n: a.length, ok: a.filter(x => x.r === 2).length, sum: a.reduce((s, x) => s + x.r, 0), tried: bank.filter(x => seen.has(x.id)).length, of: bank.length };
    };
    const by = {}; for (const x of all) if (!/^(speak:|say$)/.test(x.id)) { const b = by[x.id] = by[x.id] || { n: 0, miss: 0 }; b.n++; if (x.r < 2) b.miss++; b.last = x.r; b.t = x.t; }
    const miss = Object.entries(by).filter(([, b]) => b.last < 2).sort((p, q) => q[1].miss - p[1].miss || q[1].t - p[1].t).map(([id, b]) => ({ x: known[id], ...b }));
    for (const id in old) if (old[id] && !by[id] && !id.startsWith('speak:')) miss.push({ x: known[id], old: true });
    const seen = {}; for (const id in old) seen[id] = { n: 1, m: old[id] };
    for (const x of all) if (x.id !== 'say') seen[x.id] = { n: (seen[x.id] ? seen[x.id].n : 0) + 1, m: +(x.r < 2) };
    return { seen, all, recent, days, skill, miss, oldN: Object.keys(old).length, oldAt, said: recent.filter(x => x.id === 'say') };
  }

  /* ---- page ---- */
  const small = () => Math.min(innerWidth, innerHeight) < 600;
  const date = t => new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const el = document.createElement('div'), tap = document.createElement('button');
  el.id = 'report'; el.hidden = true; tap.id = 'reportTap'; tap.textContent = 'Parent report'; tap.hidden = true; tap.onclick = () => open();
  document.body.append(el, tap);
  function row(name, how, s) {
    const few = s.n < 5, p = Math.round(s.ok / s.n * 100);
    return `<div class="sk"><b>${name}</b><span class="v">${s.n ? few ? `${s.ok} of ${s.n}` : p + '%' : 'None yet'}</span><i class="bar"><i style="width:${s.n && !few ? p : 0}%"></i></i><small>${how}${s.n ? `, ${few ? 'too few to judge' : `${s.ok} of ${s.n}`}` : ''}. Tried ${s.tried} of ${s.of}.</small></div>`;
  }
  function skills(R) {
    const s = R.skill('speak'), b = R.said.filter(x => x.r);
    return `<h2>How well <em>last 14 days</em></h2><div class="sks">
      ${row('Reading words', 'Right first try', R.skill('read'))}${row('Reading sentences', 'Right first try', R.skill('train'))}${row('Science questions', 'Right first guess', R.skill('lab'))}
      ${row('Writing characters', 'From memory', R.skill('write'))}
      <div class="sk"><b>Speaking</b><span class="v">${s.n ? (s.sum / s.n).toFixed(1) + ' / 3 ★' : 'None yet'}</span><i class="bar"><i style="width:${s.n ? s.sum / s.n / 3 * 100 : 0}%"></i></i><small>Points you gave${s.n ? `, ${s.n} talk${s.n > 1 ? 's' : ''}` : ''}. Boss sentences: ${b.length ? `${(b.reduce((n, x) => n + x.r, 0) / b.length).toFixed(1)} / 3` : 'none yet'}.</small></div></div>
      <p class="note">Word questions have 3 choices, so guessing alone gets about 33%.</p>`;
  }
  function days(R) {
    const top = Math.max(1, ...R.days.map(d => d.n)), on = R.days.filter(d => d.n).length, last = R.all[R.all.length - 1];
    return `<h2>Practice <em>last 14 days</em></h2><p class="sum">${R.recent.length} answer${R.recent.length === 1 ? "" : "s"} on ${on} day${on === 1 ? '' : 's'}.${last ? ` Last: ${date(last.t)}, ${new Date(last.t * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.` : ''} ${api.extra ? api.extra() : ''}</p>
      <div class="days" role="img" aria-label="Answers per day: ${R.days.map(d => `${d.key % 100}: ${d.n}`).join(', ')}">${R.days.map((d, i) => `<div><span>${d.n || ''}</span><i style="height:${d.n ? Math.max(3, d.n / top * 100) : 0}%"></i><small class="${i === 13 ? 'now' : ''}">${'SMTWTFS'[d.d.getDay()]}<br>${d.d.getDate()}</small></div>`).join('')}</div>
      <p class="note">${R.oldN ? `${R.oldN} questions were done before ${date(R.oldAt)}. Those have no dates or scores, so they are not in this chart or the percentages.` : 'Counts every question answered, repeats included.'}</p>`;
  }
  const show = { read: d => [d.a, d.e], write: d => [d.c, `${d.p} ${d.e}`], train: d => [d.w.join(''), d.e], lab: d => [d.q.join(''), `Answer: ${d.a}`] };
  const label = { read: 'Word', write: 'Write', train: 'Sentence', lab: 'Science' };
  function missing(R, per) {
    const pages = Math.max(1, Math.ceil(R.miss.length / per)); V.page = Math.min(V.page, pages - 1);
    const rows = R.miss.slice(V.page * per, V.page * per + per).map(m => { const [t, e] = show[m.x.kind](m.x.d); return `<li><span class="zh${t.length > 9 ? ' long' : ''}">${z(t)}</span><small class="e">${e}</small><span class="tag">${label[m.x.kind]}<br><b>${m.old ? 'earlier' : `${m.miss} of ${m.n}`}</b></span></li>`; }).join('');
    return `<h2>Still missing <em>${R.miss.length}</em></h2><ul>${rows || '<li class="none">Nothing here. A question shows up when the latest answer was not right first try.</li>'}</ul>
      <div class="pg">${pages > 1 ? `<button data-pg="-1" ${V.page ? '' : 'disabled'} aria-label="Previous page">◀</button><span>${V.page + 1} / ${pages}</span><button data-pg="1" ${V.page < pages - 1 ? '' : 'disabled'} aria-label="Next page">▶</button>` : ''}<small>Times missed, out of times asked.</small></div>`;
  }
  function status(R) {
    const n = waiting();
    if (state === 'wait') return 'Connecting…';
    if (state === 'off') return 'This device only. The Baba page has the scores from every device.';
    if (V.late) return 'Can’t reach the saved answers right now. This may be out of date.';
    if (!ready.log) return 'Loading…';
    if (n) return `${n} answer${n > 1 ? 's' : ''} from this device still uploading.`;
    return R.all.length || R.oldN ? 'Up to date.' : `Nothing from ${KIDS[V.kid].name} yet. Play a round first.`;
  }
  function draw() {
    tap.hidden = V.open || !small() || !document.querySelector('#stage.who') || !!document.querySelector('#stage .modal');
    if (!V.open) return;
    const R = read(V.kid), wide = innerWidth >= 900 && innerHeight >= 600, low = innerHeight < 480;
    const per = low ? 4 : Math.max(2, Math.floor((innerHeight - (wide ? 250 : 270)) / 74));
    const tab = (id, t) => `<button data-tab="${id}" aria-pressed="${V.tab === id}">${t}</button>`;
    el.className = wide ? 'wide' : low ? 'low' : '';
    el.innerHTML = `<header><h1>${KIDS[ONE].name}’s report</h1><button data-shut="1" class="shut">Close</button></header>
      ${wide ? '' : `<nav>${tab('skills', 'How well')}${tab('miss', 'Missing')}${tab('days', 'Practice')}</nav>`}
      <div class="body">${wide || V.tab === 'skills' ? `<section class="s1">${skills(R)}</section>` : ''}${wide || V.tab === 'miss' ? `<section class="s2">${missing(R, per)}</section>` : ''}${wide || V.tab === 'days' ? `<section class="s3">${days(R)}</section>` : ''}</div>
      <footer role="status">${status(R)}</footer>`;
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.shut) { V.open = false; el.hidden = true; }
    if (d.tab) V.tab = d.tab;
    if (d.pg) V.page += +d.pg;
    draw();
  });
  function open(kid) { if (kid) V.kid = kid; V.open = true; V.page = 0; el.hidden = false; watch(); draw(); }
  addEventListener('resize', draw);
  const api = { start, add, reset, open, draw, small, bank: null, read, state: () => ({ state, waiting: waiting() }) };
  return api;
})();
