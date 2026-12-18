// Star Hop offline support. Online: always fetch the newest files (and keep a copy).
// Offline (e.g. on a plane): use the saved copy.
const VERSION = 'starhop-r6-3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/art.js', 'js/art2.js', 'js/store.js', 'js/maths.js', 'js/ui.js', 'js/sound.js', 'js/planets.js', 'js/more.js', 'js/topics.js', 'js/screens.js', 'js/levels.js', 'js/extras.js', 'js/sync.js', 'js/fun.js', 'js/runner.js', 'js/words.js', 'js/funpuzzles.js', 'js/funlevels.js',
  'fonts/Fredoka-500.ttf', 'fonts/Fredoka-700.ttf', 'fonts/PressStart2P.ttf',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res.ok){ const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
