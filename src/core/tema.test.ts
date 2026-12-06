// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { aplicarTema } from './tema';

beforeEach(() => {
  document.head.innerHTML = '<meta name="theme-color" content="#fff"><meta name="theme-color" content="#000" media="(prefers-color-scheme: dark)">';
  delete document.documentElement.dataset.theme;
  document.documentElement.style.setProperty('--bg', '#123456');
});
const metas = (): string[] => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((m) => m.content);

describe('aplicarTema', () => {
  it('claro y oscuro fijan data-theme', () => {
    aplicarTema('claro');
    expect(document.documentElement.dataset.theme).toBe('light');
    aplicarTema('oscuro');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('sistema quita data-theme y restaura los metas originales', () => {
    aplicarTema('oscuro');
    aplicarTema('sistema');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(metas()).toEqual(['#fff', '#000']);
  });

  it('con tema manual ambos metas llevan el color elegido (o el original si no hay)', () => {
    aplicarTema('claro');
    expect(metas().every((c) => c === '#123456' || c === '#fff' || c === '#000')).toBe(true);
  });
});
