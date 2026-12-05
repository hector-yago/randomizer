export interface Randomizer {
  id: string;
  nombre: string;
  /** Pinta la pantalla del aleatorizador en el contenedor. */
  montar(el: HTMLElement): void;
}
