import type { Randomizer } from '../../core/tipos';
import { crearContador, lanzarContando } from './logica';

export const moneda: Randomizer = {
  id: 'moneda',
  nombre: 'Moneda',
  montar(el) {
    const contador = crearContador();
    const boton = document.createElement('button');
    const resultado = document.createElement('p');
    const total = document.createElement('p');
    resultado.setAttribute('aria-live', 'polite');
    boton.textContent = 'Lanzar moneda';
    const pintar = () => (total.textContent = `Caras: ${contador.cara} · Cruces: ${contador.cruz}`);
    pintar();
    boton.addEventListener('click', () => {
      const lado = lanzarContando(contador);
      resultado.textContent = lado === 'cara' ? 'Cara' : 'Cruz';
      pintar();
    });
    el.append(boton, resultado, total);
  },
};
