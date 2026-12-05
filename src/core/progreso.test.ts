import { describe, expect, it } from 'vitest';
import { estadoInicial, sanear, type Estado } from './estado';
import { desbloqueada, FUNCION_DADO, PUNTOS_POR_TIRADA, sumarTirada, type Hecho } from './progreso';

const lanzar = (e: Estado, h: Hecho) => sumarTirada(e, h).estado;

describe('progreso', () => {
  it('el dado empieza bloqueado', () => {
    expect(desbloqueada(estadoInicial().progreso, FUNCION_DADO)).toBe(false);
  });

  it('cada tirada da puntos', () => {
    expect(lanzar(estadoInicial(), { metodo: 'moneda', valor: 'cruz' }).progreso.puntos).toBe(PUNTOS_POR_TIRADA);
  });

  it('3 tiradas desbloquean el dado, una sola vez', () => {
    let e = estadoInicial();
    for (let i = 0; i < 2; i++) e = lanzar(e, { metodo: 'moneda', valor: 'cruz' });
    expect(desbloqueada(e.progreso, FUNCION_DADO)).toBe(false);
    const r = sumarTirada(e, { metodo: 'moneda', valor: 'cruz' });
    expect(desbloqueada(r.estado.progreso, FUNCION_DADO)).toBe(true);
    expect(r.nuevos.map((l) => l.id)).toEqual(['tres-tiradas']);
    expect(sumarTirada(r.estado, { metodo: 'moneda', valor: 'cruz' }).nuevos).toEqual([]);
  });

  it('3 caras desbloquean el diseño 2', () => {
    let e = estadoInicial();
    for (let i = 0; i < 3; i++) e = lanzar(e, { metodo: 'moneda', valor: 'cara' });
    expect(e.progreso.disenos).toContain('diseno-2');
    expect(e.progreso.logros).toContain('tres-caras');
  });

  it('los seises solo cuentan en un d6 y el canto da bonus', () => {
    let e = lanzar(estadoInicial(), { metodo: 'dado', valor: 6, caras: 20 });
    expect(e.progreso.seises).toBe(0);
    e = lanzar(e, { metodo: 'dado', valor: 6, caras: 6 });
    expect(e.progreso.seises).toBe(1);
    const c = sumarTirada(estadoInicial(), { metodo: 'moneda', valor: 'canto' });
    expect(c.estado.progreso.puntos).toBe(PUNTOS_POR_TIRADA + 500);
  });

  it('persiste al sanear y no se pierde', () => {
    let e = estadoInicial();
    for (let i = 0; i < 3; i++) e = lanzar(e, { metodo: 'moneda', valor: 'cara' });
    expect(sanear(JSON.parse(JSON.stringify(e)))).toEqual(e);
  });
});
