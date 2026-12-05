import { almacen } from '../core/almacen';
import { avisar } from '../core/aviso';
import { APARATOS, ESCALERAS, NOMBRE_APARATO, nivelMaximo, type Aparato } from '../juego/catalogo-tienda';
import { equipar, estadoNivel, subirNivel, type ErrorTienda } from '../juego/tienda';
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

    const seccion = (e: Estado, aparato: Aparato): HTMLElement => {
      const s = document.createElement('section');
      const h = document.createElement('h3');
      h.textContent = `${NOMBRE_APARATO[aparato]}: nivel ${e.progreso.nivel[aparato]} de ${nivelMaximo(aparato)}`;
      const ul = document.createElement('ul');
      ul.className = 'logros rejilla';
      ESCALERAS[aparato].forEach((nv, n) => {
        const li = document.createElement('li');
        const est = estadoNivel(e, aparato, n);
        if (est.tipo === 'equipado') li.className = 'hecho';
        const t = document.createElement('strong');
        t.textContent = `${nv.cara ? `${nv.cara} ${nv.cruz}  ` : ''}${n}. ${nv.nombre}`;
        const motivo = document.createElement('span');
        motivo.className = 'estado';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'boton secundario';
        if (est.tipo === 'equipado' || est.tipo === 'alcanzado') {
          const en = est.tipo === 'equipado';
          b.textContent = en ? 'En uso' : 'Usar';
          b.disabled = en;
          motivo.textContent = en ? 'En uso' : 'Ya lo tienes';
          b.addEventListener('click', () => ejecutar((x) => equipar(x, aparato, n)));
        } else if (est.tipo === 'siguiente') {
          b.textContent = `Subir (${nv.precio} puntos)`;
          b.disabled = est.faltan > 0;
          motivo.textContent = est.faltan > 0 ? `Te faltan ${est.faltan}` : 'Disponible';
          b.addEventListener('click', () => ejecutar((x) => subirNivel(x, aparato), `${NOMBRE_APARATO[aparato]} al nivel ${n}: ${nv.nombre}`));
        } else {
          b.textContent = 'Bloqueado';
          b.disabled = true;
          motivo.textContent = `Antes sube al nivel ${n - 1}`;
        }
        li.append(t, motivo, b);
        ul.append(li);
      });
      s.append(h, ul);
      return s;
    };

    const pintar = (): void => {
      const e = almacen.leer();
      saldo.textContent = `Puntos: ${e.progreso.puntos}`;
      contenido.replaceChildren(...APARATOS.map((a) => seccion(e, a)));
    };
    almacen.suscribir(pintar);
    pintar();
    el.append(saldo, contenido, aviso);
  },
};