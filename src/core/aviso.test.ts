// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { avisar } from './aviso';

afterEach(() => vi.useRealTimers());
const zona = (): HTMLElement => document.querySelector<HTMLElement>('.aviso')!;

describe('avisar', () => {
  it('crea una región accesible, muestra el texto y se retira a los 8 s', () => {
    vi.useFakeTimers();
    avisar('Hecho');
    expect(zona().getAttribute('role')).toBe('status');
    expect(zona().textContent).toBe('Hecho');
    expect(zona().hidden).toBe(false);
    vi.advanceTimersByTime(8000);
    expect(zona().hidden).toBe(true);
  });

  it('reutiliza la misma región y sustituye el mensaje', () => {
    avisar('Uno');
    avisar('Dos');
    expect(document.querySelectorAll('.aviso')).toHaveLength(1);
    expect(zona().textContent).toBe('Dos');
  });

  it('con acción añade el botón, la ejecuta y retira el aviso', () => {
    const alHacer = vi.fn();
    avisar('Borrado', { etiqueta: 'Deshacer', alHacer });
    const b = zona().querySelector('button')!;
    expect(b.textContent).toBe('Deshacer');
    b.click();
    expect(alHacer).toHaveBeenCalledOnce();
    expect(zona().hidden).toBe(true);
  });
});
