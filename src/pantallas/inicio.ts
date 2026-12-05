import type { Randomizer } from '../core/tipos';
import { decisiones } from '../randomizers/decisiones';
import { moneda } from '../randomizers/moneda';
import { dado } from '../randomizers/dado';

function seccion(el: HTMLElement, r: Randomizer): void {
  const s = document.createElement('section');
  s.className = 'subpanel';
  const h = document.createElement('h3');
  h.textContent = r.nombre;
  s.append(h);
  r.montar(s);
  el.append(s);
}

export const inicio: Randomizer = {
  id: 'inicio',
  nombre: 'Inicio',
  icono: '🏠',
  descripcion: 'Decisiones y tiradas rápidas',
  montar(el) {
    el.classList.add('inicio');
    for (const r of [decisiones, moneda, dado]) seccion(el, r);
  },
};
