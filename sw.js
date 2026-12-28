/* Kids Arcade offline helper.
   Open the arcade once on Wi-Fi: every game in offline-files.json is saved on this device.
   Online: always loads the newest version (falls back to the saved copy if the network is slow or gone).
   Offline: plays the saved copy. Web fonts used while online are kept too; without them the games use system fonts.
   Saving is gentle on GitHub Pages: 4 files at a time, a short pause between files, a wait-and-retry when GitHub says
   "too many requests" (429), and only files that are missing or changed (offline-hashes.json) are downloaded.
   Do NOT change CACHE for small edits: a new name makes every device download all ~2,700 files again (that caused a
   rate-limit block on 2026-12-27). Any change to this file only re-checks the list; unchanged files are skipped. */
const CACHE = "ka-offline-v4";
const META = "ka-meta"; // remembers each saved file's hash (not cleaned up with the game cache)
const NET_TIMEOUT_MS = 4000;
const POOL = 4, PACE_MS = 100, MAX_TRIES = 4;
const NO_CACHE = /script\.google\.com|googleusercontent|photoslibrary|googleapis\.com\/(upload|v1)/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pauseUntil = 0, running = null;

async function readHashes() {
  try { const r = await (await caches.open(META)).match("hashes"); return r ? await r.json() : {}; } catch (e) { return {}; }
}
async function writeHashes(h) {
  try { await (await caches.open(META)).put("hashes", new Response(JSON.stringify(h))); } catch (e) {}
}

// One download with wait-and-retry on 429/503. Returns the response, or null if it could not be saved.
async function grab(make) {
  for (let t = 0; t < MAX_TRIES; t++) {
    const wait = pauseUntil - Date.now();
    if (wait > 0) await sleep(wait);
    try {
      const res = await fetch(make());
      if (res.ok || res.type === "opaque") return res;
      if (res.status === 429 || res.status === 503) {
        const ra = Number(res.headers.get("Retry-After")) || 0;
        pauseUntil = Math.max(pauseUntil, Date.now() + Math.min(30000, Math.max(ra * 1000, 2000 * Math.pow(2, t))));
        continue;
      }
      return null; // 404 and the like: skip this file
    } catch (e) { await sleep(500 * (t + 1)); }
  }
  return null;
}

function precache() {
  if (running) return running;
  running = (async () => {
    const c = await caches.open(CACHE);
    let list = [], want = {};
    try { list = await (await fetch("offline-files.json", { cache: "no-store" })).json(); } catch (e) { return; }
    try { want = await (await fetch("offline-hashes.json", { cache: "no-store" })).json(); } catch (e) {}
    const have = await readHashes();
    const base = self.registration.scope;
    const todo = [];
    for (const u of list) {
      const abs = /^https?:/.test(u) ? u : new URL(u, base).href;
      const ext = /^https?:/.test(u) && !abs.startsWith(base);
      const hit = await c.match(abs);
      if (hit) {
        if (ext || !want[u]) continue;                       // saved, and nothing to compare: keep
        if (!have[u]) { have[u] = want[u]; continue; }        // saved by an older helper: trust it once
        if (have[u] === want[u]) continue;                    // unchanged
      }
      todo.push({ u, abs, ext, make: () => ext ? new Request(abs, { mode: "no-cors" }) : new Request(abs, { cache: "no-cache" }) });
    }
    let i = 0;
    async function worker() {
      while (i < todo.length) {
        const t = todo[i++];
        const res = await grab(t.make);
        if (res) { try { await c.put(t.abs, res); if (want[t.u]) have[t.u] = want[t.u]; } catch (e) {} }
        await sleep(PACE_MS);
      }
    }
    await Promise.all(Array.from({ length: POOL }, worker));
    await writeHashes(have);
  })().finally(() => { running = null; });
  return running;
}

self.addEventListener("install", (e) => { e.waitUntil(precache().then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith("ka-offline")) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("message", (e) => { if (e.data === "ka-refresh") e.waitUntil(precache()); });

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), ms)); }

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || NO_CACHE.test(req.url)) return;
  const url = new URL(req.url);
  const same = req.url.startsWith(self.registration.scope);
  if (same) {
    // network first, saved copy if offline or slow
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const key = url.origin + url.pathname;
      // Safari requests MP3 byte ranges even for fully precached local audio.
      if (/\/atlas-quest\/.*\.mp3$/i.test(url.pathname) && req.headers.has("Range")) {
        const full = await c.match(key);
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range"));
        if (full && full.status === 200 && range) {
          const bytes = await full.arrayBuffer(), n = bytes.byteLength;
          const start = range[1] ? Number(range[1]) : Math.max(0,n-Number(range[2]));
          const end = range[1] && range[2] ? Math.min(n-1,Number(range[2])) : n-1;
          if (start >= n || start > end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+n}});
          return new Response(bytes.slice(start,end+1),{status:206,headers:{
            "Content-Type":full.headers.get("Content-Type")||"audio/mpeg",
            "Accept-Ranges":"bytes","Content-Range":"bytes "+start+"-"+end+"/"+n,"Content-Length":String(end-start+1)}});
        }
      }
      try {
        const res = await Promise.race([fetch(req), timeout(NET_TIMEOUT_MS)]);
        if (res && res.ok && res.status !== 206) c.put(key, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const hit = (await c.match(key)) || (await c.match(key + "index.html")) ||
          (key.endsWith("/index.html") ? await c.match(key.slice(0, -10)) : null) ||
          (await c.match(req, { ignoreSearch: true }));
        if (hit) return hit;
        throw err;
      }
    })());
  } else if (url.origin === location.origin) {
    return; // other sites on github.io (Math Quest, Doodle Dash) handle themselves
  } else {
    // fonts and libraries from other sites: saved copy first
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req.url);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && (res.ok || res.type === "opaque")) c.put(req.url, res.clone()).catch(() => {});
      return res;
    })());
  }
});
