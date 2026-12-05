import { tienda } from '../core/tienda';
import { MAX_MONEDAS } from '../randomizers/moneda/logica';
import { LIMITES as LIM_DADO } from '../randomizers/dado/logica';
import { dado } from '../randomizers/dado';
import type { Ajustes } from '../core/estado';
import type { Suspense, Tema } from '../core/estado';
import { NOMBRE_SUSPENSE } from '../core/suspense';
import type { Randomizer } from '../core/tipos';

const NOMBRE_TEMA: Record<Tema, string> = { sistema: 'Sistema', claro: 'Claro', oscuro: 'Oscuro' };

function grupo<T extends string>(
  leyenda: string,
  nombre: string,
  opciones: Record<T, string>,
  actual: T,
  alCambiar: (v: T) => void,
): HTMLFieldSetElement {
  const f = document.createElement('fieldset');
  f.className = 'grupo';
  const l = document.createElement('legend');
  l.textContent = leyenda;
  f.append(l);
  for (const [valor, texto] of Object.entries(opciones) as Array<[T, string]>) {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'opcion';
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = nombre;
    r.value = valor;
    r.checked = valor === actual;
    r.addEventListener('change', () => r.checked && alCambiar(valor));
    etiqueta.append(r, ` ${texto}`);
    f.append(etiqueta);
  }
  return f;
}

function numero(texto: string, valor: number, min: number, max: number, alCambiar: (n: number) => void): HTMLLabelElement {
  const l = document.createElement('label');
  l.className = 'campo';
  const i = document.createElement('input');
  i.type = 'number';
  i.inputMode = 'numeric';
  i.min = String(min);
  i.max = String(max);
  i.step = '1';
  i.value = String(valor);
  i.addEventListener('change', () => {
    const n = Math.min(max, Math.max(min, Math.trunc(i.valueAsNumber) || min));
    i.value = String(n);
    alCambiar(n);
  });
  l.append(texto, i);
  return l;
}

function sonido(valor: boolean, alCambiar: (b: boolean) => void): HTMLLabelElement {
  const l = document.createElement('label');
  l.className = 'opcion';
  const c = document.createElement('input');
  c.type = 'checkbox';
  c.checked = valor;
  c.addEventListener('change', () => alCambiar(c.checked));
  l.append(c, ' Sonido');
  return l;
}

function seccion(titulo: string, ...hijos: HTMLElement[]): HTMLFieldSetElement {
  const f = document.createElement('fieldset');
  f.className = 'grupo';
  const l = document.createElement('legend');
  l.textContent = titulo;
  f.append(l, ...hijos);
  return f;
}

const cambiar = (parcial: Partial<Ajustes>): void => void tienda.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, ...parcial } }));

export const ajustes: Randomizer = {
  id: 'ajustes',
  nombre: 'Ajustes',
  icono: '⚙️',
  descripcion: 'Tema, suspense y configuración',
  montar(el) {
    el.classList.add('ajustes');
    const a = tienda.leer().ajustes;
    el.append(
      grupo<Tema>('Tema', 'tema', NOMBRE_TEMA, a.tema, (tema) => tienda.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, tema } }))),
      grupo<Suspense>('Suspense de las tiradas', 'suspense', NOMBRE_SUSPENSE, a.suspense, (suspense) =>
        tienda.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, suspense } })),
      ),
      seccion(
        'Moneda',
        numero(`Monedas (1–${MAX_MONEDAS})`, a.monedas, 1, MAX_MONEDAS, (monedas) => cambiar({ monedas })),
        sonido(a.sonidoMoneda, (sonidoMoneda) => cambiar({ sonidoMoneda })),
      ),
      seccion(
        'Dado',
        numero(`Dados (${LIM_DADO.dados.min}–${LIM_DADO.dados.max})`, a.dados, LIM_DADO.dados.min, LIM_DADO.dados.max, (dados) => cambiar({ dados })),
        numero(`Caras (${LIM_DADO.caras.min}–${LIM_DADO.caras.max})`, a.caras, LIM_DADO.caras.min, LIM_DADO.caras.max, (caras) => cambiar({ caras })),
        sonido(a.sonidoDado, (sonidoDado) => cambiar({ sonidoDado })),
      ),
    );
    // Provisional: el simulador pasa a su propia pantalla en una tarea posterior.
    const sim = document.createElement('section');
    sim.className = 'subpanel';
    const h = document.createElement('h3');
    h.textContent = 'Simulador';
    sim.append(h);
    dado.montar(sim);
    el.append(sim);
  },
};
