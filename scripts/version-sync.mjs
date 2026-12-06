// Sincroniza los derivados de la versión con package.json (la fuente única).
// Derivados: package-lock.json (raíz y paquete ""); la versión visible y VERSION del SW
// los inyecta `vite build` leyendo package.json, así que no hay fichero que reescribir.
import { readFileSync, writeFileSync } from 'node:fs';

const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), 'utf8'));
const { version } = leer('../package.json');
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  console.error(`Versión no válida en package.json: ${version}`);
  process.exit(1);
}

const rutaLock = new URL('../package-lock.json', import.meta.url);
const lock = leer('../package-lock.json');
const cambia = lock.version !== version || lock.packages?.['']?.version !== version;
if (cambia) {
  lock.version = version;
  if (lock.packages?.['']) lock.packages[''].version = version;
  writeFileSync(rutaLock, `${JSON.stringify(lock, null, 2)}\n`);
}
console.log(cambia ? `package-lock.json actualizado a ${version}` : `Derivados ya en ${version}`);
