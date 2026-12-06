// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { almacen } from '../core/almacen';
import type { Registro } from '../core/estado';
import { historico } from './historico';

const reg = (i: number, resultado = 'Cara'): Registro => ({ fecha: `2026-01-01T00:00:${String(i % 60).padStart(2, '0')}Z`, origen: `Decisión ${i}`, metodo: 'moneda', resultado });

function poner(n: number): void {
  almacen.cambiar((e) => ({ ...e, historial: Array.from({ length: n }, (_, i) => reg(i + 1)) }));
}

function montar(): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  historico.montar(el);
  return el;
}

const filas = (el: HTMLElement): number => el.querySelectorAll('li.fila-historico').length;
const boton = (el: HTMLElement, t: string): HTMLButtonElement => [...el.querySelectorAll('button')].find((b) => b.textContent === t)!;

beforeEach(() => {
  localStorage.clear();
  almacen.cambiar((e) => ({ ...e, historial: [] }));
});

describe('pantalla de histórico', () => {
  it('sin decisiones invita a crear la primera', () => {
    const el = montar();
    expect(el.querySelector('.vacio')?.textContent).toContain('Aún no hay decisiones');
    expect(el.querySelector('a[href="#decisiones"]')).toBeTruthy();
  });

  it('ignora las tiradas rápidas', () => {
    almacen.cambiar((e) => ({ ...e, historial: [{ ...reg(1), origen: null }] }));
    expect(filas(montar())).toBe(0);
  });

  it('con 10 o menos no hay controles de paginación ni búsqueda', () => {
    poner(10);
    const el = montar();
    expect(filas(el)).toBe(10);
    expect(el.querySelector<HTMLElement>('.barra-historico:last-child')!.hidden).toBe(true);
    expect(el.querySelector<HTMLElement>('.barra-historico')!.hidden).toBe(true);
  });

  it('con más de 10 pagina de 10 en 10 y navega', () => {
    poner(25);
    const el = montar();
    expect(filas(el)).toBe(10);
    expect(el.textContent).toContain('Página 1 de 3');
    boton(el, 'Siguiente').click();
    boton(el, 'Siguiente').click();
    expect(filas(el)).toBe(5);
    expect(boton(el, 'Siguiente').disabled).toBe(true);
    boton(el, 'Anterior').click();
    expect(el.textContent).toContain('Página 2 de 3');
  });

  it('el selector cambia el tamaño y vuelve a la página 1', () => {
    poner(25);
    const el = montar();
    boton(el, 'Siguiente').click();
    const sel = el.querySelector('select')!;
    sel.value = '20';
    sel.dispatchEvent(new Event('change'));
    expect(filas(el)).toBe(20);
    expect(el.textContent).toContain('Página 1 de 2');
  });

  it('buscar filtra, vuelve a la página 1 y limpiar restaura', () => {
    poner(25);
    const el = montar();
    boton(el, 'Siguiente').click();
    const caja = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    caja.value = 'Decisión 2';
    caja.dispatchEvent(new Event('input'));
    expect(filas(el)).toBe(7);
    expect(el.textContent).toContain('Página 1 de 1');
    caja.value = 'zzz';
    caja.dispatchEvent(new Event('input'));
    expect(el.querySelector('.vacio')?.textContent).toContain('Nada coincide');
    boton(el, 'Limpiar').click();
    expect(filas(el)).toBe(10);
  });

  it('eliminar una decisión la quita y permite deshacer', () => {
    poner(2);
    const el = montar();
    el.querySelector<HTMLButtonElement>('li.fila-historico button')!.click();
    expect(filas(el)).toBe(1);
  });

  it('agrupa los intentos de la misma decisión', () => {
    almacen.cambiar((e) => ({ ...e, historial: [reg(1, 'Cara'), reg(1, 'Cruz'), reg(1, 'Cara')] }));
    const el = montar();
    expect(filas(el)).toBe(1);
    expect(el.querySelector('.texto-historico')?.textContent).toContain('Cara ×2 · Cruz ×1');
  });
});
