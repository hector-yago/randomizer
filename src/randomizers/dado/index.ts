import { pitar, reducirMovimiento } from '../../core/efectos';
import type { Randomizer } from '../../core/tipos';
import { DEFECTO, LIMITES, tirarDados, validar } from './logica';

const ATAJOS = [4, 6, 8, 10, 12, 20, 100];

function campo(etiqueta: string, valor: number, min: number, max: number): { fila: HTMLLabelElement; input: HTMLInputElement } {
  const fila = document.createElement('label');
  fila.className = 'campo';
  const input = document.createElement('input');
  input.type = 'number';
  input.inputMode = 'numeric';
  input.min = String(min);
  input.max = String(max);
  input.step = '1';
  input.value = String(valor);
  fila.append(etiqueta, input);
  return { fila, input };
}

export const dado: Randomizer = {
  id: 'dado',
  nombre: 'Dados',
  montar(el) {
    el.classList.add('dado');

    const form = document.createElement('div');
    form.className = 'formulario';
    const nDados = campo('Dados', DEFECTO.dados, LIMITES.dados.min, LIMITES.dados.max);
    const nCaras = campo('Caras', DEFECTO.caras, LIMITES.caras.min, LIMITES.caras.max);
    form.append(nDados.fila, nCaras.fila);

    const atajos = document.createElement('div');
    atajos.className = 'atajos';
    atajos.setAttribute('role', 'group');
    atajos.setAttribute('aria-label', 'Atajos de caras');
    for (const c of ATAJOS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'atajo';
      b.textContent = `d${c}`;
      b.addEventListener('click', () => {
        nCaras.input.value = String(c);
      });
      atajos.append(b);
    }

    const boton = document.createElement('button');
    boton.className = 'boton';
    boton.textContent = 'Tirar dados';

    const error = document.createElement('p');
    error.className = 'error';
    error.setAttribute('role', 'alert');

    const piezas = document.createElement('div');
    piezas.className = 'dados';
    piezas.setAttribute('role', 'status');
    piezas.setAttribute('aria-live', 'polite');

    const total = document.createElement('p');
    total.className = 'resultado';

    const opcion = document.createElement('label');
    opcion.className = 'opcion';
    const sonido = document.createElement('input');
    sonido.type = 'checkbox'; // desactivado por defecto
    opcion.append(sonido, ' Sonido');

    boton.addEventListener('click', () => {
      const dados = nDados.input.valueAsNumber;
      const caras = nCaras.input.valueAsNumber;
      const msg = validar({ dados, caras });
      error.textContent = msg ?? '';
      if (msg) return;
      const { valores, total: suma } = tirarDados({ dados, caras });
      piezas.replaceChildren(
        ...valores.map((v) => {
          const d = document.createElement('span');
          d.className = 'pieza-dado';
          d.textContent = String(v);
          d.setAttribute('aria-label', `Dado: ${v}`);
          return d;
        }),
      );
      total.textContent = dados > 1 ? `Total: ${suma}` : '';
      if (!reducirMovimiento()) {
        piezas.classList.remove('sacude');
        void piezas.offsetWidth; // reinicia la animación
        piezas.classList.add('sacude');
      }
      navigator.vibrate?.(40);
      if (sonido.checked) pitar();
    });

    el.append(form, atajos, boton, error, piezas, total, opcion);
  },
};
