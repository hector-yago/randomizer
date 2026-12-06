// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { almacen } from '../core/almacen';
import { exportar } from '../core/intercambio';
import { ajustes } from './ajustes';

const pausa = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

function montar(): HTMLElement {
  document.body.replaceChildren();
  const el = document.createElement('section');
  document.body.append(el);
  ajustes.montar(el);
  return el;
}

const boton = (el: ParentNode, titulo: string): HTMLButtonElement => el.querySelector<HTMLButtonElement>(`button[aria-label="${titulo}"]`)!;
const porTexto = (el: ParentNode, texto: string): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(texto)) as HTMLButtonElement;

async function aceptarDialogo(): Promise<void> {
  await pausa();
  const d = document.querySelector('dialog')!;
  [...d.querySelectorAll('button')].find((b) => b.textContent !== 'Cancelar')!.click();
  await pausa();
}

beforeEach(() => {
  localStorage.clear();
  almacen.reemplazar(almacen.leer(), 'importacion');
  almacen.cambiar((e) => ({ ...e, historial: [], ajustes: { ...e.ajustes, tema: 'sistema', guardarHistorico: true } }));
});

describe('pantalla de ajustes', () => {
  it('pinta apariencia, datos y versión', () => {
    const el = montar();
    expect(el.querySelectorAll('input[name="tema"]')).toHaveLength(3);
    expect(el.textContent).toContain('Datos');
    expect(el.querySelector('.version')?.textContent).toMatch(/^Versión /);
    expect(el.querySelector('ul[aria-label]')?.children.length).toBeGreaterThan(0);
  });

  it('cambiar de tema actualiza el almacén', () => {
    const el = montar();
    const oscuro = el.querySelector<HTMLInputElement>('input[name="tema"][value="oscuro"]')!;
    oscuro.checked = true;
    oscuro.dispatchEvent(new Event('change'));
    expect(almacen.leer().ajustes.tema).toBe('oscuro');
  });

  it('la casilla desactiva el guardado del histórico', () => {
    const el = montar();
    const casilla = el.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(casilla.checked).toBe(true);
    casilla.checked = false;
    casilla.dispatchEvent(new Event('change'));
    expect(almacen.leer().ajustes.guardarHistorico).toBe(false);
  });

  it('vaciar el histórico lo borra', () => {
    almacen.cambiar((e) => ({
      ...e,
      historial: [{ id: 'a', origen: 'X', resultado: 'Cara', fecha: 1 } as never],
    }));
    const el = montar();
    porTexto(el, 'Vaciar histórico').click();
    expect(almacen.leer().historial).toHaveLength(0);
  });

  it('exportar descarga el JSON y avisa', () => {
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const el = montar();
    boton(el, 'Exportar datos (JSON)').click();
    expect(clic).toHaveBeenCalled();
    expect(el.textContent).toContain('Datos exportados.');
    clic.mockRestore();
  });

  it('importar rechaza un fichero demasiado grande o inválido', async () => {
    const el = montar();
    const fichero = el.querySelector<HTMLInputElement>('input[type="file"]')!;
    const poner = async (f: File): Promise<void> => {
      Object.defineProperty(fichero, 'files', { value: [f], configurable: true });
      fichero.dispatchEvent(new Event('change'));
      await pausa();
    };
    await poner(new File(['x'.repeat(2_000_000)], 'grande.json'));
    expect(el.textContent).toContain('demasiado grande');
    await poner(new File(['no es json'], 'mal.json'));
    expect(el.textContent).toContain('No se importó nada');
  });

  it('importar un fichero válido pide confirmación y reemplaza los datos', async () => {
    const el = montar();
    const fichero = el.querySelector<HTMLInputElement>('input[type="file"]')!;
    const dato = exportar(almacen.leer());
    Object.defineProperty(fichero, 'files', { value: [new File([dato], 'ok.json')], configurable: true });
    fichero.dispatchEvent(new Event('change'));
    await aceptarDialogo();
    expect(el.textContent).toContain('Datos importados.');
    expect(porTexto(el, 'Restaurar copia')).toBeTruthy();
  });

  it('restaura una copia automática', async () => {
    const el = montar();
    const fichero = el.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(fichero, 'files', { value: [new File([exportar(almacen.leer())], 'ok.json')], configurable: true });
    fichero.dispatchEvent(new Event('change'));
    await aceptarDialogo();
    porTexto(el, 'Restaurar copia').click();
    await aceptarDialogo();
    expect(el.textContent).toMatch(/Copia restaurada|Restaurada, pero/);
  });

  it('el botón de importar abre el selector de ficheros', () => {
    const el = montar();
    const fichero = el.querySelector<HTMLInputElement>('input[type="file"]')!;
    const abrir = vi.spyOn(fichero, 'click').mockImplementation(() => {});
    boton(el, 'Importar datos (JSON)').click();
    expect(abrir).toHaveBeenCalled();
  });
});
