const release = "90f0e7148a0bf66519f3";
const files = ["assets/index-B1nevsLW.js","assets/index-CiBOQs3J.css","assets/react-DFHXx6fW.js","index.html","play.html"];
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
      await self.skipWaiting();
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
  const entryRequest = request.mode === 'navigate' && (url.href === scope || url.href === entry ||
    (url.href === new URL('play.html', scope).href && urls.has(url.href)));
  if (!entryRequest && !urls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (!entryRequest) return await cache.match(request) ?? fetch(request);
    try {
      const online = await fetch(new Request(request, { cache: 'no-cache' }));
      if (online.ok) return online;
      return await cache.match(entry) ?? online;
    } catch {
      return await cache.match(entry) ?? Response.error();
    }
  })());
});
