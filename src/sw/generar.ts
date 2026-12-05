/** Hash corto y determinista de la lista de ficheros (los de assets/ ya llevan su hash de contenido). */
export function huella(ficheros: readonly string[]): string {
  let h = 5381;
  for (const c of [...ficheros].sort().join('|')) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/**
 * Código del service worker.
 * - index.html (navegaciones): red primero, con caché de respaldo y './' como último recurso.
 * - Resto (assets con hash, manifest, iconos): caché primero; si falta, red y se guarda.
 * - Caché `<app>-<versión>`: al activar se borran las cachés propias antiguas.
 */
export function generarSw(ficheros: readonly string[], app: string, version: string): string {
  const cache = `${app}-${version}`;
  return `const APP = ${JSON.stringify(app)};
const CACHE = ${JSON.stringify(cache)};
const FILES = ${JSON.stringify([...new Set(ficheros)])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(APP + '-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
const esIndice = (req) => {
  if (req.mode === 'navigate') return true;
  const p = new URL(req.url).pathname;
  return p.endsWith('/') || p.endsWith('/index.html');
};
const redPrimero = (req) =>
  fetch(req)
    .then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      return res;
    })
    .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./')));
const cachePrimero = (req) =>
  caches.match(req, { ignoreSearch: true }).then((hit) =>
    hit ||
    fetch(req).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      return res;
    }),
  );
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(esIndice(e.request) ? redPrimero(e.request) : cachePrimero(e.request));
});
`;
}
