import { almacen } from '../core/almacen';
import { diaMadrid } from '../core/dia';
import { confirmar } from '../core/dialogo';
import { avisar } from '../core/aviso';
import { almacenLocal, restaurarRegistros, sanear, vaciarHistorial } from '../core/estado';
import { listarCopias } from '../core/copias';
import { t } from '../i18n/t';
import type { Tema } from '../core/estado';
import type { Randomizer } from '../core/tipos';
import { icono, type NombreIcono } from '../core/iconos';
import { exportar, importar, MAX_BYTES_IMPORTACION } from '../core/intercambio';
import { avisoExportacion, marcarExportacion } from '../core/recordatorio';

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
    exportarBtn.append(icono('download', 16), ` ${t('ajustes.datos.exportar')}`);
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
    importarBtn.append(icono('upload', 16), ` ${t('ajustes.datos.importar')}`);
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
    copias.className = 'contenidos';
    const pintarCopias = (): void => {
      const lista = listarCopias(almacenLocal());
      copias.replaceChildren();
      const c = lista[0];
      if (!c) return;
      const rest = document.createElement('button');
      rest.type = 'button';
      rest.className = 'boton secundario';
      rest.append(icono('refresh', 16), ` ${t('ajustes.copias.restaurar')}`);
      rest.title = t('ajustes.copias.restaurar');
      rest.setAttribute('aria-label', t('ajustes.copias.restaurar'));
      rest.addEventListener('click', async () => {
        if (!(await confirmar({ titulo: t('ajustes.copias.titulo'), texto: t('ajustes.copias.texto'), aceptar: t('ajustes.copias.aceptar') }))) return;
        try {
          mensaje.textContent = almacen.reemplazar(sanear(JSON.parse(c.datos)), 'restauracion') ? t('ajustes.copias.restaurada') : t('ajustes.copias.restaurada-sin-guardar');
        } catch {
          mensaje.textContent = t('ajustes.copias.danada');
        }
        pintarCopias();
      });
      copias.append(rest);
    };
    pintarCopias();
    const guardar = document.createElement('label');
    guardar.className = 'opcion';
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.checked = almacen.leer().ajustes.guardarHistorico;
    casilla.addEventListener('change', () => almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, guardarHistorico: casilla.checked } })));
    guardar.append(casilla, ` ${t('ajustes.datos.guardar-historico')}`);
    const acciones = document.createElement('div');
    acciones.className = 'acciones-datos';
    acciones.append(exportarBtn, importarBtn, copias, vaciar);
    return [recordar, guardar, acciones, fichero, mensaje];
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
