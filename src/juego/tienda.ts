import type { Estado } from '../core/estado';
import { ARTICULOS, type Articulo } from './catalogo-tienda';
import { ganar, type Motivo } from './economia';

export type ErrorTienda = 'desconocido' | 'ya-comprado' | 'sin-puntos' | 'no-comprado';
export type Compra = { estado: Estado; error?: undefined; motivo: Motivo } | { estado: Estado; error: ErrorTienda; motivo?: undefined };

export type EstadoArticulo = { tipo: 'comprado' | 'comprable' } | { tipo: 'sin-saldo'; faltan: number };

/** Estado de un artículo para la pantalla (nunca se oculta uno no comprable). */
export function estadoArticulo(e: Estado, a: Articulo): EstadoArticulo {
  if (e.progreso.compras.includes(a.id)) return { tipo: 'comprado' };
  return e.progreso.puntos >= a.precio ? { tipo: 'comprable' } : { tipo: 'sin-saldo', faltan: a.precio - e.progreso.puntos };
}

/** Compra un artículo único: comprueba saldo antes de descontar; si no se puede, deja el estado intacto. */
export function comprar(e: Estado, id: string, catalogo: readonly Articulo[] = ARTICULOS): Compra {
  const a = catalogo.find((x) => x.id === id);
  if (!a) return { estado: e, error: 'desconocido' };
  if (e.progreso.compras.includes(id)) return { estado: e, error: 'ya-comprado' };
  if (e.progreso.puntos < a.precio) return { estado: e, error: 'sin-puntos' };
  const c = ganar(
    { ...e, progreso: { ...e.progreso, compras: [...e.progreso.compras, id] } },
    { tipo: 'compra', id, puntos: -a.precio },
  );
  return { estado: c.estado, motivo: c.motivo };
}

/** Equipa un artículo que ya se tiene. */
export function elegir(e: Estado, id: string, catalogo: readonly Articulo[] = ARTICULOS): { estado: Estado; error?: ErrorTienda } {
  if (!catalogo.some((x) => x.id === id)) return { estado: e, error: 'desconocido' };
  if (!e.progreso.compras.includes(id)) return { estado: e, error: 'no-comprado' };
  return { estado: { ...e, progreso: { ...e.progreso, disenoActivo: id } } };
}
