import { almacenLocal } from './estado';

/** Días sin exportar a partir de los cuales se avisa (regla privacidad-rgpd). */
export const DIAS_AVISO_EXPORTACION = 14;
export const CLAVE_ULTIMA_EXPORTACION = 'randomizer.ultimaExportacion';
export const CLAVE_USO_DESDE = 'randomizer.usoDesde';
const MS_DIA = 24 * 60 * 60 * 1000;

type Mem = Pick<Storage, 'getItem' | 'setItem'>;

function leerFecha(m: Mem, clave: string): number | null {
  try {
    const t = Date.parse(m.getItem(clave) ?? '');
    return Number.isNaN(t) ? null : t;
  } catch {
    return null;
  }
}

/** Anota la fecha de la última exportación (fuera del estado, para que no viaje en el propio fichero). */
export function marcarExportacion(ahora: Date = new Date(), m: Mem | null = almacenLocal()): void {
  try {
    m?.setItem(CLAVE_ULTIMA_EXPORTACION, ahora.toISOString());
  } catch {
    /* sin almacenamiento: no se puede recordar */
  }
}

/**
 * Días enteros desde la última exportación o, si nunca se exportó, desde el primer uso
 * (que se anota la primera vez). null si no hay almacenamiento.
 */
export function diasSinExportar(ahora: Date = new Date(), m: Mem | null = almacenLocal()): number | null {
  if (!m) return null;
  let desde = leerFecha(m, CLAVE_ULTIMA_EXPORTACION);
  if (desde === null) {
    desde = leerFecha(m, CLAVE_USO_DESDE);
    if (desde === null) {
      try {
        m.setItem(CLAVE_USO_DESDE, ahora.toISOString());
      } catch {
        return null;
      }
      return 0;
    }
  }
  return Math.max(0, Math.floor((ahora.getTime() - desde) / MS_DIA));
}

/** Texto del aviso si pasaron más de 14 días sin exportar; null si no toca. */
export function avisoExportacion(ahora: Date = new Date(), m: Mem | null = almacenLocal()): string | null {
  const d = diasSinExportar(ahora, m);
  if (d === null || d <= DIAS_AVISO_EXPORTACION) return null;
  return `Hace ${d} días que no exportas tus datos. Expórtalos en Ajustes → Datos para no perderlos.`;
}
