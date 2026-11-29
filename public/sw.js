// New Kharel Kirana Pasal - Service Worker
const CACHE_NAME = 'nkp-static-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/images/logo.svg',
  '/images/products/jeera-rice.svg',
  '/images/products/basmati-rice.svg',
  '/images/products/rahar-dal.svg',
  '/images/products/mustard-oil.svg',
  '/images/products/chakki-atta.svg',
  '/images/products/tokla-tea.svg',
  '/images/products/wai-wai.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  // Stale-while-revalidate for static assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        // Return offline fallback if network fails
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      });
    })
  );
});
