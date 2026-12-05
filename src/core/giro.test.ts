import { describe, expect, it } from 'vitest';
import { alvo } from './giro';

describe('alvo', () => {
  it('termina en la orientación pedida y avanza al menos las vueltas', () => {
    expect(alvo(0, 180, 3)).toBe(180 + 360 * 3);
    expect(alvo(1260, 0, 5) % 360).toBe(0);
    expect(alvo(1260, 90, 5) % 360).toBe(90);
    expect(alvo(1260, 90, 5) - 1260).toBeGreaterThanOrEqual(360 * 5);
  });
  it('maneja ángulos negativos', () => {
    expect(((alvo(-180, -90, 2) % 360) + 360) % 360).toBe(270);
    expect(alvo(-180, -90, 2)).toBeGreaterThan(-180);
  });
});
