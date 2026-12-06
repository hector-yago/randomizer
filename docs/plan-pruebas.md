# Plan de pruebas

Qué se automatiza y qué se prueba a mano. Lo automático (`npm test`, `npm run e2e`, `npm run capturas`) se ejecuta antes de entregar; lo que depende del dispositivo real va aquí como manual, con pasos.

## Entorno y datos
- iPhone real con iOS actual, Safari, sin modo ahorro de datos.
- Versión publicada en GitHub Pages (HTTPS) o `npm run preview` expuesto por HTTPS; datos ficticios.
- Entrada: cambio que toque `public/manifest.webmanifest`, el service worker (`vite.config.ts`) o el almacenamiento (`src/core/`, `docs/datos-y-migraciones.md`).
- Salida: todos los casos manuales aprobados y anotados en el registro.

## Casos manuales en iPhone
| ID caso | Req | Nivel | Precondición | Pasos/Entrada | Resultado esperado | Auto? |
|---|---|---|---|---|---|---|
| IP-01 | Instalable | E2E | App no instalada | Safari → URL de la app → Compartir → Añadir a pantalla de inicio | Icono y nombre correctos en la pantalla de inicio | No |
| IP-02 | Standalone | E2E | IP-01 hecho | Abrir desde el icono | Sin barra de Safari; color de barra y fondo según tema claro/oscuro | No |
| IP-03 | Offline | E2E | IP-02 hecho y una visita con conexión | Modo avión; cerrar la app del selector; abrirla desde el icono | Carga y permite tirar moneda y dado | Parcial (`npm run e2e` cubre el navegador, no iOS) |
| IP-04 | Actualización | E2E | Versión anterior instalada; nueva publicada | Abrir con conexión; cerrar y volver a abrir | Muestra la versión nueva (Ajustes) sin reinstalar | No |
| IP-05 | Persistencia | E2E | Datos creados (histórico, logros, nivel de tienda) | Cerrar la app, reiniciar el iPhone, abrirla; mirar Ajustes | Los datos siguen; Ajustes muestra el resultado de `storage.persist()` | No |
| IP-06 | Migración | E2E | Versión anterior con datos | Actualizar a la nueva con conexión | Datos conservados, sin pérdida de histórico ni progreso | No |
| IP-07 | Diseño móvil | E2E | App instalada | Recorrer Inicio, Resultados, Logros, Tienda y Ajustes en vertical | Sin scroll en Inicio; zonas táctiles cómodas; sin solapar notch ni barra inferior | Parcial (`npm run capturas` a 375x667) |
| IP-08 | Tirada rápida | E2E | App instalada | Tirar moneda y dado con el gesto de tirada rápida | La tirada rápida no entra en el histórico | Parcial (e2e) |

## Registro de ejecución en iPhone
Anotar aquí cada prueba antes de dar por buena una versión que toque manifest, service worker o almacenamiento.

| Fecha | Versión | Dispositivo / iOS | Casos | Resultado | Notas |
|---|---|---|---|---|---|
| — | — | — | — | Pendiente | Aún no se ha ejecutado ninguna prueba en iPhone real. |

## Riesgos no cubiertos
- Comportamiento de purga de datos de Safari en pestaña: solo se prueba la PWA instalada.
- Versiones antiguas de iOS y iPad: sin casos.
