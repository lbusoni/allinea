/* Service worker: the page is fetched from the network first and from the cache when offline.
 * Libraries, elevation and building tiles that were already used are kept on the device. */
const APP = 'allinea-app-1', DATA = 'allinea-data-1', MAX_DATA = 600;
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png'];
const KEEP = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com', 'tiles.mapterhorn.com', 'tiles.openfreemap.org'];

self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith('allinea-') && ![APP, DATA].includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())));

/** Drop the oldest entries beyond the limit. */
async function trim(cache) {
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_DATA))) await cache.delete(k);
}
async function networkFirst(request, name) {
  const cache = await caches.open(name);
  try { const r = await fetch(request); if (r.ok) await cache.put(request, r.clone()); return r; }
  catch (err) { const old = await cache.match(request, { ignoreSearch: true }); if (old) return old; throw err; }
}
async function cacheFirst(request) {
  const cache = await caches.open(DATA), old = await cache.match(request);
  if (old) return old;
  const r = await fetch(request);
  if (r.ok) { await cache.put(request, r.clone()); trim(cache); }
  return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) e.respondWith(networkFirst(e.request, APP));
  else if (u.href === 'https://tiles.openfreemap.org/planet') e.respondWith(networkFirst(e.request, DATA));     // changes weekly
  else if (KEEP.includes(u.hostname)) e.respondWith(cacheFirst(e.request));
});
