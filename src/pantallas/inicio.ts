import { numero } from '../core/numero';
import { LOGROS } from '../juego/catalogo-logros';
import { pitar } from '../core/efectos';
import { almacen } from '../core/almacen';
import { icono } from '../core/iconos';
import { t } from '../i18n/t';
import type { Randomizer, Tirable } from '../core/tipos';

/** Pantalla de inicio: elige entre los aleatorizadores de tirada rápida recibidos y tira el activo. */
export function crearInicio(tirables: Tirable[]): Randomizer {
  return {
    id: 'inicio',
    nombre: t('inicio.nombre'),
    icono: 'home',
    descripcion: t('inicio.descripcion'),
    montar(el) {
      el.classList.add('inicio-compacto');
      let activo: Tirable = tirables[0];
      let ocupado = false;

      const chips = document.createElement('div');
      chips.className = 'chips';
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', t('inicio.chips'));
      const botonesChip = new Map<Tirable, HTMLButtonElement>();
      for (const tirable of tirables) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = tirable.nombre;
        b.addEventListener('click', () => {
          if (ocupado) return;
          activo = tirable;
          pintar();
        });
        botonesChip.set(tirable, b);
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
        for (const [tirable, b] of botonesChip) b.setAttribute('aria-pressed', String(tirable === activo));
        const bloqueo = activo.bloqueo(e.progreso);
        pieza.disabled = ocupado || bloqueo !== null;
        flotante.disabled = pieza.disabled;
        pieza.setAttribute('aria-label', activo.acceso);
        if (bloqueo && !ocupado) resultado.textContent = bloqueo;
        const hechos = e.progreso.logros.length;
        logrosEnlace.replaceChildren(icono('star', 16), `  ${t('inicio.logros', { hechos, total: LOGROS.length })}`, icono('right', 16));
        moneda.replaceChildren(icono('tag', 16), `  ${numero(e.progreso.puntos)}`);
        moneda.setAttribute('aria-label', t('inicio.tienda', { puntos: numero(e.progreso.puntos) }));
      }

      async function tirar(): Promise<void> {
        ocupado = true;
        resultado.textContent = t('inicio.tirando');
        pintar();
        const actual = activo;
        resultado.textContent = await actual.tirar();
        if (actual.sonido(almacen.leer().ajustes)) pitar();
        navigator.vibrate?.(40);
        ocupado = false;
        pintar();
      }
      pieza.addEventListener('click', () => void tirar());

      /** Acción principal: botón flotante de 58 px sobre las pestañas (la pieza sigue siendo tocable). */
      const flotante = document.createElement('button');
      flotante.type = 'button';
      flotante.className = 'boton-flotante';
      flotante.setAttribute('aria-label', t('inicio.tirar'));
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
