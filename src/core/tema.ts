import type { Tema } from './estado';

/** Aplica el tema a toda la app; «sistema» deja que decida el navegador. */
export function aplicarTema(t: Tema): void {
  const raiz = document.documentElement;
  if (t === 'sistema') delete raiz.dataset.theme;
  else raiz.dataset.theme = t === 'claro' ? 'light' : 'dark';
  const color = getComputedStyle(raiz).getPropertyValue('--bg').trim();
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    const m = meta as HTMLMetaElement;
    m.dataset.defecto ??= m.content;
    // Con tema manual, ambos metas llevan el color elegido; con «sistema» vuelven a los de cada esquema.
    m.content = t === 'sistema' ? m.dataset.defecto : color || m.dataset.defecto;
  }
}
