const APP = 'app-v1', SHARED = 'shared-v1';
const FILES = ['./','./index.html','./app.js','./editor.js','./src/destinations.js','./src/history.js','./src/geometry.js','./manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      const form = await e.request.formData(); const f = form.get('image');
      if (f) await (await caches.open(SHARED)).put('shared-image', new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream' } }));
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
