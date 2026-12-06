// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { almacen } from './almacen';
import { mostrarAvisoPrivacidad, TEXTO_PRIVACIDAD } from './privacidad';

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<main id="app"></main>';
  almacen.cambiar((e) => ({ ...e, ajustes: { ...e.ajustes, avisoPrivacidad: false } }));
});

describe('mostrarAvisoPrivacidad', () => {
  it('muestra el aviso antes de #app y lo retira al aceptar sin volver a salir', () => {
    mostrarAvisoPrivacidad();
    const aviso = document.querySelector('.aviso-privacidad')!;
    expect(aviso.textContent).toContain(TEXTO_PRIVACIDAD);
    expect(aviso.nextElementSibling?.id).toBe('app');
    aviso.querySelector('button')!.click();
    expect(document.querySelector('.aviso-privacidad')).toBeNull();
    expect(almacen.leer().ajustes.avisoPrivacidad).toBe(true);
    mostrarAvisoPrivacidad();
    expect(document.querySelector('.aviso-privacidad')).toBeNull();
  });
});
