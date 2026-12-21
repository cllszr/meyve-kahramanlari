// Oyunun bir kopyasını tablette saklar. İnternet varsa en yeni dosyalar gelir, yoksa saklanan kopya açılır.
const STORE = 'meyve-kahramanlari';
const FILES = ['./', 'style.css', 'characters.js', 'sesler.js', 'match.js', 'race.js', 'ucus.js', 'saha.js', 'oduller.js', 'aktarma.js', 'online.js', 'sahanet.js', 'telsiz.js', 'peerjs.min.js', 'game.js', 'manifest.json', 'simge-192.png', 'simge-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(STORE).then((store) => store.addAll(FILES)));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;
  event.respondWith((async () => {
    const store = await caches.open(STORE);
    try {
      const answer = await fetch(event.request.url, { cache: 'no-cache' });
      if (answer.ok) event.waitUntil(store.put(event.request, answer.clone()));
      return answer;
    } catch {
      return (await store.match(event.request, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});
