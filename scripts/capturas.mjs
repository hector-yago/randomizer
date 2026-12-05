// Capturas y comprobación de "sin scroll" con Playwright sobre el build servido.
// Uso: npm run build && npm run capturas [-- pantalla1 pantalla2 …]  (por defecto: inicio)
// Navegador: PW_CANAL (por defecto msedge; usar "chrome" o "chromium" si procede).
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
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
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}/`;

const pantallas = process.argv.slice(2).length ? process.argv.slice(2) : ['inicio', 'historico', 'ajustes', 'ajustes-apariencia', 'ajustes-tiradas', 'ajustes-tienda', 'ajustes-datos', 'simulador'];

// Datos típicos: decisiones, 14 tiradas e historial de progreso.
const ahora = Date.now();
const estado = {
  version: 1,
  ajustes: { tema: 'sistema', suspense: 'normal', monedas: 1, sonidoMoneda: false, dados: 1, caras: 6, sonidoDado: false },
  decisiones: [
    { id: 'd1', titulo: '¿Dónde cenamos?', opciones: ['Pizza', 'Sushi', 'Tacos'], metodo: 'dado', historial: [] },
    { id: 'd2', titulo: '¿Quién friega?', opciones: ['Yo', 'Tú'], metodo: 'moneda', historial: [] },
  ],
  historial: Array.from({ length: 14 }, (_, i) => ({
    fecha: new Date(ahora - i * 3600e3).toISOString(),
    origen: i % 3 === 0 ? '¿Dónde cenamos?' : null,
    metodo: i % 2 ? 'moneda' : 'dado',
    resultado: i % 2 ? 'Cara' : String((i % 6) + 1),
  })),
  progreso: { puntos: 140, tiradas: 14, caras: 4, seises: 1, cantos: 0, logros: ['tres-tiradas', 'tres-caras', 'diez-tiradas'], funciones: ['dado'], disenos: ['clasico', 'diseno-2'], disenoActivo: 'clasico' },
};
const tamanos = [[320, 568], [375, 667], [430, 932]];
const salida = join(process.cwd(), 'capturas');
await mkdir(salida, { recursive: true });

const navegador = await chromium.launch({ channel: process.env.PW_CANAL ?? 'msedge' });
let fallos = 0;
for (const [ancho, alto] of tamanos) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2 });
  await ctx.addInitScript((e) => localStorage.setItem('randomizer.estado', JSON.stringify(e)), estado);
  const pagina = await ctx.newPage();
  for (const id of pantallas) {
    await pagina.goto(`${base}#${id}`);
    await pagina.waitForSelector(`#panel-${id}:not([hidden])`);
    const desborda = await pagina.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 1);
    await pagina.screenshot({ path: join(salida, `${id}-${ancho}x${alto}.png`) });
    console.log(`${id} ${ancho}x${alto}: ${desborda ? 'CON scroll' : 'sin scroll'}`);
    if (desborda && ancho === 375 && !id.includes('resto')) fallos++;
  }
  await ctx.close();
}
await navegador.close();
servidor.close();
process.exit(fallos ? 1 : 0);
