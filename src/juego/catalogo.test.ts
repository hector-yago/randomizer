import { describe, expect, it } from 'vitest';
import { estadoInicial } from '../core/estado';
import { LOGROS } from './catalogo-logros';
import { ARTICULOS, ARTICULO_DE_SERIE } from './catalogo-tienda';
import { evaluar } from './logros';
import { comprar } from './tienda';

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe('catálogo real', () => {
  it('ids estables, únicos y en minúsculas con guiones', () => {
    for (const lista of [LOGROS.map((l) => l.id), ARTICULOS.map((a) => a.id)]) {
      expect(new Set(lista).size).toBe(lista.length);
      for (const id of lista) expect(id).toMatch(ID);
    }
  });
  it.each(LOGROS.map((l) => [l.id, l] as const))('el logro %s se concede justo al alcanzar su objetivo', (_id, l) => {
    const e = estadoInicial();
    const justo = { ...e, progreso: { ...e.progreso, [l.condicion.contador]: l.condicion.objetivo } };
    const antes = { ...e, progreso: { ...e.progreso, [l.condicion.contador]: l.condicion.objetivo - 1 } };
    expect(evaluar(justo).nuevos.map((x) => x.id)).toContain(l.id);
    expect(evaluar(antes).nuevos.map((x) => x.id)).not.toContain(l.id);
  });
  it('los artículos que desbloquea un logro existen en la tienda', () => {
    for (const l of LOGROS) {
      const d = l.recompensa?.desbloquea;
      if (d?.tipo === 'articulo') expect(ARTICULOS.some((a) => a.id === d.id)).toBe(true);
    }
  });
  it.each(ARTICULOS.filter((a) => a.precio > 0).map((a) => [a.id, a] as const))('el artículo %s se compra con su precio exacto y no con uno menos', (_id, a) => {
    const e = estadoInicial();
    expect(comprar({ ...e, progreso: { ...e.progreso, puntos: a.precio - 1 } }, a.id).error).toBe('sin-puntos');
    const r = comprar({ ...e, progreso: { ...e.progreso, puntos: a.precio } }, a.id);
    expect(r.error).toBeUndefined();
    expect(r.estado.progreso.puntos).toBe(0);
  });
  it('el artículo de serie es gratuito y viene en propiedad', () => {
    expect(ARTICULOS.find((a) => a.id === ARTICULO_DE_SERIE)?.precio).toBe(0);
    expect(estadoInicial().progreso.compras).toContain(ARTICULO_DE_SERIE);
  });
});
