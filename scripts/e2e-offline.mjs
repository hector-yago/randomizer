// e2e sin red: sirve dist/, instala el service worker, corta la red y comprueba que la app sigue funcionando.
// Uso: npm run build && npm run e2e  (navegador: PW_CANAL, por defecto msedge)
import { chromium } from 'playwright';
import { servirDist } from './servidor.mjs';

const { base, cerrar } = await servirDist();
const navegador = await chromium.launch({ channel: process.env.PW_CANAL ?? 'msedge' });
let codigo = 0;
const paso = (ok, texto) => {
  console.log(`${ok ? 'OK ' : 'FALLO'} ${texto}`);
  if (!ok) codigo = 1;
};
try {
  const ctx = await navegador.newContext({ viewport: { width: 375, height: 667 } });
  const pagina = await ctx.newPage();
  await pagina.goto(base);
  // Primera visita con red: espera a que el SW esté activo y controle la página (precache completo).
  await pagina.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await pagina.waitForFunction(() => !!navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true), null, { timeout: 15000 });
  await pagina.reload();
  await pagina.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  paso(true, 'service worker activo y controlando la página');

  await ctx.setOffline(true);
  await pagina.reload();
  await pagina.waitForSelector('#panel-inicio:not([hidden])', { timeout: 10000 });
  paso(true, 'sin red: la app carga desde la caché');

  await pagina.getByRole('button', { name: 'Lanzar moneda' }) /* la propia pieza */.click();
  await pagina.waitForFunction(() => /^Moneda: (Cara|Cruz|¡De canto!)$/.test(document.querySelector('#panel-inicio .resultado')?.textContent ?? ''), null, { timeout: 20000 });
  paso(true, 'sin red: una tirada funciona y muestra resultado');

  await pagina.getByRole('link', { name: 'Resultados' }).click();
  await pagina.waitForSelector('#panel-historico:not([hidden])');
  paso((await pagina.locator('#panel-historico .fila-historico').count()) === 0, 'sin red: la tirada rápida no aparece en el histórico (solo decisiones)');
} catch (e) {
  paso(false, `error: ${e.message}`);
} finally {
  await navegador.close();
  cerrar();
}
process.exit(codigo);
