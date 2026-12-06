import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import es from './es.json';

/** Contrato i18n: ningún texto visible literal en el código; todo sale de `t()` con claves de es.json. */
const RAIZ = join(__dirname, '..');

function ficheros(dir: string): string[] {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return nombre === 'i18n' ? [] : ficheros(ruta);
    return /\.ts$/.test(nombre) && !/\.test\.ts$/.test(nombre) ? [ruta] : [];
  });
}

// Grupo 1: comilla; grupo 2: contenido del literal.
const PATRONES = [
  /\.(?:textContent|title|alt|placeholder|innerText|ariaLabel)\s*\+?=\s*(['"`])((?:\\.|(?!\1).)*)\1/g,
  /setAttribute\(\s*'(?:aria-label|title|placeholder|alt)'\s*,\s*(['"`])((?:\\.|(?!\1).)*)\1/g,
  /\b(?:avisar|confirmar)\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g,
  /\.(?:append|prepend)\([^'"`()]*(['"`])((?:\\.|(?!\1).)*)\1/g,
  /\b(?:titulo|texto|aceptar|etiqueta|nombre|descripcion)\s*:\s*(['"`])((?:\\.|(?!\1).)*)\1/g,
];

/** Un literal es texto visible si, quitadas las interpolaciones, contiene letras. */
const esTexto = (literal: string): boolean => /[A-Za-zÁ-úñÑ]/.test(literal.replace(/\$\{[^}]*\}/g, ''));

describe('i18n', () => {
  it('no hay textos visibles literales fuera de src/i18n', () => {
    const hallazgos: string[] = [];
    for (const f of ficheros(RAIZ)) {
      const lineas = readFileSync(f, 'utf8').split(/\r?\n/);
      lineas.forEach((original, i) => {
        const linea = original.replace(/icono\([^)]*\)/g, 'icono()');
        for (const p of PATRONES) {
          for (const m of linea.matchAll(p)) if (esTexto(m[2])) hallazgos.push(`${f.slice(RAIZ.length + 1)}:${i + 1}: ${m[2]}`);
        }
      });
    }
    expect(hallazgos).toEqual([]);
  });

  it('el detector reconoce un texto literal', () => {
    const casos = ["x.textContent = 'Hola';", "avisar(`Listo ${n}`)", "b.setAttribute('aria-label', 'Cerrar');", "el.append('Por página', s);"];
    for (const c of casos) expect(PATRONES.some((p) => [...c.matchAll(p)].some((m) => esTexto(m[2])))).toBe(true);
    expect(PATRONES.some((p) => [...`x.textContent = t('a.b');`.matchAll(p)].some((m) => esTexto(m[2])))).toBe(false);
  });

  it('todas las claves de es.json tienen texto y se usan en el código', () => {
    const codigo = ficheros(RAIZ).map((f) => readFileSync(f, 'utf8')).join('\n');
    const sinUso = Object.entries(es).filter(([clave, texto]) => !texto || !codigo.includes(`'${clave}'`));
    expect(sinUso.map(([clave]) => clave)).toEqual([]);
  });
});
