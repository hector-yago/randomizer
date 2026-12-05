import './estilos.css';
import type { Randomizer } from './core/tipos';
import { moneda } from './randomizers/moneda';

const randomizers: Randomizer[] = [moneda];

const app = document.getElementById('app')!;
for (const r of randomizers) {
  const sec = document.createElement('section');
  const h = document.createElement('h2');
  h.textContent = r.nombre;
  sec.append(h);
  r.montar(sec);
  app.append(sec);
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

