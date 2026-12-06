/** Catálogo de logros: solo datos (sin dependencias del resto del juego). */

import { t } from '../i18n/t';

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
    id: 'tres-tiradas', nombre: t('logro.tres-tiradas.nombre'), descripcion: t('logro.tres-tiradas.descripcion'), categoria: t('logro.categoria.constancia'),
    condicion: { contador: 'tiradas', objetivo: 3 },
    recompensa: { desbloquea: { tipo: 'funcion', id: FUNCION_DADO, nombre: t('logro.tres-tiradas.desbloquea') } },
  },
  { id: 'diez-tiradas', nombre: t('logro.diez-tiradas.nombre'), descripcion: t('logro.diez-tiradas.descripcion'), categoria: t('logro.categoria.constancia'), condicion: { contador: 'tiradas', objetivo: 10 }, recompensa: { puntos: 50 } },
  {
    id: 'tres-caras', nombre: t('logro.tres-caras.nombre'), descripcion: t('logro.tres-caras.descripcion'), categoria: t('logro.categoria.moneda'),
    condicion: { contador: 'caras', objetivo: 3 },
    recompensa: { desbloquea: { tipo: 'articulo', id: 'diseno-2', nombre: t('logro.tres-caras.desbloquea') } },
  },
  { id: 'canto', nombre: t('logro.canto.nombre'), descripcion: t('logro.canto.descripcion'), categoria: t('logro.categoria.moneda'), condicion: { contador: 'cantos', objetivo: 1 }, recompensa: { puntos: 500 } },
  { id: 'tres-seises', nombre: t('logro.tres-seises.nombre'), descripcion: t('logro.tres-seises.descripcion'), categoria: t('logro.categoria.dado'), condicion: { contador: 'seises', objetivo: 3 }, recompensa: { puntos: 100 } },
];
