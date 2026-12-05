import { desbloqueada, FUNCION_DADO } from '../core/progreso';
import { registrarTirada } from '../core/tirada';
import { pitar } from '../core/efectos';
import { escenario } from '../core/escenario';
import { aVisual, NOMBRE_TIPO_ACCESO, tirarRapido, type Tipo } from '../core/rapida';
import { tienda } from '../core/tienda';
import type { Randomizer } from '../core/tipos';
import { decisiones } from '../randomizers/decisiones';

function rapidas(): HTMLElement {
  const s = document.createElement('section');
  s.className = 'subpanel';
  s.setAttribute('aria-label', 'Tirada rápida');
  const h = document.createElement('h3');
  h.textContent = 'Tirada rápida';

  const acciones = document.createElement('div');
  acciones.className = 'acciones';
  const resultado = document.createElement('p');
  resultado.className = 'resultado';
  resultado.setAttribute('role', 'status');
  resultado.setAttribute('aria-live', 'polite');

  const botones: HTMLButtonElement[] = [];
  for (const tipo of ['moneda', 'dado'] as Tipo[]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton';
    b.textContent = NOMBRE_TIPO_ACCESO[tipo];
    b.addEventListener('click', async () => {
      const t = tirarRapido(tipo);
      botones.forEach((x) => (x.disabled = true));
      resultado.textContent = '…';
      const v = aVisual(tipo, t.resultado);
      await (typeof v === 'number' ? escenario.dado(v) : escenario.moneda(v));
      registrarTirada(t, typeof v === 'number' ? { metodo: 'dado', valor: v, caras: 6 } : { metodo: 'moneda', valor: v });
      resultado.textContent = `${tipo === 'moneda' ? 'Moneda' : 'Dado'}: ${t.resultado}`;
      botones.forEach((x) => (x.disabled = false));
      bloqueo();
      navigator.vibrate?.(40);
      const a = tienda.leer().ajustes;
      if (tipo === 'moneda' ? a.sonidoMoneda : a.sonidoDado) pitar();
    });
    botones.push(b);
    acciones.append(b);
  }
  const bloqueo = (): void => {
    const b = botones[1];
    const libre = desbloqueada(tienda.leer().progreso, FUNCION_DADO);
    b.disabled = !libre;
    b.textContent = libre ? NOMBRE_TIPO_ACCESO.dado : 'Dado bloqueado (haz 3 tiradas)';
  };
  tienda.suscribir(bloqueo);
  bloqueo();
  s.append(h, escenario.el, acciones, resultado);
  return s;
}

export const inicio: Randomizer = {
  id: 'inicio',
  nombre: 'Inicio',
  icono: '🏠',
  descripcion: 'Decisiones y tiradas rápidas',
  montar(el) {
    el.classList.add('inicio');
    el.append(rapidas());
    const s = document.createElement('section');
    s.className = 'subpanel';
    const h = document.createElement('h3');
    h.textContent = 'Decisiones';
    s.append(h);
    decisiones.montar(s);
    el.append(s);
  },
};
