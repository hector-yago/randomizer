import { vaciarHistorial } from '../core/estado';
import { tienda } from '../core/tienda';
import type { Randomizer } from '../core/tipos';

const fecha = (iso: string): string => new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

export const historico: Randomizer = {
  id: 'historico',
  nombre: 'Histórico',
  icono: '📜',
  descripcion: 'Tiradas y decisiones pasadas',
  montar(el) {
    el.classList.add('inicio');
    const vaciar = document.createElement('button');
    vaciar.type = 'button';
    vaciar.className = 'boton peligro';
    vaciar.textContent = 'Vaciar histórico';
    vaciar.addEventListener('click', () => {
      if (!confirm('¿Vaciar todo el histórico? Esta acción no se puede deshacer.')) return;
      tienda.cambiar(vaciarHistorial);
    });
    const ul = document.createElement('ul');
    ul.className = 'lista';
    ul.setAttribute('aria-label', 'Tiradas, de la más reciente a la más antigua');

    const pintar = (): void => {
      const h = tienda.leer().historial;
      vaciar.hidden = !h.length;
      ul.replaceChildren();
      if (!h.length) {
        const li = document.createElement('li');
        li.className = 'vacio';
        li.textContent = 'Aún no hay tiradas. Lanza una moneda o un dado desde Inicio.';
        ul.append(li);
        return;
      }
      for (const r of h) {
        const li = document.createElement('li');
        li.className = 'tarjeta';
        const t = document.createElement('h3');
        t.textContent = r.origen ?? 'Tirada rápida';
        const res = document.createElement('p');
        res.className = 'resultado pequeno';
        res.textContent = r.resultado;
        const info = document.createElement('p');
        info.className = 'contador';
        info.textContent = `${r.metodo === 'moneda' ? 'Moneda' : 'Dado'} · ${fecha(r.fecha)}`;
        li.append(t, res, info);
        ul.append(li);
      }
    };
    tienda.suscribir(pintar);
    pintar();
    el.append(ul, vaciar);
  },
};
