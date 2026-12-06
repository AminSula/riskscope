// Service worker: makes RiskScope installable and usable offline.
//   - The app itself (HTML, JS, CSS, fonts, icons) is cached on the first visit, so it opens without a network.
//     The build writes /precache.json with the names of those files (see vite.config.ts).
//   - API reads (GET /api/...) try the network first and fall back to the last copy.
//   - Saves (POST/PUT/DELETE) always go to the network; the app retries them when back online.
// Bump VERSION when this file changes, so old caches are cleared.
const VERSION = 'v2';
const APP_CACHE = `riskscope-app-${VERSION}`;
const API_CACHE = `riskscope-api-${VERSION}`;
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png'];

// Caches the app shell and every built file when installed
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then(async (cache) => {
      await cache.addAll(SHELL);
      // The built JS, CSS and fonts; if the list can't be read, they are still cached as they load
      const files = await fetch('/precache.json')
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []);
      await cache.addAll(files);
    }),
  );
  self.skipWaiting();
});

// Removes caches from older versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![APP_CACHE, API_CACHE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The app asks for this on login and logout, so one user's data is never shown to another
self.addEventListener('message', (event) => {
  if (event.data === 'clear-api-cache') event.waitUntil(caches.delete(API_CACHE));
});

// Tries the network and keeps a copy; uses the copy when offline
async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(fallbackUrl ?? request, response.clone());
    return response;
  } catch (e) {
    const cached = await cache.match(fallbackUrl ?? request, { ignoreVary: true });
    if (cached) return cached;
    throw e;
  }
}

// Uses the cached copy, or fetches and caches it (for files whose names change on every build)
async function cacheFirst(request) {
  const cache = await caches.open(APP_CACHE);
  // ignoreVary: the server may answer "Vary: Origin", and a module script asks with an Origin header
  // while the copy saved at install time was fetched without one
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

// Picks a strategy for each request
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    // The account export is a download, not data to keep around
    if (url.pathname.startsWith('/api/account/')) return;
    event.respondWith(networkFirst(request, API_CACHE));
  } else if (request.mode === 'navigate') {
    // Every page is the same index.html (React Router picks the page)
    event.respondWith(networkFirst(request, APP_CACHE, '/'));
  } else {
    event.respondWith(cacheFirst(request));
  }
});
