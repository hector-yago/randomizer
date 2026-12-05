/** Menor ángulo ≥ actual que equivale a base más vueltas completas. */
export function alvo(actual: number, base: number, vueltas: number): number {
  return base + 360 * (Math.ceil((actual - base) / 360) + vueltas);
}
