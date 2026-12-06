// Registers the service worker (public/sw.js), which makes the app installable and work offline.
// Only in the production build: in development it would cache files you're still changing.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((e) => console.error('Service worker failed:', e));
  });
}
