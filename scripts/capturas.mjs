// Capturas y comprobación de "sin scroll" con Playwright sobre el build servido.
// Uso: npm run build && npm run capturas [-- pantalla1 pantalla2 …]  (por defecto: inicio)
// Navegador: PW_CANAL (por defecto msedge; usar "chrome" o "chromium" si procede).
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { servirDist } from './servidor.mjs';

const { base, cerrar } = await servirDist();

const pantallas = process.argv.slice(2).length ? process.argv.slice(2) : ['inicio', 'historico', 'ajustes', 'ajustes-apariencia', 'ajustes-tiradas', 'logros', 'tienda', 'ajustes-datos'];

// Datos típicos: decisiones, 14 tiradas e historial de progreso.
const ahora = Date.now();
const estado = {
  version: 3,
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
  progreso: { puntos: 140, tiradas: 14, caras: 4, seises: 1, cantos: 0, logros: ['tres-tiradas', 'tres-caras', 'diez-tiradas'], nivel: { moneda: 2, dado: 1 }, nivelEquipado: { moneda: 1, dado: 0 } },
};
const tamanos = [[320, 568], [375, 667], [430, 932], [568, 320], [667, 375], [932, 430]];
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
    const sobra = await pagina.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    const ancha = await pagina.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const desborda = sobra > 1;
    if (ancha > 1) { console.log(`  desborda en horizontal (+${ancha}px)`); fallos++; }
    await pagina.screenshot({ path: join(salida, `${id}-${ancho}x${alto}.png`) });
    console.log(`${id} ${ancho}x${alto}: ${desborda ? `CON scroll (+${sobra}px)` : 'sin scroll'}`);
    if (desborda && ancho === 375 && !id.includes('resto')) fallos++;
  }
  await ctx.close();
}
await navegador.close();
cerrar();
process.exit(fallos ? 1 : 0);
