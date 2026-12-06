# 0002. Política del service worker: red primero para el índice, caché primero para assets

- **Estado**: aceptado
- **Fecha**: 2026-12-05
- **Origen**: tarea 346 del hub (decisión de política); norma en `standards/perfiles/web-spa/pwa.md`.

## Contexto
La app debe abrir sin red tras la primera visita y, con red, recibir las versiones nuevas al abrirla. Los ficheros de `assets/` llevan hash de contenido en el nombre; `index.html` no.

## Opciones consideradas
| Opción | Coste / consecuencias |
|---|---|
| A. Caché primero para todo | Offline inmediato, pero `index.html` puede quedar viejo y apuntar a assets ya borrados. |
| B. Red primero para todo | Siempre actual, pero lento sin red buena y gasta ancho de banda en assets inmutables. |
| C. Red primero para `index.html`, caché primero para el resto | Actual y rápido; algo más de código. |

## Decisión
Opción C, generada por `src/sw/generar.ts` y emitida por el plugin de `vite.config.ts`:
- `index.html` y navegaciones: red primero; si falla, caché y, como último recurso, `./`.
- Assets con hash, manifest e iconos: caché primero; si faltan, red y se guardan.
- Caché `randomizer-<versión>` (versión de `package.json`; sin huella: `sw.js` cambia con la lista de ficheros y se reinstala igualmente); al activar se borran las cachés propias antiguas. El precache incluye el bundle y todo `public/`.
- Test del shell: `src/sw/generar.test.ts`; comprobación sin red: `npm run e2e`.

## Consecuencias
- Una versión nueva llega al abrir la app con conexión.
- Para volver atrás hay que publicar una versión nueva que revierta el código; la caché no se baja.
- Falta el script `version:sync` de la regla de release web: la versión visible no se deriva aún de `package.json`.
