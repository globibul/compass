// L'ancienne version du site (boussole magnétique) installait un service worker.
// Celui-ci le remplace et se désinstalle, pour que les visiteurs reçoivent la nouvelle application.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll()) c.navigate(c.url);
  })());
});
