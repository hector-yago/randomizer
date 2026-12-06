import { numero } from '../core/numero';
import { LOGROS } from '../juego/catalogo-logros';
import { pitar } from '../core/efectos';
import { almacen } from '../core/almacen';
import { icono } from '../core/iconos';
import type { Randomizer, Tirable } from '../core/tipos';

/** Pantalla de inicio: elige entre los aleatorizadores de tirada rápida recibidos y tira el activo. */
export function crearInicio(tirables: Tirable[]): Randomizer {
  return {
    id: 'inicio',
    nombre: 'Inicio',
    icono: 'home',
    descripcion: 'Decisiones y tiradas rápidas',
    montar(el) {
      el.classList.add('inicio-compacto');
      let activo: Tirable = tirables[0];
      let ocupado = false;

      const chips = document.createElement('div');
      chips.className = 'chips';
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', 'Aleatorizador');
      const botonesChip = new Map<Tirable, HTMLButtonElement>();
      for (const t of tirables) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = t.nombre;
        b.addEventListener('click', () => {
          if (ocupado) return;
          activo = t;
          pintar();
        });
        botonesChip.set(t, b);
        chips.append(b);
      }

      const resultado = document.createElement('p');
      resultado.className = 'resultado';
      resultado.setAttribute('role', 'status');
      resultado.setAttribute('aria-live', 'polite');

      /** Se tira pulsando la propia pieza (sin botón aparte). */
      const pieza = document.createElement('button');
      pieza.type = 'button';
      pieza.className = 'pieza-tirable';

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
        if (!ocupado) activo.montar(pieza);
        for (const [t, b] of botonesChip) b.setAttribute('aria-pressed', String(t === activo));
        const bloqueo = activo.bloqueo(e.progreso);
        pieza.disabled = ocupado || bloqueo !== null;
        flotante.disabled = pieza.disabled;
        pieza.setAttribute('aria-label', activo.acceso);
        if (bloqueo && !ocupado) resultado.textContent = bloqueo;
        const hechos = e.progreso.logros.length;
        logrosEnlace.replaceChildren(icono('star', 16), `  ${hechos}/${LOGROS.length} logros`, icono('right', 16));
        moneda.replaceChildren(icono('tag', 16), `  ${numero(e.progreso.puntos)}`);
        moneda.setAttribute('aria-label', `Tienda: ${numero(e.progreso.puntos)} puntos`);
      }

      async function tirar(): Promise<void> {
        ocupado = true;
        resultado.textContent = '…';
        pintar();
        const t = activo;
        resultado.textContent = await t.tirar();
        if (t.sonido(almacen.leer().ajustes)) pitar();
        navigator.vibrate?.(40);
        ocupado = false;
        pintar();
      }
      pieza.addEventListener('click', () => void tirar());

      /** Acción principal: botón flotante de 58 px sobre las pestañas (la pieza sigue siendo tocable). */
      const flotante = document.createElement('button');
      flotante.type = 'button';
      flotante.className = 'boton-flotante';
      flotante.setAttribute('aria-label', 'Tirar');
      flotante.append(icono('refresh', 20));
      flotante.addEventListener('click', () => void tirar());

      almacen.suscribir(() => {
        if (!ocupado) pintar();
      });
      el.append(barra, chips, pieza, resultado, flotante);
      pintar();
    },
  };
}
