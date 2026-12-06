# Datos entre versiones

Origen: tarea 349 del hub (plantilla `templates/datos-y-migraciones.md`; regla `standards/ingenieria/datos-y-migraciones/almacen-documento.md`). Decisión: [ADR 0003](adr/0003-datos-locales-y-persistencia.md).

Los datos no se pierden al actualizar la app. Mecanismo:

1. **Documento versionado**: `version` (actual: `VERSION_ESTADO = 3` en `src/core/estado.ts`). Un único documento JSON en `localStorage`, clave `randomizer.estado`, escrito entero en cada cambio.
2. **Lectura**: `cargarEstado` parsea y `sanear` completa y corrige cada campo; si el JSON está dañado se parte del estado inicial. `migrar` aplica los pasos de versión en versión (hoy v1→v2→v3). Antes de migrar se guarda una copia (ver 3). No hay rechazo de versión más nueva al arrancar (pendiente de decidir).
3. **Copias**: Ajustes → Datos → Exportar / Importar (JSON con `app`, `version`, `exportado` y `datos`). Importar valida y **reemplaza** (no fusiona), tras confirmación; si falla no cambia nada. Copias automáticas (`src/core/copias.ts`, clave `randomizer.copias`, últimas 7): antes de migrar, importar o restaurar, y una diaria; Ajustes → Datos permite restaurar una (guarda antes el estado actual). No hay aviso por tiempo sin exportar.
4. **Almacenamiento**: Safari en pestaña puede purgar los datos; la PWA instalada no. Al arrancar se pide `navigator.storage.persist()` y Ajustes → Datos muestra el resultado.

## Cómo cambiar el esquema
1. Subir `VERSION_ESTADO` y añadir el paso en `migrar` (`src/core/estado.ts`).
2. Guardar el fixture de la versión anterior en `src/juego/fixtures/` (o junto al test que lo use).
3. Añadir un test que lo migre a la actual comprobando que no se pierde nada.
4. Anotarlo aquí y subir la versión de la app.

## Historial de esquema
- **v1**: versión inicial (app 0.4.0): `ajustes`, `decisiones`, `historial` y `progreso` (puntos, contadores, logros, `funciones`, `disenos`, `disenoActivo`).
- **v2** (tarea 351, estándar de gamificación): `progreso.disenos` pasa a `progreso.compras` (ids en propiedad) y desaparece `funciones` (se deriva de los logros). `migrar` en `src/core/estado.ts` lo aplica al leer y al importar; los ids que ya no existen en el catálogo se ignoran. Fixture: `src/juego/fixtures/estado-v1.json`; test: `src/juego/contrato.test.ts`.
- **v3** (tarea 363): progreso.compras y disenoActivo pasan a progreso.nivel y progreso.nivelEquipado ({ moneda, dado }, 0 = de serie). La moneda conserva el nivel más alto de los diseños que tenía y el equipado; el dado empieza en 0. Fixture: `src/juego/fixtures/estado-v2.json`; test en `src/juego/contrato.test.ts`.

## Tienda por niveles (esquema v3)
- Cada aparato (`moneda`, `dado`) tiene una escalera en `ESCALERAS` (`src/juego/catalogo-tienda.ts`): el índice es el nivel y el 0 es de serie. Moneda: 6 niveles (precios 0, 50, 100, 250, 500, 1000); dado: 5 (0, 50, 100, 250, 500).
- `progreso.nivel[aparato]` es el nivel alcanzado y `progreso.nivelEquipado[aparato]` el que se pinta (siempre ≤ alcanzado). `sanear` descarta valores fuera de rango.
- `subirNivel` (`src/juego/tienda.ts`) solo sube al siguiente nivel y descuenta su precio; en el máximo no deja subir. `equipar` admite cualquier nivel ya alcanzado.
- Los ids de nivel no se reutilizan ni se renombran; un logro de tipo `articulo` concede el nivel con ese id (y los anteriores).

## Privacidad y retención
- `ajustes.guardarHistorico` (por defecto `true`): con `false`, `anotar` no añade al histórico ni se actualiza el historial de cada decisión. `ajustes.avisoPrivacidad` marca que el aviso de la primera apertura ya se aceptó. Ambos se completan con su valor por defecto al leer, sin cambiar de versión de esquema.
- Retención declarada (`RETENCION` en `src/core/privacidad.ts`, mostrada en Ajustes): decisiones hasta que se borren; histórico, últimas 500 tiradas; historial de cada decisión, últimos 20 resultados.
