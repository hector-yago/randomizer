// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { almacen } from '../core/almacen';
import { ESCALERAS, nivelMaximo } from '../juego/catalogo-tienda';
import { tienda } from './tienda';

function montar(): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  tienda.montar(el);
  return el;
}

const progreso = (cambio: object): void => {
  almacen.cambiar((e) => ({ ...e, progreso: { ...e.progreso, ...cambio } }));
};
const subir = (el: HTMLElement, i = 0): HTMLButtonElement => el.querySelectorAll<HTMLButtonElement>('.tarjeta-tienda > button.boton')[i];

beforeEach(() => {
  localStorage.clear();
  progreso({ puntos: 0, nivel: { moneda: 0, dado: 0 }, nivelEquipado: { moneda: 0, dado: 0 } });
});

describe('pantalla de tienda', () => {
  it('muestra una tarjeta por aparato con el saldo', () => {
    const el = montar();
    expect(el.querySelectorAll('.tarjeta-tienda')).toHaveLength(2);
    expect(el.querySelector('.saldo')?.textContent).toBe('Puntos: 0');
    expect(subir(el).disabled).toBe(true);
    expect(el.querySelector('.estado')?.textContent).toContain('faltan');
  });

  it('sin puntos suficientes no se puede subir; con ellos, sube y avisa', () => {
    const el = montar();
    progreso({ puntos: 1_000_000 });
    expect(subir(el).disabled).toBe(false);
    subir(el).click();
    expect(almacen.leer().progreso.nivel.moneda).toBe(1);
    expect(almacen.leer().progreso.puntos).toBeLessThan(1_000_000);
    expect(el.querySelector('#aviso-tienda')?.textContent).toBe('');
    expect(el.querySelectorAll('select')[0].options).toHaveLength(2);
  });

  it('equipar un nivel alcanzado cambia el aspecto', () => {
    progreso({ nivel: { moneda: 2, dado: 0 } });
    const el = montar();
    const sel = el.querySelectorAll('select')[0];
    sel.value = '1';
    sel.dispatchEvent(new Event('change'));
    expect(almacen.leer().progreso.nivelEquipado.moneda).toBe(1);
    expect(el.querySelector('#aviso-tienda')?.textContent).toBe('');
  });

  it('equipar un nivel no alcanzado muestra el error', () => {
    const el = montar();
    const sel = el.querySelectorAll('select')[0];
    const o = document.createElement('option');
    o.value = '5';
    sel.append(o);
    sel.value = '5';
    sel.dispatchEvent(new Event('change'));
    expect(el.querySelector('#aviso-tienda')?.textContent).toMatch(/no has llegado|no existe/);
    expect(sel.getAttribute('aria-describedby')).toBe('aviso-tienda');
  });

  it('en el nivel máximo se oculta el botón y se indica', () => {
    progreso({ nivel: { moneda: nivelMaximo('moneda'), dado: 0 }, nivelEquipado: { moneda: ESCALERAS.moneda.length - 1, dado: 0 } });
    const el = montar();
    expect(subir(el).hidden).toBe(true);
    expect(el.querySelector<HTMLElement>('.maximo')!.hidden).toBe(false);
    expect(el.querySelectorAll('select')[0].options).toHaveLength(ESCALERAS.moneda.length);
  });
});
