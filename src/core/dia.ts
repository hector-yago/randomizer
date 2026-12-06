const FORMATO_DIA = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Día de calendario `AAAA-MM-DD` en Europe/Madrid (no UTC ni la zona del dispositivo). */
export function diaMadrid(ahora: Date = new Date()): string {
  return FORMATO_DIA.format(ahora);
}
