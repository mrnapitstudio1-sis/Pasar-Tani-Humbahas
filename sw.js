// Service Worker ringan untuk Pasar Tani Humbahas (GitHub Pages PWA)
const CACHE_NAME = 'pasar-tani-humbahas-v2';
const APP_SHELL = ['./', './index.html', './tentang.html', './manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Jangan cache request ke Google Apps Script / API eksternal
  const url = req.url;
  if (url.includes('script.google.com') || url.includes('script.googleusercontent.com') || url.includes('drive.google.com')) {
    return;
  }

  // Network-first untuk shell GitHub Pages agar pembaruan langsung terbaca
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && req.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
