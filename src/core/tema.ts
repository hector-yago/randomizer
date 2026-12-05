import type { Tema } from './estado';

/** Aplica el tema a toda la app; «sistema» deja que decida el navegador. */
export function aplicarTema(t: Tema): void {
  const raiz = document.documentElement;
  if (t === 'sistema') delete raiz.dataset.tema;
  else raiz.dataset.tema = t;
  const color = getComputedStyle(raiz).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color || '#1f2937');
}
