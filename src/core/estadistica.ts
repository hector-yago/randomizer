export interface Acumulador {
  /** conteos[v-1] = veces que salió el valor v (1..caras). */
  conteos: Float64Array;
  total: number;
  suma: number;
  min: number;
  max: number;
}

/** Acumulador de memoria O(caras): no guarda los valores individuales. */
export function crearAcumulador(caras: number): Acumulador {
  if (!Number.isInteger(caras) || caras < 1) throw new RangeError('Caras no válidas');
  return { conteos: new Float64Array(caras), total: 0, suma: 0, min: Infinity, max: -Infinity };
}

export function añadir(a: Acumulador, valor: number): void {
  if (!Number.isInteger(valor) || valor < 1 || valor > a.conteos.length) throw new RangeError('Valor fuera de rango');
  a.conteos[valor - 1]++;
  a.total++;
  a.suma += valor;
  if (valor < a.min) a.min = valor;
  if (valor > a.max) a.max = valor;
}

/** Media de lo acumulado; NaN si no hay datos. */
export function media(a: Acumulador): number {
  return a.total === 0 ? NaN : a.suma / a.total;
}
