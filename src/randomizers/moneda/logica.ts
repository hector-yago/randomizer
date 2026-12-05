export type Lado = 'cara' | 'cruz';
/** Generador de bytes aleatorios (inyectable para tests). */
export type Generador = (n: number) => Uint8Array;

export const generadorCripto: Generador = (n) => crypto.getRandomValues(new Uint8Array(n));

/** Lanza una moneda: usa el bit bajo de un byte, sin sesgo (256 es par). */
export function lanzar(gen: Generador = generadorCripto): Lado {
  return gen(1)[0] & 1 ? 'cruz' : 'cara';
}

export interface Contador {
  cara: number;
  cruz: number;
}

export function crearContador(): Contador {
  return { cara: 0, cruz: 0 };
}

/** Lanza y suma al contador de la sesión. */
export function lanzarContando(c: Contador, gen: Generador = generadorCripto): Lado {
  const lado = lanzar(gen);
  c[lado]++;
  return lado;
}
