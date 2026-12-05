import { FUNCION_DADO, LOGROS } from '../juego/catalogo-logros';
import { desbloqueada } from '../juego/logros';
import { registrarTirada } from '../core/tirada';
import { pitar } from '../core/efectos';
import { escenario } from '../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../core/rapida';
import { almacen } from '../core/almacen';
import type { Randomizer } from '../core/tipos';
import { jugar, registrar } from '../randomizers/decisiones/logica';

type Modo = 'moneda' | 'dado' | 'decisiones';
const CHIPS: Array<[Modo, string]> = [['moneda', 'Moneda'], ['dado', 'Dado'], ['decisiones', 'Decisiones']];

export const inicio: Randomizer = {
  id: 'inicio',
  nombre: 'Inicio',
  icono: '🏠',
  descripcion: 'Decisiones y tiradas rápidas',
  montar(el) {
    el.classList.add('inicio-compacto');
    let modo: Modo = 'moneda';
    let ocupado = false;

    const chips = document.createElement('div');
    chips.className = 'chips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Aleatorizador');
    const botonesChip = new Map<Modo, HTMLButtonElement>();
    for (const [m, texto] of CHIPS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = texto;
      b.addEventListener('click', () => {
        if (ocupado) return;
        modo = m;
        pintar();
      });
      botonesChip.set(m, b);
      chips.append(b);
    }

    const elegida = document.createElement('label');
    elegida.className = 'decision-elegida';
    const selector = document.createElement('select');
    selector.setAttribute('aria-label', 'Decisión');
    const gestionar = document.createElement('a');
    gestionar.href = '#decisiones';
    gestionar.className = 'enlace-gestion';
    gestionar.textContent = 'Gestionar decisiones';
    const bloque = document.createElement('div');
    bloque.className = 'bloque-decision';
    elegida.append(selector);
    bloque.append(elegida, gestionar);

    const resultado = document.createElement('p');
    resultado.className = 'resultado';
    resultado.setAttribute('role', 'status');
    resultado.setAttribute('aria-live', 'polite');

    const principal = document.createElement('button');
    principal.type = 'button';
    principal.className = 'boton flotante';

    /** En moneda y dado se tira pulsando la propia pieza (sin botón aparte). */
    const pieza = document.createElement('button');
    pieza.type = 'button';
    pieza.className = 'pieza-tirable';
    pieza.append(escenario.el);

    const barra = document.createElement('div');
    barra.className = 'barra-puntos';
    const logrosEnlace = document.createElement('a');
    logrosEnlace.href = '#logros';
    logrosEnlace.className = 'enlace-logros';
    const moneda = document.createElement('a');
    moneda.href = '#tienda';
    moneda.className = 'moneda-puntos';
    barra.append(logrosEnlace, moneda);

    function pintar(): void {
      const e = almacen.leer();
      for (const [m, b] of botonesChip) b.setAttribute('aria-pressed', String(m === modo));
      bloque.hidden = modo !== 'decisiones';
      const ds = e.decisiones;
      const previo = selector.value;
      selector.replaceChildren(...ds.map((d) => new Option(d.titulo, d.id)));
      if (ds.some((d) => d.id === previo)) selector.value = previo;
      const libre = desbloqueada(e.progreso, FUNCION_DADO);
      if (modo === 'moneda') principal.textContent = NOMBRE_TIPO_ACCESO.moneda;
      else if (modo === 'dado') principal.textContent = NOMBRE_TIPO_ACCESO.dado;
      else principal.textContent = ds.length ? 'Decidir' : 'Crea una decisión primero';
      principal.disabled = ocupado || (modo === 'dado' && !libre) || (modo === 'decisiones' && !ds.length);
      principal.hidden = modo !== 'decisiones';
      pieza.disabled = principal.disabled || modo === 'decisiones';
      if (modo === 'decisiones') pieza.removeAttribute('aria-label');
      else pieza.setAttribute('aria-label', NOMBRE_TIPO_ACCESO[modo]);
      if (modo === 'dado' && !libre && !ocupado) resultado.textContent = 'Dado bloqueado (haz 3 tiradas)';
      const hechos = e.progreso.logros.length;
      logrosEnlace.textContent = `🏆 ${hechos}/${LOGROS.length} logros ›`;
      moneda.textContent = `🪙 ${e.progreso.puntos}`;
      moneda.setAttribute('aria-label', `Tienda: ${e.progreso.puntos} puntos`);
    }

    async function tirar(): Promise<void> {
      ocupado = true;
      resultado.textContent = '…';
      pintar();
      const aj = almacen.leer().ajustes;
      if (modo === 'decisiones') {
        const d = almacen.leer().decisiones.find((x) => x.id === selector.value);
        if (d) {
          const r = jugar(d);
          const lado = r === d.opciones[0] ? 'cara' : 'cruz';
          const valor = d.opciones.indexOf(r) + 1;
          await (d.metodo === 'moneda' ? escenario.moneda(lado) : escenario.dado(valor));
          const hecho = d.metodo === 'moneda' ? { metodo: 'moneda' as const, valor: lado as 'cara' | 'cruz' } : { metodo: 'dado' as const, valor, caras: d.opciones.length };
          registrarTirada({ origen: d.titulo, metodo: d.metodo, resultado: r }, hecho, (e) => ({ ...e, decisiones: registrar(e.decisiones, d.id, r) }));
          resultado.textContent = `${d.titulo}: ${r}`;
          if (d.metodo === 'moneda' ? aj.sonidoMoneda : aj.sonidoDado) pitar();
        }
      } else {
        const t = tirarRapido(modo);
        const v = aVisual(modo, t.resultado);
        await (typeof v === 'number' ? escenario.dado(v) : escenario.moneda(v));
        registrarTirada(t, typeof v === 'number' ? { metodo: 'dado', valor: v, caras: 6 } : { metodo: 'moneda', valor: v });
        resultado.textContent = `${modo === 'moneda' ? 'Moneda' : 'Dado'}: ${t.resultado}`;
        if (modo === 'moneda' ? aj.sonidoMoneda : aj.sonidoDado) pitar();
      }
      navigator.vibrate?.(40);
      ocupado = false;
      pintar();
    }
    principal.addEventListener('click', () => void tirar());
    pieza.addEventListener('click', () => void tirar());

    almacen.suscribir(() => {
      if (!ocupado) pintar();
    });
    el.append(barra, chips, bloque, pieza, resultado, principal);
    pintar();
  },
};
