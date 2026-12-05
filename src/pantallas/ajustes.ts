import { tienda } from '../core/tienda';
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
    );
  },
};
