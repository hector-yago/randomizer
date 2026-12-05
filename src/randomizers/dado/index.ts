import { esperarSuspense, pitar, reducirMovimiento } from '../../core/efectos';
import type { Randomizer } from '../../core/tipos';
import { media } from '../../core/estadistica';
import { avanzar, crearSimulacion, DEFECTO, LIMITES, TIRADAS_POR_BLOQUE, tirarDados, validar, type Simulacion } from './logica';

const MAX_BARRAS = 100;
const PRESUPUESTO_MS = 12;
const nf = new Intl.NumberFormat('es-ES');
const nf2 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const ceder = () => new Promise<void>((r) => setTimeout(r, 0));

/** Histograma de barras SVG; agrupa en un máximo de MAX_BARRAS tramos. desde = valor de la primera barra. */
function histograma(conteos: Float64Array, desde: number, titulo: string): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const grupo = Math.ceil(conteos.length / MAX_BARRAS);
  const n = Math.ceil(conteos.length / grupo);
  const barras = new Array<number>(n).fill(0);
  conteos.forEach((c, i) => (barras[Math.floor(i / grupo)] += c));
  const tope = Math.max(...barras, 1);
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${n * 10} 100`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'histograma');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', titulo);
  barras.forEach((c, i) => {
    const h = (c / tope) * 100;
    const r = document.createElementNS(ns, 'rect');
    r.setAttribute('x', String(i * 10 + 1));
    r.setAttribute('y', String(100 - h));
    r.setAttribute('width', '8');
    r.setAttribute('height', String(h));
    const a = desde + i * grupo;
    const t = document.createElementNS(ns, 'title');
    t.textContent = `${grupo > 1 ? `${a}–${Math.min(a + grupo - 1, desde + conteos.length - 1)}` : a}: ${nf.format(c)}`;
    r.append(t);
    svg.append(r);
  });
  return svg;
}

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
  icono: '🎲',
  descripcion: 'Uno o varios dados, con tiradas masivas',
  montar(el) {
    el.classList.add('dado');

    const form = document.createElement('div');
    form.className = 'formulario';
    const nDados = campo('Dados', DEFECTO.dados, LIMITES.dados.min, LIMITES.dados.max);
    const nCaras = campo('Caras', DEFECTO.caras, LIMITES.caras.min, LIMITES.caras.max);
    const nTiradas = campo('Tiradas', DEFECTO.tiradas, LIMITES.tiradas.min, LIMITES.tiradas.max);
    nTiradas.input.className = 'ancho';
    form.append(nDados.fila, nCaras.fila, nTiradas.fila);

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

    const progresoBox = document.createElement('div');
    progresoBox.className = 'progreso';
    progresoBox.hidden = true;
    const barra = document.createElement('progress');
    barra.max = 100;
    barra.setAttribute('aria-label', 'Progreso de las tiradas');
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'atajo';
    cancelar.textContent = 'Cancelar';
    progresoBox.append(barra, cancelar);

    const resumen = document.createElement('div');
    resumen.className = 'resumen';
    resumen.setAttribute('role', 'status');
    resumen.setAttribute('aria-live', 'polite');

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

    let cancelado = false;
    cancelar.addEventListener('click', () => {
      cancelado = true;
    });

    async function masivo(dados: number, caras: number, tiradas: number): Promise<void> {
      const sim = crearSimulacion({ dados, caras, tiradas });
      cancelado = false;
      boton.disabled = true;
      progresoBox.hidden = false;
      barra.value = 0;
      piezas.replaceChildren();
      total.textContent = '';
      resumen.replaceChildren();
      try {
        while (sim.tiradas < tiradas && !cancelado) {
          const t0 = performance.now();
          do {
            avanzar(sim, dados, Math.min(TIRADAS_POR_BLOQUE, tiradas - sim.tiradas));
          } while (sim.tiradas < tiradas && performance.now() - t0 < PRESUPUESTO_MS);
          barra.value = (sim.tiradas / tiradas) * 100;
          await ceder();
        }
      } finally {
        boton.disabled = false;
        progresoBox.hidden = true;
      }
      mostrar(sim, dados, caras, cancelado);
    }

    function mostrar(sim: Simulacion, dados: number, caras: number, parcial: boolean): void {
      const s = sim.sumas;
      if (s.total === 0) {
        resumen.textContent = 'Cancelado antes de completar ninguna tirada.';
        return;
      }
      const lineas = [
        `Tiradas: ${nf.format(sim.tiradas)}${parcial ? ' (cancelado)' : ''}`,
        `Total de las sumas: ${nf.format(s.suma + s.total * (dados - 1))}`,
        `Media: ${nf2.format(media(s) + dados - 1)} · Mín: ${nf.format(s.min + dados - 1)} · Máx: ${nf.format(s.max + dados - 1)}`,
      ];
      const ul = document.createElement('p');
      ul.className = 'contador';
      ul.textContent = lineas.join('\n');
      const unDado = dados === 1;
      resumen.replaceChildren(
        ul,
        histograma(unDado ? sim.porCara.conteos : s.conteos, unDado ? 1 : dados, unDado ? `Frecuencia de cada cara (1–${caras})` : `Frecuencia de cada suma (${dados}–${dados * caras})`),
      );
    }

    boton.addEventListener('click', async () => {
      const dados = nDados.input.valueAsNumber;
      const caras = nCaras.input.valueAsNumber;
      const tiradas = nTiradas.input.valueAsNumber;
      const msg = validar({ dados, caras, tiradas });
      error.textContent = msg ?? '';
      if (msg) return;
      resumen.replaceChildren();
      if (tiradas > 1) {
        void masivo(dados, caras, tiradas);
        return;
      }
      const { valores, total: suma } = tirarDados({ dados, caras });
      boton.disabled = true;
      piezas.replaceChildren();
      total.textContent = '';
      if (!reducirMovimiento()) {
        piezas.classList.remove('sacude');
        void piezas.offsetWidth; // reinicia la animación
        piezas.classList.add('sacude');
      }
      await esperarSuspense();
      piezas.classList.remove('sacude');
      boton.disabled = false;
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
      navigator.vibrate?.(40);
      if (sonido.checked) pitar();
    });

    el.append(form, atajos, boton, progresoBox, error, piezas, total, resumen, opcion);
  },
};
