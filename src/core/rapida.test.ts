import { describe, expect, it } from 'vitest';
import { tirarRapido } from './rapida';

describe('tirada rápida', () => {
  it('el dado da 1..6 y no tiene origen', () => {
    for (let i = 0; i < 200; i++) {
      const r = tirarRapido('dado');
      expect(r).toMatchObject({ origen: null, metodo: 'dado' });
      expect(Number(r.resultado)).toBeGreaterThanOrEqual(1);
      expect(Number(r.resultado)).toBeLessThanOrEqual(6);
    }
  });
  it('la moneda da cara, cruz o canto', () => {
    const r = tirarRapido('moneda');
    expect(['Cara', 'Cruz', '¡De canto!']).toContain(r.resultado);
    expect(r.metodo).toBe('moneda');
  });
  it('es determinista con un generador fijo', () => {
    expect(tirarRapido('dado', (n) => new Uint8Array(n)).resultado).toBe('1');
  });
});
