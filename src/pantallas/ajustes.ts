import type { Randomizer } from '../core/tipos';

export const ajustes: Randomizer = {
  id: 'ajustes',
  nombre: 'Ajustes',
  icono: '⚙️',
  descripcion: 'Tema, suspense y configuración',
  montar(el) {
    const p = document.createElement('p');
    p.className = 'vacio';
    p.textContent = 'Los ajustes llegarán enseguida.';
    el.append(p);
  },
};
