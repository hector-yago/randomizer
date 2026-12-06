import type { Suspense } from './estado';
import { fases } from './suspense';
import { reducirMovimiento } from './efectos';
import { nivelDe } from '../juego/catalogo-tienda';
import { alvo } from './giro';
import { almacen } from './almacen';
import type { Resultado } from '../randomizers/moneda/logica';
import { icono } from './iconos';

/** Vueltas completas según el nivel de suspense. */
const VUELTAS: Record<Suspense, number> = { rapido: 3, normal: 5, epico: 8 };
/** Giro (rx, ry) que deja visible cada cara del dado 1..6. */
const ORIENTACION: Record<number, [number, number]> = {
  1: [0, 0], 2: [0, -180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [90, 0],
};
/** Grados que se queda corto el giro antes de la pausa, para dar tensión. */
const TENSION = 18;

const espera = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export interface Escenario {
  el: HTMLElement;
  /** Anima una moneda y resuelve al terminar el revelado. */
  moneda(lado: Resultado): Promise<void>;
  /** Anima un dado; valor es 1..6 (o mayor: se rotula en la cara frontal). */
  dado(valor: number): Promise<void>;
  /** Muestra la pieza indicada sin tirar. */
  mostrar(pieza: 'moneda' | 'dado'): void;
}

export function crearEscenario(): Escenario {
  const el = document.createElement('div');
  el.className = 'escenario';
  el.setAttribute('aria-hidden', 'true');

  const escenaMoneda = document.createElement('div');
  escenaMoneda.className = 'escena';
  const pieza = document.createElement('div');
  pieza.className = 'pieza';
  pieza.innerHTML = '<div class="cara-moneda"></div><div class="cara-moneda cruz"></div>';
  escenaMoneda.append(pieza);
  const aplicarDiseno = (): void => {
    const p = almacen.leer().progreso;
    const d = nivelDe('moneda', p.nivelEquipado.moneda);
    escenaMoneda.dataset.diseno = d.id;
    escenaDado.dataset.diseno = nivelDe('dado', p.nivelEquipado.dado).id;
    const [a, b] = pieza.children;
    a.replaceChildren(icono(d.cara ?? 'user'));
    b.replaceChildren(icono(d.cruz ?? 'plus'));
  };

  const escenaDado = document.createElement('div');
  escenaDado.className = 'escena';
  escenaDado.hidden = true;
  almacen.suscribir(aplicarDiseno);
  aplicarDiseno();
  const cubo = document.createElement('div');
  cubo.className = 'pieza';
  const caras = [1, 2, 3, 4, 5, 6].map((n) => {
    const c = document.createElement('div');
    c.className = `cara-dado f${n}`;
    c.textContent = String(n);
    cubo.append(c);
    return c;
  });
  escenaDado.append(cubo);
  el.append(escenaMoneda, escenaDado);

  let gMoneda = 0;
  let rx = 0;
  let ry = 0;

  async function animar(
    pieza: HTMLElement,
    desde: string,
    cerca: string,
    destino: string,
  ): Promise<void> {
    const f = fases(almacen.leer().ajustes.suspense, reducirMovimiento());
    if (!f.giro && !f.pausa && !f.revelado) {
      pieza.style.transform = destino;
      return;
    }
    pieza.classList.remove('revelado');
    await pieza.animate([{ transform: desde }, { transform: cerca }], { duration: f.giro, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }).finished;
    pieza.style.transform = cerca;
    if (f.pausa) await espera(f.pausa);
    await pieza.animate([{ transform: cerca }, { transform: destino }], { duration: Math.max(f.revelado, 1), easing: 'ease-out', fill: 'forwards' }).finished;
    pieza.style.transform = destino;
    pieza.getAnimations().forEach((a) => a.cancel());
    pieza.classList.add('revelado');
  }

  return {
    el,
    mostrar(p) {
      escenaMoneda.hidden = p !== 'moneda';
      escenaDado.hidden = p !== 'dado';
    },
    async moneda(lado) {
      escenaMoneda.hidden = false;
      escenaDado.hidden = true;
      const base = lado === 'cruz' ? 180 : lado === 'canto' ? 90 : 0;
      const antes = gMoneda;
      gMoneda = alvo(antes, base, VUELTAS[almacen.leer().ajustes.suspense]);
      await animar(pieza, `rotateY(${antes}deg)`, `rotateY(${gMoneda - TENSION}deg)`, `rotateY(${gMoneda}deg)`);
    },
    async dado(valor) {
      escenaMoneda.hidden = true;
      escenaDado.hidden = false;
      const cara = valor >= 1 && valor <= 6 ? valor : 1;
      caras[0].textContent = valor > 6 ? String(valor) : '1';
      const [bx, by] = ORIENTACION[cara];
      const v = VUELTAS[almacen.leer().ajustes.suspense];
      const [ax, ay] = [rx, ry];
      rx = alvo(ax, bx, v);
      ry = alvo(ay, by, v);
      await animar(
        cubo,
        `rotateX(${ax}deg) rotateY(${ay}deg)`,
        `rotateX(${rx - TENSION}deg) rotateY(${ry - TENSION}deg)`,
        `rotateX(${rx}deg) rotateY(${ry}deg)`,
      );
    },
  };
}

/** Escena única de la app (la comparten las tiradas rápidas y las decisiones). */
export const escenario = crearEscenario();
