import { describe, expect, it } from 'vitest';
import { copiaDiaria, guardarCopia, listarCopias, MAX_COPIAS } from './copias';
import { CLAVE_ESTADO, crearTienda, estadoInicial } from './estado';

function memoria(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) } as Storage;
}

describe('copias automáticas', () => {
  it('conserva solo las últimas 7, la más reciente primero', () => {
    const a = memoria();
    for (let i = 0; i < 10; i++) guardarCopia(a, 'importacion', String(i), new Date(2026, 0, i + 1));
    const l = listarCopias(a);
    expect(l).toHaveLength(MAX_COPIAS);
    expect(l[0].datos).toBe('9');
    expect(l[6].datos).toBe('3');
  });

  it('hace una copia diaria como mucho por día', () => {
    const a = memoria();
    expect(copiaDiaria(a, '{}', new Date('2026-12-06T08:00:00Z'))).toBe(true);
    expect(copiaDiaria(a, '{}', new Date('2026-12-06T20:00:00Z'))).toBe(false);
    expect(copiaDiaria(a, '{}', new Date('2026-12-07T08:00:00Z'))).toBe(true);
  });

  it('guarda una copia antes de migrar, sin repetirla', () => {
    const a = memoria();
    const v1 = JSON.stringify({ version: 1, progreso: { puntos: 5 } });
    a.setItem(CLAVE_ESTADO, v1);
    crearTienda(a);
    crearTienda(a);
    expect(listarCopias(a).filter((c) => c.motivo === 'migracion')).toEqual([expect.objectContaining({ datos: v1 })]);
  });

  it('guarda el estado actual antes de importar o restaurar', () => {
    const a = memoria();
    const t = crearTienda(a);
    t.cambiar((e) => ({ ...e, progreso: { ...e.progreso, puntos: 7 } }));
    t.reemplazar(estadoInicial(), 'importacion');
    const c = listarCopias(a)[0];
    expect(c.motivo).toBe('importacion');
    expect(JSON.parse(c.datos).progreso.puntos).toBe(7);
    expect(t.leer().progreso.puntos).toBe(0);
  });

  it('ignora una lista de copias dañada', () => {
    const a = memoria();
    a.setItem('randomizer.copias', '{no');
    expect(listarCopias(a)).toEqual([]);
  });
});
