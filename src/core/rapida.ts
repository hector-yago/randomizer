import { enteroEntre, generadorCripto, type Generador } from './azar';
import type { Registro } from './estado';
import { lanzarMoneda, type Resultado } from '../randomizers/moneda/logica';

export type Tipo = 'moneda' | 'dado';
export const CARAS_RAPIDO = 6;
export const NOMBRE_LADO: Record<Resultado, string> = { cara: 'Cara', cruz: 'Cruz', canto: '¡De canto!' };

/** Tirada rápida sin decisión: una moneda o un dado de 6 caras. */
export function tirarRapido(tipo: Tipo, gen: Generador = generadorCripto): Pick<Registro, 'origen' | 'metodo' | 'resultado'> {
  const resultado = tipo === 'moneda' ? NOMBRE_LADO[lanzarMoneda(gen)] : String(enteroEntre(1, CARAS_RAPIDO, gen));
  return { origen: null, metodo: tipo, resultado };
}

export const NOMBRE_TIPO_ACCESO: Record<Tipo, string> = { moneda: 'Lanzar moneda', dado: 'Lanzar dado (d6)' };
