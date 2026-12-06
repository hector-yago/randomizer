// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { almacen } from './almacen';
import { crearEscenario } from './escenario';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
});

describe('crearEscenario', () => {
  it('monta moneda y dado, con el dado oculto, y es decorativo', () => {
    const s = crearEscenario();
    expect(s.el.getAttribute('aria-hidden')).toBe('true');
    const [m, d] = s.el.querySelectorAll<HTMLElement>('.escena');
    expect(m.hidden).toBe(false);
    expect(d.hidden).toBe(true);
    expect(d.querySelectorAll('.cara-dado')).toHaveLength(6);
  });

  it('mostrar alterna las piezas', () => {
    const s = crearEscenario();
    const [m, d] = s.el.querySelectorAll<HTMLElement>('.escena');
    s.mostrar('dado');
    expect([m.hidden, d.hidden]).toEqual([true, false]);
    s.mostrar('moneda');
    expect([m.hidden, d.hidden]).toEqual([false, true]);
  });

  it('con movimiento reducido la moneda y el dado se colocan sin animar', async () => {
    const s = crearEscenario();
    const [m, d] = s.el.querySelectorAll<HTMLElement>('.escena');
    await s.moneda('cruz');
    expect(m.hidden).toBe(false);
    expect(m.querySelector<HTMLElement>('.pieza')!.style.transform).toContain('rotateY');
    await s.dado(4);
    expect(d.hidden).toBe(false);
    expect(d.querySelector<HTMLElement>('.pieza')!.style.transform).toContain('rotateX');
    await s.dado(9);
    expect(d.querySelector('.f1')?.textContent).toBe('9');
    await s.moneda('canto');
  });

  it('con movimiento normal anima en dos tiempos y revela la pieza', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, suspense: 'epico' } }));
    const s = crearEscenario();
    const pieza = s.el.querySelector<HTMLElement>('.pieza')!;
    pieza.animate = vi.fn(() => ({ finished: Promise.resolve() })) as never;
    pieza.getAnimations = vi.fn(() => []) as never;
    await s.moneda('cara');
    expect(pieza.animate).toHaveBeenCalledTimes(2);
    expect(pieza.classList.contains('revelado')).toBe(true);
  });
});
