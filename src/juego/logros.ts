import { t } from '../i18n/t';
import { numero } from '../core/numero';
import type { Estado, Progreso } from '../core/estado';
import { LOGROS, type DefLogro } from './catalogo-logros';
import { buscarNivel, ESCALERAS, type Aparato, type Nivel } from './catalogo-tienda';
import { ganar, type Motivo } from './economia';

export interface Evaluacion {
  estado: Estado;
  /** Logros concedidos ahora, en orden de catálogo. */
  nuevos: DefLogro[];
  motivos: Motivo[];
}

/** Valor actual y objetivo de un logro, con el valor recortado al objetivo. */
export function avance(p: Progreso, l: DefLogro): { actual: number; objetivo: number } {
  return { actual: Math.min(p[l.condicion.contador], l.condicion.objetivo), objetivo: l.condicion.objetivo };
}

export const cumple = (p: Progreso, l: DefLogro): boolean => p[l.condicion.contador] >= l.condicion.objetivo;

/** Concede los logros cumplidos que aún no se tienen (con su bonus o desbloqueo). Idempotente. */
export function evaluar(e: Estado, catalogo: readonly DefLogro[] = LOGROS, escaleras: Record<Aparato, readonly Nivel[]> = ESCALERAS): Evaluacion {
  let estado: Estado = { ...e, progreso: { ...e.progreso, logros: [...e.progreso.logros], nivel: { ...e.progreso.nivel }, nivelEquipado: { ...e.progreso.nivelEquipado } } };
  const nuevos: DefLogro[] = [];
  const motivos: Motivo[] = [];
  for (const l of catalogo) {
    if (estado.progreso.logros.includes(l.id) || !cumple(estado.progreso, l)) continue;
    estado.progreso.logros.push(l.id);
    const d = l.recompensa?.desbloquea;
    // Un logro de artículo concede ese nivel (y los anteriores de su escalera) si aún no se alcanzó.
    const n = d?.tipo === 'articulo' ? buscarNivel(d.id, escaleras) : undefined;
    if (n && estado.progreso.nivel[n.aparato] < n.nivel) estado.progreso.nivel[n.aparato] = n.nivel;
    if (l.recompensa?.puntos) {
      const c = ganar(estado, { tipo: 'logro', id: l.id, puntos: l.recompensa.puntos });
      estado = c.estado;
      motivos.push(c.motivo);
    }
    nuevos.push(l);
  }
  return { estado, nuevos, motivos };
}

/** Una función está desbloqueada si algún logro conseguido la concede. */
export function desbloqueada(p: Progreso, funcion: string, catalogo: readonly DefLogro[] = LOGROS): boolean {
  return catalogo.some((l) => p.logros.includes(l.id) && l.recompensa?.desbloquea?.tipo === 'funcion' && l.recompensa.desbloquea.id === funcion);
}

/** Texto de la recompensa de un logro, para avisos y pantallas. */
export function textoRecompensa(l: DefLogro): string {
  const partes: string[] = [];
  if (l.recompensa?.desbloquea) partes.push(t('logros.recompensa.desbloquea', { nombre: l.recompensa.desbloquea.nombre }));
  if (l.recompensa?.puntos) partes.push(t('logros.recompensa.puntos', { puntos: numero(l.recompensa.puntos) }));
  return partes.join(' · ');
}
