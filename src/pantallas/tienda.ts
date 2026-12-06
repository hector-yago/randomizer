import { numero } from '../core/numero';
import { almacen } from '../core/almacen';
import { avisar } from '../core/aviso';
import { icono } from '../core/iconos';
import { APARATOS, ESCALERAS, NOMBRE_APARATO, nivelDe, nivelMaximo, type Aparato } from '../juego/catalogo-tienda';
import { equipar, subirNivel, type ErrorTienda } from '../juego/tienda';
import type { Estado } from '../core/estado';
import type { Randomizer } from '../core/tipos';

const MENSAJE: Record<ErrorTienda, string> = {
  'nivel-maximo': 'Ya está al nivel máximo',
  'sin-puntos': 'No tienes puntos suficientes',
  inexistente: 'Ese nivel no existe',
  'no-alcanzado': 'Aún no has llegado a ese nivel',
};

export const tienda: Randomizer = {
  id: 'tienda',
  nombre: 'Tienda',
  icono: 'tag',
  descripcion: 'Tienda de recompensas',
  montar(el) {
    const saldo = document.createElement('p');
    saldo.className = 'saldo';
    const aviso = document.createElement('p');
    aviso.className = 'error';
    aviso.setAttribute('role', 'alert');
    aviso.id = 'aviso-tienda';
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
      for (const c of contenido.querySelectorAll('button, select')) {
        if (error) c.setAttribute('aria-describedby', aviso.id);
        else c.removeAttribute('aria-describedby');
      }
      if (!error && ok) avisar(ok);
    };

    /** Tarjeta de un aparato; devuelve la tarjeta y su función de refresco (los controles no se recrean, para no perder el foco). */
    const tarjeta = (aparato: Aparato): { el: HTMLElement; pintar: (e: Estado) => void } => {
      const art = document.createElement('article');
      art.className = 'tarjeta tarjeta-tienda';
      const cab = document.createElement('div');
      cab.className = 'cabecera-tienda';
      const muestra = document.createElement('span');
      muestra.className = `muestra ${aparato}`;
      muestra.setAttribute('aria-hidden', 'true');
      const titulos = document.createElement('div');
      const h = document.createElement('h3');
      h.textContent = NOMBRE_APARATO[aparato];
      const estado = document.createElement('span');
      estado.className = 'estado';
      titulos.append(h, estado);
      cab.append(muestra, titulos);

      const subir = document.createElement('button');
      subir.type = 'button';
      subir.className = 'boton';
      subir.addEventListener('click', () => {
        const nuevo = almacen.leer().progreso.nivel[aparato] + 1;
        ejecutar((x) => subirNivel(x, aparato), `${NOMBRE_APARATO[aparato]} al nivel ${nuevo + 1}: ${nivelDe(aparato, nuevo).nombre} (−${nivelDe(aparato, nuevo).precio} puntos)`);
      });
      const maximo = document.createElement('p');
      maximo.className = 'maximo';
      maximo.textContent = 'Nivel máximo';

      const sel = document.createElement('select');
      sel.setAttribute('aria-label', `Aspecto de ${NOMBRE_APARATO[aparato].toLowerCase()} en uso`);
      sel.addEventListener('change', () => ejecutar((x) => equipar(x, aparato, Number(sel.value))));

      art.append(cab, subir, maximo, sel);

      return {
        el: art,
        pintar(e) {
          const n = e.progreso.nivel[aparato];
          const eq = e.progreso.nivelEquipado[aparato];
          const max = nivelMaximo(aparato);
          const actual = nivelDe(aparato, eq);
          muestra.dataset.diseno = actual.id;
          if (actual.cara) muestra.replaceChildren(icono(actual.cara, 20));
          else muestra.textContent = '6';
          const alTope = n >= max;
          subir.hidden = alTope;
          maximo.hidden = !alTope;
          if (!alTope) {
            const sig = nivelDe(aparato, n + 1);
            subir.textContent = `Subir a nivel ${n + 2} (${numero(sig.precio)} puntos)`;
            subir.disabled = e.progreso.puntos < sig.precio;
            const faltan = sig.precio - e.progreso.puntos;
            estado.textContent = `Nivel ${n + 1} de ${max + 1}${faltan > 0 ? ` · faltan ${numero(faltan)}` : ''}`;
          } else estado.textContent = `Nivel ${n + 1} de ${max + 1}`;
          sel.replaceChildren(
            ...ESCALERAS[aparato].slice(0, n + 1).map((nv, i) => {
              const o = document.createElement('option');
              o.value = String(i);
              o.textContent = `${i + 1}. ${nv.nombre}`;
              o.selected = i === eq;
              return o;
            }),
          );
        },
      };
    };

    const tarjetas = APARATOS.map(tarjeta);
    contenido.append(...tarjetas.map((t) => t.el));
    const pintar = (): void => {
      const e = almacen.leer();
      saldo.textContent = `Puntos: ${numero(e.progreso.puntos)}`;
      for (const t of tarjetas) t.pintar(e);
    };
    almacen.suscribir(pintar);
    pintar();
    el.append(saldo, contenido, aviso);
  },
};