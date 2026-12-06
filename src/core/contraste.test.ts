import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Los colores viven en src/estilos.css; este test valida su contraste (WCAG 2.x) en tema claro y oscuro.
const css = readFileSync(new URL('../estilos.css', import.meta.url), 'utf8');

function tokensDe(bloque: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,6})\b/gi)) {
    const [, nombre, valor] = m;
    out[nombre] = valor.length === 4 ? '#' + [...valor.slice(1)].map((c) => c + c).join('') : valor;
  }
  return out;
}

function bloqueDe(inicio: RegExp): string {
  const m = inicio.exec(css);
  if (!m) throw new Error(`No se encuentra el bloque ${inicio}`);
  return css.slice(m.index, css.indexOf('}', m.index));
}

const claro = tokensDe(bloqueDe(/^:root\s*\{/m));
const oscuro = { ...claro, ...tokensDe(bloqueDe(/:root\[data-theme='dark'\]\s*\{\s*--bg/)) };
const oscuroAuto = { ...claro, ...tokensDe(bloqueDe(/:root:not\(\[data-theme='light'\]\)\s*\{/)) };

function luminancia(hex: string): number {
  const canal = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

function contraste(a: string, b: string): number {
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// [texto o componente, fondo, mínimo, qué es]
const PARES: [string, string, number, string][] = [
  ['fg', 'bg', 4.5, 'texto sobre fondo'],
  ['fg', 'surface', 4.5, 'texto sobre superficie'],
  ['muted', 'bg', 4.5, 'texto secundario sobre fondo'],
  ['muted', 'surface', 4.5, 'texto secundario sobre superficie'],
  ['accent', 'surface', 4.5, 'acento como texto'],
  ['on-accent', 'accent', 4.5, 'texto sobre botón de acento'],
  ['peligro', 'surface', 4.5, 'error como texto'],
  ['on-peligro', 'peligro', 4.5, 'texto sobre botón de peligro'],
  ['accent', 'bg', 3, 'anillo de foco sobre fondo'],
  ['accent', 'surface', 3, 'anillo de foco sobre superficie'],
  ['border', 'surface', 3, 'borde de control sobre superficie'],
  ['border', 'bg', 3, 'borde de control sobre fondo'],
];

const TEMAS: [string, Record<string, string>][] = [
  ['claro', claro],
  ['oscuro (data-theme)', oscuro],
  ['oscuro (prefers-color-scheme)', oscuroAuto],
];

describe('contraste de los tokens de estilos.css', () => {
  for (const [tema, c] of TEMAS) {
    it(`tema ${tema}: define todos los tokens necesarios`, () => {
      for (const nombre of new Set(PARES.flatMap((p) => [p[0], p[1]]))) {
        expect(c[nombre], `token «${nombre}»`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    });
    for (const [fg, bg, min, que] of PARES) {
      it(`tema ${tema}: ${fg} sobre ${bg} ≥ ${min}:1 (${que})`, () => {
        const valor = contraste(c[fg], c[bg]);
        expect(valor, `${fg} ${c[fg]} sobre ${bg} ${c[bg]}: ${valor.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
      });
    }
  }
  it('los dos bloques de tema oscuro coinciden', () => {
    expect(oscuroAuto).toEqual(oscuro);
  });
});
