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
