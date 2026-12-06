// Servidor estático mínimo de dist/ para las pruebas con Playwright.
// Escucha solo en 127.0.0.1 (stacks/js-plano) y se visita como localhost (perfiles/web-spa): el origen del navegador es localhost.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png' };
// Lista blanca: solo lo que emite el build.
const PERMITIDO = /^(index\.html|sw\.js|manifest\.webmanifest|(assets|icons)\/[\w.-]+)$/;

export async function servirDist() {
  const raiz = join(process.cwd(), 'dist');
  const servidor = createServer(async (req, res) => {
    try {
      const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
      const completa = normalize(join(raiz, ruta));
      if (!completa.startsWith(raiz + sep) || !PERMITIDO.test(ruta)) {
        res.writeHead(404).end();
        return;
      }
      const datos = await readFile(completa);
      res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }).end(datos);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
  return { base: `http://localhost:${servidor.address().port}/`, cerrar: () => servidor.close() };
}
