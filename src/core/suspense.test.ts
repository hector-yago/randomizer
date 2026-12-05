import { describe, expect, it } from 'vitest';
import { duracion, DURACION_MS, fases } from './suspense';

describe('suspense', () => {
  it('usa 1 s, 2,5 s y 5 s', () => {
    expect(DURACION_MS).toEqual({ rapido: 1000, normal: 2500, epico: 5000 });
    expect(duracion('epico', false)).toBe(5000);
  });
  it('con movimiento reducido no espera', () => {
    expect(duracion('epico', true)).toBe(0);
    expect(fases('epico', true)).toEqual({ giro: 0, pausa: 0, revelado: 0 });
  });
  it('las fases suman la duración total', () => {
    for (const s of ['rapido', 'normal', 'epico'] as const) {
      const f = fases(s, false);
      expect(f.giro + f.pausa + f.revelado).toBe(DURACION_MS[s]);
    }
    expect(fases('epico', false).pausa).toBeGreaterThan(0);
  });
});
