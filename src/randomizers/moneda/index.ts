import type { Randomizer } from '../../core/tipos';
import { duracionActual, pitar } from '../../core/efectos';
import { tienda } from '../../core/tienda';
import { crearContador, lanzarVarias, type Resultado } from './logica';

const NOMBRE: Record<Resultado, string> = { cara: 'Cara', cruz: 'Cruz', canto: '¡De canto!' };

/** Una moneda: su resultado; varias: lista en orden y recuento. */
function describir(lados: Resultado[]): string {
  if (lados.length === 1) return NOMBRE[lados[0]];
  const n = (r: Resultado) => lados.filter((x) => x === r).length;
  const partes = [`${n('cara')} caras`, `${n('cruz')} cruces`];
  if (n('canto')) partes.push(`${n('canto')} de canto`);
  return `${lados.map((r) => NOMBRE[r]).join(', ')} (${partes.join(' · ')})`;
}

export const moneda: Randomizer = {
  id: 'moneda',
  nombre: 'Moneda',
  icono: '🪙',
  descripcion: 'Cara o cruz',
  montar(el) {
    const contador = crearContador();
    let giros = 0;
    let lado: Resultado = 'cara';
    el.classList.add('moneda');

    const escena = document.createElement('div');
    escena.className = 'escena';
    const pieza = document.createElement('div');
    pieza.className = 'pieza';
    pieza.innerHTML = '<div class="cara-moneda" aria-hidden="true">●</div><div class="cara-moneda cruz" aria-hidden="true">✚</div>';
    escena.append(pieza);

    const boton = document.createElement('button');
    boton.className = 'boton';
    boton.textContent = 'Lanzar moneda';

    const resultado = document.createElement('p');
    resultado.className = 'resultado';
    resultado.setAttribute('role', 'status');
    resultado.setAttribute('aria-live', 'polite');

    const total = document.createElement('p');
    total.className = 'contador';
    const pintar = () =>
      (total.textContent =
        `Caras: ${contador.cara} · Cruces: ${contador.cruz}` + (contador.canto ? ` · Cantos: ${contador.canto}` : ''));
    pintar();

    boton.addEventListener('click', () => {
      const { monedas: n, sonidoMoneda } = tienda.leer().ajustes;
      const lados = lanzarVarias(n, contador);
      lado = lados[0];
      boton.disabled = true;
      resultado.textContent = '';
      // Vueltas completas + media más si sale cruz, un cuarto si cae de canto; siempre crece para animar.
      giros += 5;
      const extra = lado === 'cruz' ? 180 : lado === 'canto' ? 90 : 0;
      const grados = giros * 360 + extra;
      const ms = duracionActual();
      pieza.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.7,.2,1)` : 'none';
      pieza.style.transform = `rotateY(${grados}deg)`;
      setTimeout(
        () => {
          resultado.textContent = describir(lados);
          pintar();
          boton.disabled = false;
          navigator.vibrate?.(40);
          if (sonidoMoneda) pitar();
        },
        ms,
      );
    });

    el.append(escena, boton, resultado, total);
  },
};
