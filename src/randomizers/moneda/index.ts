import type { Tirable } from '../../core/tipos';
import { escenario } from '../../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../../core/rapida';
import { registrarTirada } from '../../core/tirada';
import type { Lado } from './logica';

export const moneda: Tirable = {
  id: 'moneda',
  nombre: 'Moneda',
  descripcion: 'Tirada rápida de moneda',
  acceso: NOMBRE_TIPO_ACCESO.moneda,
  montar(el) {
    escenario.mostrar('moneda');
    el.append(escenario.el);
  },
  bloqueo: () => null,
  sonido: (aj) => aj.sonidoMoneda,
  async tirar() {
    const t = tirarRapido('moneda');
    const v = aVisual('moneda', t.resultado) as Lado | 'canto';
    await escenario.moneda(v);
    registrarTirada(t, { metodo: 'moneda', valor: v });
    return `Moneda: ${t.resultado}`;
  },
};
