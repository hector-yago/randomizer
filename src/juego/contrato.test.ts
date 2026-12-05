import { describe, expect, it } from 'vitest';
import { estadoInicial, sanear, VERSION_ESTADO, type Estado } from '../core/estado';
import type { Articulo } from './catalogo-tienda';
import type { DefLogro } from './catalogo-logros';
import { contarTirada, PUNTOS } from './economia';
import { desbloqueada, evaluar } from './logros';
import { comprar, elegir, estadoArticulo } from './tienda';
import fixtureV1 from './fixtures/estado-v1.json';

// Catálogos ficticios: los tests no dependen del contenido real del juego.
const LOGROS_F: readonly DefLogro[] = [
  { id: 'l-uno', nombre: 'Uno', descripcion: 'Una tirada', categoria: 'X', condicion: { contador: 'tiradas', objetivo: 1 }, recompensa: { puntos: 40 } },
  { id: 'l-fun', nombre: 'Función', descripcion: 'Tres caras', categoria: 'X', condicion: { contador: 'caras', objetivo: 3 }, recompensa: { desbloquea: { tipo: 'funcion', id: 'fx', nombre: 'fx' } } },
  { id: 'l-art', nombre: 'Artículo', descripcion: 'Dos seises', categoria: 'Y', condicion: { contador: 'seises', objetivo: 2 }, recompensa: { desbloquea: { tipo: 'articulo', id: 'a-premio', nombre: 'premio' } } },
];
const ARTICULOS_F: readonly Articulo[] = [
  { id: 'a-base', nombre: 'Base', categoria: 'C', precio: 0, cara: 'a', cruz: 'b' },
  { id: 'a-premio', nombre: 'Premio', categoria: 'C', precio: 999, cara: 'c', cruz: 'd' },
  { id: 'a-barato', nombre: 'Barato', categoria: 'C', precio: 30, cara: 'e', cruz: 'f' },
];
const conProgreso = (p: Partial<Estado['progreso']>): Estado => {
  const e = estadoInicial();
  return { ...e, progreso: { ...e.progreso, ...p } };
};

describe('contrato: desbloqueo', () => {
  it('concede el logro una vez con su recompensa si se cumple la condición', () => {
    const r = evaluar(conProgreso({ tiradas: 1 }), LOGROS_F);
    expect(r.nuevos.map((l) => l.id)).toEqual(['l-uno']);
    expect(r.estado.progreso.logros).toEqual(['l-uno']);
    expect(r.estado.progreso.puntos).toBe(40);
    expect(r.motivos).toEqual([{ tipo: 'logro', id: 'l-uno', puntos: 40 }]);
  });
  it('no concede nada si no se cumple', () => {
    const r = evaluar(conProgreso({ tiradas: 0, caras: 2, seises: 1 }), LOGROS_F);
    expect(r.nuevos).toEqual([]);
    expect(r.estado.progreso.puntos).toBe(0);
  });
  it('un logro de función la desbloquea y uno de artículo lo añade a las compras', () => {
    const e = evaluar(conProgreso({ caras: 3, seises: 2 }), LOGROS_F).estado;
    expect(desbloqueada(e.progreso, 'fx', LOGROS_F)).toBe(true);
    expect(desbloqueada(estadoInicial().progreso, 'fx', LOGROS_F)).toBe(false);
    expect(e.progreso.compras).toContain('a-premio');
  });
});

describe('contrato: compra sin saldo', () => {
  it('devuelve el motivo, deja el estado intacto y el saldo no baja de 0', () => {
    const e = conProgreso({ puntos: 10 });
    const r = comprar(e, 'a-barato', ARTICULOS_F);
    expect(r.error).toBe('sin-puntos');
    expect(r.estado).toBe(e);
    expect(r.estado.progreso.puntos).toBe(10);
    expect(estadoArticulo(e, ARTICULOS_F[2])).toEqual({ tipo: 'sin-saldo', faltan: 20 });
  });
  it('con saldo descuenta el precio y devuelve el motivo', () => {
    const r = comprar(conProgreso({ puntos: 35 }), 'a-barato', ARTICULOS_F);
    expect(r.error).toBeUndefined();
    expect(r.estado.progreso.puntos).toBe(5);
    expect(r.estado.progreso.compras).toContain('a-barato');
    expect(r.motivo).toEqual({ tipo: 'compra', id: 'a-barato', puntos: -30 });
  });
  it('un artículo desconocido no se compra', () => {
    expect(comprar(conProgreso({ puntos: 999 }), 'zzz', ARTICULOS_F).error).toBe('desconocido');
  });
  it('solo se equipa lo que se tiene', () => {
    expect(elegir(estadoInicial(), 'a-barato', ARTICULOS_F).error).toBe('no-comprado');
    const e = comprar(conProgreso({ puntos: 30 }), 'a-barato', ARTICULOS_F).estado;
    expect(elegir(e, 'a-barato', ARTICULOS_F).estado.progreso.disenoActivo).toBe('a-barato');
  });
});

describe('contrato: idempotencia', () => {
  it('repetir la evaluación no duplica logros ni suma el bonus dos veces', () => {
    const una = evaluar(conProgreso({ tiradas: 5, caras: 3, seises: 2 }), LOGROS_F);
    const dos = evaluar(una.estado, LOGROS_F);
    expect(dos.nuevos).toEqual([]);
    expect(dos.estado.progreso).toEqual(una.estado.progreso);
    expect(una.estado.progreso.puntos).toBe(40);
  });
  it('repetir la compra de un artículo único no duplica ni cobra otra vez', () => {
    const primera = comprar(conProgreso({ puntos: 100 }), 'a-barato', ARTICULOS_F).estado;
    const segunda = comprar(primera, 'a-barato', ARTICULOS_F);
    expect(segunda.error).toBe('ya-comprado');
    expect(segunda.estado).toBe(primera);
    expect(primera.progreso.compras.filter((id) => id === 'a-barato')).toHaveLength(1);
    expect(primera.progreso.puntos).toBe(70);
  });
});

describe('contrato: migración', () => {
  it('un estado v1 se migra sin perder puntos, logros ni compras, e ignora ids desconocidos', () => {
    const e = sanear(fixtureV1);
    expect(e.version).toBe(VERSION_ESTADO);
    expect(e.progreso.puntos).toBe(230);
    expect(e.progreso.tiradas).toBe(12);
    expect(e.progreso.logros).toEqual(['tres-tiradas', 'tres-caras', 'diez-tiradas']);
    expect(e.progreso.compras).toEqual(['clasico', 'diseno-2', 'cobre']);
    expect(e.progreso.disenoActivo).toBe('cobre');
    expect(e.ajustes.caras).toBe(20);
    expect(e.historial).toHaveLength(1);
    expect(desbloqueada(e.progreso, 'dado')).toBe(true);
    expect('disenos' in e.progreso || 'funciones' in e.progreso).toBe(false);
  });
  it('v1 con el dado como función pero sin el logro lo conserva', () => {
    const v1 = { ...fixtureV1, progreso: { ...fixtureV1.progreso, logros: [] } };
    expect(desbloqueada(sanear(v1).progreso, 'dado')).toBe(true);
  });
  it('migrar es estable: sanear dos veces da lo mismo', () => {
    const e = sanear(fixtureV1);
    expect(sanear(JSON.parse(JSON.stringify(e)))).toEqual(e);
  });
});

describe('economía', () => {
  it('cada tirada paga su tabla y cuenta contadores', () => {
    const c = contarTirada(estadoInicial(), { metodo: 'moneda', valor: 'cara' });
    expect(c.estado.progreso).toMatchObject({ tiradas: 1, caras: 1, puntos: PUNTOS.tirada });
    expect(c.motivo).toEqual({ tipo: 'accion', id: 'tirada', puntos: PUNTOS.tirada });
  });
  it('los seises solo cuentan en un d6 y el canto cuenta aparte', () => {
    let e = contarTirada(estadoInicial(), { metodo: 'dado', valor: 6, caras: 20 }).estado;
    expect(e.progreso.seises).toBe(0);
    e = contarTirada(e, { metodo: 'dado', valor: 6, caras: 6 }).estado;
    expect(e.progreso.seises).toBe(1);
    expect(contarTirada(e, { metodo: 'moneda', valor: 'canto' }).estado.progreso.cantos).toBe(1);
  });
});
