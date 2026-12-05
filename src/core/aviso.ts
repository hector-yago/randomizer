let zona: HTMLElement | null = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;

/** Aviso breve y accesible (región aria-live) que se retira solo. */
export function avisar(texto: string): void {
  if (!zona) {
    zona = document.createElement('div');
    zona.className = 'aviso';
    zona.setAttribute('role', 'status');
    zona.setAttribute('aria-live', 'polite');
    document.body.append(zona);
  }
  zona.textContent = texto;
  zona.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => zona && (zona.hidden = true), 6000);
}
