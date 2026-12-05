import type { Randomizer } from '../../core/tipos';

export const moneda: Randomizer = {
  id: 'moneda',
  nombre: 'Moneda',
  montar(el) {
    const boton = document.createElement('button');
    const resultado = document.createElement('p');
    resultado.setAttribute('aria-live', 'polite');
    boton.textContent = 'Lanzar moneda';
    boton.addEventListener('click', () => {
      resultado.textContent = crypto.getRandomValues(new Uint8Array(1))[0] & 1 ? 'Cara' : 'Cruz';
    });
    el.append(boton, resultado);
  },
};
