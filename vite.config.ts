import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { generarSw, huella } from './src/sw/generar';

const { version: VERSION } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

/** Ficheros de public/ (se copian tal cual al build), con ruta relativa. */
function ficherosPublicos(dir = 'public', prefijo = ''): string[] {
  return readdirSync(new URL(`./${dir}/`, import.meta.url), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? ficherosPublicos(`${dir}/${d.name}`, `${prefijo}${d.name}/`) : [`${prefijo}${d.name}`],
  );
}

/** Genera dist/sw.js con la lista real de ficheros (precache offline). */
function swPrecache(): Plugin {
  return {
    name: 'sw-precache',
    apply: 'build',
    generateBundle(_o, bundle) {
      const files = ['./', ...Object.keys(bundle), ...ficherosPublicos()];
      const source = generarSw([...new Set(files)], 'randomizer', `${VERSION}-${huella(files)}`);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  define: { __VERSION_APP__: JSON.stringify(VERSION) },
  plugins: [swPrecache()],
});
