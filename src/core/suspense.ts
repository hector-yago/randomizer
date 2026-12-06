import { t } from '../i18n/t';
import type { Suspense } from './estado';

export const DURACION_MS: Record<Suspense, number> = { rapido: 1000, normal: 2500, epico: 5000 };
export const NOMBRE_SUSPENSE: Record<Suspense, string> = {
  rapido: t('suspense.rapido'),
  normal: t('suspense.normal'),
  epico: t('suspense.epico'),
};

/** Duración total de una tirada; 0 si el usuario prefiere menos movimiento. */
export function duracion(s: Suspense, reducirMovimiento: boolean): number {
  return reducirMovimiento ? 0 : DURACION_MS[s];
}

export interface Fases {
  /** Giro rápido o lento, según el nivel. */
  giro: number;
  /** Pausa de tensión antes del resultado. */
  pausa: number;
  /** Revelado final. */
  revelado: number;
}

/** Reparte la duración en giro, pausa y revelado (épico: giro lento, pausa y revelado marcados). */
export function fases(s: Suspense, reducirMovimiento: boolean): Fases {
  const total = duracion(s, reducirMovimiento);
  const reparto = s === 'epico' ? [0.6, 0.25, 0.15] : s === 'normal' ? [0.75, 0.1, 0.15] : [0.9, 0, 0.1];
  const [giro, pausa] = reparto.map((p) => Math.round(total * p));
  return { giro, pausa, revelado: total - giro - pausa };
}
