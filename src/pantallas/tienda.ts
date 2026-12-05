import { almacen } from '../core/almacen';
import { avisar } from '../core/aviso';
import { ARTICULOS, type Articulo } from '../juego/catalogo-tienda';
import { comprar, elegir, estadoArticulo, type ErrorTienda } from '../juego/tienda';
import type { Estado } from '../core/estado';
import type { Randomizer } from '../core/tipos';

const MENSAJE: Record<ErrorTienda, string> = {
  desconocido: 'Ese artículo no existe',
  'ya-comprado': 'Ya lo tienes',
  'sin-puntos': 'No tienes puntos suficientes',
  'no-comprado': 'Aún no lo tienes',
};

const porCategoria = (): Array<[string, Articulo[]]> => {
  const m = new Map<string, Articulo[]>();
  for (const a of ARTICULOS) m.set(a.categoria, [...(m.get(a.categoria) ?? []), a]);
  return [...m];
};

export const tienda: Randomizer = {
  id: 'tienda',
  nombre: 'Tienda',
  icono: '🛒',
  descripcion: 'Tienda de recompensas',
  montar(el) {
    const saldo = document.createElement('p');
    saldo.className = 'saldo';
    const aviso = document.createElement('p');
    aviso.className = 'error';
    aviso.setAttribute('role', 'alert');
    const contenido = document.createElement('div');
    contenido.className = 'catalogo';

    const ejecutar = (f: (e: Estado) => { estado: Estado; error?: ErrorTienda }, ok?: string): void => {
      let error: ErrorTienda | undefined;
      almacen.cambiar((e) => {
        const r = f(e);
        error = r.error;
        return r.estado;
      });
      aviso.textContent = error ? MENSAJE[error] : '';
      if (!error && ok) avisar(ok);
    };

    const pintar = (): void => {
      const e = almacen.leer();
      saldo.textContent = `Puntos: ${e.progreso.puntos}`;
      contenido.replaceChildren(
        ...porCategoria().map(([categoria, lista]) => {
          const s = document.createElement('section');
          const h = document.createElement('h3');
          h.textContent = categoria;
          const ul = document.createElement('ul');
          ul.className = 'logros rejilla';
          ul.append(
            ...lista.map((a) => {
              const li = document.createElement('li');
              const activo = e.progreso.disenoActivo === a.id;
              if (activo) li.className = 'hecho';
              const t = document.createElement('strong');
              t.textContent = `${a.cara} ${a.cruz}  ${a.nombre}`;
              const est = estadoArticulo(e, a);
              const b = document.createElement('button');
              b.type = 'button';
              b.className = 'boton secundario';
              const motivo = document.createElement('span');
              motivo.className = 'estado';
              if (est.tipo === 'comprado') {
                b.textContent = activo ? 'En uso' : 'Usar';
                b.disabled = activo;
                motivo.textContent = activo ? 'En uso' : 'Ya lo tienes';
                b.addEventListener('click', () => ejecutar((x) => elegir(x, a.id)));
              } else {
                b.textContent = `Comprar (${a.precio} puntos)`;
                b.disabled = est.tipo === 'sin-saldo';
                motivo.textContent = est.tipo === 'sin-saldo' ? `Te faltan ${est.faltan}` : 'Disponible';
                b.addEventListener('click', () => ejecutar((x) => comprar(x, a.id), `Comprado: ${a.nombre}`));
              }
              li.append(t, motivo, b);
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
    el.append(saldo, contenido, aviso);
  },
};
