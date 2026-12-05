# randomizer

PWA de aleatorizadores (moneda y dados, con tiradas masivas e histograma). Funciona sin conexión y se instala en el móvil.

## Instalar en iPhone
1. Abre la URL de la app en **Safari**.
2. Pulsa **Compartir** → **Añadir a pantalla de inicio**.
3. Abre el icono: se ejecuta a pantalla completa y sin conexión (la primera carga debe hacerse con red).

## Desarrollo
```
npm install
npm run dev        # servidor local
npm test           # Vitest
npm run build      # typecheck + dist/ (incluye sw.js con precache)
npm run preview    # sirve dist/
npm run icons      # regenera los iconos de public/icons
```

## Publicación
El workflow `.github/workflows/deploy.yml` construye y publica `dist/` en GitHub Pages en cada push a `main`.
Activa antes **Settings → Pages → Source: GitHub Actions** en el repositorio.

## Añadir un aleatorizador
Crea `src/randomizers/<id>/index.ts` exportando un `Randomizer` (`src/core/tipos.ts`) y regístralo en `src/main.ts`. Aparece como pestaña inferior (campos opcionales `icono` y `descripcion`); la selección se guarda en `location.hash` (`#dado`).
