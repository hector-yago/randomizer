import { describe, expect, it } from 'vitest';
import { generadorCripto } from '../../core/azar';
import { crearContador, lanzar, lanzarContando, lanzarMoneda, lanzarVarias } from './logica';

describe('moneda', () => {
  it('usa el generador inyectado', () => {
    expect(lanzar(() => Uint8Array.of(0))).toBe('cara');
    expect(lanzar(() => Uint8Array.of(1))).toBe('cruz');
    expect(lanzar(() => Uint8Array.of(254))).toBe('cara');
    expect(lanzar(() => Uint8Array.of(255))).toBe('cruz');
  });

  it('es uniforme sobre los 256 valores de byte', () => {
    const n = { cara: 0, cruz: 0 };
    for (let b = 0; b < 256; b++) n[lanzar(() => Uint8Array.of(b))]++;
    expect(n).toEqual({ cara: 128, cruz: 128 });
  });

  it('el generador criptográfico da resultados cara y cruz', () => {
    const vistos = new Set<string>();
    for (let i = 0; i < 200; i++) vistos.add(lanzar(generadorCripto));
    expect(vistos).toEqual(new Set(['cara', 'cruz']));
  });

  it('cuenta caras y cruces de la sesión', () => {
    const c = crearContador();
    const seq = [0, 1, 1, 2, 3, 3, 3];
    // Con 4 bytes (sorteo del canto) devuelve 1 → sin canto; con 1 byte, el lado.
    seq.forEach((b) => lanzarContando(c, (n) => (n === 4 ? Uint8Array.of(1, 0, 0, 0) : Uint8Array.of(b))));
    expect(c).toEqual({ cara: 2, cruz: 5, canto: 0 });
  });

  // 4 bytes (u32 little-endian) para el entero del canto + 1 byte para el lado.
  const u32 = (x: number) => Uint8Array.of(x & 255, (x >>> 8) & 255, (x >>> 16) & 255, (x >>> 24) & 255);
  const secuencia = (...b: Uint8Array[]) => {
    let i = 0;
    return () => b[i++];
  };

  it('canto solo cuando el entero cae en 0 de 10000', () => {
    expect(lanzarMoneda(secuencia(u32(0)))).toBe('canto');
    expect(lanzarMoneda(secuencia(u32(10000)))).toBe('canto'); // 10000 % 10000 = 0
    expect(lanzarMoneda(secuencia(u32(1), Uint8Array.of(1)))).toBe('cruz');
    expect(lanzarMoneda(secuencia(u32(9999), Uint8Array.of(0)))).toBe('cara');
  });

  it('lanza varias monedas y las cuenta, incluido el canto', () => {
    const c = crearContador();
    const r = lanzarVarias(3, c, secuencia(u32(1), Uint8Array.of(0), u32(0), u32(5), Uint8Array.of(1)));
    expect(r).toEqual(['cara', 'canto', 'cruz']);
    expect(c).toEqual({ cara: 1, cruz: 1, canto: 1 });
  });

  it('rechaza cantidades fuera de 1..10', () => {
    expect(() => lanzarVarias(0, crearContador())).toThrow(RangeError);
    expect(() => lanzarVarias(11, crearContador())).toThrow(RangeError);
    expect(() => lanzarVarias(1.5, crearContador())).toThrow(RangeError);
  });
});
