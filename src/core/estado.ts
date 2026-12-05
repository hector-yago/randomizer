import { cargar as cargarDecisiones, type Decision } from '../randomizers/decisiones/logica';

export const CLAVE_ESTADO = 'randomizer.estado';
export const VERSION_ESTADO = 1;
export const MAX_REGISTROS = 500;

export type Tema = 'sistema' | 'claro' | 'oscuro';
export type Suspense = 'rapido' | 'normal' | 'epico';
export const TEMAS: readonly Tema[] = ['sistema', 'claro', 'oscuro'];
export const SUSPENSES: readonly Suspense[] = ['rapido', 'normal', 'epico'];

export interface Ajustes {
  tema: Tema;
  suspense: Suspense;
  monedas: number;
  sonidoMoneda: boolean;
  dados: number;
  caras: number;
  sonidoDado: boolean;
}

/** Una tirada anotada en el histórico (con o sin decisión). */
export interface Registro {
  fecha: string;
  /** Título de la decisión, o null si fue una tirada rápida. */
  origen: string | null;
  metodo: 'moneda' | 'dado';
  resultado: string;
}

export interface Progreso {
  puntos: number;
  tiradas: number;
  caras: number;
  seises: number;
  cantos: number;
  logros: string[];
  /** Funciones desbloqueadas (p. ej. «dado»). */
  funciones: string[];
  disenos: string[];
  disenoActivo: string;
}

export interface Estado {
  version: number;
  ajustes: Ajustes;
  decisiones: Decision[];
  historial: Registro[];
  progreso: Progreso;
}

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

export function estadoInicial(): Estado {
  return {
    version: VERSION_ESTADO,
    ajustes: { tema: 'sistema', suspense: 'normal', monedas: 1, sonidoMoneda: false, dados: 1, caras: 6, sonidoDado: false },
    decisiones: [],
    historial: [],
    progreso: { puntos: 0, tiradas: 0, caras: 0, seises: 0, cantos: 0, logros: [], funciones: [], disenos: ['clasico'], disenoActivo: 'clasico' },
  };
}

const esObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const entero = (x: unknown, min: number, max: number, def: number): number =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : def;
const texto = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);

function esRegistro(x: unknown): x is Registro {
  return (
    esObj(x) && typeof x.fecha === 'string' && (x.origen === null || typeof x.origen === 'string') &&
    (x.metodo === 'moneda' || x.metodo === 'dado') && typeof x.resultado === 'string'
  );
}

function esDecision(x: unknown): x is Decision {
  return (
    esObj(x) && typeof x.id === 'string' && typeof x.titulo === 'string' && Array.isArray(x.opciones) &&
    x.opciones.every((o) => typeof o === 'string') && (x.metodo === 'moneda' || x.metodo === 'dado') && Array.isArray(x.historial)
  );
}

/** Completa y sanea un objeto guardado: lo inválido vuelve a su valor por defecto. */
export function sanear(bruto: unknown): Estado {
  const base = estadoInicial();
  if (!esObj(bruto)) return base;
  const a = esObj(bruto.ajustes) ? bruto.ajustes : {};
  const p = esObj(bruto.progreso) ? bruto.progreso : {};
  const disenos = texto(p.disenos);
  if (!disenos.includes('clasico')) disenos.unshift('clasico');
  const activo = typeof p.disenoActivo === 'string' && disenos.includes(p.disenoActivo) ? p.disenoActivo : 'clasico';
  return {
    version: VERSION_ESTADO,
    ajustes: {
      tema: TEMAS.find((t) => t === a.tema) ?? base.ajustes.tema,
      suspense: SUSPENSES.find((s) => s === a.suspense) ?? base.ajustes.suspense,
      monedas: entero(a.monedas, 1, 10, base.ajustes.monedas),
      sonidoMoneda: a.sonidoMoneda === true,
      dados: entero(a.dados, 1, 20, base.ajustes.dados),
      caras: entero(a.caras, 2, 1000, base.ajustes.caras),
      sonidoDado: a.sonidoDado === true,
    },
    decisiones: Array.isArray(bruto.decisiones) ? bruto.decisiones.filter(esDecision) : [],
    historial: Array.isArray(bruto.historial) ? bruto.historial.filter(esRegistro).slice(0, MAX_REGISTROS) : [],
    progreso: {
      puntos: entero(p.puntos, 0, Number.MAX_SAFE_INTEGER, 0),
      tiradas: entero(p.tiradas, 0, Number.MAX_SAFE_INTEGER, 0),
      caras: entero(p.caras, 0, Number.MAX_SAFE_INTEGER, 0),
      seises: entero(p.seises, 0, Number.MAX_SAFE_INTEGER, 0),
      cantos: entero(p.cantos, 0, Number.MAX_SAFE_INTEGER, 0),
      logros: texto(p.logros),
      funciones: texto(p.funciones),
      disenos,
      disenoActivo: activo,
    },
  };
}

/** Lee el estado; si no existe, migra las decisiones del almacén anterior. Nunca lanza. */
export function cargarEstado(almacen: Almacen | null): Estado {
  try {
    const bruto = almacen?.getItem(CLAVE_ESTADO);
    if (bruto) return sanear(JSON.parse(bruto));
  } catch {
    /* datos dañados: se parte de cero */
  }
  const e = estadoInicial();
  e.decisiones = cargarDecisiones(almacen);
  return e;
}

/** Guarda el estado; devuelve false si el almacenamiento no está disponible. */
export function guardarEstado(almacen: Almacen | null, e: Estado): boolean {
  try {
    almacen?.setItem(CLAVE_ESTADO, JSON.stringify(e));
    return !!almacen;
  } catch {
    return false;
  }
}

/** Añade una tirada al principio del histórico (máximo MAX_REGISTROS). */
export function anotar(e: Estado, r: Omit<Registro, 'fecha'>, ahora: Date = new Date()): Estado {
  return { ...e, historial: [{ fecha: ahora.toISOString(), ...r }, ...e.historial].slice(0, MAX_REGISTROS) };
}

export interface Tienda {
  leer(): Estado;
  /** Aplica un cambio puro, persiste y avisa a los suscriptores. Devuelve false si no se pudo guardar. */
  cambiar(f: (e: Estado) => Estado): boolean;
  suscribir(f: (e: Estado) => void): void;
}

export function crearTienda(almacen: Almacen | null): Tienda {
  let estado = cargarEstado(almacen);
  const oyentes: Array<(e: Estado) => void> = [];
  return {
    leer: () => estado,
    cambiar(f) {
      estado = f(estado);
      const ok = guardarEstado(almacen, estado);
      for (const o of oyentes) o(estado);
      return ok;
    },
    suscribir: (f) => void oyentes.push(f),
  };
}

export function almacenLocal(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

/** Vacía el histórico de tiradas; el progreso y las decisiones se conservan. */
export function vaciarHistorial(e: Estado): Estado {
  return { ...e, historial: [] };
}
