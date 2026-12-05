import { describe, expect, it } from 'vitest';
import { generarSw, huella } from './generar';

type Oyente = (e: { request?: unknown; waitUntil?: (p: Promise<unknown>) => void; respondWith?: (p: Promise<unknown>) => void }) => void;

/** Ejecuta el SW generado con un entorno simulado (caché en memoria y red controlable). */
function entorno(ficheros: string[], red: Record<string, string> | null, previas: string[] = []) {
  const oyentes: Record<string, Oyente> = {};
  const cachesMem = new Map<string, Map<string, string>>(previas.map((n) => [n, new Map()]));
  const url = (r: unknown): string => (typeof r === 'string' ? r : (r as { url: string }).url);
  const clave = (r: unknown): string => new URL(url(r), 'https://x.test/app/').pathname.replace(/^\/app\/?/, './');
  const respuesta = (t: string) => ({ ok: true, texto: t, clone() { return this; } });
  const api = {
    open: async (n: string) => {
      if (!cachesMem.has(n)) cachesMem.set(n, new Map());
      const m = cachesMem.get(n)!;
      return { addAll: async (l: string[]) => l.forEach((f) => m.set(clave(f), `cache:${f}`)), put: async (r: unknown, res: { texto: string }) => void m.set(clave(r), `cache:${res.texto}`) };
    },
    keys: async () => [...cachesMem.keys()],
    delete: async (n: string) => cachesMem.delete(n),
    match: async (r: unknown) => {
      for (const m of cachesMem.values()) if (m.has(clave(r))) return respuesta(m.get(clave(r))!);
      return undefined;
    },
  };
  const fetchSim = async (r: unknown) => {
    if (!red) throw new Error('sin red');
    const k = clave(r);
    if (!(k in red)) throw new Error('404');
    return respuesta(`red:${red[k]}`);
  };
  const self = { addEventListener: (t: string, f: Oyente) => void (oyentes[t] = f), skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function('self', 'caches', 'fetch', generarSw(ficheros, 'app', '1.0'))(self, api, fetchSim);
  const estado = { respondido: false };
  const lanzar = async (t: string, extra: object = {}) => {
    let p: Promise<unknown> = Promise.resolve();
    estado.respondido = false;
    oyentes[t]({ ...extra, waitUntil: (x) => void (p = x), respondWith: (x) => void ((estado.respondido = true), (p = x)) });
    return p;
  };
  return { lanzar, cachesMem, estado };
}

const FICHEROS = ['./', 'assets/index-abc.js', 'manifest.webmanifest'];
const pedir = (ruta: string, modo = 'cors') => ({ request: { method: 'GET', mode: modo, url: `https://x.test/app/${ruta}` } });

describe('service worker generado', () => {
  it('precarga todos los ficheros del shell', async () => {
    const e = entorno(FICHEROS, null);
    await e.lanzar('install');
    expect([...e.cachesMem.get('app-1.0')!.keys()].sort()).toEqual(['./', './assets/index-abc.js', './manifest.webmanifest']);
    expect(e.cachesMem.get('app-1.0')!.size).toBe(FICHEROS.length);
  });
  it('index.html va red primero: con red usa la red', async () => {
    const e = entorno(FICHEROS, { './': 'nuevo' });
    await e.lanzar('install');
    const r = (await e.lanzar('fetch', pedir('', 'navigate'))) as { texto: string };
    expect(r.texto).toBe('red:nuevo');
  });
  it('index.html sin red cae a la caché', async () => {
    const e = entorno(FICHEROS, null);
    await e.lanzar('install');
    const r = (await e.lanzar('fetch', pedir('', 'navigate'))) as { texto: string };
    expect(r.texto).toBe('cache:./');
  });
  it('una navegación desconocida sin red devuelve index.html', async () => {
    const e = entorno(FICHEROS, null);
    await e.lanzar('install');
    const r = (await e.lanzar('fetch', pedir('otra', 'navigate'))) as { texto: string };
    expect(r.texto).toBe('cache:./');
  });
  it('los assets con hash van caché primero, sin tocar la red', async () => {
    const e = entorno(FICHEROS, { './assets/index-abc.js': 'otro' });
    await e.lanzar('install');
    const r = (await e.lanzar('fetch', pedir('assets/index-abc.js'))) as { texto: string };
    expect(r.texto).toBe('cache:assets/index-abc.js');
  });
  it('al activar borra solo las cachés propias antiguas', async () => {
    const e = entorno(FICHEROS, null, ['app-0.9', 'app-1.0', 'ajena-1']);
    await e.lanzar('activate');
    expect([...e.cachesMem.keys()].sort()).toEqual(['ajena-1', 'app-1.0']);
  });
  it('ignora peticiones que no son GET', async () => {
    const e = entorno(FICHEROS, null);
    await e.lanzar('fetch', { request: { method: 'POST', mode: 'cors', url: 'https://x.test/app/' } });
    expect(e.estado.respondido).toBe(false);
  });
});

describe('huella', () => {
  it('es estable y no depende del orden', () => {
    expect(huella(['a', 'b'])).toBe(huella(['b', 'a']));
    expect(huella(['a', 'b'])).not.toBe(huella(['a', 'c']));
  });
});
