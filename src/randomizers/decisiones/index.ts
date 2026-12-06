import { t } from '../../i18n/t';
import type { Randomizer } from '../../core/tipos';
import { avisar } from '../../core/aviso';
import { icono, type NombreIcono } from '../../core/iconos';
import { pitar } from '../../core/efectos';
import { crearEscenario, type Escenario } from '../../core/escenario';
import { almacen } from '../../core/almacen';
import { FUNCION_DADO } from '../../juego/catalogo-logros';
import { desbloqueada } from '../../juego/logros';
import { registrarTirada } from '../../core/tirada';
import {
  borrar, crear, editar, jugar, errorDe, limpiarOpciones, LIMITES, modoDe, numTiradas, registrar, veredicto,
  type CampoForm, type Decision, type Metodo, type Modo,
} from './logica';

type Vista = 'crear' | 'lista' | 'resultados';
const SUBMENUS: Record<Vista, string> = { crear: t('decisiones.submenu.crear'), lista: t('decisiones.submenu.lista'), resultados: t('decisiones.submenu.resultados') };
const ETIQUETA: Record<Metodo, string> = { moneda: t('decisiones.metodo.moneda'), dado: t('decisiones.metodo.dado') };

/** Campo con etiqueta encima; `obligatorio` añade el asterisco (ux/label) y `ayuda` va como texto pequeño bajo el control. */
function campo(texto: string, control: HTMLElement, o: { obligatorio?: boolean; ayuda?: string; clase?: string } = {}): HTMLLabelElement {
  const l = document.createElement('label');
  l.className = `campo ${o.clase ?? ''}`.trim();
  const rotulo = document.createElement('span');
  rotulo.append(texto);
  if (o.obligatorio) {
    const a = document.createElement('span');
    a.setAttribute('aria-hidden', 'true');
    a.textContent = ` ${t('decisiones.obligatorio')}`;
    rotulo.append(a);
    control.setAttribute('aria-required', 'true');
  }
  l.append(rotulo);
  l.append(control);
  if (o.ayuda) {
    const h = document.createElement('small');
    h.className = 'ayuda';
    h.textContent = o.ayuda;
    l.append(h);
  }
  return l;
}

function opcion(texto: string, valor: string): HTMLOptionElement {
  const o = document.createElement('option');
  o.textContent = texto;
  o.value = valor;
  return o;
}

function botonIcono(nombre: NombreIcono, etiqueta: string, clase: string, onclick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `icono-boton ${clase}`.trim();
  b.title = etiqueta;
  b.setAttribute('aria-label', etiqueta);
  b.append(icono(nombre, 16));
  b.addEventListener('click', onclick);
  return b;
}

function boton(texto: string, clase: string, onclick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `boton ${clase}`.trim();
  b.textContent = texto;
  b.addEventListener('click', onclick);
  return b;
}

export const decisiones: Randomizer = {
  id: 'decisiones',
  nombre: t('decisiones.nombre'),
  icono: 'list',
  descripcion: t('decisiones.descripcion'),
  montar(el) {
    let lista: Decision[] = almacen.leer().decisiones;
    let editando: string | null = null;
    el.classList.add('dado');

    const titulo = document.createElement('input');
    titulo.type = 'text';
    titulo.maxLength = LIMITES.titulo;
    titulo.autocomplete = 'off';
    const opciones = document.createElement('textarea');
    opciones.rows = 4;
    const metodo = document.createElement('select');
    for (const m of ['moneda', 'dado'] as Metodo[]) metodo.append(opcion(ETIQUETA[m], m));
    const opcionDado = metodo.options[1];
    const tiradas = document.createElement('input');
    tiradas.type = 'number';
    tiradas.classList.add('ancho');
    tiradas.inputMode = 'numeric';
    tiradas.min = '1';
    tiradas.max = String(LIMITES.tiradas);
    tiradas.step = '1';
    tiradas.value = '1';
    const modo = document.createElement('select');
    modo.append(opcion(t('decisiones.modo.secuencial'), 'secuencial'), opcion(t('decisiones.modo.simultaneo'), 'simultaneo'));
    const campoModo = campo(t('decisiones.campo.modo'), modo, { clase: 'ancho-texto' });
    const verModo = (): void => {
      campoModo.hidden = !(Number(tiradas.value) >= 2);
    };
    tiradas.addEventListener('input', verModo);
    verModo();
    const bloquearDado = (): void => {
      const libre = desbloqueada(almacen.leer().progreso, FUNCION_DADO);
      opcionDado.disabled = !libre;
      opcionDado.textContent = libre ? ETIQUETA.dado : t('decisiones.metodo.dado-bloqueado', { metodo: ETIQUETA.dado });
    };
    almacen.suscribir(bloquearDado);
    bloquearDado();

    const error = document.createElement('p');
    error.className = 'error';
    error.setAttribute('role', 'alert');
    error.id = 'error-decisiones';

    const guardarBtn = boton(t('decisiones.crear'), '', () => {});
    const cancelar = boton(t('decisiones.cancelar'), 'secundario', () => limpiar());
    cancelar.hidden = true;

    const ultimo = document.createElement('p');
    ultimo.className = 'resultado';
    ultimo.setAttribute('role', 'status');
    ultimo.setAttribute('aria-live', 'polite');
    ultimo.className = 'resultado solo-lectores';


    // Escena de las decisiones: una pieza (secuencial) o una rejilla de piezas (simultáneo) y la tabla de resultados.
    const rejilla = document.createElement('div');
    rejilla.className = 'rejilla-escenas';
    rejilla.hidden = true;
    const tabla = document.createElement('table');
    tabla.className = 'tabla-resultados';
    tabla.hidden = true;
    const leyenda = tabla.createCaption();
    const cuerpo = tabla.createTBody();
    const cabecera = tabla.createTHead().insertRow();
    // Ordenación (ux/tablas): una columna a la vez; ascendente > descendente > sin ordenTabla; empates en ordenTabla original.
    let ordenTabla: { col: 0 | 1; sentido: 1 | -1 } | null = null;
    let filas: HTMLTableRowElement[] = [];
    const ths: HTMLTableCellElement[] = [];
    const botonesCab: HTMLButtonElement[] = [];
    const TEXTOS_CAB = [t('decisiones.tabla.opcion'), t('decisiones.tabla.veces')];
    const pintarOrden = (): void => {
      const valor = (f: HTMLTableRowElement, col: number): string | number =>
        col === 1 ? Number(f.cells[1].textContent) : (f.cells[0].textContent ?? '');
      const lista = ordenTabla
        ? [...filas].sort((x, y) => {
            const a = valor(x, ordenTabla!.col);
            const b = valor(y, ordenTabla!.col);
            const c = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'es');
            return c * ordenTabla!.sentido;
          })
        : filas;
      cuerpo.replaceChildren(...lista);
      ths.forEach((th, i) => {
        const activa = ordenTabla?.col === i;
        th.setAttribute('aria-sort', activa ? (ordenTabla!.sentido === 1 ? 'ascending' : 'descending') : 'none');
        botonesCab[i].textContent = TEXTOS_CAB[i] + (activa ? (ordenTabla!.sentido === 1 ? ' ▲' : ' ▼') : '');
      });
    };
    TEXTOS_CAB.forEach((_, i) => {
      const th = document.createElement('th');
      th.scope = 'col';
      if (i === 1) th.className = 'tabla__celda--num';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tabla__orden';
      b.addEventListener('click', () => {
        if (ordenTabla?.col !== i) ordenTabla = { col: i as 0 | 1, sentido: 1 };
        else if (ordenTabla.sentido === 1) ordenTabla = { col: i as 0 | 1, sentido: -1 };
        else ordenTabla = null;
        pintarOrden();
      });
      th.append(b);
      ths.push(th);
      botonesCab.push(b);
      cabecera.append(th);
    });
    pintarOrden();
    const escenas: Escenario[] = [];
    const celdas = new Map<string, HTMLTableCellElement>();
    const veces = new Map<string, number>();
    function prepararEscena(cuantas: number, titulo: string, opcionesTabla: string[]): Escenario[] {
      while (escenas.length < cuantas) escenas.push(crearEscenario());
      const usadas = escenas.slice(0, cuantas);
      rejilla.classList.toggle('multi', cuantas > 1);
      rejilla.replaceChildren(...usadas.map((s) => s.el));
      rejilla.hidden = false;
      leyenda.textContent = titulo;
      cuerpo.replaceChildren();
      celdas.clear();
      veces.clear();
      filas = [];
      ordenTabla = null;
      for (const o of opcionesTabla) {
        const fila = cuerpo.insertRow();
        fila.insertCell().textContent = o;
        const c = fila.insertCell();
        c.className = 'tabla__celda--num';
        c.textContent = '0';
        celdas.set(o, c);
        filas.push(fila);
      }
      pintarOrden();
      tabla.hidden = false;
      return usadas;
    }
    function contar(resultado: string): void {
      const n = (veces.get(resultado) ?? 0) + 1;
      veces.set(resultado, n);
      const c = celdas.get(resultado);
      if (c) c.textContent = String(n);
      if (ordenTabla) pintarOrden();
    }
    const veredictoEl = document.createElement('p');
    veredictoEl.className = 'resultado';
    veredictoEl.hidden = true;
    const ul = document.createElement('ul');
    ul.className = 'lista';

    const repetir = boton(t('decisiones.repetir'), '', () => {
      const d = actual && lista.find((x) => x.id === actual!.id);
      if (d) void reproducir(d);
    });
    repetir.hidden = true;

    const controles = (): Record<CampoForm, HTMLElement> => ({ titulo, opciones, metodo, tiradas, modo });
    const etiquetaDe = (c: HTMLElement): HTMLElement => c.parentElement as HTMLElement;
    // Muestra el mensaje bajo el campo indicado (borde de peligro) o, sin campo, al final del formulario.
    const aviso = (m: string, campo?: CampoForm): void => {
      error.textContent = m;
      const todos = controles();
      for (const c of Object.values(todos)) {
        c.removeAttribute('aria-describedby');
        c.removeAttribute('aria-invalid');
      }
      if (m && campo) {
        etiquetaDe(todos[campo]).after(error);
        todos[campo].setAttribute('aria-invalid', 'true');
        todos[campo].setAttribute('aria-describedby', error.id);
      } else {
        guardarBtn.before(error);
      }
    };
    const datosForm = () => ({ titulo: titulo.value, opciones: limpiarOpciones(opciones.value), metodo: metodo.value as Metodo, tiradas: Number(tiradas.value), modo: (Number(tiradas.value) >= 2 ? modo.value : 'secuencial') as Modo });
    // Al salir de un campo se valida ese campo; el error de otro campo no se toca.
    const alSalir = (campo: CampoForm) => (): void => {
      const e = errorDe(datosForm());
      if (e && e.campo === campo) aviso(e.mensaje, campo);
      else if (controles()[campo].getAttribute('aria-invalid')) aviso('');
    };
    for (const c of ['titulo', 'opciones', 'metodo', 'tiradas', 'modo'] as CampoForm[]) controles()[c].addEventListener('blur', alSalir(c));
    const persistir = () => {
      if (!almacen.cambiar((e) => ({ ...e, decisiones: lista }))) aviso(t('decisiones.error.guardar'));
    };

    function limpiar(): void {
      editando = null;
      titulo.value = opciones.value = '';
      metodo.value = 'moneda';
      tiradas.value = '1';
      modo.value = 'secuencial';
      verModo();
      guardarBtn.textContent = t('decisiones.crear');
      cancelar.hidden = true;
      aviso('');
    }

    function enviar(): void {
      const datos = datosForm();
      const e = errorDe(datos);
      if (e) {
        aviso(e.mensaje, e.campo);
        controles()[e.campo].focus();
        return;
      }
      lista = editando ? editar(lista, editando, datos) : crear(lista, datos, crypto.randomUUID());
      persistir();
      limpiar();
      pintar();
      ir('lista');
    }

    let actual: Decision | null = null;
    async function reproducir(d: Decision): Promise<void> {
      actual = d;
      ultimo.textContent = t('decisiones.tirando');
      ir('resultados');
      ul.querySelectorAll('button').forEach((b) => (b.disabled = true));
      repetir.disabled = true;
      const n = numTiradas(d);
      const simultaneo = n > 1 && modoDe(d) === 'simultaneo';
      const piezas = prepararEscena(simultaneo ? n : 1, d.titulo, d.opciones);
      const resultados: string[] = [];
      const lote = `${d.id}-${Date.now()}`;
      const tirar = async (esc: Escenario, r: string): Promise<void> => {
        const lado = r === d.opciones[0] ? 'cara' : 'cruz';
        await (d.metodo === 'moneda' ? esc.moneda(lado) : esc.dado(d.opciones.indexOf(r) + 1));
        contar(r);
      };
      const anotar = (r: string): void => {
        const lado = r === d.opciones[0] ? 'cara' : 'cruz';
        const valor = d.opciones.indexOf(r) + 1;
        if (almacen.leer().ajustes.guardarHistorico) lista = registrar(lista, d.id, r);
        const hecho = d.metodo === 'moneda' ? { metodo: 'moneda' as const, valor: lado as 'cara' | 'cruz' } : { metodo: 'dado' as const, valor, caras: d.opciones.length };
        if (!registrarTirada({ origen: d.titulo, metodo: d.metodo, resultado: r, lote }, hecho, (e) => ({ ...e, decisiones: lista })))
          aviso(t('decisiones.error.guardar'));
        resultados.push(r);
      };
      if (simultaneo) {
        const rs = Array.from({ length: n }, () => jugar(d));
        await Promise.all(rs.map((r, i) => tirar(piezas[i], r)));
        rs.forEach(anotar);
      } else {
        for (let i = 0; i < n; i++) {
          const r = jugar(d);
          await tirar(piezas[0], r);
          anotar(r);
        }
      }
      pintar();
      const v = n > 1 ? veredicto(d.opciones, resultados) : '';
      ultimo.textContent = t('decisiones.resultado', { titulo: d.titulo, resultados: resultados.join(' · '), veredicto: v ? ` — ${v}` : '' });
      veredictoEl.textContent = v;
      veredictoEl.hidden = !v;
      navigator.vibrate?.(40);
      const aj = almacen.leer().ajustes;
      if (d.metodo === 'moneda' ? aj.sonidoMoneda : aj.sonidoDado) pitar();
      repetir.disabled = false;
      repetir.hidden = false;
    }

    function pintar(): void {
      ul.replaceChildren();
      if (!lista.length) {
        const li = document.createElement('li');
        li.className = 'vacio';
        const ic = icono('list');
        ic.setAttribute('aria-hidden', 'true');
        const frase = document.createElement('span');
        frase.textContent = t('decisiones.vacio');
        li.append(ic, frase, boton(t('decisiones.crear-primera'), '', () => ir('crear')));
        ul.append(li);
        return;
      }
      for (const d of lista) {
        const li = document.createElement('li');
        li.className = 'tarjeta';
        const h = document.createElement('h3');
        h.textContent = d.titulo;
        const acciones = document.createElement('div');
        acciones.className = 'acciones';
        acciones.append(
          botonIcono('play', t('decisiones.accion.decidir', { titulo: d.titulo }), 'principal', async () => {
            await reproducir(d);
          }),
          botonIcono('edit', t('decisiones.accion.editar', { titulo: d.titulo }), '', () => {
            editando = d.id;
            titulo.value = d.titulo;
            opciones.value = d.opciones.join('\n');
            metodo.value = d.metodo;
            tiradas.value = String(numTiradas(d));
            modo.value = modoDe(d);
            verModo();
            guardarBtn.textContent = t('decisiones.guardar-cambios');
            cancelar.hidden = false;
            aviso('');
            ir('crear');
            titulo.focus();
          }),
          botonIcono('trash', t('decisiones.accion.eliminar', { titulo: d.titulo }), 'peligro', () => {
            const anterior = lista;
            lista = borrar(lista, d.id);
            if (editando === d.id) limpiar();
            persistir();
            pintar();
            avisar(t('decisiones.eliminada', { titulo: d.titulo }), {
              etiqueta: t('comun.deshacer'),
              alHacer: () => {
                lista = anterior;
                persistir();
                pintar();
              },
            });
          }),
        );
        li.append(h, acciones);
        ul.append(li);
      }
    }

    almacen.suscribir((e) => {
      if (e.decisiones === lista) return;
      lista = e.decisiones;
      pintar();
    });

    const form = document.createElement('form');
    form.className = 'dado';
    form.noValidate = true;
    form.style.width = '100%';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      enviar();
    });
    guardarBtn.type = 'submit';
    guardarBtn.classList.add('ancho-texto');
    form.append(campo(t('decisiones.campo.titulo'), titulo, { obligatorio: true, clase: 'ancho-texto' }), campo(t('decisiones.campo.opciones'), opciones, { obligatorio: true, ayuda: t('decisiones.campo.opciones-ayuda'), clase: 'ancho-texto' }), campo(t('decisiones.campo.metodo'), metodo, { clase: 'ancho-texto' }), campo(t('decisiones.campo.tiradas'), tiradas, { clase: 'ancho-texto' }), campoModo, error, guardarBtn, cancelar);

    const vistaCrear = document.createElement('section');
    vistaCrear.append(form);
    const vistaLista = document.createElement('section');
    vistaLista.className = 'vista-lista';
    vistaLista.append(ul);
    const vistaResultados = document.createElement('section');
    vistaResultados.append(rejilla, tabla, veredictoEl, repetir, ultimo);
    const vistas: Record<Vista, HTMLElement> = { crear: vistaCrear, lista: vistaLista, resultados: vistaResultados };
    const barra = document.createElement('div');
    barra.className = 'submenus';
    barra.setAttribute('role', 'tablist');
    barra.setAttribute('aria-label', t('decisiones.nombre'));
    const botones = {} as Record<Vista, HTMLButtonElement>;
    function ir(v: Vista): void {
      for (const k of Object.keys(vistas) as Vista[]) {
        vistas[k].hidden = k !== v;
        botones[k].setAttribute('aria-selected', String(k === v));
        botones[k].tabIndex = k === v ? 0 : -1;
      }
    }
    const orden = Object.keys(SUBMENUS) as Vista[];
    for (const [k, texto] of Object.entries(SUBMENUS) as Array<[Vista, string]>) {
      const b = boton(texto, 'secundario', () => ir(k));
      b.setAttribute('role', 'tab');
      b.id = `decisiones-tab-${k}`;
      b.setAttribute('aria-controls', `decisiones-panel-${k}`);
      b.addEventListener('keydown', (ev) => {
        const paso = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (!paso) return;
        ev.preventDefault();
        const destino = orden[(orden.indexOf(k) + paso + orden.length) % orden.length];
        ir(destino);
        botones[destino].focus();
      });
      vistas[k].id = `decisiones-panel-${k}`;
      vistas[k].setAttribute('role', 'tabpanel');
      vistas[k].setAttribute('aria-labelledby', b.id);
      botones[k] = b;
      barra.append(b);
    }
    el.append(barra, vistaCrear, vistaLista, vistaResultados);
    pintar();
    ir('crear');
  },
};
