// Regenera src/core/iconos.ts desde el catálogo común de iconos (templates/icons.json).
// Uso: node scripts/gen-iconos.mjs [ruta/icons.json]  (o variable ICONS_JSON; por defecto ~/.claude/templates/icons.json)
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const ruta = process.argv[2] ?? process.env.ICONS_JSON ?? join(homedir(), '.claude', 'templates', 'icons.json');
const { iconos } = JSON.parse(readFileSync(ruta, 'utf8'));
const lineas = Object.entries(iconos).map(([n, t]) => `  ${n}: '${t.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}',`);

const salida = `/** Iconos del catálogo común (cuadrícula 24x24, trazo, currentColor). GENERADO: node scripts/gen-iconos.mjs; no editar a mano. */
const TRAZOS = {
${lineas.join('\n')}
} as const;

export type NombreIcono = keyof typeof TRAZOS;

/** Tamaños permitidos (ux/iconos): 16 px en tablas y botones; 20 px en títulos y menú. */
export type TamIcono = 16 | 20;

export function icono(nombre: NombreIcono, tam: TamIcono = 20): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(tam));
  svg.setAttribute('height', String(tam));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = TRAZOS[nombre];
  return svg;
}
`;
writeFileSync('src/core/iconos.ts', salida);
console.log(`src/core/iconos.ts regenerado (${lineas.length} iconos) desde ${ruta}`);
