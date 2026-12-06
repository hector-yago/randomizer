import type { Tirable } from '../../core/tipos';
import { escenario } from '../../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../../core/rapida';
import { registrarTirada } from '../../core/tirada';
import { FUNCION_DADO } from '../../juego/catalogo-logros';
import { desbloqueada } from '../../juego/logros';

export const dado: Tirable = {
  id: 'dado',
  nombre: 'Dado',
  descripcion: 'Tirada rápida de dado (d6)',
  acceso: NOMBRE_TIPO_ACCESO.dado,
  montar(el) {
    escenario.mostrar('dado');
    el.append(escenario.el);
  },
  bloqueo: (p) => (desbloqueada(p, FUNCION_DADO) ? null : 'Dado bloqueado (haz 3 tiradas)'),
  sonido: (aj) => aj.sonidoDado,
  async tirar() {
    const t = tirarRapido('dado');
    const v = aVisual('dado', t.resultado) as number;
    await escenario.dado(v);
    registrarTirada(t, { metodo: 'dado', valor: v, caras: 6 });
    return `Dado: ${t.resultado}`;
  },
};
