import './estilos.css';
import { t } from './i18n/t';
import type { Randomizer } from './core/tipos';
import { crearInicio } from './pantallas/inicio';
import { historico } from './pantallas/historico';
import { ajustes } from './pantallas/ajustes';
import { logros } from './pantallas/logros';
import { tienda } from './pantallas/tienda';
import { decisiones } from './randomizers/decisiones';
import { moneda } from './randomizers/moneda';
import { dado } from './randomizers/dado';

import { almacen } from './core/almacen';
import { icono } from './core/iconos';
import { aplicarTema } from './core/tema';
import { iniciarPersistencia } from './core/persistencia';
import { mostrarAvisoPrivacidad } from './core/privacidad';
import { avisoExportacion } from './core/recordatorio';
import { avisar } from './core/aviso';

const inicio = crearInicio([moneda, dado]);
const randomizers: Randomizer[] = [inicio, decisiones, historico, ajustes];
/** Pantallas sin pestaña propia; cuelgan de la pestaña indicada. */
const anexas: Array<[Randomizer, string]> = [[tienda, 'inicio'], [logros, 'inicio']];

const app = document.getElementById('app')!;
const paneles = new Map<string, HTMLElement>();
const pestanas = new Map<string, HTMLAnchorElement>();

const cabecera = document.createElement('header');
const titulo = document.createElement('h1');
titulo.textContent = t('app.titulo');
cabecera.append(titulo);
document.body.prepend(cabecera);
const salto = document.createElement('a');
salto.className = 'salto';
salto.href = '#app';
salto.textContent = t('app.saltar');
salto.addEventListener('click', (e) => {
  e.preventDefault();
  app.focus();
});
document.body.prepend(salto);
app.tabIndex = -1;

const nav = document.createElement('nav');
nav.className = 'pestanas';
nav.setAttribute('aria-label', t('app.secciones'));

for (const r of randomizers) {
  const sec = document.createElement('section');
  sec.id = `panel-${r.id}`;
  sec.classList.add('panel');
  sec.setAttribute('aria-labelledby', `pestana-${r.id}`);
  const h = document.createElement('h2');
  h.textContent = r.nombre;
  sec.append(h);
  r.montar(sec);
  app.append(sec);
  paneles.set(r.id, sec);

  const a = document.createElement('a');
  a.id = `pestana-${r.id}`;
  a.href = `#${r.id}`;
  a.className = 'pestana';
  if (r.descripcion) a.title = r.descripcion;
  const ico = document.createElement('span');
  ico.className = 'pestana-icono';
  ico.setAttribute('aria-hidden', 'true');
  ico.append(icono(r.icono ?? 'grid', 20));
  a.append(ico, r.nombre);
  nav.append(a);
  pestanas.set(r.id, a);
}
document.body.append(nav);

const padres = new Map<string, string>();
for (const [r, padre] of anexas) {
  const sec = document.createElement('section');
  sec.id = `panel-${r.id}`;
  sec.classList.add('panel');
  sec.setAttribute('aria-labelledby', `titulo-${r.id}`);
  const h = document.createElement('h2');
  h.id = `titulo-${r.id}`;
  h.textContent = r.nombre;
  const volver = document.createElement('a');
  volver.href = `#${padre}`;
  volver.className = 'volver';
  volver.textContent = t('app.volver', { nombre: randomizers.find((x) => x.id === padre)!.nombre });
  sec.append(volver, h);
  r.montar(sec);
  app.append(sec);
  paneles.set(r.id, sec);
  padres.set(r.id, padre);
}

/** Muestra el aleatorizador indicado en el hash (o el primero si no existe). */
function seleccionar(): void {
  const id = paneles.has(location.hash.slice(1)) ? location.hash.slice(1) : randomizers[0].id;
  for (const [k, sec] of paneles) sec.hidden = k !== id;
  const activa = padres.get(id) ?? id;
  for (const [k, a] of pestanas) {
    if (k === activa) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', seleccionar);
// Flechas, Inicio y Fin mueven entre pestañas.
nav.addEventListener('keydown', (e) => {
  const ids = [...pestanas.keys()];
  const i = ids.indexOf((e.target as HTMLElement).id.replace('pestana-', ''));
  if (i < 0) return;
  const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!paso && e.key !== 'Home' && e.key !== 'End') return;
  const j = e.key === 'Home' ? 0 : e.key === 'End' ? ids.length - 1 : (i + paso + ids.length) % ids.length;
  e.preventDefault();
  pestanas.get(ids[j])!.focus();
  location.hash = ids[j];
});
seleccionar();

let temaAplicado = '';
const aplicar = (): void => {
  const tema = almacen.leer().ajustes.tema;
  if (tema !== temaAplicado) aplicarTema(tema);
  temaAplicado = tema;
};
almacen.suscribir(aplicar);
aplicar();

void iniciarPersistencia();
mostrarAvisoPrivacidad();
const recordatorio = avisoExportacion();
if (recordatorio) avisar(recordatorio);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch((error: unknown) => {
    // WARN recuperable: la app sigue funcionando, pero sin instalación ni uso sin conexión.
    console.warn('No se pudo registrar el service worker', error);
  });
}

