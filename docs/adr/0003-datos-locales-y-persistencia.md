# 0003. Datos en un documento local versionado, con exportar/importar y almacenamiento persistente

- **Estado**: aceptado
- **Fecha**: 2026-12-05
- **Origen**: tareas 344 y 345 del hub; norma en `standards/ingenieria/datos-y-migraciones/almacen-documento.md`.

## Contexto
Sin backend, todo (ajustes, decisiones, histórico, puntos y niveles de la tienda) debe guardarse en el dispositivo y poder salvarse si el navegador purga el almacenamiento.

## Opciones consideradas
| Opción | Coste / consecuencias |
|---|---|
| A. Un documento JSON en `localStorage` | Simple y síncrono; límite de unos 5 MB, suficiente (histórico acotado). |
| B. IndexedDB | Más capacidad y atomicidad; más código asíncrono. No se necesita hoy. |
| C. Un valor por clave | Estados parciales inconsistentes al fallar a mitad. |

## Decisión
Opción A: un único documento bajo la clave `randomizer.estado` con campo `version` (`src/core/estado.ts`), saneado al leer (lo inválido vuelve a su valor por defecto). Copias manuales: Ajustes → Datos → Exportar/Importar JSON (`src/core/intercambio.ts`), que valida app, versión y forma antes de reemplazar y no toca nada si falla. Al arrancar se pide `navigator.storage.persist()` y Ajustes muestra el resultado (`src/core/persistencia.ts`).

## Consecuencias
- Cambiar el esquema obliga a subir `VERSION_ESTADO` y seguir `docs/datos-y-migraciones.md`.
- La importación reemplaza todo (no fusiona); el usuario confirma antes.
- Safari en pestaña puede purgar datos aunque se pida persistencia: la PWA instalada no.
