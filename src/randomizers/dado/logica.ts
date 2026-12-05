import { enteroEntre, generadorCripto, lote, type Generador } from '../../core/azar';
import { añadir, crearAcumulador, type Acumulador } from '../../core/estadistica';

export const LIMITES = {
  dados: { min: 1, max: 20 },
  caras: { min: 2, max: 1000 },
  tiradas: { min: 1, max: 10_000_000 },
} as const;

export const DEFECTO = { dados: 1, caras: 6, tiradas: 1 } as const;

export interface Config {
  dados: number;
  caras: number;
  tiradas: number;
}

function entre(valor: number, { min, max }: { min: number; max: number }): boolean {
  return Number.isInteger(valor) && valor >= min && valor <= max;
}

/** Devuelve el mensaje de error (en español) o null si la configuración es válida. */
export function validar(c: Partial<Config>): string | null {
  const { dados = DEFECTO.dados, caras = DEFECTO.caras, tiradas = DEFECTO.tiradas } = c;
  if (!entre(dados, LIMITES.dados)) return `Los dados deben ser un entero de ${LIMITES.dados.min} a ${LIMITES.dados.max}`;
  if (!entre(caras, LIMITES.caras)) return `Las caras deben ser un entero de ${LIMITES.caras.min} a ${LIMITES.caras.max}`;
  if (!entre(tiradas, LIMITES.tiradas)) return `Las tiradas deben ser un entero de ${LIMITES.tiradas.min} a ${LIMITES.tiradas.max.toLocaleString('es-ES')}`;
  return null;
}

function exigir(c: Partial<Config>): void {
  const e = validar(c);
  if (e) throw new RangeError(e);
}

/** Una tirada: valor de cada dado (1..caras) y su suma. */
export function tirarDados(
  { dados, caras }: Pick<Config, 'dados' | 'caras'>,
  gen: Generador = generadorCripto,
): { valores: number[]; total: number } {
  exigir({ dados, caras });
  const valores: number[] = [];
  let total = 0;
  for (let i = 0; i < dados; i++) {
    const v = enteroEntre(1, caras, gen);
    valores.push(v);
    total += v;
  }
  return { valores, total };
}

export interface Simulacion {
  /** Distribución de la suma por tirada: sumas[s - dados] = veces que salió la suma s. */
  sumas: Acumulador;
  /** Conteo por cara de todos los dados lanzados. */
  porCara: Acumulador;
  tiradas: number;
}

/**
 * Simula `tiradas` tiradas sin guardarlas: acumula suma por tirada y conteo por cara.
 * `progreso(hechas)` se llama tras cada trozo; si devuelve false se detiene.
 */
export function simular(
  { dados, caras, tiradas }: Config,
  gen: Generador = generadorCripto,
  progreso?: (hechas: number) => boolean | void,
): Simulacion {
  exigir({ dados, caras, tiradas });
  const porCara = crearAcumulador(caras);
  // La suma por tirada va de `dados` a `dados*caras`; se indexa como valor (suma - dados + 1).
  const sumas = crearAcumulador(dados * (caras - 1) + 1);
  let pendientes = 0; // dados ya acumulados de la tirada en curso
  let sumaActual = 0;
  let hechas = 0;
  lote(tiradas * dados, caras, gen, (valores) => {
    for (const v of valores) {
      añadir(porCara, v);
      sumaActual += v;
      if (++pendientes === dados) {
        añadir(sumas, sumaActual - dados + 1);
        pendientes = 0;
        sumaActual = 0;
        hechas++;
      }
    }
    return progreso?.(hechas);
  });
  return { sumas, porCara, tiradas: hechas };
}
