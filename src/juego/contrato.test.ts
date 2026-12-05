import { describe, expect, it } from 'vitest';
import { estadoInicial, sanear, VERSION_ESTADO, type Estado } from '../core/estado';
import type { Aparato, Nivel } from './catalogo-tienda';
import type { DefLogro } from './catalogo-logros';
import { contarTirada, PUNTOS } from './economia';
import { desbloqueada, evaluar } from './logros';
import { equipar, estadoNivel, subirNivel } from './tienda';
import fixtureV1 from './fixtures/estado-v1.json';
import fixtureV2 from './fixtures/estado-v2.json';

// Catálogos ficticios: los tests no dependen del contenido real del juego.
const LOGROS_F: readonly DefLogro[] = [
  { id: 'l-uno', nombre: 'Uno', descripcion: 'Una tirada', categoria: 'X', condicion: { contador: 'tiradas', objetivo: 1 }, recompensa: { puntos: 40 } },
  { id: 'l-fun', nombre: 'Función', descripcion: 'Tres caras', categoria: 'X', condicion: { contador: 'caras', objetivo: 3 }, recompensa: { desbloquea: { tipo: 'funcion', id: 'fx', nombre: 'fx' } } },
  { id: 'l-art', nombre: 'Artículo', descripcion: 'Dos seises', categoria: 'Y', condicion: { contador: 'seises', objetivo: 2 }, recompensa: { desbloquea: { tipo: 'articulo', id: 'm-medio', nombre: 'medio' } } },
];
const ESCALERAS_F: Record<Aparato, readonly Nivel[]> = {
  moneda: [
    { id: 'm-base', nombre: 'Base', precio: 0 },
    { id: 'm-barato', nombre: 'Barato', precio: 30 },
    { id: 'm-medio', nombre: 'Medio', precio: 100 },
    { id: 'm-premio', nombre: 'Premio', precio: 999 },
  ],
  dado: [
    { id: 'd-base', nombre: 'Base', precio: 0 },
    { id: 'd-barato', nombre: 'Barato', precio: 20 },
  ],
};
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
  it('un logro de función la desbloquea y uno de artículo concede ese nivel', () => {
    const e = evaluar(conProgreso({ caras: 3, seises: 2 }), LOGROS_F, ESCALERAS_F).estado;
    expect(desbloqueada(e.progreso, 'fx', LOGROS_F)).toBe(true);
    expect(desbloqueada(estadoInicial().progreso, 'fx', LOGROS_F)).toBe(false);
    expect(e.progreso.nivel).toEqual({ moneda: 2, dado: 0 });
    expect(e.progreso.nivelEquipado).toEqual({ moneda: 0, dado: 0 });
  });
});

describe('contrato: subir de nivel', () => {
  it('sin saldo devuelve el motivo, deja el estado intacto y el saldo no baja de 0', () => {
    const e = conProgreso({ puntos: 10 });
    const r = subirNivel(e, 'moneda', ESCALERAS_F);
    expect(r.error).toBe('sin-puntos');
    expect(r.estado).toBe(e);
    expect(r.estado.progreso.puntos).toBe(10);
    expect(estadoNivel(e, 'moneda', 1, ESCALERAS_F)).toEqual({ tipo: 'siguiente', faltan: 20 });
  });
  it('con saldo sube solo al siguiente nivel, descuenta el precio, lo equipa y devuelve el motivo', () => {
    const r = subirNivel(conProgreso({ puntos: 35 }), 'moneda', ESCALERAS_F);
    expect(r.error).toBeUndefined();
    expect(r.estado.progreso.puntos).toBe(5);
    expect(r.estado.progreso.nivel).toEqual({ moneda: 1, dado: 0 });
    expect(r.estado.progreso.nivelEquipado.moneda).toBe(1);
    expect(r.motivo).toEqual({ tipo: 'compra', id: 'm-barato', puntos: -30 });
  });
  it('no se saltan niveles: con saldo de sobra solo sube uno por vez', () => {
    const r = subirNivel(conProgreso({ puntos: 5000 }), 'moneda', ESCALERAS_F);
    expect(r.estado.progreso.nivel.moneda).toBe(1);
    expect(r.estado.progreso.puntos).toBe(4970);
    expect(estadoNivel(r.estado, 'moneda', 3, ESCALERAS_F)).toEqual({ tipo: 'bloqueado' });
  });
  it('cada aparato tiene su escalera independiente', () => {
    const r = subirNivel(conProgreso({ puntos: 20 }), 'dado', ESCALERAS_F);
    expect(r.estado.progreso.nivel).toEqual({ moneda: 0, dado: 1 });
  });
  it('el nivel máximo no permite subir ni cobra', () => {
    const e = conProgreso({ puntos: 5000, nivel: { moneda: 3, dado: 1 }, nivelEquipado: { moneda: 3, dado: 1 } });
    for (const a of ['moneda', 'dado'] as const) {
      const r = subirNivel(e, a, ESCALERAS_F);
      expect(r.error).toBe('nivel-maximo');
      expect(r.estado).toBe(e);
    }
  });
  it('se equipa cualquier nivel ya alcanzado, también uno inferior, y nada más', () => {
    const e = conProgreso({ puntos: 0, nivel: { moneda: 2, dado: 0 }, nivelEquipado: { moneda: 2, dado: 0 } });
    expect(equipar(e, 'moneda', 1, ESCALERAS_F).estado.progreso.nivelEquipado.moneda).toBe(1);
    expect(equipar(e, 'moneda', 0, ESCALERAS_F).estado.progreso.nivelEquipado.moneda).toBe(0);
    expect(equipar(e, 'moneda', 3, ESCALERAS_F).error).toBe('no-alcanzado');
    expect(equipar(e, 'moneda', 4, ESCALERAS_F).error).toBe('inexistente');
    expect(equipar(e, 'moneda', -1, ESCALERAS_F).error).toBe('inexistente');
    expect(equipar(e, 'dado', 1, ESCALERAS_F).error).toBe('no-alcanzado');
  });
  it('subir no pierde lo equipado de otro aparato y equipar no cuesta puntos', () => {
    const e = conProgreso({ puntos: 50, nivel: { moneda: 1, dado: 0 }, nivelEquipado: { moneda: 0, dado: 0 } });
    expect(equipar(e, 'moneda', 1, ESCALERAS_F).estado.progreso.puntos).toBe(50);
    expect(subirNivel(e, 'dado', ESCALERAS_F).estado.progreso.nivelEquipado.moneda).toBe(0);
  });
});
describe('contrato: idempotencia', () => {
  it('repetir la evaluación no duplica logros ni suma el bonus dos veces', () => {
    const una = evaluar(conProgreso({ tiradas: 5, caras: 3, seises: 2 }), LOGROS_F, ESCALERAS_F);
    const dos = evaluar(una.estado, LOGROS_F, ESCALERAS_F);
    expect(dos.nuevos).toEqual([]);
    expect(dos.estado.progreso).toEqual(una.estado.progreso);
    expect(una.estado.progreso.puntos).toBe(40);
  });
  it('un logro de nivel no baja un nivel ya superado', () => {
    const e = conProgreso({ caras: 3, seises: 2, nivel: { moneda: 3, dado: 0 }, nivelEquipado: { moneda: 3, dado: 0 } });
    expect(evaluar(e, LOGROS_F, ESCALERAS_F).estado.progreso.nivel.moneda).toBe(3);
  });
});
describe('contrato: migración', () => {
  it('un estado v1 se migra sin perder puntos, logros ni compras, e ignora ids desconocidos', () => {
    const e = sanear(fixtureV1);
    expect(e.version).toBe(VERSION_ESTADO);
    expect(e.progreso.puntos).toBe(230);
    expect(e.progreso.tiradas).toBe(12);
    expect(e.progreso.logros).toEqual(['tres-tiradas', 'tres-caras', 'diez-tiradas']);
    expect(e.progreso.nivel).toEqual({ moneda: 2, dado: 0 });
    expect(e.progreso.nivelEquipado).toEqual({ moneda: 2, dado: 0 });
    expect(e.ajustes.caras).toBe(20);
    expect(e.historial).toHaveLength(1);
    expect(desbloqueada(e.progreso, 'dado')).toBe(true);
    expect('disenos' in e.progreso || 'funciones' in e.progreso || 'compras' in e.progreso || 'disenoActivo' in e.progreso).toBe(false);
  });
  it('v1 con el dado como función pero sin el logro lo conserva', () => {
    const v1 = { ...fixtureV1, progreso: { ...fixtureV1.progreso, logros: [] } };
    expect(desbloqueada(sanear(v1).progreso, 'dado')).toBe(true);
  });
  it('un estado v2 pasa a v3 conservando el nivel más alto de la moneda y el diseño equipado', () => {
    const e = sanear(fixtureV2);
    expect(e.version).toBe(VERSION_ESTADO);
    expect(e.progreso.puntos).toBe(640);
    expect(e.progreso.logros).toEqual(['tres-tiradas', 'tres-caras']);
    expect(e.progreso.nivel).toEqual({ moneda: 3, dado: 0 });
    expect(e.progreso.nivelEquipado).toEqual({ moneda: 1, dado: 0 });
    expect('compras' in e.progreso || 'disenoActivo' in e.progreso).toBe(false);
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
