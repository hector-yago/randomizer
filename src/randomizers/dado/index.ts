import { t } from '../../i18n/t';
import type { Tirable } from '../../core/tipos';
import { escenario } from '../../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../../core/rapida';
import { registrarTirada } from '../../core/tirada';
import { FUNCION_DADO } from '../../juego/catalogo-logros';
import { desbloqueada } from '../../juego/logros';

export const dado: Tirable = {
  id: 'dado',
  nombre: t('dado.nombre'),
  descripcion: t('dado.descripcion'),
  acceso: NOMBRE_TIPO_ACCESO.dado,
  montar(el) {
    escenario.mostrar('dado');
    el.append(escenario.el);
  },
  bloqueo: (p) => (desbloqueada(p, FUNCION_DADO) ? null : t('dado.bloqueado')),
  sonido: (aj) => aj.sonidoDado,
  async tirar() {
    const tirada = tirarRapido('dado');
    const v = aVisual('dado', tirada.resultado) as number;
    await escenario.dado(v);
    registrarTirada(tirada, { metodo: 'dado', valor: v, caras: 6 });
    return t('dado.resultado', { resultado: tirada.resultado });
  },
};
