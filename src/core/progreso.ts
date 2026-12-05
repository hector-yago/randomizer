import type { Estado, Progreso } from './estado';

export const PUNTOS_POR_TIRADA = 10;

/** Lo que se ha visto en una tirada, para contar y evaluar logros. */
export interface Hecho {
  metodo: 'moneda' | 'dado';
  /** Lado de la moneda o valor del dado (1..caras). */
  valor: 'cara' | 'cruz' | 'canto' | number;
  /** Caras del dado, si es un dado. */
  caras?: number;
}

export type Desbloqueo = { tipo: 'funcion' | 'diseno'; id: string; nombre: string };

export interface Logro {
  id: string;
  nombre: string;
  descripcion: string;
  cumple(p: Progreso): boolean;
  desbloquea?: Desbloqueo;
  /** Puntos extra al conseguirlo. */
  bonus?: number;
}

export const FUNCION_DADO = 'dado';

export const LOGROS: readonly Logro[] = [
  {
    id: 'tres-tiradas', nombre: 'Calentando', descripcion: 'Haz 3 tiradas', cumple: (p) => p.tiradas >= 3,
    desbloquea: { tipo: 'funcion', id: FUNCION_DADO, nombre: 'el dado normal' },
  },
  {
    id: 'tres-caras', nombre: 'Cara a cara', descripcion: 'Saca 3 caras con la moneda', cumple: (p) => p.caras >= 3,
    desbloquea: { tipo: 'diseno', id: 'diseno-2', nombre: 'el diseño 2 de moneda' },
  },
  { id: 'diez-tiradas', nombre: 'Constante', descripcion: 'Haz 10 tiradas', cumple: (p) => p.tiradas >= 10, bonus: 50 },
  { id: 'tres-seises', nombre: 'Seis de la suerte', descripcion: 'Saca 3 seises con el dado', cumple: (p) => p.seises >= 3, bonus: 100 },
  { id: 'canto', nombre: '¡De canto!', descripcion: 'Que una moneda caiga de canto', cumple: (p) => p.cantos >= 1, bonus: 500 },
];

export function desbloqueada(p: Progreso, funcion: string): boolean {
  return p.funciones.includes(funcion);
}

export interface Resultado {
  estado: Estado;
  nuevos: Logro[];
}

/** Suma puntos y contadores de una tirada, y concede los logros que se cumplan. */
export function sumarTirada(e: Estado, h: Hecho): Resultado {
  const p: Progreso = { ...e.progreso, logros: [...e.progreso.logros], funciones: [...e.progreso.funciones], disenos: [...e.progreso.disenos] };
  p.tiradas++;
  p.puntos += PUNTOS_POR_TIRADA;
  if (h.valor === 'cara') p.caras++;
  if (h.valor === 'canto') p.cantos++;
  if (h.metodo === 'dado' && h.valor === 6 && (h.caras ?? 6) === 6) p.seises++;

  const nuevos: Logro[] = [];
  for (const l of LOGROS) {
    if (p.logros.includes(l.id) || !l.cumple(p)) continue;
    p.logros.push(l.id);
    p.puntos += l.bonus ?? 0;
    if (l.desbloquea?.tipo === 'funcion' && !p.funciones.includes(l.desbloquea.id)) p.funciones.push(l.desbloquea.id);
    if (l.desbloquea?.tipo === 'diseno' && !p.disenos.includes(l.desbloquea.id)) p.disenos.push(l.desbloquea.id);
    nuevos.push(l);
  }
  return { estado: { ...e, progreso: p }, nuevos };
}
