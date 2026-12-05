import { almacenLocal, crearTienda } from './estado';

/** Tienda única de la app (ajustes, decisiones, histórico y progreso). */
export const tienda = crearTienda(almacenLocal());
