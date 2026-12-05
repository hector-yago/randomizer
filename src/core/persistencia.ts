export type EstadoPersistencia = 'pendiente' | 'concedido' | 'denegado' | 'no-disponible';

type Gestor = Pick<StorageManager, 'persist' | 'persisted'>;

/** Pide almacenamiento persistente; sin API (o si falla) devuelve «no-disponible». */
export async function pedirPersistencia(gestor: Partial<Gestor> | undefined): Promise<EstadoPersistencia> {
  if (!gestor?.persist) return 'no-disponible';
  try {
    if (gestor.persisted && (await gestor.persisted())) return 'concedido';
    return (await gestor.persist()) ? 'concedido' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

export const TEXTO_PERSISTENCIA: Record<EstadoPersistencia, string> = {
  pendiente: 'Comprobando…',
  concedido: 'Concedido: el navegador no borrará tus datos por falta de espacio.',
  denegado: 'No concedido: el navegador podría borrar los datos si falta espacio. Instala la app en la pantalla de inicio para protegerlos.',
  'no-disponible': 'No disponible en este navegador.',
};

let actual: EstadoPersistencia = 'pendiente';
const oyentes: Array<(e: EstadoPersistencia) => void> = [];

export const estadoPersistencia = (): EstadoPersistencia => actual;
export const alCambiarPersistencia = (f: (e: EstadoPersistencia) => void): void => void oyentes.push(f);

/** Se llama una vez al arrancar. */
export async function iniciarPersistencia(): Promise<void> {
  actual = await pedirPersistencia(typeof navigator === 'undefined' ? undefined : navigator.storage);
  oyentes.forEach((o) => o(actual));
}
