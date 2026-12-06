import { describe, expect, it } from 'vitest';
import { CLAVE as CLAVE_ANTIGUA, type Decision } from '../randomizers/decisiones/logica';
import { anotar, cargarEstado, CLAVE_ESTADO, crearTienda, estadoInicial, guardarEstado, MAX_REGISTROS, sanear, vaciarHistorial, borrarRegistro } from './estado';

function memoria(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) } as Storage;
}

const dec: Decision = { id: 'a', titulo: 'Cena', opciones: ['Pizza', 'Sushi'], metodo: 'moneda', historial: [] };

describe('estado común', () => {
  it('guarda y recupera el estado', () => {
    const a = memoria();
    const e = { ...estadoInicial(), decisiones: [dec] };
    expect(guardarEstado(a, e)).toBe(true);
    expect(cargarEstado(a)).toEqual(e);
    expect(guardarEstado(null, e)).toBe(false);
  });

  it('migra las decisiones del almacén anterior', () => {
    const a = memoria();
    a.setItem(CLAVE_ANTIGUA, JSON.stringify([dec]));
    expect(cargarEstado(a).decisiones).toEqual([dec]);
  });

  it('el estado nuevo manda sobre el almacén anterior', () => {
    const a = memoria();
    a.setItem(CLAVE_ANTIGUA, JSON.stringify([dec]));
    guardarEstado(a, estadoInicial());
    expect(cargarEstado(a).decisiones).toEqual([]);
  });

  it('ante datos dañados o ausentes devuelve el estado inicial', () => {
    const a = memoria();
    a.setItem(CLAVE_ESTADO, '{no json');
    expect(cargarEstado(a)).toEqual(estadoInicial());
    expect(cargarEstado(null)).toEqual(estadoInicial());
  });

  it('sanea valores inválidos y completa los que faltan', () => {
    const e = sanear({ version: 3, ajustes: { tema: 'rosa', monedas: 99, caras: 20, sonidoDado: true }, historial: [1, { fecha: 'x' }], progreso: { nivel: { moneda: 2, dado: 99 }, nivelEquipado: { moneda: 4 } } });
    expect(e.ajustes).toMatchObject({ tema: 'sistema', monedas: 1, caras: 20, sonidoDado: true, suspense: 'normal' });
    expect(e.historial).toEqual([]);
    expect(e.progreso.nivel).toEqual({ moneda: 2, dado: 0 });
    expect(e.progreso.nivelEquipado).toEqual({ moneda: 0, dado: 0 });
    expect(sanear(42)).toEqual(estadoInicial());
  });

  it('con guardarHistorico desactivado no anota tiradas y por defecto está activo', () => {
    const e = estadoInicial();
    expect(e.ajustes).toMatchObject({ guardarHistorico: true, avisoPrivacidad: false });
    const off = { ...e, ajustes: { ...e.ajustes, guardarHistorico: false } };
    expect(anotar(off, { origen: null, metodo: 'dado', resultado: '3' }).historial).toEqual([]);
    expect(sanear({ ajustes: { guardarHistorico: false, avisoPrivacidad: true } }).ajustes).toMatchObject({ guardarHistorico: false, avisoPrivacidad: true });
  });

  it('anota tiradas, las recientes primero y con tope', () => {
    let e = estadoInicial();
    for (let i = 0; i < MAX_REGISTROS + 5; i++) e = anotar(e, { origen: null, metodo: 'dado', resultado: String(i) });
    expect(e.historial).toHaveLength(MAX_REGISTROS);
    expect(e.historial[0].resultado).toBe(String(MAX_REGISTROS + 4));
  });

  it('vaciar el histórico conserva lo demás', () => {
    const e = anotar({ ...estadoInicial(), decisiones: [dec] }, { origen: null, metodo: 'dado', resultado: '3' });
    expect(vaciarHistorial(e)).toEqual({ ...e, historial: [] });
  });

  it('la tienda persiste y avisa a los suscriptores', () => {
    const a = memoria();
    const t = crearTienda(a);
    let avisos = 0;
    t.suscribir(() => avisos++);
    expect(t.cambiar((e) => anotar(e, { origen: 'Cena', metodo: 'moneda', resultado: 'Pizza' }))).toBe(true);
    expect(avisos).toBe(1);
    expect(cargarEstado(a).historial[0].resultado).toBe('Pizza');
    expect(crearTienda(null).cambiar((e) => e)).toBe(false);
  });
});

describe('borrarRegistro', () => {
  const r = (fecha: string, resultado: string) => ({ fecha, origen: 'Cena', metodo: 'moneda' as const, resultado });
  it('quita solo la tirada indicada', () => {
    const e = { ...estadoInicial(), historial: [r('2026-01-02T00:00:00Z', 'Pizza'), r('2026-01-01T00:00:00Z', 'Sushi')] };
    expect(borrarRegistro(e, r('2026-01-01T00:00:00Z', 'Sushi')).historial).toEqual([r('2026-01-02T00:00:00Z', 'Pizza')]);
  });
  it('no cambia nada si no existe', () => {
    const e = { ...estadoInicial(), historial: [r('2026-01-02T00:00:00Z', 'Pizza')] };
    expect(borrarRegistro(e, r('2026-01-03T00:00:00Z', 'X'))).toBe(e);
  });
});

describe('agrupar', () => {
  it('une tiradas consecutivas del mismo lote y deja sueltas las demás', async () => {
    const { agrupar, borrarGrupo } = await import('./estado');
    const r = (resultado: string, lote?: string) => ({ fecha: '2026-01-01T00:00:00Z', origen: 'D', metodo: 'moneda' as const, resultado, ...(lote ? { lote } : {}) });
    const e = { ...estadoInicial(), historial: [r('Cara', 'a'), r('Cruz', 'a'), r('Cara', 'a'), r('Cara')] };
    const g = agrupar(e.historial);
    expect(g.map((x) => x.registros.length)).toEqual([3, 1]);
    expect(borrarGrupo(e, g[0]).historial).toHaveLength(1);
  });
});

describe('restaurarRegistros', () => {
  it('deshace borrarGrupo y vaciarHistorial devolviendo los registros en orden', async () => {
    const { agrupar, borrarGrupo, restaurarRegistros } = await import('./estado');
    const r = (fecha: string, resultado: string, lote?: string) => ({ fecha, origen: 'D', metodo: 'moneda' as const, resultado, ...(lote ? { lote } : {}) });
    const e = { ...estadoInicial(), historial: [r('2026-01-03T00:00:00Z', 'Cara', 'a'), r('2026-01-02T00:00:00Z', 'Cruz'), r('2026-01-01T00:00:00Z', 'Cara')] };
    const g = agrupar(e.historial)[0];
    expect(restaurarRegistros(borrarGrupo(e, g), g.registros)).toEqual(e);
    expect(restaurarRegistros(vaciarHistorial(e), e.historial)).toEqual(e);
  });
});

describe('agruparPorDecision', () => {
  it('suma los intentos de la misma decisión aunque sean de lotes distintos', async () => {
    const { agruparPorDecision, borrarGrupo } = await import('./estado');
    const r = (origen: string, resultado: string, lote: string) => ({ fecha: '2026-01-01T00:00:00Z', origen, metodo: 'moneda' as const, resultado, lote });
    const e = { ...estadoInicial(), historial: [r('A', 'Cara', 'x2'), r('B', 'Cara', 'y'), r('A', 'Cruz', 'x1')] };
    const g = agruparPorDecision(e.historial);
    expect(g.map((x) => x.registros.length)).toEqual([2, 1]);
    expect(borrarGrupo(e, g[0]).historial).toHaveLength(1);
  });
});

describe('filtrarGrupos', () => {
  it('busca por «contiene» en título y resultado, sin mayúsculas ni tildes', async () => {
    const { agruparPorDecision, filtrarGrupos } = await import('./estado');
    const r = (origen: string, resultado: string) => ({ fecha: '2026-01-01T00:00:00Z', origen, metodo: 'moneda' as const, resultado, lote: origen });
    const g = agruparPorDecision([r('¿Pizza o pasta?', 'Cara'), r('Película', 'Cruz')]);
    expect(filtrarGrupos(g, 'PELICULA')).toHaveLength(1);
    expect(filtrarGrupos(g, 'cruz')[0].registros[0].origen).toBe('Película');
    expect(filtrarGrupos(g, 'xyz')).toHaveLength(0);
    expect(filtrarGrupos(g, '  ')).toHaveLength(2);
  });
});
