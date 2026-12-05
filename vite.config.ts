import { defineConfig, type Plugin } from 'vite';

/** Genera dist/sw.js con la lista real de ficheros (precache offline). */
function swPrecache(): Plugin {
  return {
    name: 'sw-precache',
    apply: 'build',
    generateBundle(_o, bundle) {
      const files = ['./', ...Object.keys(bundle), 'manifest.webmanifest', 'icons/cara-180.png', 'icons/cara-512.png', 'icons/cruz-180.png', 'icons/cruz-512.png'];
      const version = Date.now().toString(36);
      const source = `const CACHE = 'randomizer-${version}';
const FILES = ${JSON.stringify([...new Set(files)])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match('./'))));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [swPrecache()],
});
