import type { Randomizer } from '../../core/tipos';
import { crearContador, lanzarContando, type Lado } from './logica';

const DURACION_MS = 1000;

function pitar(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.frequency.value = 660;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => void ctx.close();
  } catch {
    /* sin audio disponible */
  }
}

export const moneda: Randomizer = {
  id: 'moneda',
  nombre: 'Moneda',
  montar(el) {
    const contador = crearContador();
    let giros = 0;
    let lado: Lado = 'cara';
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
    const pintar = () => (total.textContent = `Caras: ${contador.cara} · Cruces: ${contador.cruz}`);
    pintar();

    const opcion = document.createElement('label');
    opcion.className = 'opcion';
    const sonido = document.createElement('input');
    sonido.type = 'checkbox'; // desactivado por defecto
    opcion.append(sonido, ' Sonido');

    boton.addEventListener('click', () => {
      lado = lanzarContando(contador);
      boton.disabled = true;
      resultado.textContent = '';
      // Vueltas completas + media más si sale cruz; siempre crece para animar.
      giros += 5;
      const grados = giros * 360 + (lado === 'cruz' ? 180 : 0);
      const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
      pieza.style.transition = reducir ? 'none' : `transform ${DURACION_MS}ms cubic-bezier(.2,.7,.2,1)`;
      pieza.style.transform = `rotateY(${grados}deg)`;
      setTimeout(
        () => {
          resultado.textContent = lado === 'cara' ? 'Cara' : 'Cruz';
          pintar();
          boton.disabled = false;
          navigator.vibrate?.(40);
          if (sonido.checked) pitar();
        },
        reducir ? 0 : DURACION_MS,
      );
    });

    el.append(escena, boton, resultado, total, opcion);
  },
};
