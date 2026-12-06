import { almacen } from '../core/almacen';
import { diaMadrid } from '../core/dia';
import { confirmar } from '../core/dialogo';
import { avisar } from '../core/aviso';
import { almacenLocal, restaurarRegistros, sanear, vaciarHistorial } from '../core/estado';
import { listarCopias, NOMBRE_MOTIVO } from '../core/copias';
import { t } from '../i18n/t';
import type { Tema } from '../core/estado';
import type { Randomizer } from '../core/tipos';
import { icono, type NombreIcono } from '../core/iconos';
import { exportar, importar, MAX_BYTES_IMPORTACION } from '../core/intercambio';
import { avisoExportacion, marcarExportacion } from '../core/recordatorio';
import { RETENCION, TEXTO_PRIVACIDAD } from '../core/privacidad';
import { alCambiarPersistencia, estadoPersistencia, TEXTO_PERSISTENCIA } from '../core/persistencia';

const NOMBRE_TEMA = (): Record<Tema, string> => ({ sistema: t('ajustes.tema.auto'), claro: t('ajustes.tema.claro'), oscuro: t('ajustes.tema.oscuro') });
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
      grupo<Tema>(t('ajustes.apariencia.titulo'), 'tema', NOMBRE_TEMA(), a.tema, (tema) => almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, tema } })), ICONO_TEMA),
  ];
}

function datos(): HTMLElement[] {
    const vaciar = document.createElement('button');
    vaciar.type = 'button';
    vaciar.className = 'boton peligro';
    vaciar.append(icono('trash', 16), ` ${t('ajustes.datos.vaciar')}`);
    vaciar.addEventListener('click', () => {
      const borrados = almacen.leer().historial;
      almacen.cambiar(vaciarHistorial);
      avisar(t('ajustes.datos.vaciado'), { etiqueta: t('comun.deshacer'), alHacer: () => void almacen.cambiar((e) => restaurarRegistros(e, borrados)) });
    });
    const exportarBtn = document.createElement('button');
    exportarBtn.type = 'button';
    exportarBtn.className = 'boton secundario';
    exportarBtn.append(icono('download'));
    exportarBtn.title = t('ajustes.datos.exportar');
    exportarBtn.setAttribute('aria-label', t('ajustes.datos.exportar'));
    exportarBtn.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([exportar(almacen.leer())], { type: 'application/json' }));
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `la-suerte-esta-echada-${diaMadrid()}.json`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      marcarExportacion();
      recordar.hidden = true;
      mensaje.textContent = t('ajustes.datos.exportados');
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
    importarBtn.title = t('ajustes.datos.importar');
    importarBtn.setAttribute('aria-label', t('ajustes.datos.importar'));
    importarBtn.addEventListener('click', () => fichero.click());
    const mensaje = document.createElement('p');
    mensaje.className = 'contador';
    mensaje.setAttribute('role', 'status');
    fichero.addEventListener('change', async () => {
      const f = fichero.files?.[0];
      fichero.value = '';
      if (!f) return;
      if (f.size > MAX_BYTES_IMPORTACION) {
        mensaje.textContent = t('ajustes.datos.fichero-grande');
        return;
      }
      const r = importar(await f.text());
      if (!r.ok) {
        mensaje.textContent = t('ajustes.datos.importacion-fallida', { error: r.error });
        return;
      }
      if (!(await confirmar({ titulo: t('ajustes.importar.titulo'), texto: t('ajustes.importar.texto'), aceptar: t('ajustes.importar.aceptar') }))) return;
      mensaje.textContent = almacen.reemplazar(r.estado, 'importacion') ? t('ajustes.datos.importados') : t('ajustes.datos.importados-sin-guardar');
      pintarCopias();
    });
    const copias = document.createElement('div');
    const pintarCopias = (): void => {
      const lista = listarCopias(almacenLocal());
      copias.replaceChildren();
      if (!lista.length) return;
      const sel = document.createElement('select');
      sel.setAttribute('aria-label', t('ajustes.copias.selector'));
      lista.forEach((c, i) => {
        const o = document.createElement('option');
        o.value = String(i);
        o.textContent = `${new Date(c.fecha).toLocaleString('es-ES')} (${NOMBRE_MOTIVO[c.motivo]})`;
        sel.append(o);
      });
      const rest = document.createElement('button');
      rest.type = 'button';
      rest.className = 'boton secundario';
      rest.textContent = t('ajustes.copias.restaurar');
      rest.addEventListener('click', async () => {
        const c = lista[Number(sel.value)];
        if (!c) return;
        if (!(await confirmar({ titulo: t('ajustes.copias.titulo'), texto: t('ajustes.copias.texto'), aceptar: t('ajustes.copias.aceptar') }))) return;
        try {
          mensaje.textContent = almacen.reemplazar(sanear(JSON.parse(c.datos)), 'restauracion') ? t('ajustes.copias.restaurada') : t('ajustes.copias.restaurada-sin-guardar');
        } catch {
          mensaje.textContent = t('ajustes.copias.danada');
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
      persistencia.textContent = t('ajustes.persistencia.estado', { estado: TEXTO_PERSISTENCIA[estadoPersistencia()] });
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
    guardar.append(casilla, ` ${t('ajustes.datos.guardar-historico')}`);
    const retencion = document.createElement('ul');
    retencion.className = 'contador';
    retencion.setAttribute('aria-label', t('ajustes.privacidad.retencion'));
    for (const linea of RETENCION) retencion.append(Object.assign(document.createElement('li'), { textContent: linea }));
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
  nombre: t('ajustes.nombre'),
  icono: 'sliders',
  descripcion: t('ajustes.descripcion'),
  montar(el) {
    el.classList.add('ajustes');
    const version = document.createElement('p');
    version.className = 'contador version';
    version.textContent = t('ajustes.version', { version: __VERSION_APP__ });
    el.append(...apariencia(), seccion(t('ajustes.datos.titulo'), datos()), version);
  },
};
