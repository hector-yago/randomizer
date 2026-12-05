import { describe, expect, it } from 'vitest';
import { estadoInicial, VERSION_ESTADO } from './estado';
import { exportar, importar } from './intercambio';

const conDatos = () => {
  const e = estadoInicial();
  e.progreso.puntos = 120;
  e.historial = [{ fecha: '2026-01-01T00:00:00.000Z', origen: null, metodo: 'moneda', resultado: 'Cara' }];
  return e;
};

describe('exportar / importar', () => {
  it('ida y vuelta conserva los datos', () => {
    const e = conDatos();
    const r = importar(exportar(e));
    expect(r).toEqual({ ok: true, estado: e });
  });
  it('incluye la versión de esquema', () => {
    expect(JSON.parse(exportar(estadoInicial())).version).toBe(VERSION_ESTADO);
  });
  it('rechaza JSON roto', () => {
    expect(importar('{no')).toMatchObject({ ok: false });
  });
  it('rechaza ficheros de otra app', () => {
    expect(importar(JSON.stringify({ app: 'otra', version: 1, datos: estadoInicial() }))).toMatchObject({ ok: false });
  });
  it('rechaza versión ausente o más nueva', () => {
    const base = JSON.parse(exportar(estadoInicial()));
    expect(importar(JSON.stringify({ ...base, version: undefined }))).toMatchObject({ ok: false });
    const r = importar(JSON.stringify({ ...base, version: VERSION_ESTADO + 1 }));
    expect(r).toMatchObject({ ok: false });
  });
  it('rechaza datos incompletos', () => {
    const base = JSON.parse(exportar(estadoInicial()));
    expect(importar(JSON.stringify({ ...base, datos: { ajustes: {} } }))).toMatchObject({ ok: false });
    expect(importar(JSON.stringify({ ...base, datos: null }))).toMatchObject({ ok: false });
  });
  it('sanea valores inválidos dentro de datos', () => {
    const base = JSON.parse(exportar(estadoInicial()));
    base.datos.ajustes.monedas = 999;
    const r = importar(JSON.stringify(base));
    expect(r.ok && r.estado.ajustes.monedas).toBe(1);
  });
  it('rechaza ficheros enormes', () => {
    expect(importar(' '.repeat(2 * 1024 * 1024))).toMatchObject({ ok: false });
  });
});

describe('importar una exportación antigua', () => {
  it('migra un estado v1 (disenos/funciones) al esquema actual', () => {
    const v1 = { app: 'a-suertes', version: 1, datos: { version: 1, ajustes: {}, decisiones: [], historial: [], progreso: { puntos: 70, tiradas: 4, logros: ['tres-tiradas'], funciones: ['dado'], disenos: ['clasico', 'cobre'], disenoActivo: 'cobre' } } };
    const r = importar(JSON.stringify(v1));
    expect(r.ok && r.estado.progreso).toMatchObject({ puntos: 70, nivel: { moneda: 2, dado: 0 }, nivelEquipado: { moneda: 2, dado: 0 } });
  });
});
