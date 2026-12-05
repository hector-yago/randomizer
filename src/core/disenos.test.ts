import { describe, expect, it } from 'vitest';
import { comprar, DISENOS, diseno, elegir } from './disenos';
import { estadoInicial } from './estado';

const conPuntos = (n: number) => {
  const e = estadoInicial();
  return { ...e, progreso: { ...e.progreso, puntos: n } };
};

describe('diseños de moneda', () => {
  it('la clásica viene de serie y activa', () => {
    const e = estadoInicial();
    expect(e.progreso.disenos).toEqual(['clasico']);
    expect(e.progreso.disenoActivo).toBe('clasico');
    expect(diseno('nada')).toBe(DISENOS[0]);
  });
  it('comprar descuenta puntos y añade el diseño', () => {
    const r = comprar(conPuntos(120), 'cobre');
    expect(r.error).toBeUndefined();
    expect(r.estado.progreso.puntos).toBe(20);
    expect(r.estado.progreso.disenos).toContain('cobre');
  });
  it('no deja comprar sin puntos, dos veces ni algo desconocido', () => {
    expect(comprar(conPuntos(10), 'cobre').error).toBe('sin-puntos');
    expect(comprar(conPuntos(500), 'clasico').error).toBe('ya-comprado');
    expect(comprar(conPuntos(500), 'zzz').error).toBe('desconocido');
  });
  it('solo se elige un diseño poseído', () => {
    expect(elegir(estadoInicial(), 'cobre').error).toBe('no-comprado');
    const comprado = comprar(conPuntos(100), 'cobre').estado;
    expect(elegir(comprado, 'cobre').estado.progreso.disenoActivo).toBe('cobre');
  });
});
