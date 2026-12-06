import { describe, expect, it } from 'vitest';
import es from './es.json';
import { rellenar, t } from './t';

describe('t', () => {
  it('devuelve el texto de una clave', () => {
    expect(t('app.titulo')).toBe('La suerte está echada');
  });
  it('falla con claridad si falta la clave', () => {
    expect(() => t('no.existe.clave')).toThrow(/no\.existe\.clave/);
  });
  it('sustituye placeholders con nombre', () => {
    expect(rellenar('{a} de {b} y {a}', { a: 1, b: 'dos' })).toBe('1 de dos y 1');
  });
  it('falla si falta un parámetro', () => {
    expect(() => rellenar('hola {nombre}', {})).toThrow(/nombre/);
  });
  it('las claves siguen el formato área.pantalla.elemento en minúsculas', () => {
    for (const clave of Object.keys(es)) expect(clave).toMatch(/^[a-z0-9]+\.[a-z0-9.-]+$/);
  });
});
