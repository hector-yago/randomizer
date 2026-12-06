// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../core/escenario', () => ({
  crearEscenario: () => ({ el: document.createElement('div'), moneda: async () => {}, dado: async () => {}, mostrar: () => {} }),
}));
vi.mock('../../core/efectos', () => ({ pitar: vi.fn(), reducirMovimiento: () => true, esperarSuspense: async () => {}, duracionActual: () => 0 }));

import { almacen } from '../../core/almacen';
import { LOGROS } from '../../juego/catalogo-logros';
import { decisiones } from './index';

const pausa = (ms = 0): Promise<void> => new Promise((r) => setTimeout(r, ms));

function montar(): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  decisiones.montar(el);
  return el;
}

const q = <T extends HTMLElement>(el: ParentNode, sel: string): T => el.querySelector<T>(sel)!;
const tab = (el: HTMLElement, v: string): HTMLButtonElement => q(el, `#decisiones-tab-${v}`);
const porEtiqueta = (el: ParentNode, etiqueta: string): HTMLButtonElement => q(el, `button[aria-label="${etiqueta}"]`);

function rellenar(el: HTMLElement, datos: { titulo?: string; opciones?: string; metodo?: string; tiradas?: string; modo?: string }): void {
  const f = (c: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, v?: string): void => {
    if (v === undefined) return;
    c.value = v;
    c.dispatchEvent(new Event('input'));
  };
  const form = q(el, 'form');
  const [titulo, opciones, metodo, tiradas, modo] = [
    q<HTMLInputElement>(form, 'input[type="text"]'), q<HTMLTextAreaElement>(form, 'textarea'),
    form.querySelectorAll('select')[0], q<HTMLInputElement>(form, 'input[type="number"]'), form.querySelectorAll('select')[1],
  ];
  f(titulo, datos.titulo); f(opciones, datos.opciones); f(metodo, datos.metodo); f(tiradas, datos.tiradas); f(modo, datos.modo);
}

const enviar = (el: HTMLElement): void => {
  q(el, 'form').dispatchEvent(new Event('submit', { cancelable: true }));
};

function crear(el: HTMLElement, titulo = 'Cena', opciones = 'Pizza\nSushi', extra: object = {}): void {
  rellenar(el, { titulo, opciones, ...extra });
  enviar(el);
}

beforeEach(() => {
  localStorage.clear();
  almacen.cambiar((e) => ({ ...e, decisiones: [], historial: [], progreso: { ...e.progreso, logros: [] } }));
});

describe('módulo de decisiones', () => {
  it('empieza en Crear y con la lista vacía', () => {
    const el = montar();
    expect(tab(el, 'crear').getAttribute('aria-selected')).toBe('true');
    expect(q(el, '.vista-lista .vacio').textContent).toContain('Aún no hay decisiones');
    q<HTMLButtonElement>(el, '.vista-lista .vacio button').click();
    expect(tab(el, 'crear').getAttribute('aria-selected')).toBe('true');
  });

  it('valida el formulario y marca el campo con error', () => {
    const el = montar();
    enviar(el);
    expect(q(el, '#error-decisiones').textContent).toContain('título');
    expect(q(el, 'input[type="text"]').getAttribute('aria-invalid')).toBe('true');
    rellenar(el, { titulo: 'X', opciones: 'solo una' });
    enviar(el);
    expect(q(el, '#error-decisiones').textContent).toContain('dos opciones');
    q(el, 'textarea').dispatchEvent(new Event('blur'));
    rellenar(el, { opciones: 'a\nb' });
    q(el, 'textarea').dispatchEvent(new Event('blur'));
    expect(q(el, 'textarea').getAttribute('aria-invalid')).toBeNull();
  });

  it('crea una decisión, la guarda y pasa a la lista', () => {
    const el = montar();
    crear(el);
    expect(almacen.leer().decisiones).toHaveLength(1);
    expect(tab(el, 'lista').getAttribute('aria-selected')).toBe('true');
    expect(q(el, '.tarjeta h3').textContent).toBe('Cena');
  });

  it('edita una decisión y cancela la edición', () => {
    const el = montar();
    crear(el);
    porEtiqueta(el, 'Editar: Cena').click();
    expect(q<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Cena');
    expect(q<HTMLButtonElement>(el, 'form button[type="submit"]').textContent).toBe('Guardar cambios');
    rellenar(el, { titulo: 'Comida' });
    enviar(el);
    expect(almacen.leer().decisiones[0].titulo).toBe('Comida');
    porEtiqueta(el, 'Editar: Comida').click();
    [...el.querySelectorAll('button')].find((b) => b.textContent === 'Cancelar edición')!.click();
    expect(q<HTMLInputElement>(el, 'input[type="text"]').value).toBe('');
  });

  it('elimina y deshace', () => {
    const el = montar();
    crear(el);
    porEtiqueta(el, 'Eliminar: Cena').click();
    expect(almacen.leer().decisiones).toHaveLength(0);
    q<HTMLButtonElement>(document.body, '.aviso-accion').click();
    expect(almacen.leer().decisiones).toHaveLength(1);
  });

  it('decidir con moneda registra la tirada y muestra el resultado y la tabla', async () => {
    const el = montar();
    crear(el);
    porEtiqueta(el, 'Decidir: Cena').click();
    await pausa(10);
    expect(tab(el, 'resultados').getAttribute('aria-selected')).toBe('true');
    expect(q(el, '.solo-lectores').textContent).toMatch(/^Cena: (Pizza|Sushi)$/);
    expect(el.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(almacen.leer().historial).toHaveLength(1);
    const repetir = [...el.querySelectorAll('button')].find((b) => b.textContent === 'Volver a reproducir')!;
    expect(repetir.hidden).toBe(false);
    repetir.click();
    await pausa(10);
    expect(almacen.leer().historial).toHaveLength(2);
  });

  it('varias tiradas secuenciales y simultáneas dan veredicto', async () => {
    const el = montar();
    crear(el, 'Serie', 'A\nB', { tiradas: '3', modo: 'secuencial' });
    crear(el, 'Todas', 'A\nB', { tiradas: '4', modo: 'simultaneo' });
    porEtiqueta(el, 'Decidir: Serie').click();
    await pausa(10);
    expect(almacen.leer().historial).toHaveLength(3);
    porEtiqueta(el, 'Decidir: Todas').click();
    await pausa(10);
    expect(almacen.leer().historial).toHaveLength(7);
    expect(q(el, '.rejilla-escenas').classList.contains('multi')).toBe(true);
    expect(q(el, '.solo-lectores').textContent).toContain('Todas:');
  });

  it('con el histórico desactivado no anota en la decisión', async () => {
    almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, guardarHistorico: false } }));
    const el = montar();
    crear(el);
    porEtiqueta(el, 'Decidir: Cena').click();
    await pausa(10);
    expect(almacen.leer().decisiones[0].historial).toHaveLength(0);
  });

  it('el dado está bloqueado hasta conseguir el logro que lo desbloquea', () => {
    const el = montar();
    const opcionDado = q<HTMLSelectElement>(el, 'form select').options[1];
    expect(opcionDado.disabled).toBe(true);
    expect(opcionDado.textContent).toContain('bloqueado');
    const logro = LOGROS.find((l) => JSON.stringify(l.recompensa).includes('"dado"'))!;
    almacen.cambiar((e) => ({ ...e, progreso: { ...e.progreso, logros: [logro.id] } }));
    expect(opcionDado.disabled).toBe(false);
  });

  it('la tabla de resultados se ordena por columna: ascendente, descendente, sin orden', async () => {
    const el = montar();
    crear(el, 'Orden', 'Zeta\nAlfa');
    porEtiqueta(el, 'Decidir: Orden').click();
    await pausa(10);
    const cab = el.querySelectorAll<HTMLButtonElement>('.tabla__orden')[0];
    const primera = (): string => q(el, 'tbody tr td').textContent!;
    expect(primera()).toBe('Zeta');
    cab.click();
    expect(primera()).toBe('Alfa');
    expect(cab.closest('th')!.getAttribute('aria-sort')).toBe('ascending');
    cab.click();
    expect(primera()).toBe('Zeta');
    expect(cab.closest('th')!.getAttribute('aria-sort')).toBe('descending');
    cab.click();
    expect(cab.closest('th')!.getAttribute('aria-sort')).toBe('none');
    el.querySelectorAll<HTMLButtonElement>('.tabla__orden')[1].click();
    expect(el.querySelectorAll('th')[1].getAttribute('aria-sort')).toBe('ascending');
  });

  it('las flechas del teclado recorren los submenús', () => {
    const el = montar();
    tab(el, 'crear').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(tab(el, 'lista').getAttribute('aria-selected')).toBe('true');
    tab(el, 'lista').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    tab(el, 'crear').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(tab(el, 'resultados').getAttribute('aria-selected')).toBe('true');
    tab(el, 'resultados').dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  });

  it('el campo de modo solo aparece con 2 o más tiradas', () => {
    const el = montar();
    const campoModo = el.querySelectorAll('form select')[1].closest('label')!;
    expect(campoModo.hidden).toBe(true);
    rellenar(el, { tiradas: '3' });
    expect(campoModo.hidden).toBe(false);
  });

  it('se actualiza cuando cambian las decisiones del almacén', () => {
    const el = montar();
    almacen.cambiar((e) => ({ ...e, decisiones: [{ id: 'z', titulo: 'Externa', opciones: ['a', 'b'], metodo: 'moneda', historial: [] }] }));
    expect(q(el, '.tarjeta h3').textContent).toBe('Externa');
  });
});
