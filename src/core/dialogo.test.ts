// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { confirmar } from './dialogo';

beforeEach(() => document.body.replaceChildren());
const dlg = (): HTMLDialogElement => document.querySelector('dialog')!;
const btn = (t: string): HTMLButtonElement => [...dlg().querySelectorAll('button')].find((b) => b.textContent === t)!;

describe('confirmar', () => {
  it('resuelve true al aceptar y retira el diálogo', async () => {
    const p = confirmar({ titulo: 'Borrar', texto: '¿Seguro?', aceptar: 'Sí', peligro: true });
    expect(dlg().querySelector('h2')?.textContent).toBe('Borrar');
    expect(dlg().querySelector('p')?.textContent).toBe('¿Seguro?');
    expect(btn('Sí').className).toContain('peligro-lleno');
    expect(dlg().getAttribute('aria-labelledby')).toBe(dlg().querySelector('h2')!.id);
    btn('Sí').click();
    expect(await p).toBe(true);
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('resuelve false al cancelar', async () => {
    const p = confirmar({ titulo: 'T', aceptar: 'OK' });
    expect(dlg().querySelector('p')).toBeNull();
    btn('Cancelar').click();
    expect(await p).toBe(false);
  });

  it('resuelve false al pulsar fuera y devuelve el foco', async () => {
    const origen = document.createElement('button');
    document.body.append(origen);
    origen.focus();
    const p = confirmar({ titulo: 'T', aceptar: 'OK' });
    dlg().click();
    expect(await p).toBe(false);
    expect(document.activeElement).toBe(origen);
  });
});
