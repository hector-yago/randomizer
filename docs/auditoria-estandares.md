# Auditoría de estándares

Origen: tarea 336 del hub (revisión punto por punto; aquí solo se documenta, no se corrige).
Fecha: 2026-12-05 · App: A Suertes 0.4.0 (auditada antes del release 0.5.0) · Perfil: PWA (`perfiles/web-spa`).
Rutas de estándar relativas a `~/.claude/standards/`.

Estados: **Cumple** · **No cumple** · **Parcial** (se cuenta como no cumple y enlaza su tarea) · **No verificable** (necesita dispositivo real o herramienta no ejecutada).
Los incumplimientos enlazan a su tarea del hub (`#N`) o a una excepción (`EX-n`, al final). `Propuesta` = sin tarea todavía; se decidirá si se crea tarea o se acepta como excepción.

## perfiles/web-spa/general.md

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Stack `js-plano` o `angular-typescript` declarado en `CLAUDE.md` | No cumple | La app es TypeScript + Vite sin framework y `CLAUDE.md` no declara stack. EX-1 |
| Sin backend, telemetría ni push; datos solo en el dispositivo | Cumple | Todo en `localStorage` (`src/core/estado.ts`). |
| Exportar e importar los datos | No cumple | No existe. #345 |
| Sin `.env` por defecto | Cumple | No hay ficheros `.env`. |
| En local siempre `localhost`, nunca `127.0.0.1` | No cumple | `scripts/capturas.mjs` sirve y navega en `127.0.0.1`. EX-2 |
| Publicar en GitHub Pages tras cada release | Cumple | `.github/workflows/deploy.yml` en push a `main`. |
| Escaneo de secretos del repo antes de publicar | No cumple | No hay escaneo. Propuesta (P-1) |
| Sin CI por defecto: mismos pasos que `templates/ci-web-plano.yml` en local | Parcial | El workflow solo construye; `npm test` no forma parte del despliegue. Propuesta (P-2) |
| Reglas de `ux` aplicables: accesibilidad, tema, color, tipografía y estados | Ver secciones `ux` | — |

## perfiles/web-spa/pwa.md

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| README explica la instalación en iPhone | Cumple | `README.md`, «Instalar en iPhone». |
| Prueba manual en iPhone real al tocar manifest, SW o almacenamiento | No verificable | Sin registro de prueba en iPhone. |
| Manifest: `name`, `short_name`, `start_url`, `scope` relativos, `display: standalone`, `theme_color`, `background_color` | Cumple | `public/manifest.webmanifest`. |
| Manifest: `id` | No cumple | Falta. Propuesta (P-3) |
| Iconos 192 y 512 `any`, 512 `maskable` y SVG | No cumple | Hay 180 y 512 con `purpose: "any maskable"` juntos; sin 192 ni SVG. Propuesta (P-3) |
| `index.html`: `viewport-fit=cover`, `apple-touch-icon` | Cumple | `index.html`. |
| `index.html`: `theme-color` por esquema claro y oscuro | No cumple | Un solo meta. #343 |
| `index.html`: `apple-mobile-web-app-capable` y `apple-mobile-web-app-title` | No cumple | Faltan. Propuesta (P-3) |
| SW: red primero con caché de respaldo y `index.html` como último recurso | No cumple | `vite.config.ts` es caché-primero. #346 |
| SW: caché `<app>-<versión>` | No cumple | Usa `randomizer-<marca de tiempo>`. #346 |
| SW: al activar borra cachés propias antiguas | Cumple | Evento `activate` en `vite.config.ts`. |
| Lista de ficheros del shell completa y con test que lo comprueba | Parcial | La lista se genera del bundle (completa) pero no hay test. #346 |
| Funciona sin conexión tras la primera visita; e2e sin red | Parcial | Precache implementado; sin e2e. #347 |
| Se actualiza al abrirla con conexión | Cumple | `skipWaiting` + `clients.claim` con caché nueva por build. |
| Sin push ni notificaciones del sistema | Cumple | No se usan. |
| `navigator.storage.persist()` al arrancar y resultado en Ajustes | No cumple | No se llama. #344 |
| Puertas de prueba solo en `localhost` | Cumple | No existen. |
| HTTP solo en `localhost`; fuera, HTTPS | Cumple | GitHub Pages sirve por HTTPS. |

## ux/*/movil.md

### accesibilidad
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Zona táctil de 44×44 px | Cumple | `.boton`, `.chip`, `.atajo`, `.opcion`, `.volver`, pestañas ≥ 44 px (`src/estilos.css`). |
| VoiceOver: nombre accesible, `aria-live` en avisos, `aria-current` en pestaña activa | Cumple | Iconos con `aria-hidden` y texto visible; `role="status"`; `src/main.ts`. |
| `prefers-reduced-motion` sin transiciones | Cumple | Regla CSS y `reducirMovimiento()` en el escenario. |
| Contraste en claro y oscuro | No verificable | No se ha medido. Propuesta (P-4) |

### buttons
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Objetivos de 44×44 con 8 px de separación | Cumple | Separaciones de 8 px en `.acciones`, `.chips`, `.atajos`. |
| Botón de 44 px, radio 12, peso 600, principal relleno | Cumple | `.boton`, `--radio: 12px`. |
| Botón flotante de 58 px, redondo, abajo a la derecha | No cumple | El botón principal (#339) es una barra centrada de 56 px. EX-3 |
| Nada depende de `:hover` | Cumple | No hay reglas `:hover`. |
| Foco visible: anillo de 3 px del color primario al 55 % | No cumple | Anillo de 3 px sólido en `var(--fg)`. Propuesta (P-5) |
| Ningún gesto es la única vía | Cumple | No hay gestos. |

### campos
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Alto 44 px y fuente ≥ 16 px | Cumple | `.campo input` 48 px / 1.25 rem; `select` hereda 16 px. |
| Radio 10 px, borde 1 px | Cumple | `--radio-ctl`. |
| Selectores nativos de iOS | Cumple | `<select>` y `<input type=number>` nativos. |
| Teclado correcto y sin autofoco al abrir | Cumple | `inputmode="numeric"`; el foco solo se mueve al pulsar «Editar». |

### dialogos
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Confirmaciones y formularios en hoja inferior | No cumple | Se usa `confirm()` nativo (borrar decisión, vaciar histórico). Propuesta (P-6) |
| Lo reversible se ejecuta y ofrece «Deshacer»; solo lo irreversible confirma | No cumple | Borrar decisión pide confirmación y no ofrece deshacer. Propuesta (P-6) |

### fuente
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Fuente del sistema a 16 px, interlineado 1,45 | Parcial | Fuente y tamaño correctos; interlineado 1,4. Propuesta (P-7) |
| Tamaños en `rem` | Parcial | Mayoría en `rem`; las caras de moneda y dado usan `px`. Propuesta (P-7) |
| `-webkit-text-size-adjust: 100%` y `-webkit-tap-highlight-color: transparent` | No cumple | Ausentes. Propuesta (P-7) |
| Texto secundario ≥ 0,82 rem, nunca < 0,72 rem | Cumple | Mínimo usado 0,85 rem. |

### layout
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Columna de 720 px como máximo, 16 px laterales y 12 px arriba | Parcial | 480 px y 16 px laterales; arriba 16 px. Propuesta (P-7) |
| `viewport-fit=cover` y zonas seguras | Cumple | `index.html`, `env(safe-area-inset-*)`. |
| Reservar ≈150 px abajo más zona segura | Cumple | `body { padding-bottom: calc(150px + env(safe-area-inset-bottom)) }`. |
| `min-height: 100dvh` y un solo scroll | Cumple | `body`. |

### menu
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Pestañas fijas abajo, 2-5 destinos, icono + texto, `aria-current="page"` | Cumple | 3 pestañas (`src/main.ts`). |
| Alto 58 px, icono 24 px, texto 0,72 rem | Cumple | Corregido en #348 (`--alto-pestanas: 58px`, icono 24 px, texto 0,72 rem). |
| Sin submenús, menú contextual ni barra lateral | Cumple | «…» del Histórico es un panel en línea, no un menú flotante (#340). |
| Acción principal como botón flotante sobre las pestañas | Cumple | Solo en Inicio (#339); ver EX-3 sobre su forma. |

### notificaciones
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Aviso flotante centrado sobre las pestañas, ancho máx. `100vw − 32 px` | Cumple | `.aviso`. |
| Uno a la vez | Cumple | `src/core/aviso.ts` reutiliza una sola zona. |
| Éxito y «Deshacer» 8 s; error hasta cerrarlo | No cumple | Siempre 6 s, sin acción ni cierre. Propuesta (P-6) |
| Acción única «Deshacer» subrayada de 44 px | No cumple | No hay acción. Propuesta (P-6) |
| Sin notificaciones del sistema | Cumple | No se usan. |

### radio
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Contenedores, listas y tarjetas 14 px | No cumple | `--radio: 12px`. Propuesta (P-7) |
| Botones 12 px, campos 10 px | Cumple | — |
| Píldoras con radio completo | Cumple | `.chip` 999 px. |
| Sombra suave solo en contenedores y botón flotante (`0 1px 2px` y `0 4px 14px` al 6 %) | No cumple | `0 1px 3px` al 12 %. Propuesta (P-7) |

### responsive
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Diseñar para 375 px y comprobar 320 y 430 | Cumple | `npm run capturas` genera las tres (#339-#341). |
| Probar en iPhone real | No verificable | Sin registro. |
| Sin scroll horizontal | No verificable | No hay comprobación automática. Propuesta (P-4) |

### tablas
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Datos como filas de lista en contenedor con radio 14 px | Parcial | Filas dentro del panel (12 px). Propuesta (P-7) |
| Fila de 60 px mínimo | No cumple | Las filas del Histórico (≈ 48 px) se compactaron para evitar scroll (#340). EX-4 |
| Cabeceras de sección y filtros arriba a ancho completo | Parcial | Filtro dentro de «…», no arriba (#340). EX-4 |
| Filas largas con `overflow-wrap: anywhere` | No cumple | Sin la regla. Propuesta (P-7) |

### tema-claro-oscuro
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Sigue `prefers-color-scheme` con opción manual guardada | Cumple | `src/core/tema.ts`, Ajustes → Apariencia. |
| Tema manual aplicado antes de pintar | No cumple | Se aplica desde `main.ts` tras montar el DOM; puede parpadear. Propuesta (P-8) |
| `theme-color` doble con `media` | Cumple | Corregido en #343. |
| `color-scheme` declarado | Cumple | `:root { color-scheme: light dark }`. |

## calidad

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| análisis-estático: linter y analizador del stack | No cumple | Solo `tsc --noEmit` estricto; sin linter. Propuesta (P-9) |
| análisis-estático: comprobar dependencias | No cumple | `npm audit` (2026-12-05): 0 en producción; 6 en desarrollo (1 crítica en `tinypool`, vía `vitest`). EX-5 |
| análisis-estático: exclusiones justificadas, herramientas no ejecutadas declaradas | Cumple | Sin exclusiones; este documento declara lo no ejecutado. |
| definición-de-hecho: criterio verificado y tests del módulo | Cumple | Cada tarea del hub se cierra con build y tests. |
| umbrales-cobertura: cobertura ≥ 70 % | No verificable | Sin herramienta de cobertura instalada; no se estima. Propuesta (P-9) |
| umbrales-cobertura: vulnerabilidades críticas y altas, 0 | No cumple | Ver `npm audit` arriba. EX-5 |
| pruebas: tests unitarios de la lógica pura | Cumple | 67 tests Vitest sobre `src/core` y `src/randomizers`. |
| pruebas: lógica dependiente del entorno es pura | Cumple | Generador, almacén y fecha por parámetro. |
| pruebas: e2e sin red | No cumple | #347 (la regla pide CDP sin dependencias; la tarea usa Playwright, ver EX-6). |
| pruebas: test del shell del SW | No cumple | #346 |
| revisión-código: cambios pequeños y de un solo propósito | Cumple | Un commit por tarea. |
| revisión-código: revisión independiente en cambios no triviales | No verificable | No consta. |

## entrega

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| ci-cd: etapas instalar, test, construir, análisis, dependencias | Parcial | El workflow instala y construye; sin test ni análisis. Propuesta (P-2) |
| ci-cd: ejecución reproducible (runtime fijado, lockfile) | Cumple | Node 22 y `npm ci`. |
| ci-cd: sin secretos en el pipeline | Cumple | — |
| commits-y-push: mensaje en una línea, imperativo, en español, sin prefijos | Cumple | `git log`. |
| commits-y-push: rama actual, sin secretos ni artefactos | Cumple | `capturas/` y `dist/` en `.gitignore`. |
| operación: despliegue solo con autorización | Cumple | La publicación en Pages la cubre la regla de release web. |
| versionado: SemVer en 0.x y versión en un solo fichero | Cumple | `package.json` 0.4.0. |
| versionado web: derivados con `npm run version:sync` | No cumple | No existe el script; la caché del SW usa marca de tiempo. #346 |
| versionado web: prueba manual en iPhone al tocar manifest, SW o almacenamiento | No verificable | Sin registro. |

## Excepciones y propuestas

- **EX-1** Stack: TypeScript + Vite sin framework no coincide con `js-plano` ni `angular-typescript`; decidir si se declara «js-plano con TypeScript» en `CLAUDE.md`.
- **EX-2** `scripts/capturas.mjs` usa `127.0.0.1`: es un servidor efímero sin datos reales; se acepta hasta cambiarlo a `localhost`.
- **EX-3** Botón principal de Inicio como barra de 56 px centrada (decisión de #339, alternativa A) en lugar de flotante redondo de 58 px.
- **EX-4** Histórico compacto con filtro en «…» para evitar scroll (decisión de #340); incumple altura de fila y posición del filtro de `ux/tablas/movil.md`.
- **EX-5** Vulnerabilidades solo de desarrollo (`vitest`/`vite`/`esbuild`); actualizar implica salto mayor de Vitest. Fecha de revisión: 2027-01-05.
- **EX-6** e2e con Playwright en lugar de CDP sin dependencias (decisión de #347; `playwright` ya es dependencia de desarrollo por `npm run capturas`).
- **P-1** Escaneo de secretos antes de publicar. **P-2** Añadir `npm test` y `npm audit` al workflow. **P-3** Manifest e `index.html`: `id`, iconos 192/512/maskable/SVG y metas `apple-mobile-web-app-*`. **P-4** Medir contraste y scroll horizontal en capturas. **P-5** Anillo de foco al 55 % del primario. **P-6** Hoja inferior y «Deshacer» en lugar de `confirm()`; avisos de 8 s. **P-7** Ajustes de estilo: interlineado 1,45, `rem`, `text-size-adjust`, `tap-highlight`, 12 px arriba, radio 14, sombra, `overflow-wrap`. **P-8** Aplicar el tema antes de pintar. **P-9** Linter y cobertura.
