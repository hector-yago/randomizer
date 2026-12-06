const FORMATO = new Intl.NumberFormat('es-ES', { useGrouping: 'always' as unknown as boolean });

/** Número para mostrar: punto de miles (también en 4 cifras) y coma decimal. */
export function numero(n: number): string {
  return FORMATO.format(n);
}
