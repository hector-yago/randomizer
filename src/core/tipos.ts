import type { NombreIcono } from './iconos';
import type { Ajustes, Progreso } from './estado';

export interface Randomizer {
  id: string;
  nombre: string;
  /** Icono de la pestaña (del catálogo). */
  icono?: NombreIcono;
  /** Descripción breve, usada como ayuda de la pestaña. */
  descripcion?: string;
  /** Pinta la pantalla del aleatorizador en el contenedor. */
  montar(el: HTMLElement): void;
}

/** Aleatorizador de tirada rápida: `montar` pone su pieza en el contenedor. */
export interface Tirable extends Randomizer {
  /** Etiqueta accesible de la pieza tirable. */
  acceso: string;
  /** Motivo del bloqueo con el progreso dado, o null si está libre. */
  bloqueo(progreso: Progreso): string | null;
  /** Si el ajuste de sonido de este aleatorizador está activo. */
  sonido(ajustes: Ajustes): boolean;
  /** Tira, anima y registra la tirada; devuelve el texto del resultado. */
  tirar(): Promise<string>;
}
