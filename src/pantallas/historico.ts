import { agrupar, borrarGrupo, type Grupo, type Registro } from '../core/estado';
import { confirmar } from '../core/dialogo';
import { icono } from '../core/iconos';
import { almacen } from '../core/almacen';
import type { Randomizer } from '../core/tipos';

const VISIBLES = 6;

const fecha = (iso: string): string => new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

/** El histórico solo muestra resultados de decisiones (origen no nulo), no las tiradas rápidas. */
const deDecisiones = (): Grupo[] => agrupar(almacen.leer().historial.filter((r) => r.origen !== null));

/** «Cara ×4 · Cruz ×1»: cuántas veces salió cada resultado, en orden de aparición. */
function resumen(registros: Registro[]): string {
  const cuenta = new Map<string, number>();
  for (const r of [...registros].reverse()) cuenta.set(r.resultado, (cuenta.get(r.resultado) ?? 0) + 1);
  return [...cuenta].map(([res, n]) => (registros.length > 1 ? `${res} ×${n}` : res)).join(' · ');
}

function fila(g: Grupo): HTMLLIElement {
  const r = g.registros[0];
  const li = document.createElement('li');
  li.className = 'fila-historico';
  const res = document.createElement('strong');
  res.textContent = resumen(g.registros);
  const info = document.createElement('span');
  info.className = 'contador';
  info.textContent = `${r.origen} · ${r.metodo === 'moneda' ? 'Moneda' : 'Dado'} · ${fecha(r.fecha)}`;
  const texto = document.createElement('div');
  texto.className = 'texto-historico';
  texto.append(res, info);
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'icono-boton peligro';
  borrar.title = 'Borrar esta decisión';
  borrar.setAttribute('aria-label', `Borrar la decisión «${r.origen}» con resultado ${res.textContent}`);
  borrar.append(icono('trash', 18));
  borrar.addEventListener('click', async () => {
    if (await confirmar({ titulo: 'Borrar decisión del histórico', texto: `Se quitará «${r.origen}» (${res.textContent}) del histórico.`, aceptar: 'Borrar', peligro: true })) almacen.cambiar((e) => borrarGrupo(e, g));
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

function vacio(texto: string): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'vacio';
  li.textContent = texto;
  return li;
}

export const historico: Randomizer = {
  id: 'historico',
  nombre: 'Histórico',
  icono: '📜',
  descripcion: 'Tiradas y decisiones pasadas',
  montar(el) {
    el.classList.add('historico');

    const ul = lista('Últimas tiradas, de la más reciente a la más antigua');
    const verMas = document.createElement('a');
    verMas.href = '#historico-resto';
    verMas.className = 'boton secundario';

    const barra = document.createElement('div');
    barra.className = 'barra-historico';
    barra.append(verMas);

    const pintar = (): void => {
      const f = deDecisiones();
      ul.replaceChildren(...(f.length ? f.slice(0, VISIBLES).map(fila) : [vacio('Aún no hay decisiones')]));
      verMas.hidden = f.length <= VISIBLES;
      verMas.textContent = `Ver más (${f.length - VISIBLES})`;
    };
    almacen.suscribir(pintar);
    pintar();
    el.append(ul, barra);
  },
};

export const historicoResto: Randomizer = {
  id: 'historico-resto',
  nombre: 'Resto del histórico',
  montar(el) {
    const ul = lista('Tiradas anteriores, de la más reciente a la más antigua');
    const pintar = (): void => {
      const resto = deDecisiones().slice(VISIBLES);
      ul.replaceChildren(...(resto.length ? resto.map(fila) : [vacio('No hay más tiradas.')]));
    };
    almacen.suscribir(pintar);
    pintar();
    el.append(ul);
  },
};
