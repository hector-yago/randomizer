import es from './es.json';

const TEXTOS: Record<string, string> = es;

/** Sustituye `{nombre}` por params; falla si falta algún parámetro. */
export function rellenar(texto: string, params: Record<string, string | number> = {}): string {
  return texto.replace(/\{(\w+)\}/g, (_, nombre: string) => {
    const valor = params[nombre];
    if (valor === undefined) throw new Error(`Falta el parámetro «${nombre}» en «${texto}»`);
    return String(valor);
  });
}

/** Texto de la interfaz por clave `área.pantalla.elemento`; falla si falta la clave. */
export function t(clave: string, params: Record<string, string | number> = {}): string {
  const texto = TEXTOS[clave];
  if (texto === undefined) throw new Error(`Falta la clave i18n «${clave}»`);
  return rellenar(texto, params);
}
