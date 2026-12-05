// Servidor estático mínimo de dist/ para las pruebas con Playwright (siempre en localhost).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

export async function servirDist() {
  const raiz = join(process.cwd(), 'dist');
  const servidor = createServer(async (req, res) => {
    const ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
    try {
      const datos = await readFile(join(raiz, ruta));
      res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream' }).end(datos);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r) => servidor.listen(0, 'localhost', r));
  return { base: `http://localhost:${servidor.address().port}/`, cerrar: () => servidor.close() };
}
