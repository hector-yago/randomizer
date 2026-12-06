import { describe, expect, it } from 'vitest';
import { avisoExportacion, CLAVE_ULTIMA_EXPORTACION, diasSinExportar, marcarExportacion } from './recordatorio';

function mem(): Pick<Storage, 'getItem' | 'setItem'> {
  const d = new Map<string, string>();
  return { getItem: (k) => d.get(k) ?? null, setItem: (k, v) => void d.set(k, v) };
}
const dia = (n: number): Date => new Date(Date.UTC(2026, 0, 1) + n * 86400000);

describe('recordatorio de exportación', () => {
  it('sin exportar cuenta desde el primer uso y avisa al pasar 14 días', () => {
    const m = mem();
    expect(diasSinExportar(dia(0), m)).toBe(0);
    expect(avisoExportacion(dia(14), m)).toBeNull();
    expect(avisoExportacion(dia(15), m)).toContain('15 días');
  });
  it('exportar reinicia la cuenta', () => {
    const m = mem();
    diasSinExportar(dia(0), m);
    marcarExportacion(dia(20), m);
    expect(m.getItem(CLAVE_ULTIMA_EXPORTACION)).toBe(dia(20).toISOString());
    expect(avisoExportacion(dia(30), m)).toBeNull();
    expect(avisoExportacion(dia(35), m)).not.toBeNull();
  });
  it('sin almacenamiento no avisa', () => {
    expect(avisoExportacion(dia(99), null)).toBeNull();
  });
});
