// Static offline entry page only; no recording or test data is passed to this worker.
const CACHE = 'ka-zhuyin-voice-lab-v0.1';
const INDEX = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(INDEX)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ka-zhuyin-voice-lab-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate') return;
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || ![scope.pathname, new URL(INDEX).pathname].includes(url.pathname)) return;
  event.respondWith(fetch(event.request).catch(async () => (await caches.match(INDEX)) || Response.error()));
});
