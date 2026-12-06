// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { almacen } from '../core/almacen';
import type { Tirable } from '../core/tipos';
import { crearInicio } from './inicio';

function tirable(nombre: string, resultado: string, bloqueo: string | null = null): Tirable & { tirar: ReturnType<typeof vi.fn> } {
  return {
    id: nombre.toLowerCase(),
    nombre,
    acceso: `Tirar ${nombre}`,
    montar: (el: HTMLElement) => el.replaceChildren(nombre),
    bloqueo: () => bloqueo,
    sonido: () => false,
    tirar: vi.fn(async () => resultado),
  } as never;
}

function montar(ts: Tirable[]): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  crearInicio(ts).montar(el);
  return el;
}

const pausa = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

beforeEach(() => localStorage.clear());

describe('pantalla de inicio', () => {
  it('muestra un chip por aleatorizador con el primero activo', () => {
    const el = montar([tirable('Moneda', 'Cara'), tirable('Dado', '4')]);
    const chips = el.querySelectorAll('.chip');
    expect(chips).toHaveLength(2);
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.pieza-tirable')?.textContent).toBe('Moneda');
  });

  it('cambiar de chip cambia la pieza', () => {
    const el = montar([tirable('Moneda', 'Cara'), tirable('Dado', '4')]);
    (el.querySelectorAll('.chip')[1] as HTMLButtonElement).click();
    expect(el.querySelector('.pieza-tirable')?.textContent).toBe('Dado');
    expect(el.querySelectorAll('.chip')[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('pulsar la pieza tira y muestra el resultado', async () => {
    const m = tirable('Moneda', 'Cruz');
    const el = montar([m]);
    el.querySelector<HTMLButtonElement>('.pieza-tirable')!.click();
    expect(el.querySelector('.resultado')?.textContent).toBe('…');
    await pausa();
    expect(m.tirar).toHaveBeenCalledOnce();
    expect(el.querySelector('.resultado')?.textContent).toBe('Cruz');
    expect(el.querySelector<HTMLButtonElement>('.pieza-tirable')!.disabled).toBe(false);
  });

  it('el botón flotante también tira y no se puede cambiar de chip mientras se tira', async () => {
    const m = tirable('Moneda', 'Cara');
    const el = montar([m, tirable('Dado', '1')]);
    el.querySelector<HTMLButtonElement>('.boton-flotante')!.click();
    (el.querySelectorAll('.chip')[1] as HTMLButtonElement).click();
    expect(el.querySelectorAll('.chip')[0].getAttribute('aria-pressed')).toBe('true');
    await pausa();
    expect(m.tirar).toHaveBeenCalledOnce();
  });

  it('un bloqueo desactiva la tirada y explica el motivo', () => {
    const el = montar([tirable('Dado', '1', 'Aún no desbloqueado')]);
    expect(el.querySelector<HTMLButtonElement>('.pieza-tirable')!.disabled).toBe(true);
    expect(el.querySelector('.resultado')?.textContent).toBe('Aún no desbloqueado');
  });

  it('muestra logros y puntos, y se actualiza con el almacén', () => {
    const el = montar([tirable('Moneda', 'Cara')]);
    expect(el.querySelector('.enlace-logros')?.textContent).toMatch(/0\/\d+ logros/);
    almacen.cambiar((e) => ({ ...e, progreso: { ...e.progreso, puntos: 1234 } }));
    expect(el.querySelector('.moneda-puntos')?.getAttribute('aria-label')).toContain('Tienda');
  });
});
