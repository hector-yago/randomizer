import { numero } from '../core/numero';
import { almacen } from '../core/almacen';
import { LOGROS, type DefLogro } from '../juego/catalogo-logros';
import { avance, textoRecompensa } from '../juego/logros';
import type { Randomizer } from '../core/tipos';

const porCategoria = (): Array<[string, DefLogro[]]> => {
  const m = new Map<string, DefLogro[]>();
  for (const l of LOGROS) m.set(l.categoria, [...(m.get(l.categoria) ?? []), l]);
  return [...m];
};

export const logros: Randomizer = {
  id: 'logros',
  nombre: 'Logros',
  icono: 'star',
  descripcion: 'Logros y puntos',
  montar(el) {
    const saldo = document.createElement('p');
    saldo.className = 'saldo';
    const contenido = document.createElement('div');
    contenido.className = 'catalogo';
    const pintar = (): void => {
      const p = almacen.leer().progreso;
      saldo.textContent = `Puntos: ${numero(p.puntos)}`;
      contenido.replaceChildren(
        ...porCategoria().map(([categoria, lista]) => {
          const s = document.createElement('section');
          const h = document.createElement('h3');
          h.textContent = categoria;
          const ul = document.createElement('ul');
          ul.className = 'logros';
          ul.append(
            ...lista.map((l) => {
              const hecho = p.logros.includes(l.id);
              const li = document.createElement('li');
              li.className = hecho ? 'hecho' : '';
              const t = document.createElement('strong');
              t.textContent = l.nombre;
              const d = document.createElement('span');
              d.textContent = [l.descripcion, textoRecompensa(l)].filter(Boolean).join(' · ');
              li.append(t, d);
              const e = document.createElement('span');
              e.className = 'estado';
              if (hecho) e.textContent = 'Conseguido';
              else {
                const a = avance(p, l);
                const barra = document.createElement('progress');
                barra.max = a.objetivo;
                barra.value = a.actual;
                barra.setAttribute('aria-label', `Progreso de ${l.nombre}`);
                e.append(barra, ` ${a.actual} / ${a.objetivo}`);
              }
              li.append(e);
              return li;
            }),
          );
          s.append(h, ul);
          return s;
        }),
      );
    };
    almacen.suscribir(pintar);
    pintar();
    el.append(saldo, contenido);
  },
};
