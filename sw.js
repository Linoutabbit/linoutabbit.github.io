// hors ligne : la page et les icônes sont gardées en cache, mise à jour en arrière-plan
const CACHE = 'lnthbt-39725163';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
// متشابهات : gardées dès la première ouverture, et reprises de l'ancien cache quand l'appli change de version
const DATA = ["./mut-hafs-1819ab04.json", "./mut-warsh-46e91f98.json"];
const carry = c => Promise.all(DATA.map(u => c.match(u).then(hit => hit || caches.match(u).then(old => old && c.put(u, old))))).catch(() => {});
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.open(CACHE).then(carry).then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url), same = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  if (same && url.pathname.includes('/test/')) return; // la version de test n'est jamais mise en cache
  if (same && url.pathname.includes('/rappels/')) return; // fichiers de rappel .ics : jamais en cache, jamais pris pour la page de l'appli
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
