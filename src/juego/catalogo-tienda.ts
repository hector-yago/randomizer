/** Catálogo de la tienda: solo datos (sin dependencias del resto del juego). */

export interface Articulo {
  /** Estable y único; nunca se reutiliza ni se renombra. */
  id: string;
  nombre: string;
  categoria: string;
  /** Puntos para comprarlo; 0 = de serie. */
  precio: number;
  /** Cara y cruz con que se pinta la moneda. */
  cara: string;
  cruz: string;
}

export const CATEGORIA_DISENOS = 'Diseños de moneda';

export const ARTICULOS: readonly Articulo[] = [
  { id: 'clasico', nombre: 'Clásica (de serie)', categoria: CATEGORIA_DISENOS, precio: 0, cara: '●', cruz: '✚' },
  { id: 'diseno-2', nombre: 'Diseño 2: plata', categoria: CATEGORIA_DISENOS, precio: 50, cara: '★', cruz: '☾' },
  { id: 'cobre', nombre: 'Cobre', categoria: CATEGORIA_DISENOS, precio: 100, cara: '♞', cruz: '♜' },
  { id: 'esmeralda', nombre: 'Esmeralda', categoria: CATEGORIA_DISENOS, precio: 250, cara: '◆', cruz: '❖' },
];

/** Artículo de serie, siempre en propiedad. */
export const ARTICULO_DE_SERIE = 'clasico';

/** Artículo por id; uno desconocido cae al de serie. */
export const articulo = (id: string): Articulo => ARTICULOS.find((a) => a.id === id) ?? ARTICULOS[0];
