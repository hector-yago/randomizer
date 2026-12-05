import { describe, expect, it, vi } from 'vitest';
import { pedirPersistencia } from './persistencia';

describe('pedirPersistencia', () => {
  it('sin API devuelve no-disponible', async () => {
    expect(await pedirPersistencia(undefined)).toBe('no-disponible');
    expect(await pedirPersistencia({})).toBe('no-disponible');
  });
  it('concede si persist() resuelve true', async () => {
    expect(await pedirPersistencia({ persist: async () => true })).toBe('concedido');
  });
  it('deniega si persist() resuelve false', async () => {
    expect(await pedirPersistencia({ persist: async () => false })).toBe('denegado');
  });
  it('no vuelve a pedir si ya estaba concedido', async () => {
    const persist = vi.fn(async () => false);
    expect(await pedirPersistencia({ persist, persisted: async () => true })).toBe('concedido');
    expect(persist).not.toHaveBeenCalled();
  });
  it('si persist() falla devuelve no-disponible', async () => {
    expect(await pedirPersistencia({ persist: async () => { throw new Error('x'); } })).toBe('no-disponible');
  });
});
