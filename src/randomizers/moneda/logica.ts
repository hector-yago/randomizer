export type Lado = 'cara' | 'cruz';
import { enteroEntre, generadorCripto, type Generador } from '../../core/azar';

export type Resultado = Lado | 'canto';

/** Probabilidad de canto: 1 entre 10000 (0,01 %). */
export const CANTO_UNO_EN = 10000;
export const MAX_MONEDAS = 10;

/** Lanza una moneda: usa el bit bajo de un byte, sin sesgo (256 es par). */
export function lanzar(gen: Generador = generadorCripto): Lado {
  return gen(1)[0] & 1 ? 'cruz' : 'cara';
}

export interface Contador {
  cara: number;
  cruz: number;
  canto: number;
}

export function crearContador(): Contador {
  return { cara: 0, cruz: 0, canto: 0 };
}

/** Una moneda: canto con probabilidad 1/10000; si no, cara o cruz sin sesgo. */
export function lanzarMoneda(gen: Generador = generadorCripto): Resultado {
  if (enteroEntre(0, CANTO_UNO_EN - 1, gen) === 0) return 'canto';
  return lanzar(gen);
}

/** Lanza n monedas (1..MAX_MONEDAS) y suma al contador de la sesión. */
export function lanzarVarias(n: number, c: Contador, gen: Generador = generadorCripto): Resultado[] {
  if (!Number.isInteger(n) || n < 1 || n > MAX_MONEDAS) throw new RangeError(`Entre 1 y ${MAX_MONEDAS} monedas`);
  const res: Resultado[] = [];
  for (let i = 0; i < n; i++) {
    const r = lanzarMoneda(gen);
    c[r]++;
    res.push(r);
  }
  return res;
}

/** Lanza una moneda y suma al contador de la sesión. */
export function lanzarContando(c: Contador, gen: Generador = generadorCripto): Resultado {
  return lanzarVarias(1, c, gen)[0];
}
