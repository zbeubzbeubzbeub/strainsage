/* Service worker de StrainSage (PWA du chat client).
   À CHAQUE MODIFICATION d'index.html (ou des fichiers qu'il charge), incrémenter CACHE ('strainsage-v2', …)
   pour que les téléphones abandonnent l'ancien cache.
   Seules les requêtes GET du même domaine passent par ici : Worker Cloudflare, Firebase, Anthropic,
   streaming SSE et toute autre origine vont directement au réseau, sans cache. */
const CACHE = 'strainsage-v6';
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => { cacherLogos(); })); // sans attendre : la page n'est jamais retardée par les logos
});

// Logos des banques (assets/banques/, ~1 Mo) : mis en cache en arrière-plan après l'activation, jamais pendant
// le premier affichage ; un logo déjà en cache n'est pas retéléchargé, un logo manquant est ignoré.
function cacherLogos() {
  return fetch('/assets/banques/index.json').then(r => r.json()).then(idx => caches.open(CACHE).then(c =>
    Promise.all(['/assets/banques/index.json'].concat(Object.values(idx).map(e => '/assets/banques/' + e.fichier))
      .map(u => c.match(u).then(hit => hit || c.add(u).catch(() => {}))))
  )).catch(() => {});
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // réseau d'abord (toujours la dernière version en ligne), cache en secours hors ligne
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('/index.html'))));
});
