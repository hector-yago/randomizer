# La suerte está echada

PWA de aleatorizadores (moneda y dados, con tiradas masivas e histograma). Funciona sin conexión y se instala en el móvil.

## Requisitos
- Node.js 22 (`engines`: `>=22 <23`) y npm.
- Para `capturas` y `e2e`: Edge del sistema (`PW_CANAL` para cambiarlo) y `npm run build` previo.

## Instalación y uso
```
npm install
npm run dev        # servidor local (npm start es equivalente)
```

### Instalar en iPhone
1. Abre la URL de la app en **Safari**.
2. Pulsa **Compartir** → **Añadir a pantalla de inicio**.
3. Abre el icono: se ejecuta a pantalla completa y sin conexión (la primera carga debe hacerse con red).

## Comandos
| Acción | Comando |
|---|---|
| Tests | `npm test` (Vitest) |
| Cobertura | `npm run cobertura` (v8; falla si las líneas bajan de 70 %; hoy 96,8 %) |
| Calidad | `npm run lint` (ESLint: typescript-eslint + eslint-plugin-security, sin avisos) |
| Construir | `npm run build` (typecheck + `dist/` con `sw.js` y precache) |
| Previsualizar | `npm run preview` (sirve `dist/`) |
| Capturas | `npm run capturas` (capturas y comprobación de scroll; requiere `build`) |
| e2e sin red | `npm run e2e` (requiere `build`) |
| Iconos | `npm run icons` (regenera `public/icons`) |
| Versión | `npm run version:sync` (sincroniza los derivados con `package.json`) |

## Estructura
```
src/core/         tipos y utilidades comunes
src/i18n/         textos de la interfaz (`es.json`) y `t()`
src/juego/        logros y tienda por niveles
src/pantallas/    inicio, histórico, logros, tienda y ajustes
src/randomizers/  un módulo por aleatorizador (moneda, dado, decisiones)
src/sw/           service worker
public/           manifest e iconos
scripts/          capturas, e2e, iconos y versión
docs/             ADR, auditoría, datos, glosario y plan de pruebas
```

## Publicación
El workflow `.github/workflows/deploy.yml` construye y publica `dist/` en GitHub Pages en cada push a `main`.
Activa antes **Settings → Pages → Source: GitHub Actions** en el repositorio.

## Añadir un aleatorizador
Crea `src/randomizers/<id>/index.ts` exportando un `Randomizer` (`src/core/tipos.ts`). Moneda y dado son un `Tirable` y se añaden a la lista de `crearInicio([moneda, dado])` en `src/main.ts`: salen dentro de la pestaña Inicio, sin pestaña propia. Un aleatorizador con pantalla propia (como `decisiones`) se añade al array `randomizers` de `src/main.ts` y aparece como pestaña inferior (campos opcionales `icono` y `descripcion`). Las pestañas actuales son Inicio, Decisiones, Histórico y Ajustes; la selección se guarda en `location.hash` (`#decisiones`).

## Documentación
- [Auditoría de estándares](docs/auditoria-estandares.md)
- [Datos entre versiones](docs/datos-y-migraciones.md)
- [Glosario](docs/glosario.md)
- [Requisitos](docs/requisitos.md)
- [Informe de seguridad](docs/seguridad/informe-seguridad.md)
- [Plan de pruebas (manual en iPhone)](docs/plan-pruebas.md)
- Decisiones (ADR): [0001 stack y publicación](docs/adr/0001-pwa-sin-framework.md), [0002 service worker](docs/adr/0002-politica-del-service-worker.md), [0003 datos y persistencia](docs/adr/0003-datos-locales-y-persistencia.md)

## Qué no hace
- No usa servidor ni cuenta: los datos (histórico, logros, monedas) viven solo en el dispositivo; no se sincronizan entre dispositivos y se pasan a mano con exportar/importar.
- No envía datos a terceros ni lleva analítica.
- No es un generador para sorteos con validez legal o apuestas: la aleatoriedad usa `crypto.getRandomValues`, pero no hay auditoría ni garantía formal.
- Sin red solo funciona tras una primera carga con conexión.
