import { vaciarHistorial, type Registro } from '../core/estado';
import { almacen } from '../core/almacen';
import type { Randomizer } from '../core/tipos';

const VISIBLES = 6;
type Filtro = 'todo' | 'moneda' | 'dado';
const NOMBRE_FILTRO: Record<Filtro, string> = { todo: 'Todas', moneda: 'Moneda', dado: 'Dado' };

const fecha = (iso: string): string => new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

/** Filtro activo, compartido por el Histórico y su pantalla «Ver más». */
let filtro: Filtro = 'todo';
const oyentesFiltro: Array<() => void> = [];

/** El histórico solo muestra resultados de decisiones (origen no nulo), no las tiradas rápidas. */
const deDecisiones = (): Registro[] => almacen.leer().historial.filter((r) => r.origen !== null);

const filtrados = (): Registro[] => deDecisiones().filter((r) => filtro === 'todo' || r.metodo === filtro);

function fila(r: Registro): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'fila-historico';
  const res = document.createElement('strong');
  res.textContent = r.resultado;
  const info = document.createElement('span');
  info.className = 'contador';
  info.textContent = `${r.origen} · ${r.metodo === 'moneda' ? 'Moneda' : 'Dado'} · ${fecha(r.fecha)}`;
  li.append(res, info);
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

    const mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'boton secundario mas';
    mas.textContent = '…';
    mas.setAttribute('aria-label', 'Filtros y vaciado');
    mas.setAttribute('aria-expanded', 'false');
    mas.setAttribute('aria-controls', 'opciones-historico');

    const opciones = document.createElement('div');
    opciones.id = 'opciones-historico';
    opciones.className = 'opciones-historico';
    opciones.hidden = true;
    const etiqueta = document.createElement('label');
    etiqueta.className = 'campo ancho-total';
    const selector = document.createElement('select');
    for (const f of Object.keys(NOMBRE_FILTRO) as Filtro[]) selector.append(new Option(NOMBRE_FILTRO[f], f));
    selector.addEventListener('change', () => {
      filtro = selector.value as Filtro;
      oyentesFiltro.forEach((o) => o());
    });
    etiqueta.append('Mostrar', selector);
    const vaciar = document.createElement('button');
    vaciar.type = 'button';
    vaciar.className = 'boton peligro';
    vaciar.textContent = 'Vaciar histórico';
    vaciar.addEventListener('click', () => {
      if (!confirm('¿Vaciar todo el histórico? Esta acción no se puede deshacer.')) return;
      almacen.cambiar(vaciarHistorial);
    });
    opciones.append(etiqueta, vaciar);
    mas.addEventListener('click', () => {
      opciones.hidden = !opciones.hidden;
      mas.setAttribute('aria-expanded', String(!opciones.hidden));
    });

    const barra = document.createElement('div');
    barra.className = 'barra-historico';
    barra.append(verMas, mas);

    const pintar = (): void => {
      const todos = deDecisiones();
      const f = filtrados();
      selector.value = filtro;
      vaciar.hidden = !todos.length;
      ul.replaceChildren(...(f.length ? f.slice(0, VISIBLES).map(fila) : [vacio(todos.length ? 'Ninguna decisión con ese filtro.' : 'Aún no hay decisiones. Resuelve una desde Inicio.')]));
      verMas.hidden = f.length <= VISIBLES;
      verMas.textContent = `Ver más (${f.length - VISIBLES})`;
    };
    almacen.suscribir(pintar);
    oyentesFiltro.push(pintar);
    pintar();
    el.append(ul, barra, opciones);
  },
};

export const historicoResto: Randomizer = {
  id: 'historico-resto',
  nombre: 'Resto del histórico',
  montar(el) {
    const ul = lista('Tiradas anteriores, de la más reciente a la más antigua');
    const pintar = (): void => {
      const resto = filtrados().slice(VISIBLES);
      ul.replaceChildren(...(resto.length ? resto.map(fila) : [vacio('No hay más tiradas.')]));
    };
    almacen.suscribir(pintar);
    oyentesFiltro.push(pintar);
    pintar();
    el.append(ul);
  },
};
