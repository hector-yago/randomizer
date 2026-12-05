import { LOGROS } from '../core/progreso';
import { tienda } from '../core/tienda';
import type { Randomizer } from '../core/tipos';

export const logros: Randomizer = {
  id: 'logros',
  nombre: 'Puntos y logros',
  montar(el) {
    const puntos = document.createElement('p');
    puntos.className = 'contador';
    const ul = document.createElement('ul');
    ul.className = 'logros';
    const pintar = (): void => {
      const p = tienda.leer().progreso;
      puntos.textContent = `Puntos: ${p.puntos} · Tiradas: ${p.tiradas}`;
      ul.replaceChildren(
        ...LOGROS.map((l) => {
          const hecho = p.logros.includes(l.id);
          const li = document.createElement('li');
          li.className = hecho ? 'hecho' : '';
          const t = document.createElement('strong');
          t.textContent = l.nombre;
          const d = document.createElement('span');
          d.textContent = `${l.descripcion}${l.desbloquea ? ` → desbloquea ${l.desbloquea.nombre}` : ''}${l.bonus ? ` (+${l.bonus} puntos)` : ''}`;
          const e = document.createElement('span');
          e.className = 'estado';
          e.textContent = hecho ? 'Conseguido' : 'Pendiente';
          li.append(t, d, e);
          return li;
        }),
      );
    };
    tienda.suscribir(pintar);
    pintar();
    el.append(puntos, ul);
  },
};
