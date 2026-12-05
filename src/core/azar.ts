/** Generador de bytes aleatorios (inyectable para tests). */
export type Generador = (n: number) => Uint8Array;

export const generadorCripto: Generador = (n) => {
  // getRandomValues admite como máximo 65536 bytes por llamada.
  const salida = new Uint8Array(n);
  for (let i = 0; i < n; i += 65536) crypto.getRandomValues(salida.subarray(i, i + 65536));
  return salida;
};

const ESPACIO = 2 ** 32;
export const TROZO = 16384;

function u32(b: Uint8Array, i: number): number {
  return (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
}

function comprobar(min: number, max: number): number {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || max < min) throw new RangeError('Rango no válido');
  const n = max - min + 1;
  if (n > ESPACIO) throw new RangeError('Rango mayor que 2^32');
  return n;
}

/** Entero uniforme en [min, max] sin sesgo: muestreo por rechazo sobre 32 bits. */
export function enteroEntre(min: number, max: number, gen: Generador = generadorCripto): number {
  const n = comprobar(min, max);
  if (n === 1) return min;
  const limite = Math.floor(ESPACIO / n) * n;
  for (;;) {
    const x = u32(gen(4), 0);
    if (x < limite) return min + (x % n);
  }
}

/**
 * Genera n valores en [1, caras] por trozos de 16384; tras cada trozo llama a
 * alCompletar(valores, hechos). Si devuelve false, se detiene. Devuelve los hechos.
 */
export function lote(
  n: number,
  caras: number,
  gen: Generador,
  alCompletar: (valores: Uint32Array, hechos: number) => boolean | void,
): number {
  comprobar(1, caras);
  const limite = Math.floor(ESPACIO / caras) * caras;
  let hechos = 0;
  while (hechos < n) {
    const tam = Math.min(TROZO, n - hechos);
    const valores = new Uint32Array(tam);
    let k = 0;
    while (k < tam) {
      const bytes = gen((tam - k) * 4);
      for (let i = 0; i + 4 <= bytes.length && k < tam; i += 4) {
        const x = u32(bytes, i);
        if (x < limite) valores[k++] = 1 + (x % caras);
      }
    }
    hechos += tam;
    if (alCompletar(valores, hechos) === false) break;
  }
  return hechos;
}
