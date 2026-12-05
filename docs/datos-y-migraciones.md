# Datos entre versiones

Origen: tarea 349 del hub (plantilla `templates/datos-y-migraciones.md`; regla `standards/ingenieria/datos-y-migraciones/almacen-documento.md`). Decisión: [ADR 0003](adr/0003-datos-locales-y-persistencia.md).

Los datos no se pierden al actualizar la app. Mecanismo:

1. **Documento versionado**: `version` (actual: `VERSION_ESTADO = 1` en `src/core/estado.ts`). Un único documento JSON en `localStorage`, clave `randomizer.estado`, escrito entero en cada cambio.
2. **Lectura**: `cargarEstado` parsea y `sanear` completa y corrige cada campo; si el JSON está dañado se parte del estado inicial. Hoy **no hay migraciones por pasos**: solo existe la versión 1. Tampoco hay copia previa ni rechazo de versión más nueva al arrancar (pendiente de decidir cuando aparezca la versión 2).
3. **Copias manuales**: Ajustes → Datos → Exportar / Importar (JSON con `app`, `version`, `exportado` y `datos`). Importar valida y **reemplaza** (no fusiona), tras confirmación; si falla no cambia nada. No hay aviso por tiempo sin exportar.
4. **Almacenamiento**: Safari en pestaña puede purgar los datos; la PWA instalada no. Al arrancar se pide `navigator.storage.persist()` y Ajustes → Datos muestra el resultado.

## Cómo cambiar el esquema
1. Subir `VERSION_ESTADO` y añadir el paso de migración en `src/core/estado.ts` (hoy `sanear`).
2. Guardar el fixture de la versión anterior en `src/core/fixtures/v<N>.json` (la carpeta no existe aún).
3. Añadir un test que lo migre a la actual comprobando que no se pierde nada.
4. Anotarlo aquí y subir la versión de la app.

## Historial de esquema
- **v1**: versión inicial (app 0.4.0): `ajustes`, `decisiones`, `historial` y `progreso` (puntos, contadores, logros, funciones, diseños).
