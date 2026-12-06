import { t } from '../i18n/t';

/** Copias automáticas del documento (regla `almacen-documento`): antes de migrar, importar o restaurar, y una diaria; últimas 7. */
export const CLAVE_COPIAS = 'randomizer.copias';
export const MAX_COPIAS = 7;

export type MotivoCopia = 'migracion' | 'importacion' | 'restauracion' | 'diaria';

export interface Copia {
  /** Instante de la copia, ISO-8601 UTC. */
  fecha: string;
  motivo: MotivoCopia;
  /** Documento tal como estaba guardado (JSON). */
  datos: string;
}

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

const MOTIVOS: readonly MotivoCopia[] = ['migracion', 'importacion', 'restauracion', 'diaria'];

export const NOMBRE_MOTIVO: Record<MotivoCopia, string> = {
  migracion: t('copias.motivo.migracion'),
  importacion: t('copias.motivo.importacion'),
  restauracion: t('copias.motivo.restauracion'),
  diaria: t('copias.motivo.diaria'),
};

const esCopia = (x: unknown): x is Copia =>
  typeof x === 'object' && x !== null && typeof (x as Copia).fecha === 'string' && typeof (x as Copia).datos === 'string' &&
  MOTIVOS.includes((x as Copia).motivo);

/** Copias guardadas, de la más reciente a la más antigua. Nunca lanza. */
export function listarCopias(almacen: Almacen | null): Copia[] {
  try {
    const bruto = almacen?.getItem(CLAVE_COPIAS);
    const l: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(l) ? l.filter(esCopia) : [];
  } catch {
    return [];
  }
}

/** Añade una copia al principio y conserva solo las últimas 7. Devuelve false si no se pudo guardar. */
export function guardarCopia(almacen: Almacen | null, motivo: MotivoCopia, datos: string, ahora: Date = new Date()): boolean {
  if (!almacen) return false;
  try {
    const l = [{ fecha: ahora.toISOString(), motivo, datos }, ...listarCopias(almacen)].slice(0, MAX_COPIAS);
    almacen.setItem(CLAVE_COPIAS, JSON.stringify(l));
    return true;
  } catch {
    return false;
  }
}

/** Una copia diaria: solo si todavía no hay otra «diaria» con la fecha UTC de hoy. */
export function copiaDiaria(almacen: Almacen | null, datos: string, ahora: Date = new Date()): boolean {
  const dia = ahora.toISOString().slice(0, 10);
  if (listarCopias(almacen).some((c) => c.motivo === 'diaria' && c.fecha.slice(0, 10) === dia)) return false;
  return guardarCopia(almacen, 'diaria', datos, ahora);
}
