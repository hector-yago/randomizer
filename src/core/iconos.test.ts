// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { icono } from './iconos';

describe('icono', () => {
  it('crea un SVG decorativo con el trazo del catálogo', () => {
    const s = icono('trash');
    expect(s.tagName.toLowerCase()).toBe('svg');
    expect(s.getAttribute('aria-hidden')).toBe('true');
    expect(s.getAttribute('stroke')).toBe('currentColor');
    expect(s.innerHTML).toContain('path');
  });

  it('usa 20 px por defecto y admite 16', () => {
    expect(icono('plus').getAttribute('width')).toBe('20');
    expect(icono('plus', 16).getAttribute('height')).toBe('16');
  });
});
