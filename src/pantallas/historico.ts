import type { Randomizer } from '../core/tipos';

export const historico: Randomizer = {
  id: 'historico',
  nombre: 'Histórico',
  icono: '📜',
  descripcion: 'Tiradas y decisiones pasadas',
  montar(el) {
    const p = document.createElement('p');
    p.className = 'vacio';
    p.textContent = 'Aquí aparecerán tus tiradas.';
    el.append(p);
  },
};
