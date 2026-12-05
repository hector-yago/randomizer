import type { Randomizer } from '../../core/tipos';
import { pitar } from '../../core/efectos';
import { crearContador, lanzarVarias, MAX_MONEDAS, type Resultado } from './logica';

const DURACION_MS = 1000;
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

    const campoCantidad = document.createElement('label');
    campoCantidad.className = 'campo';
    const cantidad = document.createElement('input');
    cantidad.type = 'number';
    cantidad.inputMode = 'numeric';
    cantidad.min = '1';
    cantidad.max = String(MAX_MONEDAS);
    cantidad.step = '1';
    cantidad.value = '1';
    campoCantidad.append(`Monedas (1–${MAX_MONEDAS})`, cantidad);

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

    const opcion = document.createElement('label');
    opcion.className = 'opcion';
    const sonido = document.createElement('input');
    sonido.type = 'checkbox'; // desactivado por defecto
    opcion.append(sonido, ' Sonido');

    boton.addEventListener('click', () => {
      const n = Math.min(MAX_MONEDAS, Math.max(1, Math.trunc(Number(cantidad.value)) || 1));
      cantidad.value = String(n);
      const lados = lanzarVarias(n, contador);
      lado = lados[0];
      boton.disabled = true;
      resultado.textContent = '';
      // Vueltas completas + media más si sale cruz, un cuarto si cae de canto; siempre crece para animar.
      giros += 5;
      const extra = lado === 'cruz' ? 180 : lado === 'canto' ? 90 : 0;
      const grados = giros * 360 + extra;
      const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
      pieza.style.transition = reducir ? 'none' : `transform ${DURACION_MS}ms cubic-bezier(.2,.7,.2,1)`;
      pieza.style.transform = `rotateY(${grados}deg)`;
      setTimeout(
        () => {
          resultado.textContent = describir(lados);
          pintar();
          boton.disabled = false;
          navigator.vibrate?.(40);
          if (sonido.checked) pitar();
        },
        reducir ? 0 : DURACION_MS,
      );
    });

    el.append(escena, campoCantidad, boton, resultado, total, opcion);
  },
};
