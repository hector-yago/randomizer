import { almacenLocal, crearTienda } from './estado';

/** Almacén único de la app (ajustes, decisiones, histórico y progreso). No confundir con la tienda del juego (`src/juego/tienda.ts`). */
export const almacen = crearTienda(almacenLocal());
