const CACHE = 'ob-portfolio-v215fdd4accf9';
const core = [
  './','./index.html','./style.css','./film.css','./laboratoire.css','./dossier.css',
  './portfolio.js','./demo.js','./journee.js','./dossier.js','./projects.js','./drawings.js',
  './icon.svg','./manifest.webmanifest','./cv-court.pdf','./assets/portrait.webp','./assets/partage.jpg',
  './assets/vallee.webp','./assets/plan1.webp','./assets/plan2.webp','./assets/plan3.webp','./assets/plan4.webp','./assets/plan5.webp','./assets/plan6.webp','./assets/plan7.webp','./assets/plan9.webp',
  './projets/etude.css', './projets/p01.html','./projets/p02.html','./projets/p03.html','./projets/p04.html','./projets/p05.html','./projets/p06.html','./projets/p07.html','./projets/p08.html','./projets/p09.html'
];
const extras = ['./assets/journee.mp4','./assets/moteur.min.js','./assets/moteur.webp','./assets/palier-m204.webp','./assets/palier-m204.glb','./cv.pdf'];
const files = new Set([...core, ...extras].map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(core)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ob-portfolio-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('message', event => {
  if (event.data?.type !== 'cache-all') return;
  const reply = event.ports[0];
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(extras)).then(
    () => reply?.postMessage({ ok: true }),
    () => reply?.postMessage({ ok: false }),
  ));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !files.has(request.url.split('#')[0])) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.status === 200) await cache.put(request, response.clone());
    return response;
  }));
});
