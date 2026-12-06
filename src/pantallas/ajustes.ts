import { almacen } from '../core/almacen';
import { diaMadrid } from '../core/dia';
import { confirmar } from '../core/dialogo';
import { avisar } from '../core/aviso';
import { almacenLocal, restaurarRegistros, sanear, vaciarHistorial } from '../core/estado';
import { listarCopias, NOMBRE_MOTIVO } from '../core/copias';
import type { Tema } from '../core/estado';
import type { Randomizer } from '../core/tipos';
import { icono, type NombreIcono } from '../core/iconos';
import { exportar, importar, MAX_BYTES_IMPORTACION } from '../core/intercambio';
import { avisoExportacion, marcarExportacion } from '../core/recordatorio';
import { RETENCION, TEXTO_PRIVACIDAD } from '../core/privacidad';
import { alCambiarPersistencia, estadoPersistencia, TEXTO_PERSISTENCIA } from '../core/persistencia';

const NOMBRE_TEMA: Record<Tema, string> = { sistema: 'Auto', claro: 'Claro', oscuro: 'Oscuro' };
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
    vaciar.append(icono('trash', 16), ' Vaciar histórico');
    vaciar.addEventListener('click', () => {
      const borrados = almacen.leer().historial;
      almacen.cambiar(vaciarHistorial);
      avisar('Histórico vaciado', { etiqueta: 'Deshacer', alHacer: () => void almacen.cambiar((e) => restaurarRegistros(e, borrados)) });
    });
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
      enlace.download = `la-suerte-esta-echada-${diaMadrid()}.json`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      marcarExportacion();
      recordar.hidden = true;
      mensaje.textContent = 'Datos exportados.';
    });
    const recordar = document.createElement('p');
    recordar.className = 'contador';
    recordar.setAttribute('role', 'status');
    const textoRecordar = avisoExportacion();
    recordar.hidden = !textoRecordar;
    recordar.textContent = textoRecordar ?? '';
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
      if (f.size > MAX_BYTES_IMPORTACION) {
        mensaje.textContent = 'No se importó nada: El fichero es demasiado grande. Elige una copia exportada desde la app.';
        return;
      }
      const r = importar(await f.text());
      if (!r.ok) {
        mensaje.textContent = `No se importó nada: ${r.error}`;
        return;
      }
      if (!(await confirmar({ titulo: 'Importar datos', texto: 'Importar reemplaza todos tus datos actuales (ajustes, decisiones, histórico y puntos). Antes se guarda una copia automática que podrás restaurar.', aceptar: 'Importar' }))) return;
      mensaje.textContent = almacen.reemplazar(r.estado, 'importacion') ? 'Datos importados.' : 'Importados, pero no se pudieron guardar.';
      pintarCopias();
    });
    const copias = document.createElement('div');
    const pintarCopias = (): void => {
      const lista = listarCopias(almacenLocal());
      copias.replaceChildren();
      if (!lista.length) return;
      const sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Copia automática a restaurar');
      lista.forEach((c, i) => {
        const o = document.createElement('option');
        o.value = String(i);
        o.textContent = `${new Date(c.fecha).toLocaleString('es-ES')} (${NOMBRE_MOTIVO[c.motivo]})`;
        sel.append(o);
      });
      const rest = document.createElement('button');
      rest.type = 'button';
      rest.className = 'boton secundario';
      rest.textContent = 'Restaurar copia';
      rest.addEventListener('click', async () => {
        const c = lista[Number(sel.value)];
        if (!c) return;
        if (!(await confirmar({ titulo: 'Restaurar copia', texto: 'Se reemplazan tus datos actuales por los de la copia. Antes se guarda una copia del estado actual.', aceptar: 'Restaurar' }))) return;
        try {
          mensaje.textContent = almacen.reemplazar(sanear(JSON.parse(c.datos)), 'restauracion') ? 'Copia restaurada.' : 'Restaurada, pero no se pudo guardar.';
        } catch {
          mensaje.textContent = 'No se pudo restaurar: la copia está dañada.';
        }
        pintarCopias();
      });
      copias.append(sel, ' ', rest);
    };
    pintarCopias();
    const persistencia = document.createElement('p');
    persistencia.className = 'contador';
    persistencia.setAttribute('role', 'status');
    const pintarPersistencia = (): void => {
      persistencia.textContent = `Almacenamiento persistente: ${TEXTO_PERSISTENCIA[estadoPersistencia()]}`;
    };
    pintarPersistencia();
    alCambiarPersistencia(() => {
      if (persistencia.isConnected) pintarPersistencia();
    });
    const guardar = document.createElement('label');
    guardar.className = 'opcion';
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.checked = almacen.leer().ajustes.guardarHistorico;
    casilla.addEventListener('change', () => almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, guardarHistorico: casilla.checked } })));
    guardar.append(casilla, ' Guardar histórico de tiradas');
    const retencion = document.createElement('ul');
    retencion.className = 'contador';
    retencion.setAttribute('aria-label', 'Qué se guarda y cuánto tiempo');
    for (const t of RETENCION) retencion.append(Object.assign(document.createElement('li'), { textContent: t }));
    const local = document.createElement('p');
    local.className = 'contador';
    local.textContent = TEXTO_PRIVACIDAD;
    return [recordar, local, retencion, guardar, exportarBtn, importarBtn, fichero, mensaje, copias, persistencia, vaciar];
}

function seccion(titulo: string, hijos: HTMLElement[]): HTMLElement {
  const s = document.createElement('fieldset');
  s.className = 'grupo ajustes-seccion';
  const l = document.createElement('legend');
  l.textContent = titulo;
  s.append(l, ...hijos);
  return s;
}

/** Ajustes: Apariencia y Datos directamente, sin submenús. */
export const ajustes: Randomizer = {
  id: 'ajustes',
  nombre: 'Ajustes',
  icono: 'sliders',
  descripcion: 'Apariencia y datos',
  montar(el) {
    el.classList.add('ajustes');
    const version = document.createElement('p');
    version.className = 'contador version';
    version.textContent = `Versión ${__VERSION_APP__}`;
    el.append(...apariencia(), seccion('Datos', datos()), version);
  },
};
