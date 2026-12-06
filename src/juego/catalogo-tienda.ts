/** Catálogo de la tienda: solo datos (sin dependencias del resto del juego). Cada aparato tiene una escalera de niveles que se sube de uno en uno. */
import type { NombreIcono } from '../core/iconos';

export type Aparato = 'moneda' | 'dado';
export const APARATOS: readonly Aparato[] = ['moneda', 'dado'];

export interface Nivel {
  /** Estable y único entre todas las escaleras; nunca se reutiliza ni se renombra. También es el aspecto en pantalla. */
  id: string;
  nombre: string;
  /** Puntos para subir a este nivel; 0 = de serie. */
  precio: number;
  /** Iconos del catálogo con que se pintan la cara y la cruz de la moneda (solo niveles de moneda). */
  cara?: NombreIcono;
  cruz?: NombreIcono;
}

export const NOMBRE_APARATO: Record<Aparato, string> = { moneda: 'Moneda', dado: 'Dado' };

/** Escaleras: el índice es el nivel (0 = de serie). */
export const ESCALERAS: Record<Aparato, readonly Nivel[]> = {
  moneda: [
    { id: 'clasico', nombre: 'Clásica (de serie)', precio: 0, cara: 'user', cruz: 'plus' },
    { id: 'diseno-2', nombre: 'Diseño 2: plata', precio: 50, cara: 'star', cruz: 'moon' },
    { id: 'cobre', nombre: 'Cobre', precio: 100, cara: 'grid', cruz: 'layers' },
    { id: 'esmeralda', nombre: 'Esmeralda', precio: 250, cara: 'tag', cruz: 'check' },
    { id: 'oro', nombre: 'Oro', precio: 500, cara: 'chart', cruz: 'book' },
    { id: 'diamante', nombre: 'Diamante', precio: 1000, cara: 'sun', cruz: 'refresh' },
  ],
  dado: [
    { id: 'dado-clasico', nombre: 'Clásico (de serie)', precio: 0 },
    { id: 'dado-rubi', nombre: 'Rubí', precio: 50 },
    { id: 'dado-zafiro', nombre: 'Zafiro', precio: 100 },
    { id: 'dado-jade', nombre: 'Jade', precio: 250 },
    { id: 'dado-oro', nombre: 'Oro', precio: 500 },
  ],
};

/** Nivel más alto de un aparato. */
export const nivelMaximo = (a: Aparato, escaleras: Record<Aparato, readonly Nivel[]> = ESCALERAS): number => escaleras[a].length - 1;

/** Nivel por aparato e índice; uno fuera de rango cae al de serie. */
export const nivelDe = (a: Aparato, n: number, escaleras: Record<Aparato, readonly Nivel[]> = ESCALERAS): Nivel => escaleras[a][n] ?? escaleras[a][0];

/** Aparato y nivel de un id de nivel, o undefined si no existe. */
export function buscarNivel(id: string, escaleras: Record<Aparato, readonly Nivel[]> = ESCALERAS): { aparato: Aparato; nivel: number } | undefined {
  for (const aparato of APARATOS) {
    const nivel = escaleras[aparato].findIndex((x) => x.id === id);
    if (nivel >= 0) return { aparato, nivel };
  }
  return undefined;
}