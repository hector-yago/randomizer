import { describe, expect, it } from 'vitest';
import { borrar, cargar, CLAVE, crear, editar, guardar, jugar, errorDe, limpiarOpciones, registrar, validar, veredicto, type Decision } from './logica';

const base = { titulo: 'Comer fuera', opciones: ['Sí', 'No'], metodo: 'moneda' as const };
const gen = (...bytes: number[]) => {
  let i = 0;
  return (n: number) => Uint8Array.from({ length: n }, () => bytes[i++ % bytes.length]);
};
const memoria = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe('errorDe', () => {
  it('indica el campo del error', () => {
    expect(errorDe(base)).toBeNull();
    expect(errorDe({ ...base, titulo: ' ' })?.campo).toBe('titulo');
    expect(errorDe({ ...base, opciones: ['Sí'] })?.campo).toBe('opciones');
    expect(errorDe({ ...base, tiradas: 99 })?.campo).toBe('tiradas');
  });
});

describe('validar', () => {
  it('acepta datos correctos', () => expect(validar(base)).toBeNull());
  it('exige título y dos opciones', () => {
    expect(validar({ ...base, titulo: ' ' })).toMatch(/título/);
    expect(validar({ ...base, opciones: ['Sí'] })).toMatch(/dos opciones/);
  });
  it('rechaza repetidas y moneda con más de dos', () => {
    expect(validar({ ...base, opciones: ['a', 'A'] })).toMatch(/repetidas/);
    expect(validar({ ...base, opciones: ['a', 'b', 'c'] })).toMatch(/moneda/);
    expect(validar({ ...base, opciones: ['a', 'b', 'c'], metodo: 'dado' })).toBeNull();
  });
});

describe('tiradas', () => {
  it('admite de 1 a 10 y rechaza el resto', () => {
    for (const n of [1, 10]) expect(validar({ ...base, tiradas: n })).toBeNull();
    for (const n of [0, 11, 1.5, -1]) expect(validar({ ...base, tiradas: n })).toMatch(/tiradas/);
  });
  it('modo: secuencial por defecto, simultáneo válido, otro no', () => {
    expect(crear([], base, 'x')[0].modo).toBe('secuencial');
    expect(crear([], { ...base, tiradas: 3, modo: 'simultaneo' }, 'x')[0].modo).toBe('simultaneo');
    expect(validar({ ...base, modo: 'otro' as never })).toMatch(/Modo/);
  });
  it('por defecto es 1 y se guarda al crear', () => {
    expect(crear([], base, 'x')[0].tiradas).toBe(1);
    expect(crear([], { ...base, tiradas: 5 }, 'x')[0].tiradas).toBe(5);
  });
});

describe('crud', () => {
  it('crea, edita conservando historial y borra', () => {
    let l = crear([], base, 'x');
    l = registrar(l, 'x', 'Sí', new Date('2026-01-01T00:00:00Z'));
    l = editar(l, 'x', { ...base, titulo: 'Cenar fuera' });
    expect(l[0].titulo).toBe('Cenar fuera');
    expect(l[0].historial).toHaveLength(1);
    expect(borrar(l, 'x')).toEqual([]);
  });
  it('no crea datos inválidos ni edita lo inexistente', () => {
    expect(() => crear([], { ...base, opciones: [] }, 'x')).toThrow(RangeError);
    expect(() => editar([], 'z', base)).toThrow(RangeError);
  });
  it('limita el historial', () => {
    let l = crear([], base, 'x');
    for (let i = 0; i < 30; i++) l = registrar(l, 'x', 'Sí');
    expect(l[0].historial).toHaveLength(20);
  });
});

describe('jugar', () => {
  const d = (m: 'moneda' | 'dado', o: string[]): Decision => ({ id: 'x', titulo: 't', opciones: o, metodo: m, historial: [] });
  it('moneda: byte par = cara = primera opción', () => {
    expect(jugar(d('moneda', ['a', 'b']), gen(0))).toBe('a');
    expect(jugar(d('moneda', ['a', 'b']), gen(1))).toBe('b');
  });
  it('dado: siempre devuelve una opción existente', () => {
    const o = ['a', 'b', 'c'];
    for (let i = 0; i < 200; i++) expect(o).toContain(jugar(d('dado', o)));
  });
});

describe('persistencia', () => {
  it('guarda y carga; ignora basura', () => {
    const a = memoria();
    const l = crear([], base, 'x');
    expect(guardar(a, l)).toBe(true);
    expect(cargar(a)).toEqual(l);
    a.setItem(CLAVE, '{no json');
    expect(cargar(a)).toEqual([]);
    expect(cargar(null)).toEqual([]);
    expect(guardar(null, l)).toBe(false);
  });
  it('limpiarOpciones', () => expect(limpiarOpciones(' a \n\n b ')).toEqual(['a', 'b']));
});

describe('veredicto', () => {
  const o = ['A', 'B', 'C'];
  it('un líder claro gana', () => expect(veredicto(o, ['A', 'B', 'A'])).toBe('Gana: A'));
  it('dos opciones con el mejor resultado = empate', () => expect(veredicto(o, ['A', 'B'])).toBe('Empate: A y B'));
  it('tres empatadas', () => expect(veredicto(o, ['A', 'B', 'C'])).toBe('Empate: A y B y C'));
  it('sin resultados no hay veredicto', () => expect(veredicto(o, [])).toBe(''));
});
