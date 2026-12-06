import { cargar as cargarDecisiones, type Decision } from '../randomizers/decisiones/logica';
import { APARATOS, buscarNivel, ESCALERAS, nivelMaximo, type Aparato } from '../juego/catalogo-tienda';
import { LOGROS } from '../juego/catalogo-logros';
import { copiaDiaria, guardarCopia, listarCopias, type MotivoCopia } from './copias';

export const CLAVE_ESTADO = 'randomizer.estado';
export const VERSION_ESTADO = 3;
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
  /** Guardar el histórico de tiradas (global y por decisión); si es false no se anota nada nuevo. */
  guardarHistorico: boolean;
  /** El aviso de la primera apertura sobre el contenido guardado ya se mostró y se aceptó. */
  avisoPrivacidad: boolean;
}

/** Una tirada anotada en el histórico (con o sin decisión). */
export interface Registro {
  fecha: string;
  /** Título de la decisión, o null si fue una tirada rápida. */
  origen: string | null;
  metodo: 'moneda' | 'dado';
  resultado: string;
  /** Identificador de la decisión lanzada (agrupa sus tiradas); ausente en registros antiguos y en tiradas rápidas. */
  lote?: string;
}

export interface Progreso {
  puntos: number;
  tiradas: number;
  caras: number;
  seises: number;
  cantos: number;
  /** Ids de logros conseguidos. */
  logros: string[];
  /** Nivel alcanzado por aparato (0 = de serie). */
  nivel: Record<Aparato, number>;
  /** Nivel equipado por aparato (siempre ≤ nivel alcanzado). */
  nivelEquipado: Record<Aparato, number>;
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
    ajustes: { tema: 'sistema', suspense: 'normal', monedas: 1, sonidoMoneda: false, dados: 1, caras: 6, sonidoDado: false, guardarHistorico: true, avisoPrivacidad: false },
    decisiones: [],
    historial: [],
    progreso: { puntos: 0, tiradas: 0, caras: 0, seises: 0, cantos: 0, logros: [], nivel: { moneda: 0, dado: 0 }, nivelEquipado: { moneda: 0, dado: 0 } },
  };
}

const esObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const entero = (x: unknown, min: number, max: number, def: number): number =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : def;
const texto = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);

function esRegistro(x: unknown): x is Registro {
  return (
    esObj(x) && typeof x.fecha === 'string' && (x.origen === null || typeof x.origen === 'string') &&
    (x.metodo === 'moneda' || x.metodo === 'dado') && typeof x.resultado === 'string' &&
    (x.lote === undefined || typeof x.lote === 'string')
  );
}

function esDecision(x: unknown): x is Decision {
  return (
    esObj(x) && typeof x.id === 'string' && typeof x.titulo === 'string' && Array.isArray(x.opciones) &&
    x.opciones.every((o) => typeof o === 'string') && (x.metodo === 'moneda' || x.metodo === 'dado') && Array.isArray(x.historial) &&
    (x.tiradas === undefined || (typeof x.tiradas === 'number' && Number.isInteger(x.tiradas) && x.tiradas >= 1 && x.tiradas <= 10)) &&
    (x.modo === undefined || x.modo === 'secuencial' || x.modo === 'simultaneo')
  );
}

/**
 * Lleva un estado guardado de cualquier versión anterior a la actual, paso a paso.
 * v1 → v2: las compras pasan de `disenos` a `compras`; `funciones` desaparece (se deriva de los logros).
 * v2 → v3: `compras` y `disenoActivo` pasan a `nivel` y `nivelEquipado` por aparato (la moneda conserva su nivel más alto y el equipado).
 */
export function migrar(bruto: unknown): unknown {
  if (!esObj(bruto)) return bruto;
  const e: Record<string, unknown> = { ...bruto };
  const version = typeof e.version === 'number' ? e.version : 1;
  if (version < 2) {
    const p: Record<string, unknown> = esObj(e.progreso) ? { ...e.progreso } : {};
    const logros = texto(p.logros);
    // En v1 el dado se guardaba como función; ahora lo concede el logro «tres-tiradas».
    if (texto(p.funciones).includes('dado') && !logros.includes('tres-tiradas')) logros.push('tres-tiradas');
    p.logros = logros;
    p.compras = texto(p.compras).length ? p.compras : texto(p.disenos);
    delete p.disenos;
    delete p.funciones;
    e.progreso = p;
    e.version = 2;
  }
  if (version < 3) {
    const p: Record<string, unknown> = esObj(e.progreso) ? { ...e.progreso } : {};
    const idx = (id: string): number => { const b = buscarNivel(id); return b?.aparato === 'moneda' ? b.nivel : 0; };
    const alcanzado = Math.max(0, ...texto(p.compras).map(idx));
    const activo = typeof p.disenoActivo === 'string' ? idx(p.disenoActivo) : 0;
    p.nivel = { moneda: alcanzado, dado: 0 };
    p.nivelEquipado = { moneda: activo <= alcanzado ? activo : 0, dado: 0 };
    delete p.compras;
    delete p.disenoActivo;
    e.progreso = p;
    e.version = 3;
  }
  return e;
}

/** Completa y sanea un objeto guardado: lo inválido vuelve a su valor por defecto y los ids desconocidos se ignoran. */
export function sanear(guardado: unknown): Estado {
  const base = estadoInicial();
  const bruto = migrar(guardado);
  if (!esObj(bruto)) return base;
  const a = esObj(bruto.ajustes) ? bruto.ajustes : {};
  const p = esObj(bruto.progreso) ? bruto.progreso : {};
  const niv = esObj(p.nivel) ? p.nivel : {};
  const equ = esObj(p.nivelEquipado) ? p.nivelEquipado : {};
  const nivel = { moneda: 0, dado: 0 };
  const nivelEquipado = { moneda: 0, dado: 0 };
  for (const ap of APARATOS) {
    nivel[ap] = entero(niv[ap], 0, nivelMaximo(ap, ESCALERAS), 0);
    nivelEquipado[ap] = entero(equ[ap], 0, nivel[ap], 0);
  }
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
      guardarHistorico: a.guardarHistorico !== false,
      avisoPrivacidad: a.avisoPrivacidad === true,
    },
    decisiones: Array.isArray(bruto.decisiones) ? bruto.decisiones.filter(esDecision) : [],
    historial: Array.isArray(bruto.historial) ? bruto.historial.filter(esRegistro).slice(0, MAX_REGISTROS) : [],
    progreso: {
      puntos: entero(p.puntos, 0, Number.MAX_SAFE_INTEGER, 0),
      tiradas: entero(p.tiradas, 0, Number.MAX_SAFE_INTEGER, 0),
      caras: entero(p.caras, 0, Number.MAX_SAFE_INTEGER, 0),
      seises: entero(p.seises, 0, Number.MAX_SAFE_INTEGER, 0),
      cantos: entero(p.cantos, 0, Number.MAX_SAFE_INTEGER, 0),
      logros: texto(p.logros).filter((id) => LOGROS.some((l) => l.id === id)),
      nivel,
      nivelEquipado,
    },
  };
}

/** Lee el estado; si no existe, migra las decisiones del almacén anterior. Nunca lanza. */
export function cargarEstado(almacen: Almacen | null): Estado {
  try {
    const bruto = almacen?.getItem(CLAVE_ESTADO);
    if (bruto) {
      const doc: unknown = JSON.parse(bruto);
      const v = esObj(doc) && typeof doc.version === 'number' ? doc.version : 1;
      // Copia previa a migrar (una sola vez: no se repite mientras el documento migrado no se haya guardado).
      if (v < VERSION_ESTADO && !listarCopias(almacen).some((c) => c.motivo === 'migracion' && c.datos === bruto)) guardarCopia(almacen, 'migracion', bruto);
      return sanear(doc);
    }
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

/** Añade una tirada al principio del histórico (máximo MAX_REGISTROS); con `guardarHistorico` desactivado no anota nada. */
export function anotar(e: Estado, r: Omit<Registro, 'fecha'>, ahora: Date = new Date()): Estado {
  if (!e.ajustes.guardarHistorico) return e;
  return { ...e, historial: [{ fecha: ahora.toISOString(), ...r }, ...e.historial].slice(0, MAX_REGISTROS) };
}

export interface Tienda {
  leer(): Estado;
  /** Aplica un cambio puro, persiste y avisa a los suscriptores. Devuelve false si no se pudo guardar. */
  cambiar(f: (e: Estado) => Estado): boolean;
  suscribir(f: (e: Estado) => void): void;
  /** Sustituye todo el estado (importar o restaurar) guardando antes una copia del actual. */
  reemplazar(nuevo: Estado, motivo: Extract<MotivoCopia, 'importacion' | 'restauracion'>): boolean;
}

export function crearTienda(almacen: Almacen | null): Tienda {
  let estado = cargarEstado(almacen);
  const oyentes: Array<(e: Estado) => void> = [];
  if (almacen?.getItem(CLAVE_ESTADO)) copiaDiaria(almacen, JSON.stringify(estado));
  const cambiar = (f: (e: Estado) => Estado): boolean => {
    estado = f(estado);
    const ok = guardarEstado(almacen, estado);
    for (const o of oyentes) o(estado);
    return ok;
  };
  return {
    leer: () => estado,
    cambiar,
    suscribir: (f) => void oyentes.push(f),
    reemplazar(nuevo, motivo) {
      guardarCopia(almacen, motivo, JSON.stringify(estado));
      return cambiar(() => nuevo);
    },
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

/** Quita del histórico una tirada concreta (la primera que coincide en fecha, origen, método y resultado). */
export function borrarRegistro(e: Estado, r: Registro): Estado {
  const i = e.historial.findIndex((x) => x.fecha === r.fecha && x.origen === r.origen && x.metodo === r.metodo && x.resultado === r.resultado);
  return i < 0 ? e : { ...e, historial: e.historial.filter((_, j) => j !== i) };
}

/** Deshace un borrado: devuelve al histórico los registros quitados, en su orden por fecha (más reciente primero). */
export function restaurarRegistros(e: Estado, registros: Registro[]): Estado {
  const historial = [...e.historial, ...registros].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
  return { ...e, historial: historial.slice(0, MAX_REGISTROS) };
}

/** Una decisión lanzada: sus tiradas agrupadas (un registro suelto sin lote es un grupo de una). */
export interface Grupo {
  registros: Registro[];
}

/** Agrupa registros consecutivos con el mismo lote, conservando el orden (más reciente primero). */
export function agrupar(registros: Registro[]): Grupo[] {
  const grupos: Grupo[] = [];
  for (const r of registros) {
    const ultimo = grupos[grupos.length - 1];
    if (r.lote !== undefined && ultimo && ultimo.registros[0].lote === r.lote) ultimo.registros.push(r);
    else grupos.push({ registros: [r] });
  }
  return grupos;
}

/** Quita del histórico todas las tiradas de un grupo. */
export function borrarGrupo(e: Estado, g: Grupo): Estado {
  return g.registros.reduce(borrarRegistro, e);
}

/** Agrupa todos los registros con el mismo título de decisión (suma de sus intentos); el grupo va en la posición de su tirada más reciente. */
export function agruparPorDecision(registros: Registro[]): Grupo[] {
  const por = new Map<string | null, Grupo>();
  for (const r of registros) {
    const g = por.get(r.origen);
    if (g) g.registros.push(r);
    else por.set(r.origen, { registros: [r] });
  }
  return [...por.values()];
}

/** Con más grupos que esto, el histórico ofrece búsqueda (regla ux/tablas, N en una sola constante). */
export const UMBRAL_BUSQUEDA = 10;

const plano = (t: string): string => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Grupos cuyo título o resultados contienen la consulta, sin distinguir mayúsculas ni tildes. */
export function filtrarGrupos(grupos: Grupo[], consulta: string): Grupo[] {
  const q = plano(consulta.trim());
  if (!q) return grupos;
  return grupos.filter((g) => plano([g.registros[0].origen ?? '', ...g.registros.map((r) => r.resultado)].join(' ')).includes(q));
}
