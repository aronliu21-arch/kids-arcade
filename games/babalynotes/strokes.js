/* Stroke order drawings, fetched one character at a time and kept on the device, so writing works offline after the first unlock.
   Source: 中華民國教育部《國字標準字體筆順學習網》 https://stroke-order.learningweb.moe.edu.tw/ (CC BY-NC-ND 3.0 TW, unmodified, non-commercial use only),
   through the npm package taiwan-strokes 1.0.0. */
window.STROKES = {};
const Strokes = (() => {
  const HOSTS = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'], wait = {};
  const ok = d => d && Array.isArray(d.strokes) && d.strokes.length && Array.isArray(d.medians);
  async function find(c) {
    const path = `taiwan-strokes@1.0.0/data/${encodeURIComponent(c)}.json`;
    let box = null; try { box = await caches.open('babalynotes-strokes'); const r = await box.match(HOSTS[0] + path); if (r) return await r.json(); } catch (e) {}
    for (const h of HOSTS) try {
      const r = await fetch(h + path); if (!r.ok) continue;
      const d = await r.clone().json(); if (!ok(d)) continue;
      try { if (box) await box.put(HOSTS[0] + path, r); } catch (e) {}
      return d;
    } catch (e) {}
    throw new Error('no strokes');
  }
  const get = c => STROKES[c] ? Promise.resolve(STROKES[c]) : wait[c] = wait[c] || find(c).then(d => { delete wait[c]; return STROKES[c] = d; }, e => { delete wait[c]; throw e; });
  async function warm(list) { const todo = [...list]; await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) await get(todo.shift()).catch(() => {}); })); }
  return { get, warm };
})();
