# randomizer
perfil: web-spa
stack: TypeScript + Vite sin framework (EX-1)
estándares: v0.18.1
tipo: nuevo · contexto: personal

PWA de aleatorizadores (moneda, dados…), offline, instalable, desplegada en GitHub Pages.

## Estructura
- `src/core/`: tipos y utilidades comunes.
- `src/i18n/`: `es.json` (claves `área.pantalla.elemento`) y `t(clave, params)`; ningún texto visible literal fuera de aquí (lo vigila `sin-literales.test.ts`).
- `src/juego/`: logros y tienda por niveles (contrato `standards/producto/gamificacion`): `catalogo-*` (datos; `ESCALERAS` moneda 6 niveles y dado 5), `economia`, `logros`, `tienda` (`subirNivel` solo al siguiente, `equipar` cualquier nivel alcanzado); tests de contrato en `contrato.test.ts`.
- `src/randomizers/<id>/index.ts`: un módulo por aleatorizador (exporta un `Randomizer`; moneda y dado, un `Tirable`); se registra en `src/main.ts`.
- `public/`: manifest e iconos (`npm run icons` los regenera).
- `vite.config.ts`: plugin que emite `sw.js` con precache de todo el build.

## Comandos
- `npm run dev` / `npm run build` (typecheck + dist) / `npm run preview` / `npm run cobertura` (v8, umbral 70 % de líneas; tests de DOM con `// @vitest-environment happy-dom`).
- `npm run lint`: ESLint (`eslint.config.mjs`, typescript-eslint + eslint-plugin-security); exclusiones justificadas dentro del fichero, revisar 2027-06-06.
- `npm run capturas [-- pantalla…]`: Playwright (Edge del sistema, `PW_CANAL` para cambiarlo) sobre `dist`; guarda capturas a 320/375/430 en `capturas/` y falla si hay scroll a 375x667. Ejecutar tras `build`.
- `npm run e2e`: Playwright sirve `dist` (escucha en 127.0.0.1, se visita como localhost), deja que el service worker se instale, corta la red y comprueba que la app carga, tira y comprueba que la tirada rápida no entra en el histórico. Ejecutar tras `build`.

## Reglas
- Sin framework; TypeScript estricto; rutas relativas (`base: './'`) por GitHub Pages.
- Aleatoriedad con `crypto.getRandomValues`. Textos en español.
- `docs/`: ADR (`docs/adr/`), `datos-y-migraciones.md`, `glosario.md` y `auditoria-estandares.md`; enlazados desde el README.

## Excepciones (detalle en `docs/auditoria-estandares.md`)
- EX-1 Stack propio (no `js-plano` ni `angular-typescript`): TypeScript + Vite + Vitest.
- EX-6 e2e con Playwright en vez de CDP sin dependencias (#347). EX-7 Identificadores y rutas en castellano (#539).
- EX-8 Documento en `localStorage` con campo `version`, no IndexedDB/`schemaVersion` (ADR 0003, `docs/adr/0003-datos-locales-y-persistencia.md`; #570).
