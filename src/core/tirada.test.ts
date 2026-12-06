// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { almacen } from './almacen';
import { registrarTirada } from './tirada';

beforeEach(() => {
  localStorage.clear();
  almacen.cambiar((e) => ({ ...e, historial: [], progreso: { ...e.progreso, puntos: 0, tiradas: 0, logros: [] } }));
});

describe('registrarTirada', () => {
  it('anota la tirada, suma puntos y avisa del logro conseguido', () => {
    const ok = registrarTirada({ origen: null, metodo: 'moneda', resultado: 'Canto' }, { metodo: 'moneda', valor: 'canto' });
    expect(ok).toBe(true);
    const e = almacen.leer();
    expect(e.historial).toHaveLength(1);
    expect(e.progreso.tiradas).toBe(1);
    expect(e.progreso.puntos).toBeGreaterThan(0);
    expect(document.querySelector('.aviso')?.textContent).toContain('Logro desbloqueado');
  });

  it('aplica la transformación extra del estado', () => {
    registrarTirada({ origen: 'X', metodo: 'dado', resultado: '3' }, { metodo: 'dado', valor: 3, caras: 6 }, (e) => ({ ...e, decisiones: [] }));
    expect(almacen.leer().historial[0].origen).toBe('X');
  });
});
