/* Baraja + Flujo sin internet. Solo borra cachés propias: las demás apps comparten este dominio. */
const CACHE = 'baraja-v3';
const ASSETS = ['./','./index.html','./estilo.css','./datos.js','./extra.js','./saber.js','./iconos.js','./app.js','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./fuentes/titulo.woff2','./fuentes/texto-400.woff2','./fuentes/texto-700.woff2','./flujo/','./flujo/manifest.json','./flujo/icon.svg','./flujo/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && /^(baraja|flujo)-/.test(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const g = await c.match(e.request, {ignoreSearch:true});
    const red = fetch(e.request).then(r => { if (r.ok) return c.put(e.request, r.clone()).then(() => r); return r; });
    if (g) { e.waitUntil(red.catch(() => {})); return g; }
    return red.catch(async () => e.request.mode === 'navigate' ? c.match(u.pathname.includes('/flujo') ? './flujo/' : './') : Response.error());
  }));
});
