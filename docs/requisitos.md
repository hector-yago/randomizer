# Requisitos

Origen: tarea 566 del hub (2026-12-06), auditoría 408. Audiencia: quien mantiene la app. Base: `CLAUDE.md` y los ADR de `docs/adr/`. Los puntos marcados (supuesto) no están confirmados en código.

## Contexto
PWA de aleatorizadores (moneda, dados…), personal, offline, instalable y desplegada en GitHub Pages.

## Requisitos funcionales
- RF-1 Ofrecer aleatorizadores independientes (moneda y dado como `Tirable`); cada uno es un módulo de `src/randomizers/<id>/` registrado en `src/main.ts`.
- RF-2 Logros y tienda por niveles (`src/juego/`): subir solo al nivel siguiente y equipar cualquier nivel alcanzado.
- RF-3 Histórico de tiradas desactivable; la tirada rápida no entra en el histórico.
- RF-4 Exportar los datos y avisar tras 14 días sin exportar.
- RF-5 Informar en la primera apertura y declarar la retención de datos.

## Requisitos no funcionales
- RNF-1 Funciona sin red tras la primera carga (service worker con precache).
- RNF-2 Instalable (manifest e iconos).
- RNF-3 Aleatoriedad con `crypto.getRandomValues`.
- RNF-4 Textos en español; TypeScript estricto; sin framework (EX-1).
- RNF-5 Rutas relativas (`base: './'`) por GitHub Pages.
- RNF-6 Sin scroll a 375x667 (comprobado por `npm run capturas`).

## Consecuencias y pendientes
- Verificación: `docs/plan-pruebas.md`, `npm run e2e`.
- Pendiente (supuesto): trazabilidad requisito → test.
