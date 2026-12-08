/* Survival Island – Offline-Speicher für die Web-App (nur über https oder localhost aktiv).
   Netz zuerst (damit ein ausgetauschtes Spiel sofort ankommt), ohne Netz die zuletzt geladene Fassung. */
const CACHE = 'survival-island-2.2.5';
const FILES = ['./', 'manifest.webmanifest', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const url = new URL(req.url);
  const key = /\/(index\.html)?$/.test(url.pathname) ? './' : req;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {   // Browser-Zwischenspeicher immer beim Server nachfragen lassen → Update kommt beim nächsten Start
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
