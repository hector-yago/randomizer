import type { Estado } from './estado';

export interface Diseno {
  id: string;
  nombre: string;
  /** Puntos para comprarlo; 0 = de serie. */
  precio: number;
  cara: string;
  cruz: string;
}

export const DISENOS: readonly Diseno[] = [
  { id: 'clasico', nombre: 'Clásica (de serie)', precio: 0, cara: '●', cruz: '✚' },
  { id: 'diseno-2', nombre: 'Diseño 2: plata', precio: 50, cara: '★', cruz: '☾' },
  { id: 'cobre', nombre: 'Cobre', precio: 100, cara: '♞', cruz: '♜' },
  { id: 'esmeralda', nombre: 'Esmeralda', precio: 250, cara: '◆', cruz: '❖' },
];

export const diseno = (id: string): Diseno => DISENOS.find((d) => d.id === id) ?? DISENOS[0];

export type ErrorTienda = 'desconocido' | 'ya-comprado' | 'sin-puntos' | 'no-comprado';

export type Compra = { estado: Estado; error?: undefined } | { estado: Estado; error: ErrorTienda };

/** Compra un diseño con puntos; si no se puede, devuelve el estado intacto y el motivo. */
export function comprar(e: Estado, id: string): Compra {
  const d = DISENOS.find((x) => x.id === id);
  if (!d) return { estado: e, error: 'desconocido' };
  if (e.progreso.disenos.includes(id)) return { estado: e, error: 'ya-comprado' };
  if (e.progreso.puntos < d.precio) return { estado: e, error: 'sin-puntos' };
  return { estado: { ...e, progreso: { ...e.progreso, puntos: e.progreso.puntos - d.precio, disenos: [...e.progreso.disenos, id] } } };
}

/** Activa un diseño que ya se tiene. */
export function elegir(e: Estado, id: string): Compra {
  if (!DISENOS.some((x) => x.id === id)) return { estado: e, error: 'desconocido' };
  if (!e.progreso.disenos.includes(id)) return { estado: e, error: 'no-comprado' };
  return { estado: { ...e, progreso: { ...e.progreso, disenoActivo: id } } };
}
