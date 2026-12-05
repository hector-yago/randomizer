import { almacen } from "./almacen";
import { duracion } from "./suspense";
/** Pitido corto (opcional; ignora errores si no hay audio). */
export function pitar(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.frequency.value = 660;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => void ctx.close();
  } catch {
    /* sin audio disponible */
  }
}

export const reducirMovimiento = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Espera lo que marque el nivel de suspense elegido (nada con movimiento reducido). */
export function esperarSuspense(): Promise<void> {
  const ms = duracion(almacen.leer().ajustes.suspense, reducirMovimiento());
  return new Promise((r) => setTimeout(r, ms));
}

export function duracionActual(): number {
  return duracion(almacen.leer().ajustes.suspense, reducirMovimiento());
}
