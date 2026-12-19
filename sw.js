// Service worker de PokéTower: juego offline tras la primera visita.
// - Navegación: red primero, caché si no hay conexión.
// - Archivos propios (JS/CSS con hash, iconos): caché primero.
// - Sprites (SpriteCollab) y fuentes: caché primero, se guardan al usarse.
const VERSION = 'v5.9';
const CORE = `pt-core-${VERSION}`, MEDIA = 'pt-media-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const MEDIA_HOSTS = ['raw.githubusercontent.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

// los archivos de assets/ llevan hash: se buscan en el index y en los JS/CSS que éste carga
async function addAssets(c) {
  const seen = new Set(), pend = ['./index.html'];
  while (pend.length) {
    const url = pend.pop(), res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    await c.put(url, res.clone());
    if (!/\.(html|js|css)$/.test(url)) continue;
    for (const [f] of (await res.text()).matchAll(/[\w-]+-[\w-]{8}\.(?:js|css|png)\b/g)) if (!seen.has(f)) { seen.add(f); pend.push('./assets/' + f); }
  }
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(SHELL).then(() => addAssets(c))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('pt-core-') && k !== CORE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function cacheFirst(req, name) {
  const hit = await caches.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') (await caches.open(name)).put(req, res.clone());
  return res;
}

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(CORE)).put('./index.html', res.clone());
    return res;
  } catch (err) {
    const hit = await caches.match('./index.html');
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
  if (url.origin === self.location.origin) { e.respondWith(cacheFirst(req, CORE)); return; }
  if (MEDIA_HOSTS.includes(url.hostname)) e.respondWith(cacheFirst(req, MEDIA));
});
