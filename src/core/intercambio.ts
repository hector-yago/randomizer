import { t } from '../i18n/t';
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
  if (texto.length > MAX_BYTES_IMPORTACION) return { ok: false, error: t('intercambio.grande') };
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return { ok: false, error: t('intercambio.ilegible') };
  }
  if (!esObj(bruto) || bruto.app !== APP_EXPORTACION) return { ok: false, error: t('intercambio.ajeno') };
  const v = bruto.version;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return { ok: false, error: t('intercambio.sin-version') };
  if (v > VERSION_ESTADO) return { ok: false, error: t('intercambio.version-nueva', { version: v }) };
  const d = bruto.datos;
  if (!esObj(d) || !esObj(d.ajustes) || !esObj(d.progreso) || !Array.isArray(d.decisiones) || !Array.isArray(d.historial)) {
    return { ok: false, error: t('intercambio.incompleto') };
  }
  return { ok: true, estado: sanear(d) };
}
