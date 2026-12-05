import { describe, expect, it } from 'vitest';
import { generadorCripto } from '../../core/azar';
import { crearContador, lanzar, lanzarContando } from './logica';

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
    seq.forEach((b) => lanzarContando(c, () => Uint8Array.of(b)));
    expect(c).toEqual({ cara: 2, cruz: 5 });
  });
});
