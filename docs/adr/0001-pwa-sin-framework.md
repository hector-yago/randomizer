# 0001. PWA sin framework, TypeScript y Vite en GitHub Pages

- **Estado**: aceptado
- **Fecha**: 2026-12-05 (registra decisiones tomadas desde el inicio del proyecto)
- **Origen**: tarea 349 del hub; decisiones heredadas del perfil `web-spa` (`standards/perfiles/web-spa/`).

## Contexto
App personal de aleatorizadores que debe funcionar sin conexión, instalarse en iPhone sin tienda de aplicaciones y no tener backend.

## Opciones consideradas
| Opción | Coste / consecuencias |
|---|---|
| A. PWA con TypeScript estricto y Vite, sin framework | Poco código y build mínimo; la UI se monta a mano con DOM. |
| B. PWA con framework (Angular u otro) | Más estructura, pero más dependencias y peso para una app pequeña. |
| C. App nativa iOS | Requiere tienda o firma; descartada por el perfil. |

## Decisión
Opción A, servida desde GitHub Pages (`.github/workflows/deploy.yml`, push a `main`) con rutas relativas (`base: './'`). Un módulo por aleatorizador (`src/randomizers/<id>`), pantallas en `src/pantallas/`, lógica pura y testeada en `src/core/`. Aleatoriedad con `crypto.getRandomValues`. Textos en español.

## Consecuencias
- El stack (TypeScript + Vite sin framework) no coincide con `js-plano` ni `angular-typescript`: queda como excepción EX-1 en `docs/auditoria-estandares.md`.
- Sin backend ni telemetría: los datos viven en el dispositivo (ADR 0003).
