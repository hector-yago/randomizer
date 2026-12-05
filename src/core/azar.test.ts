import { describe, expect, it } from 'vitest';
import { enteroEntre, generadorCripto, lote, TROZO, type Generador } from './azar';

const de32 = (...xs: number[]): Generador => {
  let i = 0;
  return (n) => {
    const b = new Uint8Array(n);
    for (let j = 0; j < n; j += 4) {
      const x = xs[i++ % xs.length];
      b.set([x & 255, (x >>> 8) & 255, (x >>> 16) & 255, (x >>> 24) & 255], j);
    }
    return b;
  };
};

describe('enteroEntre', () => {
  it('N=1 devuelve el valor sin consumir aleatoriedad', () => {
    expect(enteroEntre(7, 7, () => { throw new Error('no debe llamarse'); })).toBe(7);
  });
  it('N=2', () => {
    expect(enteroEntre(1, 2, de32(0))).toBe(1);
    expect(enteroEntre(1, 2, de32(1))).toBe(2);
    expect(enteroEntre(1, 2, de32(0xffffffff))).toBe(2);
  });
  it('potencia de 2: nunca rechaza', () => {
    expect(enteroEntre(0, 255, de32(0x1234))).toBe(0x34);
    expect(enteroEntre(0, 255, de32(0xffffffff))).toBe(255);
  });
  it('no potencia de 2: módulo de valores aceptados', () => {
    expect(enteroEntre(1, 6, de32(0))).toBe(1);
    expect(enteroEntre(1, 6, de32(5))).toBe(6);
    expect(enteroEntre(1, 6, de32(6))).toBe(1);
  });
  it('rechaza los valores del tramo sesgado', () => {
    // 2^32 = 6*715827882 + 4 → límite 4294967292
    expect(enteroEntre(1, 6, de32(4294967292, 4294967295, 2))).toBe(3);
  });
  it('respeta límites y rangos negativos', () => {
    expect(enteroEntre(-3, 3, de32(0))).toBe(-3);
    expect(enteroEntre(-3, 3, de32(6))).toBe(3);
    expect(enteroEntre(0, 2 ** 32 - 1, de32(0xffffffff))).toBe(2 ** 32 - 1);
  });
  it('rechaza rangos no válidos', () => {
    expect(() => enteroEntre(2, 1)).toThrow(RangeError);
    expect(() => enteroEntre(0, 2 ** 32)).toThrow(RangeError);
    expect(() => enteroEntre(0.5, 2)).toThrow(RangeError);
  });
  it('con el generador real queda en rango', () => {
    for (let i = 0; i < 500; i++) {
      const v = enteroEntre(1, 20);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(20);
    }
  });
});

describe('lote', () => {
  it('genera n valores en trozos de 16384', () => {
    const trozos: number[] = [];
    const hechos = lote(TROZO * 2 + 5, 6, generadorCripto, (v) => {
      trozos.push(v.length);
      for (const x of v) expect(x >= 1 && x <= 6).toBe(true);
    });
    expect(hechos).toBe(TROZO * 2 + 5);
    expect(trozos).toEqual([TROZO, TROZO, 5]);
  });
  it('repone los valores rechazados', () => {
    let v: Uint32Array = new Uint32Array();
    lote(2, 6, de32(4294967295, 1, 2), (x) => { v = x; });
    expect([...v]).toEqual([2, 3]);
  });
  it('puede detenerse devolviendo false', () => {
    expect(lote(TROZO * 3, 2, generadorCripto, () => false)).toBe(TROZO);
  });
});
