import { t } from '../i18n/t';
import { avisar } from './aviso';
import { anotar, type Estado, type Registro } from './estado';
import { almacen } from './almacen';
import { contarTirada, type Hecho } from '../juego/economia';
import { evaluar, textoRecompensa } from '../juego/logros';

/** Anota una tirada en el histórico, suma puntos y avisa de los logros nuevos. Devuelve false si no se pudo guardar. */
export function registrarTirada(registro: Omit<Registro, 'fecha'>, hecho: Hecho, extra?: (e: Estado) => Estado): boolean {
  let logros: string[] = [];
  const ok = almacen.cambiar((e) => {
    const r = evaluar(contarTirada(anotar(extra ? extra(e) : e, registro), hecho).estado);
    logros = r.nuevos.map((l) => [l.nombre, textoRecompensa(l)].filter(Boolean).join(': '));
    return r.estado;
  });
  if (logros.length) avisar(t('tirada.logro', { logros: logros.join(' · ') }));
  return ok;
}
