import { agruparPorDecision, borrarGrupo, filtrarGrupos, UMBRAL_BUSQUEDA, restaurarRegistros, type Grupo, type Registro } from '../core/estado';
import { avisar } from '../core/aviso';
import { icono } from '../core/iconos';
import { almacen } from '../core/almacen';
import { t } from '../i18n/t';
import type { Randomizer } from '../core/tipos';

const TAMANOS = [10, 20, 50];
const POR_DEFECTO = 10;

/** Solo decisiones (origen no nulo), no tiradas rápidas; los intentos de la misma decisión se suman. */
const deDecisiones = (): Grupo[] => agruparPorDecision(almacen.leer().historial.filter((r) => r.origen !== null));

/** «Cara ×4 · Cruz ×1»: cuántas veces salió cada resultado, en orden de aparición. */
function resumen(registros: Registro[]): string {
  const cuenta = new Map<string, number>();
  for (const r of [...registros].reverse()) cuenta.set(r.resultado, (cuenta.get(r.resultado) ?? 0) + 1);
  return [...cuenta].map(([res, n]) => (registros.length > 1 ? t('historico.resumen.veces', { resultado: res, n }) : res)).join(' · ');
}

function fila(g: Grupo): HTMLLIElement {
  const r = g.registros[0];
  const li = document.createElement('li');
  li.className = 'fila-historico';
  const titulo = document.createElement('strong');
  titulo.textContent = r.origen;
  const res = document.createElement('span');
  res.textContent = resumen(g.registros);
  const texto = document.createElement('div');
  texto.className = 'texto-historico';
  texto.append(titulo, res);
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'icono-boton peligro';
  borrar.title = t('historico.fila.eliminar');
  borrar.setAttribute('aria-label', t('historico.fila.eliminar-detalle', { decision: r.origen ?? '', resultado: res.textContent ?? '' }));
  borrar.append(icono('trash', 16));
  borrar.addEventListener('click', () => {
    almacen.cambiar((e) => borrarGrupo(e, g));
    avisar(t('historico.fila.eliminada', { decision: r.origen ?? '' }), { etiqueta: t('comun.deshacer'), alHacer: () => void almacen.cambiar((e) => restaurarRegistros(e, g.registros)) });
  });
  li.append(texto, borrar);
  return li;
}

function lista(etiqueta: string): HTMLUListElement {
  const ul = document.createElement('ul');
  ul.className = 'lista lista-historico';
  ul.setAttribute('aria-label', etiqueta);
  return ul;
}

function vacio(texto: string, crear = false): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'vacio';
  const ic = icono('list');
  ic.setAttribute('aria-hidden', 'true');
  const frase = document.createElement('span');
  frase.textContent = texto;
  li.append(ic, frase);
  if (crear) {
    const a = document.createElement('a');
    a.href = '#decisiones';
    a.className = 'boton';
    a.textContent = t('historico.vacio.crear');
    li.append(a);
  }
  return li;
}

export const historico: Randomizer = {
  id: 'historico',
  nombre: t('historico.nombre'),
  icono: 'clock',
  descripcion: t('historico.descripcion'),
  montar(el) {
    el.classList.add('historico');

    const ul = lista(t('historico.lista'));
    let tamano = POR_DEFECTO;
    let pagina = 1;
    let consulta = '';
    const campo = document.createElement('label');
    campo.className = 'campo ancho-texto';
    campo.textContent = t('historico.buscar');
    const caja = document.createElement('input');
    caja.type = 'search';
    caja.autocomplete = 'off';
    caja.addEventListener('input', () => {
      consulta = caja.value;
      pagina = 1;
      pintar();
    });
    campo.append(caja);
    const limpiar = document.createElement('button');
    limpiar.type = 'button';
    limpiar.className = 'boton secundario';
    limpiar.textContent = t('historico.limpiar');
    limpiar.addEventListener('click', () => {
      caja.value = '';
      consulta = '';
      pagina = 1;
      pintar();
      caja.focus();
    });
    const cabecera = document.createElement('div');
    cabecera.className = 'barra-historico';
    cabecera.append(campo, limpiar);

    const boton = (texto: string, delta: number): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'boton secundario';
      b.textContent = texto;
      b.addEventListener('click', () => {
        pagina += delta;
        pintar();
      });
      return b;
    };
    const anterior = boton(t('historico.anterior'), -1);
    const siguiente = boton(t('historico.siguiente'), 1);
    const estado = document.createElement('span');
    estado.setAttribute('aria-live', 'polite');
    const selector = document.createElement('select');
    for (const n of TAMANOS) {
      const o = document.createElement('option');
      o.value = String(n);
      o.textContent = String(n);
      selector.append(o);
    }
    selector.addEventListener('change', () => {
      tamano = Number(selector.value);
      pagina = 1;
      pintar();
    });
    const etiquetaSel = document.createElement('label');
    etiquetaSel.className = 'campo';
    etiquetaSel.append(t('historico.por-pagina'), selector);
    const barra = document.createElement('div');
    barra.className = 'barra-historico';
    barra.append(anterior, estado, siguiente, etiquetaSel);

    function pintar(): void {
      const todas = deDecisiones();
      const buscable = todas.length > UMBRAL_BUSQUEDA;
      if (!buscable) {
        consulta = '';
        caja.value = '';
      }
      cabecera.hidden = !buscable;
      limpiar.hidden = !consulta;
      const buscando = consulta.trim() !== '';
      const f = buscando ? filtrarGrupos(todas, consulta) : todas;
      const paginas = Math.max(1, Math.ceil(f.length / tamano));
      pagina = Math.min(Math.max(pagina, 1), paginas);
      const visibles = f.slice((pagina - 1) * tamano, pagina * tamano);
      ul.replaceChildren(...(f.length ? visibles.map(fila) : [vacio(buscando ? t('historico.vacio.sin-coincidencias') : t('historico.vacio.sin-decisiones'), !buscando)]));
      barra.hidden = f.length <= POR_DEFECTO;
      anterior.disabled = pagina <= 1;
      siguiente.disabled = pagina >= paginas;
      estado.textContent = t('historico.pagina', { pagina, paginas });
    }
    almacen.suscribir(pintar);
    pintar();
    el.append(cabecera, ul, barra);
  },
};
