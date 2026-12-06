// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { almacen } from '../core/almacen';
import { LOGROS } from '../juego/catalogo-logros';
import { logros } from './logros';

function montar(): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  logros.montar(el);
  return el;
}

beforeEach(() => {
  localStorage.clear();
  almacen.cambiar((e) => ({ ...e, progreso: { ...e.progreso, puntos: 0, logros: [] } }));
});

describe('pantalla de logros', () => {
  it('lista todos los logros por categoría con su progreso', () => {
    const el = montar();
    expect(el.querySelector('.saldo')?.textContent).toBe('Puntos: 0');
    expect(el.querySelectorAll('ul.logros > li')).toHaveLength(LOGROS.length);
    expect(el.querySelectorAll('section h3').length).toBeGreaterThan(0);
    expect(el.querySelectorAll('progress')).toHaveLength(LOGROS.length);
  });

  it('marca como conseguido el logro obtenido y actualiza el saldo', () => {
    const el = montar();
    almacen.cambiar((e) => ({ ...e, progreso: { ...e.progreso, puntos: 50, logros: [LOGROS[0].id] } }));
    expect(el.querySelector('.saldo')?.textContent).toBe('Puntos: 50');
    expect(el.querySelectorAll('li.hecho')).toHaveLength(1);
    expect(el.querySelector('li.hecho .estado')?.textContent).toBe('Conseguido');
    expect(el.querySelectorAll('progress')).toHaveLength(LOGROS.length - 1);
  });
});
