# Auditoría de estándares

Origen: tarea 336 del hub (revisión punto por punto; aquí solo se documenta, no se corrige).
Primera auditoría: 2026-12-05 sobre la app 0.4.0 (entonces «A Suertes»; tarea 336). Perfil: PWA (`perfiles/web-spa`).
Reauditado el 2026-12-06 (app 0.18.1): `perfiles/web-spa` y `CLAUDE.md` global/proyecto (tarea 401) `ux` parte 1 (tarea 402), parte 2 (tarea 403) `producto` (tarea 404) `producto/gamificacion` (tarea 405) `ingenieria`/`stacks` (tarea 406) y `calidad`/`seguridad` (tarea 407). `entrega` y `docs` (tarea 408). Toda la auditoría está al día con 0.18.1.
Rutas de estándar relativas a `~/.claude/standards/`.

Estados: **Cumple** · **No cumple** · **Parcial** (se cuenta como no cumple y enlaza su tarea) · **No verificable** (necesita dispositivo real o herramienta no ejecutada).
Los incumplimientos enlazan a su tarea del hub (`#N`) o a una excepción (`EX-n`, al final). `Propuesta` = sin tarea todavía; se decidirá si se crea tarea o se acepta como excepción.

## perfiles/web-spa/general.md

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 401 del hub). Lo anterior era de 0.4.0.

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Stack `js-plano` o `angular-typescript` declarado en `CLAUDE.md` | No cumple | TypeScript + Vite sin framework; `CLAUDE.md` no declara stack. EX-1 |
| Sin backend, telemetría ni push; datos solo en el dispositivo | Cumple | Documento en `localStorage` (`src/core/estado.ts`, ADR 0003). Que el documento no esté en IndexedDB y las copias automáticas se revisan en la auditoría de `ingenieria`. |
| Exportar e importar los datos | Cumple | Ajustes → Datos (`src/core/intercambio.ts`, ADR 0003). Antes: #345 |
| Sin `.env` por defecto | Cumple | No hay ficheros `.env`. |
| En local siempre `localhost`, nunca `127.0.0.1` | Cumple | Sin `127.0.0.1` en `scripts/` ni `src/`; `scripts/servidor.mjs` escucha en `localhost`. EX-2 retirada. |
| Publicar en GitHub Pages tras cada release | Cumple | `.github/workflows/deploy.yml` en push a `main`. |
| Escaneo de secretos del repo antes de publicar | Cumple | `npm run secretos` (`scripts/secretos.mjs`, sin dependencias, sobre `git ls-files`) y paso previo al build en `.github/workflows/deploy.yml`. Antes: #409 (P-1) |
| Sin CI por defecto: mismos pasos que `templates/ci-web-plano.yml` | Cumple | `deploy.yml` ejecuta `npm test`, `npm run build` y `npm run e2e` (Chromium) antes de desplegar, más `npm audit`. |
| Reglas de `ux` aplicables | Ver secciones `ux` | — |

## perfiles/web-spa/pwa.md

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 401 del hub).

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| README explica la instalación en iPhone | Cumple | `README.md`, «Instalar en iPhone». |
| Prueba manual en iPhone real al tocar manifest, SW o almacenamiento | No verificable | Plan en `docs/plan-pruebas.md`; el registro de ejecución sigue sin ninguna prueba en iPhone real. |
| Manifest: `name`, `short_name`, `start_url`, `scope` relativos, `display: standalone`, `theme_color`, `background_color` | Cumple | `public/manifest.webmanifest`. |
| Manifest: `id` | Cumple | `public/manifest.webmanifest`: `"id": "./"` (relativo, resuelto contra `start_url`). #491 |
| Iconos 192 y 512 `any`, 512 `maskable` y SVG | Cumple | `public/manifest.webmanifest`: `cara-192`, `cara-512`, `cara-512-maskable` y `cara.svg` (`npm run icons`). |
| `index.html`: `viewport-fit=cover`, `apple-touch-icon` | Cumple | `index.html`. |
| `index.html`: `theme-color` por esquema claro y oscuro | Cumple | Dos metas con `media`. Antes: #343 |
| `index.html`: `apple-mobile-web-app-capable` y `apple-mobile-web-app-title` | Cumple | Añadidas (título `Suerte echada`, igual que `short_name`). #413 (antes P-3) |
| SW: red primero con caché de respaldo y `index.html` como último recurso | Cumple | `src/sw/generar.ts` (índice red primero, assets caché primero), ADR 0002. Antes: #346 |
| SW: caché `<app>-<versión>` | Cumple | `randomizer-<versión>` (`vite.config.ts`, ADR 0002). Antes: #414 |
| SW: al activar borra cachés propias antiguas | Cumple | Evento `activate`; test en `src/sw/generar.test.ts`. |
| Lista de ficheros del shell completa y con test que lo comprueba | Cumple | Lista generada del bundle y de `public/`; test «precarga todos los ficheros del shell». |
| Funciona sin conexión tras la primera visita; e2e sin red | Cumple | `npm run e2e` (Playwright, ver EX-6). Antes: #347 |
| Se actualiza al abrirla con conexión | Cumple | Índice red primero, `skipWaiting` + `clients.claim`. |
| Sin push ni notificaciones del sistema | Cumple | No se usan ni `setAppBadge`. |
| `navigator.storage.persist()` al arrancar y resultado en Ajustes | Cumple | Se pide en `main.ts` y Ajustes → Datos muestra el resultado (`src/core/persistencia.ts`, `src/pantallas/ajustes.ts`). Antes: #415 (antes #344) |
| Puertas de prueba solo en `localhost` | Cumple | No existen (`?hoy` y globales ausentes). |
| HTTP solo en `localhost`; fuera, HTTPS | Cumple | GitHub Pages sirve por HTTPS. |

## CLAUDE.md global, rules y CLAUDE.md del proyecto

Auditado el 2026-12-06 con la app en 0.18.1 (tarea 401 del hub).

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Global: `CLAUDE.md` de proyecto con `perfil`, `estándares: vX.Y.Z` y contexto | Cumple | `perfil: web-spa`, `estándares: v0.18.1` (se sube con la app), `tipo: nuevo` y `contexto: personal`. Tarea 496. |
| Global: ≤ 30 líneas | Cumple | 29 líneas. |
| Global: excepciones a los estándares con motivo | Cumple | `CLAUDE.md` lista EX-1 y EX-6 con motivo (EX-5 cerrada, #556); detalle en esta auditoría. #418, #498 |
| Global: stack declarado | Cumple | `CLAUDE.md` declara `stack: TypeScript + Vite sin framework (EX-1)`. #498 |
| Proyecto: `src/randomizers/<id>/index.ts` por aleatorizador, registrado en `main.ts` | Cumple | `moneda/`, `dado/` (`Tirable`) y `decisiones/` exportan su módulo y se registran en `main.ts`; `inicio` recibe los tirables con `crearInicio`. #497 |
| Proyecto: `src/core/`, `src/juego/`, `public/`, `vite.config.ts` (plugin de `sw.js`) | Cumple | Coincide con el árbol. |
| Proyecto: comandos `dev`, `build`, `preview`, `capturas`, `e2e` | Cumple | `package.json`; `capturas` falla con scroll a 375×667 y usa `PW_CANAL`; `e2e` comprueba la tirada rápida fuera del histórico. |
| Proyecto: sin framework, TypeScript estricto, `base: './'`, textos en español | Cumple | `vite.config.ts`, `tsconfig.json`. |
| Proyecto: aleatoriedad con `crypto.getRandomValues` | No verificable | Revisar en la auditoría de `ingenieria`. |
| Proyecto: `docs/` con ADR, `datos-y-migraciones.md` y esta auditoría, enlazados desde el README | Cumple | `docs/` y `README.md`. |
| Rules (`innegociables.md`, `registro-hub.md`) | Cumple en lo de este área | Sin `.env` ni secretos a la vista en el repo (TLS y supresiones no revisados aquí); vulnerabilidades y despliegues se revisan en `calidad`/`seguridad` y `entrega`. |
| Índice global: carpetas de `standards/` citadas existen | Cumple | `calidad`, `docs`, `entrega`, `general`, `ia`, `ingenieria`, `perfiles`, `proceso`, `producto`, `seguridad`, `stacks`, `ux`. |

## ux, parte 1: accesibilidad, color, tipografía, iconos y tema

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 402 del hub). Sustituye a las secciones accesibilidad, fuente y tema-claro-oscuro de 0.4.0. El resto de `ux` está en la sección siguiente (tarea 403).

### accesibilidad (general y movil)
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| WCAG 2.2 AA; excepción registrada en `CLAUDE.md` | Parcial | Sin excepción de WCAG necesaria; `CLAUDE.md` ya tiene sección Excepciones (#418). |
| Contraste de texto normal ≥ 4,5:1 y grande ≥ 3:1 | Parcial | Medido: texto y `--muted` ≥ 5,8 en claro y oscuro; `--accent` 4,60–5,02. Falla `.boton.peligro-lleno` en oscuro (1,90). #422 |
| Contraste de componentes (borde de campo y botón) ≥ 3:1 | No cumple | `--border` claro: 2,54 sobre superficie y 2,33 sobre fondo (oscuro 3,04 y 3,67 cumple). #421 (antes P-4) |
| Tokens validados por `design-tokens.test.js` | No cumple | Sin test de contraste. #423 |
| Anillo de foco visible, nunca `outline: none` | Cumple | `outline: 3px solid var(--foco)` en todos los controles (primario al 55 %, 3 px). |
| Objetivo táctil 44×44 | Cumple | `src/estilos.css` (`.boton`, `.chip`, `.atajo`, `.icono-boton`, pestañas). |
| Usable al 200 % de zoom, sin scroll horizontal; no se bloquea el zoom | No verificable | El viewport no bloquea el zoom y `npm run capturas` falla con scroll horizontal; el zoom al 200 % no se ha probado. Resto de px: #429 |
| `prefers-reduced-motion` | Cumple | Regla CSS y `reducirMovimiento()`. |
| `lang="es"` | Cumple | `index.html`. |
| Teclado: orden, sin trampas, foco devuelto | Cumple | Diálogo nativo, flechas/Inicio/Fin en pestañas, enlace «Saltar al contenido». |
| Nombre accesible en iconos; `aria-live` en avisos; `aria-current` | Cumple | `aria-hidden` en SVG, `aria-label` en botones de icono, `role="status"`/`alert`, `aria-current="page"`. |
| Campo con `<label>`; error enlazado (`aria-describedby`) y anunciado | Cumple | Etiquetas y `role="alert"`; los controles apuntan al error con `aria-describedby` mientras hay error. |
| Un `h1` por vista y landmarks | Cumple | `h1` único en `header`, `nav` y `main`. |
| El color no es el único portador | Cumple | Estados con texto y `aria-pressed`/`aria-current`; no se ha revisado pantalla por pantalla. |

### iconos
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Solo iconos del catálogo `templates/icons.json` | Cumple | `src/core/iconos.ts` se genera con `npm run iconos` (`scripts/gen-iconos.mjs`) desde el catálogo; no se edita a mano. |
| Tamaños 16 y 20 px | Cumple | `icono()` solo admite 16 o 20 (`TamIcono`); pestañas 20, botones 16. |
| Sin emoji en la interfaz | Cumple | Pestañas, saldo, enlace de logros, flechas y caras de moneda usan iconos del catálogo (src/core/iconos.ts, catalogo-tienda.ts). |
| Color heredado (`currentColor`) | Cumple | `src/core/iconos.ts`. |
| Icono solo con texto de ayuda y `aria-label` | Cumple | Exportar, importar y borrar llevan `title` y `aria-label`. |
| Botones principales con icono + texto | Cumple | La acción principal es la propia pieza; «Vaciar histórico» lleva icono y texto; Exportar e importar son secundarios y llevan solo icono. |

### fuente y encabezados
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Fuente del sistema sin descargar | Cumple | `system-ui, -apple-system, sans-serif`; no se empaqueta fuente. |
| Familia `'Segoe UI', system-ui` (web) y `-apple-system, BlinkMacSystemFont` (iPhone); `1rem/1.5` (1,45 iPhone) | Cumple | `body` con `'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif`, `1rem/1.5` y `1.45` en iPhone (`@supports (-webkit-touch-callout: none)`). |
| Texto en rem | Cumple | Caras de moneda y dado en 3,5 rem, iconos de pestaña en 1,5 rem (1,25 rem en compacto); `body` en 1 rem. #429, #509 (antes P-7) |
| Pesos solo 400 y 600 | Cumple | Todos los `font-weight` de `estilos.css` son 400 o 600 (#506). |
| Controles con `font: inherit` | Cumple | Regla global `button, input, select, textarea { font: inherit }` en `estilos.css` (#507). |
| `-webkit-text-size-adjust: 100%` y `tap-highlight` transparente | Cumple | `html { -webkit-text-size-adjust: 100% }` y `* { -webkit-tap-highlight-color: transparent }` en `estilos.css`. #428 (antes P-7) |
| Texto secundario ≥ 0,82 rem, nunca < 0,72 rem | Cumple | Mínimo 0,72 rem (pestañas), resto ≥ 0,85. |
| Monoespaciada solo para código; `tabular-nums` en cifras | Cumple | Sin monoespaciada; `tabular-nums` en contadores y tabla. |
| Escala de títulos h1 1.5 / h2 1.125 / h3 1, interlineado 1.25, peso 600 | Cumple | `h1, h2, h3` con interlineado 1,25; h2 1,125 rem y h3 1 rem en todas las vistas. #510 (antes #430) |
| Un solo h1; sin saltar niveles | Cumple | `h1` en `header`; `h2` por panel; `h3` dentro. |

### tema-claro-oscuro
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Sigue `prefers-color-scheme`; valores Auto / Claro / Oscuro; inicial Auto | Cumple | Ajustes → Apariencia ofrece Auto / Claro / Oscuro (`NOMBRE_TEMA` en `src/pantallas/ajustes.ts`); el valor interno sigue siendo `sistema`. |
| Guardado por app | Cumple | En el documento `randomizer.estado`, `ajustes.tema`. |
| `data-theme` con `light` / `dark` y `:root:not(...)` bajo `@media` | Cumple | `data-theme` con `light` / `dark` en `estilos.css`, `tema.ts` y el script de `index.html`; los valores del estado siguen siendo `claro` / `oscuro` / `sistema`. |
| Tema manual aplicado antes de pintar | Cumple | Script en línea en `index.html` lee `ajustes.tema` de `localStorage` y fija `data-theme` antes del primer pintado; `main.ts` lo mantiene después. |
| `theme-color` doble con `media` y `color-scheme` declarado | Cumple | `index.html`; `:root { color-scheme: light dark }`. |
| Sin tema fijo | Cumple | — |

## ux, parte 2: componentes, pantallas, navegación, estados y movimiento

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 403 del hub). Sustituye a las secciones `ux/*/movil.md` de 0.4.0. En iPhone mandan los `movil.md` sobre los `general.md`/`web.md` de escritorio (p. ej. botón de 44 px, no 32 px; radio 12 px, no 6 px).

### buttons
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Variantes principal, secundario y peligro; texto con verbo | Cumple | `.boton`, `.secundario`, `.peligro`; textos «Guardar cambios», «Vaciar histórico», «Eliminar». |
| Objetivos 44×44 con 8 px de separación; radio 12; peso 600 | Cumple | `.boton.secundario`, `.icono-boton`, `.acciones`. |
| Botón principal de 44 px | Cumple | `.boton` principal con `min-height: 44px` y sin ancho mínimo (tarea 516). |
| Botón flotante de 58 px, uno por pantalla | Cumple | `.boton-flotante` en Inicio, sobre las pestañas; la pieza también se puede tocar (#515). |
| Nada depende de `:hover`; ningún gesto es la única vía | Cumple | Sin `:hover` ni gestos. |
| Foco: anillo de 3 px del primario al 55 % | Cumple | `outline: 3px solid var(--foco)` (`--foco` = `--accent` al 55 %), offset 2 px. #517 (antes P-5). Aviso: en tema claro el anillo contrasta ~2,2:1 con el fondo (< 3:1 de WCAG 1.4.11); lo fija la regla. |
| Deshabilitado atenuado sin `title` del motivo | Cumple | `opacity: .6` y sin `title`. |
| Acción en curso con indicador | No aplica | Las tiradas son síncronas y animadas; no hay operaciones largas. |

### campos, label y textarea
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Alto 44 y fuente ≥ 16 px; radio 10; borde 1 px | Cumple | `.panel .campo input` 44 px; select/textarea 48 px. |
| Selectores nativos; teclado correcto; sin autofoco al abrir | Cumple | `<select>` y `type="number"`; el foco solo se mueve al editar. |
| Error con borde de peligro y validación al salir del campo | Cumple | `aria-invalid` con borde `--peligro`, mensaje bajo el campo y validación en `blur` y al enviar (`decisiones/index.ts`). |
| Ancho según el contenido, sin 100 % por defecto | Cumple | Título y opciones a `min(100%, 28rem)`, selectores al ancho de su contenido y tiradas a 150 px (tarea 522). |
| Etiqueta encima, `<label>` asociado, sin dos puntos | Cumple | `label.campo`. |
| Textarea móvil: 4 filas fijas, sin atajo de envío, fuente ≥ 16 px | Cumple | `rows=4` en `decisiones/index.ts`; `ux/textarea/movil.md`. |
| Obligatorios con asterisco; ayuda bajo el campo, no en el placeholder | Cumple | `campo()` añade `*` (aria-hidden + `aria-required`) y `small.ayuda` bajo el control; etiquetas en `--muted`. |
| Fuente de la app en textarea | Cumple | `font: inherit`. |

### dialogos y notificaciones
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Diálogo modal con fondo atenuado, Esc cierra, foco inicial en «Cancelar», acción principal a la derecha, verbo concreto, borrar en rojo | Cumple | `src/core/dialogo.ts` (`<dialog>` nativo). |
| Hoja inferior de 92 %, radio superior 20 px | Cumple | .dialogo (src/estilos.css): hoja inferior de 92 % de alto máximo, radio superior 20 px y zona segura; centrada desde 700 px. #438, #518 |
| Reversible se ejecuta con «Deshacer»; solo lo irreversible confirma | Cumple | Eliminar decisión, eliminar del histórico y vaciar histórico se ejecutan y ofrecen «Deshacer» (`avisar` con acción, `restaurarRegistros`); importar y restaurar siguen confirmando. #439 |
| Aviso centrado sobre las pestañas, `100vw − 32 px`, uno a la vez, `role="status"` | Cumple | `.aviso`, `src/core/aviso.ts`. |
| Éxito y Deshacer 8 s; acción «Deshacer» de 44 px | Cumple | `DURACION_MS` = 8 s en `src/core/aviso.ts`; `.aviso-accion` de 44 px; los errores van en línea con `role="alert"`. #440, #439, #520 (antes P-6) |
| Sin notificaciones del sistema | Cumple | No se usan. |

### menu y tabs
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Pestañas fijas abajo, 2-5 destinos, icono + texto, `aria-current`, alto 58, icono 24, texto 0,72 rem | Cumple | 4 pestañas (`src/main.ts`, `--alto-pestanas: 58px`); iconos del catálogo. |
| Sin submenús, menú contextual ni barra lateral; pantallas anexas con acceso | Cumple | Solo el selector segmentado de Decisiones; Tienda, Logros y Resto cuelgan de enlaces de su pantalla. |
| Pestañas con flechas, primera pestaña al abrir | No cumple | Sin flechas, inactivas con `tabindex=-1` y abre en Lista. #434 |
| Flechas, Inicio y Fin en la barra principal | Cumple | `nav` en `src/main.ts`. |

### tablas y listas
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Filas de lista en contenedor; título en 600 y dato debajo; acción a la derecha; `overflow-wrap: anywhere` | Cumple | `.fila-historico`, `.texto-historico`. |
| Fila de 60 px mínimo | Cumple | `.fila-historico` `min-height: 60px`. #525 |
| Paginación solo con más de 10 filas, página de 10 y selector | Cumple | `historico.ts`: controles debajo, solo con más de 10 filas, página de 10 con selector 10/20/50; vuelve a la 1 al buscar. #446, #526 |
| Ordenación, cebra, cabecera y relleno de `tablas/web.md` | Cumple | `.tabla-resultados`: orden por cabecera con flecha, cebra, cabecera fija en minúsculas, 8 px y 0,875 rem. #447, #527 |
| Acciones por fila con icono, ayuda y confirmación al destruir | Cumple | `borrar` con `aria-label`, `title` y `confirmar`. |
| Tabla vacía con frase accionable | Parcial | Frase sin acción. #449 |
| Búsqueda y filtros con más de 10 filas | Cumple | Caja «Buscar» y botón «Limpiar» en el histórico con más de 10 decisiones (`UMBRAL_BUSQUEDA`), sin tildes ni mayúsculas, y «Nada coincide. Limpia la búsqueda». Sin filtros: no hay columnas de categoría o estado. #537 |

### layout, radio, bordes y separadores
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| `viewport-fit=cover`, zonas seguras, 150 px abajo, `min-height: 100dvh`, un solo scroll | Cumple | `body`. |
| Columna de 720 px, 16 px laterales y 12 px arriba | Cumple | `#app` 720 px y `body` 12 px arriba. #452 |
| Valores de la escala 4·8·12·16·24·32 | Cumple | `gap`, `padding` y `margin` de `estilos.css` solo usan valores de la escala (antes 2, 6, 10, 14 y 20 px). #453 |
| Contenedores 14 px, botones 12, campos 10, píldoras completas | Cumple | `--radio-cont: 14px` en `.panel`, `.tarjeta` y `.grupo`; botones `--radio` 12, campos `--radio-ctl` 10. #450, #530 |
| Sombra solo en contenedores y botón flotante, `0 1px 2px` y `0 4px 14px` al 6 % | Cumple | `--sombra` 0 1px 2px al 6 % (sin sombra en oscuro) y `.dialogo` 0 4px 14px al 6 %. #451, #531 (antes P-7) |
| Tarjeta plana con borde y sin sombra; un botón por tarjeta | Cumple | `.tarjeta`, `.tarjeta-tienda`. |
| Filas de lista sin borde | Cumple | `.fila-historico` y `.fila-seccion` sin `border-bottom`; la lista se separa con `gap` de 8 px. #448 |
| Separar con espacio antes que con línea; línea de 1 px en `--border` | Cumple | `.subpanel` y `.fila-seccion` usan `--border`. |
| Rejillas adaptables, sin columnas fijas | Cumple | `auto-fill`/`auto-fit` con `minmax` en `.logros.rejilla`, `.catalogo` y `.rejilla-escenas.multi`. #454 |
| Barra de scroll fina con colores del tema | Cumple | `html` y `.dialogo`: `scrollbar-width: thin` y `scrollbar-color: var(--border) transparent`. |

### responsive, estados y movimiento
| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Diseñar para 375 y comprobar 320 y 430, sin scroll horizontal | Cumple | `npm run capturas` mide 320/375/430 y apaisado y falla con scroll horizontal. |
| Probar en iPhone real | No verificable | Plan en `docs/plan-pruebas.md`; registro sin ejecuciones. |
| Vista apaisada reorganizada, nada oculto | Cumple | `@media (orientation: landscape)`. |
| Cuatro estados por vista | Parcial | Vacío con icono, frase y acción; error con texto; sin carga ni operaciones largas. |
| Error con qué pasó y qué hacer, en castellano, sin trazas | Cumple | «No se pudo guardar: los datos se perderán al cerrar la app». |
| Transiciones de 150 ms solo en color/fondo/borde/sombra/opacidad; movimiento reducido | Cumple | `.boton` anima color, fondo, borde, sombra y opacidad a 150 ms; movimiento reducido con `transition-duration` y `animation-duration` a 0,01 ms global. |
| Progreso con barra si se conoce el porcentaje | Cumple | `<progress>` en Logros. |
| Breadcrumb, stepper, accordion, toolbar, chips, badges, formulario agrupado, ventana, reglas-lista | No aplica | La app no tiene esos componentes; los chips de Inicio son un selector exclusivo con `aria-pressed` y 44 px (manda `movil`). |

## producto (idioma, formatos, microcopy, glosario)

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 404 del hub). Gamificación va en la tarea 405.

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| UI en es-ES; `lang="es"` | Cumple | `index.html`; todos los textos en castellano. |
| Ningún texto visible en el código; claves en `src/i18n/<idioma>.json` | Cumple | Textos en `src/i18n/es.json`, leídos con `t(clave, params)` (`src/i18n/t.ts`); `src/i18n/sin-literales.test.ts` falla si aparece un texto visible literal o una clave sin uso. Quedan fuera el `<title>` estático de `index.html` y glifos sin letras. Antes: #458 |
| Código (identificadores, rutas, logs) en inglés | Cumple | Excepción EX-7: carpetas, ficheros y funciones en castellano porque el dominio y la especificación están en castellano. #459, #539 |
| Errores de datos ya en castellano | Cumple | Mensajes de `intercambio.ts` y `logica.ts` salen en castellano. |
| Fecha `dd/MM/yyyy`, hora 24 h, `Europe/Madrid` al mostrar | No aplica | La app no muestra fechas ni horas. |
| Almacenar en UTC ISO-8601 | Cumple | `anotar` y `registrar` guardan `toISOString()`. |
| Día de calendario en `Europe/Madrid` | Cumple | `diaMadrid` (`src/core/dia.ts`) da el día del fichero exportado, `la-suerte-esta-echada-AAAA-MM-DD.json`. |
| Números con la API de localización | Cumple | `numero` (`src/core/numero.ts`, `Intl.NumberFormat('es-ES', { useGrouping: 'always' })`) da puntos, precios y límites con punto de miles también en 1.000. #546 (antes #466) |
| Orden de textos con `localeCompare('es')` | No aplica | No se ordenan textos. |
| Tuteo, llano, sin jerga | Cumple | Los errores de importación (`src/core/intercambio.ts`) dicen qué pasó y qué hacer, sin «JSON» ni «esquema». Antes: #463 |
| Un concepto, un verbo; vocabulario del glosario | Cumple | Accesos «Tirar moneda» y «Tirar dado (d6)»; la pestaña del histórico se llama «Histórico» y «Resultados» solo es la subvista de Decisiones (#464). |
| Error: qué pasó y qué hacer, sin trazas | Parcial | Los de guardado y tienda sí; los de importación no. #463 |
| Destructivas: nombrar lo que se elimina y confirmar | Cumple | «Se borrará «X» y su historial…». |
| Estados vacíos: qué falta y acción | Cumple | Icono, frase y botón «Crear la primera» en Resultados y Lista. |
| Sin signos de exclamación | Cumple | «De canto» en `src/core/rapida.ts` y `src/juego/catalogo-logros.ts`; «Logro desbloqueado:» en `src/core/tirada.ts` (tarea 542). |
| `docs/glosario.md` del proyecto | Cumple | Existe con términos, sinónimos «no usar» y pendientes por confirmar (#461). |

## producto/gamificacion

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 405 del hub). La app usa niveles por aparato (moneda 6, dado 5) en lugar de artículos sueltos; el contrato lo cubre con «nivel» como artículo.

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| Una sola moneda (puntos) | Cumple | `src/juego/economia.ts`. |
| Puntos por acción en una tabla única; bonus en el logro; precios en el catálogo | Cumple | `PUNTOS`, `recompensa` en `catalogo-logros.ts`, `precio` en `catalogo-tienda.ts`. |
| Ganar y gastar puras, con motivo | Cumple | `ganar`, `contarTirada`, `subirNivel` devuelven `Cambio` con `Motivo`. |
| Primer artículo alcanzable en la primera sesión | Cumple | 50 puntos y 10 por tirada. |
| Módulos `logros`, `tienda`, `economia`, `catalogo-*`; catálogo solo datos; interfaz sin lógica | Cumple | `src/juego/`; los catálogos no importan módulos del juego. |
| `tienda` único módulo que resta saldo | Cumple | `subirNivel` resta el saldo; `economia.ganar` solo suma y rechaza importes negativos. #469, #549 |
| Catálogo declarativo, ids estables, serie a precio 0 | Cumple | `catalogo.test.ts` (ids únicos, minúsculas y guiones; serie gratuita). |
| Estado mínimo (ids y contadores), sin derivables | Cumple | `progreso.nivel`, `nivelEquipado`, `logros`, contadores. |
| Saldo nunca negativo; id desconocido se ignora | Cumple | Tests «sin saldo…» y migración. |
| Migración con versión | Cumple | `VERSION_ESTADO` y fixtures v1 y v2. |
| Logros y Tienda desde Inicio, Ajustes o Perfil, sin pestaña | Cumple | Se abren desde Inicio con el enlace «🏆 N/M logros ›» y el saldo 🪙. Antes: #467 |
| Saldo en la cabecera de ambas | Cumple | `.saldo` en las dos pantallas. |
| Logros por categoría con progreso; tienda con motivo visible de lo no comprable | Cumple | `<progress>` y «faltan N»; botón deshabilitado. |
| Aviso al desbloquear o comprar con nombre y recompensa | Parcial | Sin recompensa. #468 |
| Tests de contrato: desbloqueo, compra sin saldo, idempotencia, migración | Cumple | `src/juego/contrato.test.ts` y `catalogo.test.ts`. |

## ingenieria y stacks (js-plano / web-spa)

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 406 del hub).

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| configuración: sin `.env`, sin credenciales ni secretos en el código | Cumple | No hay configuración por entorno ni secretos. |
| configuración: modo seguro sin perfil | No aplica | App estática sin servidor. |
| datos: un solo documento con versión, escrito de una vez, tras un adaptador intercambiable | Cumple | Adaptador `Almacen` y tests en memoria; `localStorage` y campo `version`. Excepción EX-8. #470, #570 |
| datos: paso `N → N+1` en código, fixture y test por versión | Cumple | `migrar`, `src/juego/fixtures/estado-v1.json` y `estado-v2.json`, `contrato.test.ts`. |
| datos: documento de esquema más nuevo, error claro sin modificar nada | No cumple | `cargarEstado` lo sanea y reescribe; solo `importar` lo rechaza. #471 |
| datos: copia automática antes de migrar, importar o restaurar y diaria (7) | Cumple | `src/core/copias.ts` (últimas 7 en `randomizer.copias`): `cargarEstado` copia antes de migrar, `Tienda.reemplazar` antes de importar o restaurar, `crearTienda` hace la diaria; Ajustes → Datos restaura. Tests en `copias.test.ts`. #472 |
| datos: sanear descartando solo lo irrecuperable; lo derivable se calcula | Cumple | `sanear`; nivel y puntos son contadores, no indicadores reiniciables. |
| errores: mensaje breve en castellano, sin trazas; sin `console.log` | Cumple | Sin `console.log` en `src/`; solo `console.warn` en el fallo de registro del SW. |
| errores: no tragar excepciones | Cumple | El registro del SW avisa con `console.warn` si falla; el resto de `catch` vacíos llevan motivo. #473, #553 |
| datos de usuario sin escapar en HTML | Cumple | `innerHTML` solo con cadenas fijas (`escenario.ts`, `iconos.ts`); el resto con `textContent`. |
| js-plano: sin bundler ni `dependencies`, estructura `css/ js/ tests/ tools/` | No cumple | Vite, TypeScript y Vitest como `devDependencies`; `src/` y `scripts/`. EX-1 |
| js-plano: pruebas con `node --test` y e2e por CDP | No cumple | Vitest y Playwright. EX-1 y EX-6 |
| js-plano: scripts `start`, `test`, `icons`, `version:sync` | Cumple | `start` (Vite), `test`, `icons` y `version:sync` (`scripts/version-sync.mjs`). #474 |
| js-plano: Node fijado en `engines` | Cumple | `package.json` fija `engines.node` en `>=22 <23`, igual que el workflow. #555 |
| js-plano: servidor local con lista blanca, `nosniff`, `no-cache` y solo `127.0.0.1` | No cumple | `scripts/servidor.mjs` en `localhost` sin cabeceras. #476 (conflicto con `web-spa/general.md`) |
| js-plano: lógica en módulos puros y DOM aparte | Cumple | `src/core`, `src/juego` y `logica.ts` sin DOM; pantallas aparte. |
| js-plano: fichero nuevo fuera del shell del SW | Cumple | Lista generada del bundle y de `public/`, con test. |

## calidad y seguridad (incluye innegociables)

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 407 del hub). Sustituye a la sección `calidad` de 0.4.0.

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| análisis estático: linter y analizador del stack | Cumple | ESLint con typescript-eslint y eslint-plugin-security (`npm run lint`, en CI), más `tsc --noEmit` estricto. Config propia en la raíz porque la plantilla es de Angular; exclusiones justificadas en el fichero (revisar 2027-06-06). #557 (antes P-9) |
| análisis estático: dependencias comprobadas | Cumple | `npm audit` ejecutado el 2026-12-06 (resultado abajo). |
| análisis estático: sin exclusiones; herramientas no ejecutadas declaradas | Cumple | Sin supresiones; este documento declara lo no ejecutado. |
| umbrales: críticas y altas de dependencias, 0 | Cumple | `npm audit` (2026-12-06) da 0 tras actualizar a `vitest@5.1.2` y `vite@8.4.1`. #556 (cierra EX-5) |
| umbrales: cobertura de líneas ≥ 70 % | Cumple | `npm run cobertura` (v8, umbral 70 en `vite.config.ts`, también en CI): 96,82 % de líneas el 2026-12-06 con 241 tests; excluidos solo `main.ts`, `.d.ts` y tests. #479, #558, #577 (antes P-9) |
| definición de hecho: criterio verificado, tests del módulo y suite una vez | Cumple | 126 tests en 14 ficheros en verde (2026-12-06); cada tarea cierra con build y tests. |
| definición de hecho: README y `docs/` coherentes | Parcial | Ver la sección `entrega y docs` (tarea 408). |
| pruebas: unitarios de lógica pura; tiempo y almacén por parámetro | Cumple | `ahora`, `Almacen` y `generador` inyectados; tests junto al código. |
| pruebas: negativos y límites en la entrada | Cumple | `intercambio.test.ts`, `logica.test.ts` (validación, límites, fichero enorme). |
| pruebas: e2e sin dependencias por CDP | No cumple | Playwright. EX-6 |
| pruebas: test del shell del SW | Cumple | `src/sw/generar.test.ts`. Antes: #346 |
| pruebas: plan de pruebas manual del iPhone | Cumple | `docs/plan-pruebas.md`: casos IP-01 a IP-08 con pasos y registro de ejecución. |
| revisión de código: cambios pequeños, un propósito | Cumple | Un commit por tarea. |
| revisión independiente en cambios no triviales | No verificable | No consta. |
| privacidad: datos solo en el dispositivo, sin envío | Cumple | Sin red salvo la carga de la propia app. |
| privacidad: exportar e importar JSON versionado | Cumple | `src/core/intercambio.ts`. Antes: #345 |
| privacidad: aviso tras 14 días sin exportar | Cumple | `src/core/recordatorio.ts`: fecha de la última exportación (o del primer uso) en localStorage; aviso al abrir y en Ajustes → Datos. Antes: #481 |
| privacidad: información en la primera apertura, desactivar y borrar; retención declarada | Cumple | Aviso inicial `src/core/privacidad.ts`; interruptor «Guardar histórico de tiradas» y retención en Ajustes. Antes: #482 |
| privacidad: sin afirmar conformidad RGPD, ENS ni ISO 27001 | Cumple | No se afirma. |
| secretos: ningún secreto ni `.env` en el repositorio | Cumple | `git ls-files` sin `.env`, claves ni `data.db`. |
| secretos: escáner antes de entregar y en CI | Cumple | `scripts/secretos.mjs` y `deploy.yml`. Antes: #409 |
| validación: 1 MB, saneado campo a campo, sin `innerHTML` con datos externos | Cumple | Saneado y límite correctos; `f.size` se comprueba antes de leer el fichero (#562). |
| innegociables: sin TLS desactivado | Cumple | Sin `strict-ssl`, `insecure` ni equivalentes en scripts, workflow ni `package.json`. |
| innegociables: sin datos reales de clientes a servicios externos | Cumple | App personal sin datos de clientes. |
| innegociables: despliegues solo con autorización | Cumple | Publicación en Pages cubierta por la regla de release web. |

`npm audit` (2026-12-06): 6 vulnerabilidades en desarrollo (`tinypool` crítica vía `vitest`); corregidas con `vitest@5.1.2` y `vite@8.4.1` (#556): 0 abiertas.

## entrega y docs

Reauditado el 2026-12-06 con la app en 0.18.1 (tarea 408 del hub). Sustituye a la sección `entrega` de 0.4.0.

| Norma | Estado | Evidencia / enlace |
|---|---|---|
| ci-cd: etapas instalar, test, construir, análisis y dependencias | Cumple | `deploy.yml`: `npm ci`, `npm test`, `npm run build` (incluye typecheck), `npm run e2e` y `npm audit --audit-level=high`. |
| ci-cd: disparo en PR y push; sin despliegue automático en personal | No cumple | Solo push a `main`, que despliega siempre. #484 |
| ci-cd: runtime fijado y lockfile; sin secretos en el pipeline | Cumple | Node 22, `npm ci`, sin secretos. |
| commits: una línea, imperativo, español, sin prefijos; rama actual; sin secretos ni artefactos | Cumple | `git log`; `dist/` y `capturas/` en `.gitignore`; sin etiquetas ni `CHANGELOG`. |
| operación: despliegue solo con autorización | Cumple | La publicación en Pages la cubre la regla de release web. |
| versionado: SemVer 0.x y versión en un solo fichero | Cumple | `package.json` 0.18.1; ningún otro fichero repite el número salvo el historial de esquema. |
| versionado: `estándares: vX.Y.Z` subido con la app | No cumple | `estándares: v1`. #416 |
| versionado web: derivados con `npm run version:sync` | Cumple | `version:sync` sincroniza `package-lock.json`; la versión visible y `VERSION` del SW salen de `package.json` en el build. #474 |
| versionado web: prueba manual en iPhone al tocar manifest, SW o almacenamiento | No verificable | Plan en `docs/plan-pruebas.md`; registro sin ejecuciones. |
| docs/adr: ADR por decisión, ruta, secciones, estados y origen | Cumple | 0001-0003 con Estado, Fecha, Origen, Contexto, Opciones, Decisión y Consecuencias. |
| docs: `CLAUDE.md` ≤ 30 líneas y documentos con origen | Cumple | 20 líneas; ADR y auditoría indican tarea y fecha. |
| docs: `requisitos.md`, `plan-pruebas.md`, `seguridad/informe-seguridad.md` | Cumple | Existen los tres, enlazados desde el README. #566, #567 |
| docs/readme: secciones de la plantilla y «qué no hace» | Cumple | `README.md`: Requisitos, Instalación y uso, Comandos, Estructura, Documentación y Qué no hace. #485 |
| docs/readme: comandos y estructura reales | Cumple | README describe Inicio con moneda y dado, la pestaña Decisiones y el hash real (`#decisiones`). #486, #565 |

## Excepciones y propuestas

- **EX-1** Stack: TypeScript + Vite sin framework no coincide con `js-plano` ni `angular-typescript`; decidir si se declara «js-plano con TypeScript» en `CLAUDE.md`.
- **EX-2** (retirada en 0.18.1) `scripts/` ya usa `localhost`.
- **EX-3** (cerrada, #515) Inicio ya no tiene barra de 56 px: la acción principal es el botón flotante de 58 px.
- **EX-4** (cerrada, #525) Filas del histórico de 60 px mínimo, según la regla; ya no hay excepción.
- **EX-5** (cerrada, #556) Vulnerabilidades solo de desarrollo: se actualizó a `vitest@5.1.2` y `vite@8.4.1` el 2026-12-06 y `npm audit` da 0; ya no hay excepción.
- **EX-6** e2e con Playwright en lugar de CDP sin dependencias (decisión de #347; `playwright` ya es dependencia de desarrollo por `npm run capturas`).
- **EX-7** (decisión de #539) Identificadores, rutas y funciones en castellano (`src/pantallas`, `src/juego`, `estado.ts`, `anotar`…): el dominio y la especificación de la app están en castellano y renombrar es un cambio grande sin beneficio; no hay logs (sin `console.*`).
- **EX-8** (decisión de #550, registrada en #570) El documento vive en `localStorage` con campo `version` en lugar de IndexedDB con `schemaVersion`: es un único documento pequeño, síncrono y sin backend, y migrar no aporta beneficio. Motivo y alternativas en [ADR 0003](adr/0003-datos-locales-y-persistencia.md).
- **P-1** a **P-3** pasaron a tareas #409-#413 (2026-12-06). **P-4** (contraste y scroll horizontal: ver #421-#423; scroll horizontal ya medido por `capturas`). **P-5** pasó a #437. **P-6** pasó a #438-#440. **P-7** Ajustes de estilo: fuente en #425-#429; layout, radio y sombra en #450-#452; `overflow-wrap` ya cumple. **P-8** pasó a #432. **P-9** pasó a #478 y #479.
