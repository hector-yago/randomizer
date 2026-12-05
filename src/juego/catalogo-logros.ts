/** Catálogo de logros: solo datos (sin dependencias del resto del juego). */

/** Contadores del progreso que alimentan las condiciones. */
export type Contador = 'tiradas' | 'caras' | 'seises' | 'cantos';

export type Desbloqueo = { tipo: 'funcion' | 'articulo'; id: string; nombre: string };

export interface DefLogro {
  /** Estable y único; nunca se reutiliza ni se renombra. */
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  /** Se cumple cuando el contador alcanza el objetivo. */
  condicion: { contador: Contador; objetivo: number };
  recompensa?: { puntos?: number; desbloquea?: Desbloqueo };
}

export const FUNCION_DADO = 'dado';

export const LOGROS: readonly DefLogro[] = [
  {
    id: 'tres-tiradas', nombre: 'Calentando', descripcion: 'Haz 3 tiradas', categoria: 'Constancia',
    condicion: { contador: 'tiradas', objetivo: 3 },
    recompensa: { desbloquea: { tipo: 'funcion', id: FUNCION_DADO, nombre: 'el dado normal' } },
  },
  { id: 'diez-tiradas', nombre: 'Constante', descripcion: 'Haz 10 tiradas', categoria: 'Constancia', condicion: { contador: 'tiradas', objetivo: 10 }, recompensa: { puntos: 50 } },
  {
    id: 'tres-caras', nombre: 'Cara a cara', descripcion: 'Saca 3 caras con la moneda', categoria: 'Moneda',
    condicion: { contador: 'caras', objetivo: 3 },
    recompensa: { desbloquea: { tipo: 'articulo', id: 'diseno-2', nombre: 'el diseño 2 de moneda' } },
  },
  { id: 'canto', nombre: '¡De canto!', descripcion: 'Que una moneda caiga de canto', categoria: 'Moneda', condicion: { contador: 'cantos', objetivo: 1 }, recompensa: { puntos: 500 } },
  { id: 'tres-seises', nombre: 'Seis de la suerte', descripcion: 'Saca 3 seises con el dado', categoria: 'Dado', condicion: { contador: 'seises', objetivo: 3 }, recompensa: { puntos: 100 } },
];
