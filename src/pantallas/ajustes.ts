import { almacen } from '../core/almacen';
import { vaciarHistorial } from '../core/estado';
import type { Tema } from '../core/estado';
import type { Randomizer } from '../core/tipos';
import { icono, type NombreIcono } from '../core/iconos';
import { exportar, importar } from '../core/intercambio';
import { alCambiarPersistencia, estadoPersistencia, TEXTO_PERSISTENCIA } from '../core/persistencia';

const NOMBRE_TEMA: Record<Tema, string> = { sistema: 'Sistema', claro: 'Claro', oscuro: 'Oscuro' };
const ICONO_TEMA: Record<Tema, NombreIcono> = { sistema: 'monitor', claro: 'sun', oscuro: 'moon' };

function grupo<T extends string>(
  leyenda: string,
  nombre: string,
  opciones: Record<T, string>,
  actual: T,
  alCambiar: (v: T) => void,
  iconos?: Record<T, NombreIcono>,
): HTMLFieldSetElement {
  const f = document.createElement('fieldset');
  f.className = 'grupo';
  const l = document.createElement('legend');
  l.textContent = leyenda;
  f.append(l);
  for (const [valor, texto] of Object.entries(opciones) as Array<[T, string]>) {
    const etiqueta = document.createElement('label');
    etiqueta.className = iconos ? 'opcion opcion-icono' : 'opcion';
    const r = document.createElement('input');
    r.type = 'radio';
    r.name = nombre;
    r.value = valor;
    r.checked = valor === actual;
    r.addEventListener('change', () => r.checked && alCambiar(valor));
    if (iconos) {
      etiqueta.title = texto;
      r.setAttribute('aria-label', texto);
      etiqueta.append(r, icono(iconos[valor]));
    } else etiqueta.append(r, ` ${texto}`);
    f.append(etiqueta);
  }
  return f;
}

function apariencia(): HTMLElement[] {
  const a = almacen.leer().ajustes;
  return [
      grupo<Tema>('Apariencia', 'tema', NOMBRE_TEMA, a.tema, (tema) => almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, tema } })), ICONO_TEMA),
  ];
}

function datos(): HTMLElement[] {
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
    exportarBtn.append(icono('download'));
    exportarBtn.title = 'Exportar datos (JSON)';
    exportarBtn.setAttribute('aria-label', 'Exportar datos (JSON)');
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
    importarBtn.append(icono('upload'));
    importarBtn.title = 'Importar datos (JSON)';
    importarBtn.setAttribute('aria-label', 'Importar datos (JSON)');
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
    return [exportarBtn, importarBtn, fichero, mensaje, persistencia, vaciar];
}

function seccion(titulo: string, hijos: HTMLElement[]): HTMLElement {
  const s = document.createElement('section');
  s.className = 'ajustes-seccion';
  const h = document.createElement('h3');
  h.textContent = titulo;
  const c = document.createElement('div');
  c.className = 'ajustes';
  c.append(...hijos);
  s.append(h, c);
  return s;
}

/** Ajustes: Apariencia y Datos directamente, sin submenús. */
export const ajustes: Randomizer = {
  id: 'ajustes',
  nombre: 'Ajustes',
  icono: '⚙️',
  descripcion: 'Apariencia y datos',
  montar(el) {
    el.classList.add('ajustes');
    const version = document.createElement('p');
    version.className = 'contador version';
    version.textContent = `Versión ${__VERSION_APP__}`;
    el.append(...apariencia(), seccion('Datos', datos()), version);
  },
};
