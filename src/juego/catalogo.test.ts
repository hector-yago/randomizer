import { describe, expect, it } from 'vitest';
import { estadoInicial } from '../core/estado';
import { LOGROS } from './catalogo-logros';
import { APARATOS, ESCALERAS } from './catalogo-tienda';
import { evaluar } from './logros';
import { subirNivel } from './tienda';

// eslint-disable-next-line security/detect-unsafe-regex -- ids cortos del catálogo; los guiones delimitan y no hay retroceso catastrófico (revisar 2027-06-06)
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TODOS = APARATOS.flatMap((a) => ESCALERAS[a]);

describe('catálogo real', () => {
  it('ids estables, únicos y en minúsculas con guiones', () => {
    for (const lista of [LOGROS.map((l) => l.id), TODOS.map((n) => n.id)]) {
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
  it('los niveles que desbloquea un logro existen en la tienda', () => {
    for (const l of LOGROS) {
      const d = l.recompensa?.desbloquea;
      if (d?.tipo === 'articulo') expect(TODOS.some((n) => n.id === d.id)).toBe(true);
    }
  });
  it('las escaleras tienen los niveles y precios previstos, crecientes', () => {
    expect(ESCALERAS.moneda.map((n) => n.precio)).toEqual([0, 50, 100, 250, 500, 1000]);
    expect(ESCALERAS.dado.map((n) => n.precio)).toEqual([0, 50, 100, 250, 500]);
    expect(ESCALERAS.moneda.slice(0, 4).map((n) => n.id)).toEqual(['clasico', 'diseno-2', 'cobre', 'esmeralda']);
    for (const a of APARATOS) expect(ESCALERAS[a][0].precio).toBe(0);
  });
  it.each(APARATOS.flatMap((a) => ESCALERAS[a].slice(1).map((n, i) => [a, i + 1, n.precio] as const)))('%s: subir al nivel %i cuesta su precio exacto y no uno menos', (a, nivel, precio) => {
    const e = estadoInicial();
    const previo = { ...e.progreso, nivel: { ...e.progreso.nivel, [a]: nivel - 1 } };
    expect(subirNivel({ ...e, progreso: { ...previo, puntos: precio - 1 } }, a).error).toBe('sin-puntos');
    const r = subirNivel({ ...e, progreso: { ...previo, puntos: precio } }, a);
    expect(r.error).toBeUndefined();
    expect(r.estado.progreso.puntos).toBe(0);
    expect(r.estado.progreso.nivel[a]).toBe(nivel);
  });
  it('el nivel de serie es gratuito y viene alcanzado y equipado', () => {
    expect(estadoInicial().progreso.nivel).toEqual({ moneda: 0, dado: 0 });
    expect(estadoInicial().progreso.nivelEquipado).toEqual({ moneda: 0, dado: 0 });
  });
});