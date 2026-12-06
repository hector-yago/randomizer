# La suerte está echada

PWA de aleatorizadores (moneda y dados, con tiradas masivas e histograma). Funciona sin conexión y se instala en el móvil.

## Instalar en iPhone
1. Abre la URL de la app en **Safari**.
2. Pulsa **Compartir** → **Añadir a pantalla de inicio**.
3. Abre el icono: se ejecuta a pantalla completa y sin conexión (la primera carga debe hacerse con red).

## Desarrollo
```
npm install
npm run dev        # servidor local (npm start es equivalente)
npm test           # Vitest
npm run build      # typecheck + dist/ (incluye sw.js con precache)
npm run lint       # ESLint (typescript-eslint + eslint-plugin-security), sin avisos
npm run preview    # sirve dist/
npm run icons      # regenera los iconos de public/icons
npm run version:sync  # sincroniza los derivados de la versión con package.json
```

## Publicación
El workflow `.github/workflows/deploy.yml` construye y publica `dist/` en GitHub Pages en cada push a `main`.
Activa antes **Settings → Pages → Source: GitHub Actions** en el repositorio.

## Añadir un aleatorizador
Crea `src/randomizers/<id>/index.ts` exportando un `Randomizer` (`src/core/tipos.ts`) y regístralo en `src/main.ts`. Aparece como pestaña inferior (campos opcionales `icono` y `descripcion`); la selección se guarda en `location.hash` (`#dado`).

## Documentación
- [Auditoría de estándares](docs/auditoria-estandares.md)
- [Datos entre versiones](docs/datos-y-migraciones.md)
- [Glosario](docs/glosario.md)
- [Plan de pruebas (manual en iPhone)](docs/plan-pruebas.md)
- Decisiones (ADR): [0001 stack y publicación](docs/adr/0001-pwa-sin-framework.md), [0002 service worker](docs/adr/0002-politica-del-service-worker.md), [0003 datos y persistencia](docs/adr/0003-datos-locales-y-persistencia.md)

## Pruebas
`npm run capturas` (capturas y comprobación de scroll) y `npm run e2e` (sin red) requieren `npm run build` antes y usan Edge del sistema (`PW_CANAL` para cambiarlo).
