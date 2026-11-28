const release = "83e537c89850879816ab";
const files = ["assets/index-DnmBv3LR.js","assets/index-sqnvY9-2.css","assets/react-NeFdOucu.js","index.html"];
const scope = self.registration.scope;
const cachePrefix = `thai-life:${scope}:`;
const cacheName = cachePrefix + release;
const urls = new Set(files.map(file => new URL(file, scope).href));
const entry = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const entryRequest = request.mode === 'navigate' && (url.href === scope || url.href === entry);
  if (!entryRequest && !urls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(entryRequest ? entry : request) ?? fetch(request);
  })());
});
