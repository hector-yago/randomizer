# randomizer
perfil: PWA
estándares: v1

PWA de aleatorizadores (moneda, dados…), offline, instalable, desplegada en GitHub Pages.

## Estructura
- `src/core/`: tipos y utilidades comunes.
- `src/randomizers/<id>/index.ts`: un módulo por aleatorizador (exporta un `Randomizer`); se registra en `src/main.ts`.
- `public/`: manifest e iconos (`npm run icons` los regenera).
- `vite.config.ts`: plugin que emite `sw.js` con precache de todo el build.

## Comandos
- `npm run dev` / `npm run build` (typecheck + dist) / `npm run preview`.

## Reglas
- Sin framework; TypeScript estricto; rutas relativas (`base: './'`) por GitHub Pages.
- Aleatoriedad con `crypto.getRandomValues`.
- Textos en español.
