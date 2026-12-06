import type { Estado } from '../core/estado';
import { ESCALERAS, nivelMaximo, type Aparato, type Nivel } from './catalogo-tienda';
import type { Motivo } from './economia';

type Escaleras = Record<Aparato, readonly Nivel[]>;

export type ErrorTienda = 'nivel-maximo' | 'sin-puntos' | 'inexistente' | 'no-alcanzado';
export type Subida = { estado: Estado; error?: undefined; motivo: Motivo } | { estado: Estado; error: ErrorTienda; motivo?: undefined };

export type EstadoNivel =
  | { tipo: 'equipado' | 'alcanzado' }
  | { tipo: 'siguiente'; faltan: number }
  | { tipo: 'bloqueado' };

/** Estado de un nivel para la pantalla: alcanzado/equipado, el siguiente (con lo que falta) o aún lejano. */
export function estadoNivel(e: Estado, aparato: Aparato, n: number, escaleras: Escaleras = ESCALERAS): EstadoNivel {
  const actual = e.progreso.nivel[aparato];
  if (n <= actual) return { tipo: e.progreso.nivelEquipado[aparato] === n ? 'equipado' : 'alcanzado' };
  if (n > actual + 1) return { tipo: 'bloqueado' };
  return { tipo: 'siguiente', faltan: Math.max(0, escaleras[aparato][n].precio - e.progreso.puntos) };
}

/** Sube un aparato al nivel siguiente (nunca saltando): comprueba saldo antes de descontar; si no se puede, deja el estado intacto. */
export function subirNivel(e: Estado, aparato: Aparato, escaleras: Escaleras = ESCALERAS): Subida {
  const actual = e.progreso.nivel[aparato];
  if (actual >= nivelMaximo(aparato, escaleras)) return { estado: e, error: 'nivel-maximo' };
  const siguiente = escaleras[aparato][actual + 1];
  if (e.progreso.puntos < siguiente.precio) return { estado: e, error: 'sin-puntos' };
  const nivel = { ...e.progreso.nivel, [aparato]: actual + 1 };
  const nivelEquipado = { ...e.progreso.nivelEquipado, [aparato]: actual + 1 };
  const puntos = e.progreso.puntos - siguiente.precio;
  return {
    estado: { ...e, progreso: { ...e.progreso, puntos, nivel, nivelEquipado } },
    motivo: { tipo: 'compra', id: siguiente.id, puntos: -siguiente.precio },
  };
}

/** Equipa cualquier nivel ya alcanzado de un aparato (también uno inferior al actual). */
export function equipar(e: Estado, aparato: Aparato, n: number, escaleras: Escaleras = ESCALERAS): { estado: Estado; error?: ErrorTienda } {
  if (!Number.isInteger(n) || n < 0 || n > nivelMaximo(aparato, escaleras)) return { estado: e, error: 'inexistente' };
  if (n > e.progreso.nivel[aparato]) return { estado: e, error: 'no-alcanzado' };
  return { estado: { ...e, progreso: { ...e.progreso, nivelEquipado: { ...e.progreso.nivelEquipado, [aparato]: n } } } };
}