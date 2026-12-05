import './estilos.css';
import type { Randomizer } from './core/tipos';
import { inicio } from './pantallas/inicio';
import { historico } from './pantallas/historico';
import { ajustes } from './pantallas/ajustes';

import { tienda } from './core/tienda';
import { aplicarTema } from './core/tema';

const randomizers: Randomizer[] = [inicio, historico, ajustes];

const app = document.getElementById('app')!;
const paneles = new Map<string, HTMLElement>();
const pestanas = new Map<string, HTMLAnchorElement>();

const cabecera = document.createElement('header');
const titulo = document.createElement('h1');
titulo.textContent = 'Randomizer';
cabecera.append(titulo);
document.body.prepend(cabecera);
const salto = document.createElement('a');
salto.className = 'salto';
salto.href = '#app';
salto.textContent = 'Saltar al contenido';
salto.addEventListener('click', (e) => {
  e.preventDefault();
  app.focus();
});
document.body.prepend(salto);
app.tabIndex = -1;

const nav = document.createElement('nav');
nav.className = 'pestanas';
nav.setAttribute('aria-label', 'Secciones');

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
  ico.textContent = r.icono ?? '●';
  a.append(ico, r.nombre);
  nav.append(a);
  pestanas.set(r.id, a);
}
document.body.append(nav);

/** Muestra el aleatorizador indicado en el hash (o el primero si no existe). */
function seleccionar(): void {
  const id = paneles.has(location.hash.slice(1)) ? location.hash.slice(1) : randomizers[0].id;
  for (const [k, sec] of paneles) sec.hidden = k !== id;
  for (const [k, a] of pestanas) {
    if (k === id) a.setAttribute('aria-current', 'page');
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
  const t = tienda.leer().ajustes.tema;
  if (t !== temaAplicado) aplicarTema(t);
  temaAplicado = t;
};
tienda.suscribir(aplicar);
aplicar();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

