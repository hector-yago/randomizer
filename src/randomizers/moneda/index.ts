import { t } from '../../i18n/t';
import type { Tirable } from '../../core/tipos';
import { escenario } from '../../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../../core/rapida';
import { registrarTirada } from '../../core/tirada';
import type { Lado } from './logica';

export const moneda: Tirable = {
  id: 'moneda',
  nombre: t('moneda.nombre'),
  descripcion: t('moneda.descripcion'),
  acceso: NOMBRE_TIPO_ACCESO.moneda,
  montar(el) {
    escenario.mostrar('moneda');
    el.append(escenario.el);
  },
  bloqueo: () => null,
  sonido: (aj) => aj.sonidoMoneda,
  async tirar() {
    const tirada = tirarRapido('moneda');
    const v = aVisual('moneda', tirada.resultado) as Lado | 'canto';
    await escenario.moneda(v);
    registrarTirada(tirada, { metodo: 'moneda', valor: v });
    return t('moneda.resultado', { resultado: tirada.resultado });
  },
};
