import { sanear, VERSION_ESTADO, type Estado } from './estado';

export const APP_EXPORTACION = 'a-suertes';
/** Límite de tamaño del fichero a importar (1 MiB sobra para el estado). */
export const MAX_BYTES_IMPORTACION = 1024 * 1024;

export type ResultadoImportacion = { ok: true; estado: Estado } | { ok: false; error: string };

const esObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** JSON descargable con todos los datos y la versión del esquema. */
export function exportar(e: Estado, ahora: Date = new Date()): string {
  return JSON.stringify({ app: APP_EXPORTACION, version: VERSION_ESTADO, exportado: ahora.toISOString(), datos: e }, null, 2);
}

/** Valida versión y forma; nunca lanza y no toca ningún dato existente. */
export function importar(texto: string): ResultadoImportacion {
  if (texto.length > MAX_BYTES_IMPORTACION) return { ok: false, error: 'El fichero es demasiado grande. Elige una copia exportada desde la app.' };
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return { ok: false, error: 'No se puede leer el fichero. Elige una copia exportada desde la app.' };
  }
  if (!esObj(bruto) || bruto.app !== APP_EXPORTACION) return { ok: false, error: 'Este fichero no es una copia de La suerte está echada. Elige una exportada desde la app.' };
  const v = bruto.version;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return { ok: false, error: 'Este fichero no tiene la versión de la copia. Expórtala de nuevo desde la app e inténtalo otra vez.' };
  if (v > VERSION_ESTADO) return { ok: false, error: `El fichero es de una versión más nueva (${v}); actualiza la app para importarlo.` };
  const d = bruto.datos;
  if (!esObj(d) || !esObj(d.ajustes) || !esObj(d.progreso) || !Array.isArray(d.decisiones) || !Array.isArray(d.historial)) {
    return { ok: false, error: 'Al fichero le faltan datos. Expórtalo de nuevo desde la app e inténtalo otra vez.' };
  }
  return { ok: true, estado: sanear(d) };
}
