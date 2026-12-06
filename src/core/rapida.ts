import { t } from '../i18n/t';
import { enteroEntre, generadorCripto, type Generador } from './azar';
import type { Registro } from './estado';
import { lanzarMoneda, type Resultado } from '../randomizers/moneda/logica';

export type Tipo = 'moneda' | 'dado';
export const CARAS_RAPIDO = 6;
export const NOMBRE_LADO: Record<Resultado, string> = { cara: t('rapida.lado.cara'), cruz: t('rapida.lado.cruz'), canto: t('rapida.lado.canto') };

/** Tirada rápida sin decisión: una moneda o un dado de 6 caras. */
export function tirarRapido(tipo: Tipo, gen: Generador = generadorCripto): Pick<Registro, 'origen' | 'metodo' | 'resultado'> {
  const resultado = tipo === 'moneda' ? NOMBRE_LADO[lanzarMoneda(gen)] : String(enteroEntre(1, CARAS_RAPIDO, gen));
  return { origen: null, metodo: tipo, resultado };
}

/** Resultado de una tirada rápida en forma visual: lado de la moneda o valor del dado. */
export function aVisual(tipo: Tipo, resultado: string): Resultado | number {
  if (tipo === 'dado') return Number(resultado);
  return resultado === NOMBRE_LADO.cruz ? 'cruz' : resultado === NOMBRE_LADO.canto ? 'canto' : 'cara';
}

export const NOMBRE_TIPO_ACCESO: Record<Tipo, string> = { moneda: t('rapida.acceso.moneda'), dado: t('rapida.acceso.dado') };
