import { describe, expect, it } from 'vitest';
import { añadir, crearAcumulador, media } from './estadistica';

describe('acumulador', () => {
  it('empieza vacío', () => {
    const a = crearAcumulador(6);
    expect(a.total).toBe(0);
    expect(a.conteos.length).toBe(6);
    expect(media(a)).toBeNaN();
  });
  it('cuenta, suma, mínimo, máximo y media', () => {
    const a = crearAcumulador(6);
    [3, 3, 1, 6].forEach((v) => añadir(a, v));
    expect([...a.conteos]).toEqual([1, 0, 2, 0, 0, 1]);
    expect(a).toMatchObject({ total: 4, suma: 13, min: 1, max: 6 });
    expect(media(a)).toBe(3.25);
  });
  it('memoria O(caras): el tamaño no crece con las tiradas', () => {
    const a = crearAcumulador(10);
    for (let i = 0; i < 100000; i++) añadir(a, (i % 10) + 1);
    expect(a.conteos.length).toBe(10);
    expect(a.total).toBe(100000);
  });
  it('rechaza valores fuera de rango o caras no válidas', () => {
    const a = crearAcumulador(4);
    expect(() => añadir(a, 0)).toThrow(RangeError);
    expect(() => añadir(a, 5)).toThrow(RangeError);
    expect(() => añadir(a, 1.5)).toThrow(RangeError);
    expect(() => crearAcumulador(0)).toThrow(RangeError);
  });
});
