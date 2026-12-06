import { t } from '../../i18n/t';
import { enteroEntre, generadorCripto, type Generador } from '../../core/azar';
import { lanzar } from '../moneda/logica';

export type Metodo = 'moneda' | 'dado';
export type Modo = 'secuencial' | 'simultaneo';

export const LIMITES = { titulo: 80, opcion: 60, opciones: 20, historial: 20, tiradas: 10 } as const;
export const CLAVE = 'randomizer.decisiones.v1';

export interface Tirada {
  /** Marca de tiempo ISO. */
  fecha: string;
  opcion: string;
  metodo: Metodo;
}

export interface Decision {
  id: string;
  titulo: string;
  opciones: string[];
  metodo: Metodo;
  /** Tiradas por decisión (1 a 10); ausente en datos antiguos = 1. */
  tiradas?: number;
  /** Con 2 o más tiradas: una detrás de otra o todas a la vez; ausente = secuencial. */
  modo?: Modo;
  historial: Tirada[];
}

export type Datos = Pick<Decision, 'titulo' | 'opciones' | 'metodo' | 'tiradas' | 'modo'>;

export const modoDe = (d: { modo?: Modo }): Modo => d.modo ?? 'secuencial';
export const numTiradas = (d: { tiradas?: number }): number => d.tiradas ?? 1;

/** Normaliza el texto: recorta, descarta líneas vacías. */
export function limpiarOpciones(texto: string): string[] {
  return texto.split('\n').map((l) => l.trim()).filter(Boolean);
}

export type CampoForm = 'titulo' | 'opciones' | 'metodo' | 'tiradas' | 'modo';

/** Primer error de validación (en español) y el campo al que pertenece, o null si los datos son válidos. */
export function errorDe(d: Datos): { campo: CampoForm; mensaje: string } | null {
  const e = (campo: CampoForm, mensaje: string) => ({ campo, mensaje });
  if (!d.titulo.trim()) return e('titulo', t('decisiones.error.titulo-vacio'));
  if (d.titulo.trim().length > LIMITES.titulo) return e('titulo', t('decisiones.error.titulo-largo', { max: LIMITES.titulo }));
  if (d.opciones.length < 2) return e('opciones', t('decisiones.error.pocas-opciones'));
  if (d.opciones.length > LIMITES.opciones) return e('opciones', t('decisiones.error.muchas-opciones', { max: LIMITES.opciones }));
  if (d.opciones.some((o) => o.length > LIMITES.opcion)) return e('opciones', t('decisiones.error.opcion-larga', { max: LIMITES.opcion }));
  if (new Set(d.opciones.map((o) => o.toLowerCase())).size !== d.opciones.length) return e('opciones', t('decisiones.error.repetidas'));
  if (d.metodo === 'moneda' && d.opciones.length !== 2) return e('metodo', t('decisiones.error.moneda-dos'));
  if (!Number.isInteger(numTiradas(d)) || numTiradas(d) < 1 || numTiradas(d) > LIMITES.tiradas) return e('tiradas', t('decisiones.error.tiradas', { max: LIMITES.tiradas }));
  if (modoDe(d) !== 'secuencial' && modoDe(d) !== 'simultaneo') return e('modo', t('decisiones.error.modo'));
  return null;
}

/** Mensaje de error (en español) o null si los datos son válidos. */
export function validar(d: Datos): string | null {
  return errorDe(d)?.mensaje ?? null;
}

function exigir(d: Datos): void {
  const e = validar(d);
  if (e) throw new RangeError(e);
}

export function crear(lista: Decision[], d: Datos, id: string): Decision[] {
  exigir(d);
  return [...lista, { id, titulo: d.titulo.trim(), opciones: [...d.opciones], metodo: d.metodo, tiradas: numTiradas(d), modo: modoDe(d), historial: [] }];
}

/** Edita título, opciones o método; el historial se conserva. */
export function editar(lista: Decision[], id: string, d: Datos): Decision[] {
  exigir(d);
  if (!lista.some((x) => x.id === id)) throw new RangeError('La decisión no existe');
  return lista.map((x) => (x.id === id ? { ...x, titulo: d.titulo.trim(), opciones: [...d.opciones], metodo: d.metodo, tiradas: numTiradas(d), modo: modoDe(d) } : x));
}

export function borrar(lista: Decision[], id: string): Decision[] {
  return lista.filter((x) => x.id !== id);
}

/** Decide al azar: moneda (cara = 1.ª opción, cruz = 2.ª) o dado con una cara por opción. */
export function jugar(d: Decision, gen: Generador = generadorCripto): string {
  exigir(d);
  const i = d.metodo === 'moneda' ? (lanzar(gen) === 'cara' ? 0 : 1) : enteroEntre(0, d.opciones.length - 1, gen);
  return d.opciones[i];
}

/** Opciones con más resultados (en el orden de `opciones`); más de una = empate. Vacío si no hay resultados. */
export function lideres(opciones: string[], resultados: string[]): string[] {
  const cuenta = new Map<string, number>();
  for (const r of resultados) cuenta.set(r, (cuenta.get(r) ?? 0) + 1);
  const max = Math.max(0, ...cuenta.values());
  return max === 0 ? [] : opciones.filter((o) => cuenta.get(o) === max);
}

/** Texto del veredicto con 2 o más tiradas: la opción ganadora o «Empate: A y B». */
export function veredicto(opciones: string[], resultados: string[]): string {
  const l = lideres(opciones, resultados);
  if (l.length === 0) return '';
  return l.length === 1 ? t('decisiones.veredicto.gana', { opcion: l[0] }) : t('decisiones.veredicto.empate', { opciones: l.join(t('decisiones.veredicto.y')) });
}

/** Anota el resultado al principio del historial (máximo LIMITES.historial). */
export function registrar(lista: Decision[], id: string, opcion: string, ahora: Date = new Date()): Decision[] {
  return lista.map((x) =>
    x.id === id
      ? { ...x, historial: [{ fecha: ahora.toISOString(), opcion, metodo: x.metodo }, ...x.historial].slice(0, LIMITES.historial) }
      : x,
  );
}

type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

function esDecision(x: unknown): x is Decision {
  const d = x as Decision;
  return (
    !!d && typeof d.id === 'string' && typeof d.titulo === 'string' && Array.isArray(d.opciones) &&
    d.opciones.every((o) => typeof o === 'string') && (d.metodo === 'moneda' || d.metodo === 'dado') && Array.isArray(d.historial) &&
    (d.tiradas === undefined || (Number.isInteger(d.tiradas) && d.tiradas >= 1 && d.tiradas <= LIMITES.tiradas)) &&
    (d.modo === undefined || d.modo === 'secuencial' || d.modo === 'simultaneo')
  );
}

/** Lee las decisiones guardadas; ante datos ausentes o dañados devuelve []. */
export function cargar(almacen: Almacen | null): Decision[] {
  try {
    const bruto = almacen?.getItem(CLAVE);
    const datos: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(datos) ? datos.filter(esDecision) : [];
  } catch {
    return [];
  }
}

/** Guarda la lista; devuelve false si el almacenamiento no está disponible. */
export function guardar(almacen: Almacen | null, lista: Decision[]): boolean {
  try {
    almacen?.setItem(CLAVE, JSON.stringify(lista));
    return !!almacen;
  } catch {
    return false;
  }
}
