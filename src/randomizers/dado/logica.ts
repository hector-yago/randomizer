import { t } from '../../i18n/t';
import { numero } from '../../core/numero';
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
  if (!entre(dados, LIMITES.dados)) return t('dado.error.dados', { min: LIMITES.dados.min, max: LIMITES.dados.max });
  if (!entre(caras, LIMITES.caras)) return t('dado.error.caras', { min: LIMITES.caras.min, max: LIMITES.caras.max });
  if (!entre(tiradas, LIMITES.tiradas)) return t('dado.error.tiradas', { min: LIMITES.tiradas.min, max: numero(LIMITES.tiradas.max) });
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
  /** Distribución de la suma por tirada: valor (suma - dados + 1) → veces. */
  sumas: Acumulador;
  /** Conteo por cara de todos los dados lanzados. */
  porCara: Acumulador;
  tiradas: number;
}

export function crearSimulacion({ dados, caras, tiradas }: Config): Simulacion {
  exigir({ dados, caras, tiradas });
  // La suma por tirada va de dados a dados*caras; se indexa como valor (suma - dados + 1).
  return { sumas: crearAcumulador(dados * (caras - 1) + 1), porCara: crearAcumulador(caras), tiradas: 0 };
}

/** Añade n tiradas completas a la simulación, sin guardarlas. */
export function avanzar(sim: Simulacion, dados: number, n: number, gen: Generador = generadorCripto): void {
  const caras = sim.porCara.conteos.length;
  let pendientes = 0;
  let sumaActual = 0;
  lote(n * dados, caras, gen, (valores) => {
    for (const v of valores) {
      añadir(sim.porCara, v);
      sumaActual += v;
      if (++pendientes === dados) {
        añadir(sim.sumas, sumaActual - dados + 1);
        pendientes = 0;
        sumaActual = 0;
        sim.tiradas++;
      }
    }
  });
}

/** Simula todas las tiradas; progreso(hechas) tras cada bloque, y false detiene. */
export function simular(
  config: Config,
  gen: Generador = generadorCripto,
  progreso?: (hechas: number) => boolean | void,
): Simulacion {
  const sim = crearSimulacion(config);
  while (sim.tiradas < config.tiradas) {
    avanzar(sim, config.dados, Math.min(TIRADAS_POR_BLOQUE, config.tiradas - sim.tiradas), gen);
    if (progreso?.(sim.tiradas) === false) break;
  }
  return sim;
}

export const TIRADAS_POR_BLOQUE = 16384;
