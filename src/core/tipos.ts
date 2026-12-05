export interface Randomizer {
  id: string;
  nombre: string;
  /** Icono de la pestaña (emoji o texto corto). */
  icono?: string;
  /** Descripción breve, usada como ayuda de la pestaña. */
  descripcion?: string;
  /** Pinta la pantalla del aleatorizador en el contenedor. */
  montar(el: HTMLElement): void;
}
