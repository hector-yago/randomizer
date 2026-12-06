import { agruparPorDecision, borrarGrupo, restaurarRegistros, type Grupo, type Registro } from '../core/estado';
import { avisar } from '../core/aviso';
import { icono } from '../core/iconos';
import { almacen } from '../core/almacen';
import type { Randomizer } from '../core/tipos';

const VISIBLES = 6;

/** Solo decisiones (origen no nulo), no tiradas rápidas; los intentos de la misma decisión se suman. */
const deDecisiones = (): Grupo[] => agruparPorDecision(almacen.leer().historial.filter((r) => r.origen !== null));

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
  borrar.title = 'Eliminar esta decisión';
  borrar.setAttribute('aria-label', `Eliminar la decisión «${r.origen}» con resultado ${res.textContent}`);
  borrar.append(icono('trash', 16));
  borrar.addEventListener('click', () => {
    almacen.cambiar((e) => borrarGrupo(e, g));
    avisar(`«${r.origen}» eliminada del histórico`, { etiqueta: 'Deshacer', alHacer: () => void almacen.cambiar((e) => restaurarRegistros(e, g.registros)) });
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
    a.textContent = 'Crear la primera';
    li.append(a);
  }
  return li;
}

export const historico: Randomizer = {
  id: 'historico',
  nombre: 'Resultados',
  icono: 'clock',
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
      ul.replaceChildren(...(f.length ? f.slice(0, VISIBLES).map(fila) : [vacio('Aún no hay decisiones', true)]));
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
