import { FUNCION_DADO, LOGROS } from '../juego/catalogo-logros';
import { desbloqueada } from '../juego/logros';
import { registrarTirada } from '../core/tirada';
import { pitar } from '../core/efectos';
import { escenario } from '../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido } from '../core/rapida';
import { almacen } from '../core/almacen';
import { icono } from '../core/iconos';
import type { Randomizer } from '../core/tipos';

type Modo = 'moneda' | 'dado';
const CHIPS: Array<[Modo, string]> = [['moneda', 'Moneda'], ['dado', 'Dado']];

export const inicio: Randomizer = {
  id: 'inicio',
  nombre: 'Inicio',
  icono: 'home',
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

    const resultado = document.createElement('p');
    resultado.className = 'resultado';
    resultado.setAttribute('role', 'status');
    resultado.setAttribute('aria-live', 'polite');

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
      if (!ocupado) escenario.mostrar(modo);
      for (const [m, b] of botonesChip) b.setAttribute('aria-pressed', String(m === modo));
      const libre = desbloqueada(e.progreso, FUNCION_DADO);
      pieza.disabled = ocupado || (modo === 'dado' && !libre);
      pieza.setAttribute('aria-label', NOMBRE_TIPO_ACCESO[modo]);
      if (modo === 'dado' && !libre && !ocupado) resultado.textContent = 'Dado bloqueado (haz 3 tiradas)';
      const hechos = e.progreso.logros.length;
      logrosEnlace.replaceChildren(icono('star', 16), `  ${hechos}/${LOGROS.length} logros`, icono('right', 16));
      moneda.replaceChildren(icono('tag', 16), `  ${e.progreso.puntos}`);
      moneda.setAttribute('aria-label', `Tienda: ${e.progreso.puntos} puntos`);
    }

    async function tirar(): Promise<void> {
      ocupado = true;
      resultado.textContent = '…';
      pintar();
      const aj = almacen.leer().ajustes;
      const t = tirarRapido(modo);
      const v = aVisual(modo, t.resultado);
      await (typeof v === 'number' ? escenario.dado(v) : escenario.moneda(v));
      registrarTirada(t, typeof v === 'number' ? { metodo: 'dado', valor: v, caras: 6 } : { metodo: 'moneda', valor: v });
      resultado.textContent = `${modo === 'moneda' ? 'Moneda' : 'Dado'}: ${t.resultado}`;
      if (modo === 'moneda' ? aj.sonidoMoneda : aj.sonidoDado) pitar();
      navigator.vibrate?.(40);
      ocupado = false;
      pintar();
    }
    pieza.addEventListener('click', () => void tirar());

    almacen.suscribir(() => {
      if (!ocupado) pintar();
    });
    el.append(barra, chips, pieza, resultado);
    pintar();
  },
};
