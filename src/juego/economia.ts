import type { Estado } from '../core/estado';

/** Puntos que se ganan por acción (única tabla; los bonus de logros viven en cada logro). */
export const PUNTOS = { tirada: 10 } as const;

/** Lo que se ha visto en una tirada, para contar y evaluar logros. */
export interface Hecho {
  metodo: 'moneda' | 'dado';
  /** Lado de la moneda o valor del dado (1..caras). */
  valor: 'cara' | 'cruz' | 'canto' | number;
  /** Caras del dado, si es un dado. */
  caras?: number;
}

export type Motivo = { tipo: 'accion' | 'logro' | 'compra'; id: string; puntos: number };
export interface Cambio {
  estado: Estado;
  motivo: Motivo;
}

/** Suma saldo (solo importes positivos; restar es cosa de la tienda) y devuelve el motivo para comunicarlo. Operación pura. */
export function ganar(e: Estado, motivo: Motivo): Cambio {
  if (motivo.puntos < 0) throw new Error('economia.ganar no resta saldo: lo hace la tienda');
  return { estado: { ...e, progreso: { ...e.progreso, puntos: e.progreso.puntos + motivo.puntos } }, motivo };
}

/** Cuenta una tirada (contadores) y paga sus puntos. No evalúa logros. */
export function contarTirada(e: Estado, h: Hecho): Cambio {
  const p = { ...e.progreso, tiradas: e.progreso.tiradas + 1 };
  if (h.valor === 'cara') p.caras++;
  if (h.valor === 'canto') p.cantos++;
  if (h.metodo === 'dado' && h.valor === 6 && (h.caras ?? 6) === 6) p.seises++;
  return ganar({ ...e, progreso: p }, { tipo: 'accion', id: 'tirada', puntos: PUNTOS.tirada });
}
