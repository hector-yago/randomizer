import { almacen } from '../core/almacen';
import { MAX_MONEDAS } from '../randomizers/moneda/logica';
import { LIMITES as LIM_DADO } from '../randomizers/dado/logica';
import { vaciarHistorial, type Ajustes } from '../core/estado';
import type { Suspense, Tema } from '../core/estado';
import { NOMBRE_SUSPENSE } from '../core/suspense';
import type { Randomizer } from '../core/tipos';
import { exportar, importar } from '../core/intercambio';
import { alCambiarPersistencia, estadoPersistencia, TEXTO_PERSISTENCIA } from '../core/persistencia';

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

const cambiar = (parcial: Partial<Ajustes>): void => void almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, ...parcial } }));

function enlace(href: string, texto: string, clase = 'boton secundario'): HTMLAnchorElement {
  const a = document.createElement('a');
  a.className = clase;
  a.href = href;
  a.textContent = texto;
  return a;
}

/** Ajustes: lista de secciones; cada una abre su subpantalla. */
export const ajustes: Randomizer = {
  id: 'ajustes',
  nombre: 'Ajustes',
  icono: '⚙️',
  descripcion: 'Tema, suspense y configuración',
  montar(el) {
    el.classList.add('ajustes');
    const ul = document.createElement('ul');
    ul.className = 'lista secciones';
    for (const [id, texto] of [
      ['ajustes-apariencia', 'Apariencia'],
      ['ajustes-tiradas', 'Moneda y dado'],
      ['ajustes-datos', 'Datos'],
    ]) {
      const li = document.createElement('li');
      li.append(enlace(`#${id}`, `${texto}  ›`, 'fila-seccion'));
      ul.append(li);
    }
    const version = document.createElement('p');
    version.className = 'contador version';
    version.textContent = `Versión ${__VERSION_APP__}`;
    el.append(ul, version);
  },
};

export const ajustesApariencia: Randomizer = {
  id: 'ajustes-apariencia',
  nombre: 'Apariencia',
  montar(el) {
    el.classList.add('ajustes');
    const a = almacen.leer().ajustes;
    el.append(
      grupo<Tema>('Tema', 'tema', NOMBRE_TEMA, a.tema, (tema) => almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, tema } }))),
      grupo<Suspense>('Suspense de las tiradas', 'suspense', NOMBRE_SUSPENSE, a.suspense, (suspense) =>
        almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, suspense } })),
      ),
    );
  },
};

export const ajustesTiradas: Randomizer = {
  id: 'ajustes-tiradas',
  nombre: 'Moneda y dado',
  montar(el) {
    el.classList.add('ajustes');
    const a = almacen.leer().ajustes;
    el.append(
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
  },
};

export const ajustesDatos: Randomizer = {
  id: 'ajustes-datos',
  nombre: 'Datos',
  montar(el) {
    el.classList.add('ajustes');
    const vaciar = document.createElement('button');
    vaciar.type = 'button';
    vaciar.className = 'boton peligro';
    vaciar.textContent = 'Vaciar histórico';
    vaciar.addEventListener('click', () => {
      if (!confirm('¿Vaciar todo el histórico? Esta acción no se puede deshacer.')) return;
      almacen.cambiar(vaciarHistorial);
    });
    const persistencia = document.createElement('p');
    persistencia.className = 'contador';
    persistencia.setAttribute('role', 'status');
    const pintarPersistencia = (): void => {
      persistencia.textContent = `Almacenamiento persistente: ${TEXTO_PERSISTENCIA[estadoPersistencia()]}`;
    };
    alCambiarPersistencia(pintarPersistencia);
    pintarPersistencia();
    const exportarBtn = document.createElement('button');
    exportarBtn.type = 'button';
    exportarBtn.className = 'boton secundario';
    exportarBtn.textContent = 'Exportar datos (JSON)';
    exportarBtn.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([exportar(almacen.leer())], { type: 'application/json' }));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `a-suertes-${new Date().toISOString().slice(0, 10)}.json`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      mensaje.textContent = 'Datos exportados.';
    });
    const fichero = document.createElement('input');
    fichero.type = 'file';
    fichero.accept = 'application/json,.json';
    fichero.hidden = true;
    const importarBtn = document.createElement('button');
    importarBtn.type = 'button';
    importarBtn.className = 'boton secundario';
    importarBtn.textContent = 'Importar datos (JSON)';
    importarBtn.addEventListener('click', () => fichero.click());
    const mensaje = document.createElement('p');
    mensaje.className = 'contador';
    mensaje.setAttribute('role', 'status');
    fichero.addEventListener('change', async () => {
      const f = fichero.files?.[0];
      fichero.value = '';
      if (!f) return;
      const r = importar(await f.text());
      if (!r.ok) {
        mensaje.textContent = `No se importó nada: ${r.error}`;
        return;
      }
      if (!confirm('Importar reemplaza todos tus datos actuales (ajustes, decisiones, histórico y puntos). ¿Continuar?')) return;
      mensaje.textContent = almacen.cambiar(() => r.estado) ? 'Datos importados.' : 'Importados, pero no se pudieron guardar.';
    });
    el.append(exportarBtn, importarBtn, fichero, mensaje, persistencia, vaciar);
  },
};

/** Subpantallas de Ajustes. */
export const pantallasAjustes: Randomizer[] = [ajustesApariencia, ajustesTiradas, ajustesDatos];
