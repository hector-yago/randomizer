import { describe, expect, it } from 'vitest';
import { numero } from './numero';

describe('numero', () => {
  it('agrupa miles con punto, también con cuatro cifras', () => {
    expect(numero(999)).toBe('999');
    expect(numero(1000)).toBe('1.000');
    expect(numero(1234567)).toBe('1.234.567');
  });
  it('usa coma decimal', () => {
    expect(numero(1234.5)).toBe('1.234,5');
  });
});
