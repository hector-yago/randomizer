import { describe, expect, it } from 'vitest';
import type { Generador } from '../../core/azar';
import { DEFECTO, simular, tirarDados, validar } from './logica';

/** Generador determinista: reproduce una secuencia de enteros de 32 bits. */
const secuencia = (...xs: number[]): Generador => {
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

describe('validar', () => {
  it('acepta el valor por defecto y los extremos', () => {
    expect(DEFECTO).toEqual({ dados: 1, caras: 6, tiradas: 1 });
    expect(validar({})).toBeNull();
    expect(validar({ dados: 20, caras: 1000, tiradas: 10_000_000 })).toBeNull();
    expect(validar({ dados: 1, caras: 2, tiradas: 1 })).toBeNull();
  });
  it('rechaza fuera de límites o no enteros', () => {
    expect(validar({ dados: 0 })).toMatch(/dados/);
    expect(validar({ dados: 21 })).toMatch(/dados/);
    expect(validar({ caras: 1 })).toMatch(/caras/);
    expect(validar({ caras: 1001 })).toMatch(/caras/);
    expect(validar({ tiradas: 0 })).toMatch(/tiradas/);
    expect(validar({ tiradas: 10_000_001 })).toMatch(/tiradas/);
    expect(validar({ dados: 2.5 })).toMatch(/dados/);
    expect(validar({ caras: NaN })).toMatch(/caras/);
  });
});

describe('tirarDados', () => {
  it('usa el generador y suma los dados', () => {
    // 6 caras: x%6 + 1
    expect(tirarDados({ dados: 3, caras: 6 }, secuencia(0, 4, 5))).toEqual({ valores: [1, 5, 6], total: 12 });
  });
  it('lanza error con límites no válidos', () => {
    expect(() => tirarDados({ dados: 21, caras: 6 })).toThrow(RangeError);
    expect(() => tirarDados({ dados: 1, caras: 1 })).toThrow(RangeError);
  });
  it('el generador real queda en rango', () => {
    for (let i = 0; i < 100; i++) {
      const { valores, total } = tirarDados({ dados: 5, caras: 20 });
      expect(valores).toHaveLength(5);
      expect(total).toBe(valores.reduce((a, b) => a + b, 0));
      expect(valores.every((v) => v >= 1 && v <= 20)).toBe(true);
    }
  });
});

describe('simular', () => {
  it('cuenta sumas por tirada y caras con generador determinista', () => {
    // 2 dados de 6 caras, 3 tiradas: (1,2) (6,6) (3,4) → sumas 3, 12, 7
    const r = simular({ dados: 2, caras: 6, tiradas: 3 }, secuencia(0, 1, 5, 5, 2, 3));
    expect(r.tiradas).toBe(3);
    expect(r.porCara.total).toBe(6);
    expect([...r.porCara.conteos]).toEqual([1, 1, 1, 1, 0, 2]);
    expect(r.sumas.total).toBe(3);
    // índice = suma - dados (0-based): suma 3 → 1, suma 7 → 5, suma 12 → 10
    const idx = [...r.sumas.conteos].flatMap((c, i) => (c ? [i] : []));
    expect(idx).toEqual([1, 5, 10]);
    expect(r.sumas.conteos.length).toBe(11);
  });
  it('informa del progreso por trozos y puede detenerse', () => {
    const marcas: number[] = [];
    const r = simular({ dados: 1, caras: 6, tiradas: 40000 }, undefined, (h) => {
      marcas.push(h);
    });
    expect(marcas).toEqual([16384, 32768, 40000]);
    expect(r.tiradas).toBe(40000);
    const parcial = simular({ dados: 1, caras: 6, tiradas: 40000 }, undefined, () => false);
    expect(parcial.tiradas).toBe(16384);
  });
  it('varios dados por tirada atravesando trozos mantiene las tiradas completas', () => {
    const r = simular({ dados: 3, caras: 6, tiradas: 10000 });
    expect(r.tiradas).toBe(10000);
    expect(r.porCara.total).toBe(30000);
    expect(r.sumas.total).toBe(10000);
  });
  it('rechaza límites no válidos', () => {
    expect(() => simular({ dados: 1, caras: 6, tiradas: 0 })).toThrow(RangeError);
    expect(() => simular({ dados: 1, caras: 6, tiradas: 10_000_001 })).toThrow(RangeError);
  });
});
