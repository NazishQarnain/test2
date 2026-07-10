const CACHE = 'mujconnects-v1';
const STATIC = [
  '/', '/index.html', '/style.css',
  '/utils.js', '/auth.js', '/home.js', '/chat.js',
  '/resources.js', '/lostandfound.js', '/extras.js',
  '/campusmap.js', '/main.js', '/firebase-config.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Network first for Firebase/Puter, cache fallback for static
  if (e.request.url.includes('firebase') || e.request.url.includes('puter') || e.request.url.includes('googleapis')) {
    return;
  }
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
