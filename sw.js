/* Офлайн-кеш. Поменяй номер версии, чтобы принудительно обновить всё. */
const V = 'skin-v1';
const SHELL = ['./', 'index.html', 'ingredients.json', 'manifest.json', 'icon.png', 'lib/html5-qrcode.min.js', 'lib/tesseract.min.js', 'lib/worker.min.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // база продуктов и прочее — только через сеть
  const heavy = u.pathname.includes('/lib/');
  if (heavy) {   // тяжёлое и неизменное: сначала память, потом сеть
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })));
  } else {       // страница и таблица: сначала сеть (чтобы видеть обновления), без сети — из памяти
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))));
  }
});
