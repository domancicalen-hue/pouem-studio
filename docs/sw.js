const CACHE = 'pouem-studio-v20';
const APP_SCOPE = self.registration.scope;
const assetUrl = (path) => new URL(path, APP_SCOPE).href;
const CORE = [
  assetUrl('./'),
  assetUrl('index.html'),
  assetUrl('styles.css?v=20261203-01'),
  assetUrl('app.js?v=20261203-01'),
  assetUrl('manifest.webmanifest'),
  assetUrl('manus-routes.json'),
  assetUrl('brand/pouem-logos/app/pouem-pwa-plastic-teal-192.png'),
  assetUrl('brand/pouem-logos/app/pouem-pwa-plastic-teal-512.png'),
  assetUrl('brand/pouem-logos/app/pouem-studio-ui-transparent.png'),
  assetUrl('brand/pouem-logos/app/pouem-studio-ui-transparent-v2.png'),
  assetUrl('ffmpeg/worker.js'),
  assetUrl('ffmpeg/const.js'),
  assetUrl('ffmpeg/errors.js'),
];
const INDEX_URL = assetUrl('index.html');
const MUTABLE_PATHS = new Set(['index.html', 'styles.css', 'app.js'].map((file) => new URL(file, APP_SCOPE).pathname));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isMutableAsset = MUTABLE_PATHS.has(url.pathname);
  event.respondWith(
    (isMutableAsset
      ? fetch(event.request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        }).catch(() => caches.match(event.request))
      : caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return response;
        })))
      .catch(() => caches.match(INDEX_URL)),
  );
});
