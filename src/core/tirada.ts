import { avisar } from './aviso';
import { anotar, type Estado, type Registro } from './estado';
import { sumarTirada, type Hecho } from './progreso';
import { tienda } from './tienda';

/** Anota una tirada en el histórico, suma puntos y avisa de los logros nuevos. Devuelve false si no se pudo guardar. */
export function registrarTirada(registro: Omit<Registro, 'fecha'>, hecho: Hecho, extra?: (e: Estado) => Estado): boolean {
  let logros: string[] = [];
  const ok = tienda.cambiar((e) => {
    const r = sumarTirada(anotar(extra ? extra(e) : e, registro), hecho);
    logros = r.nuevos.map((l) => (l.desbloquea ? `${l.nombre}: desbloqueas ${l.desbloquea.nombre}` : l.nombre));
    return r.estado;
  });
  if (logros.length) avisar(`¡Logro desbloqueado! ${logros.join(' · ')}`);
  return ok;
}
