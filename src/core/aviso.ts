let zona: HTMLElement | null = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;

/** Exito y Deshacer duran 8 s (regla ux/notificaciones/movil). */
const DURACION_MS = 8000;

export interface AccionAviso {
  etiqueta: string;
  alHacer: () => void;
}

/** Aviso breve y accesible (región aria-live) que se retira solo; con acción (p. ej. «Deshacer») dura 8 s. */
export function avisar(texto: string, accion?: AccionAviso): void {
  if (!zona) {
    zona = document.createElement('div');
    zona.className = 'aviso';
    zona.setAttribute('role', 'status');
    zona.setAttribute('aria-live', 'polite');
    document.body.append(zona);
  }
  const retirar = (): void => {
    if (zona) zona.hidden = true;
  };
  const span = document.createElement('span');
  span.textContent = texto;
  zona.replaceChildren(span);
  if (accion) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'aviso-accion';
    boton.textContent = accion.etiqueta;
    boton.addEventListener('click', () => {
      clearTimeout(temporizador);
      retirar();
      accion.alHacer();
    });
    zona.append(boton);
  }
  zona.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(retirar, DURACION_MS);
}
