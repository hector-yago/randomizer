# Informe de verificación de seguridad — randomizer

Fecha: 2026-12-06 · Versión analizada: `0.18.1` (PWA TypeScript + Vite, sin backend ni BD; datos en `localStorage`) · Edición OWASP usada: 2025 (no se comprobó si hay una más reciente). Origen: tarea 567 del hub.

## 1. Resumen ejecutivo
| Área | Resultado |
|---|---|
| Dependencias (`npm audit`) | 0 vulnerabilidades (2026-12-06) |
| OWASP Top 10 | Parcial (ver sección 4) |
| ENS (RD 311/2022) | No aplica: contexto personal |
| ISO/IEC 27001:2022 | No aplica: contexto personal |

Hallazgos prioritarios abiertos: ninguno crítico; SEC-01 (bajo); SEC-02 cerrado.

### Qué no puede concluir este informe
- Cumplimiento ENS o ISO 27001.
- Pruebas de intrusión: no se hicieron.
- Revisión independiente de solo lectura (enfoque seguridad): no ejecutada.

## 2. Metodología y herramientas
| Comprobación | Herramienta | Estado |
|---|---|---|
| Dependencias | `npm audit` | Ejecutado, 0 |
| Pruebas dinámicas | `npm run e2e` (Playwright, offline) | Solo funcional; sin pruebas de seguridad dinámicas |
| Revisión del código | búsqueda de `innerHTML`, `eval`, red | Hecha por el autor (2026-12-06) |
| SAST/calidad | ESLint + eslint-plugin-security; `tsc` estricto; `npm run secretos` | Sin incidencias; 88 ficheros sin secretos |
| Tests existentes | 180 tests en 19 ficheros | En verde; cobertura no medida en este informe |

## 3. Dependencias vulnerables
| Etapa | npm audit |
|---|---|
| Inicial | 6 en desarrollo (`tinypool` crítica vía `vitest`) |
| Actual | 0 |

Corregido con `vitest@5.1.2` y `vite@8.4.1` (#556). Sin supresiones. CI ejecuta `npm audit --audit-level=high`.

## 4. OWASP Top 10 (tabla 2025)
| # | Categoría | Estado | Evidencia |
|---|---|---|---|
| A01 | Control de acceso roto | No aplica | Sin cuentas ni servidor |
| A02 | Configuración incorrecta | Parcial | Sin cabeceras propias (GitHub Pages); sin CSP (SEC-01) |
| A03 | Cadena de suministro | Cumple | `npm ci` con lockfile, audit en CI, Node fijado |
| A04 | Fallos criptográficos | Cumple | Sin datos sensibles; aleatoriedad con `crypto.getRandomValues` |
| A05 | Inyección | Cumple | `innerHTML` solo con literales propios (`core/escenario.ts`, `core/iconos.ts`) |
| A06 | Diseño inseguro | Cumple | Datos solo en el dispositivo, sin envío |
| A07 | Autenticación | No aplica | Sin autenticación |
| A08 | Integridad de software y datos | Cumple | Importación JSON saneada campo a campo; `File.size` se comprueba antes de leer (`src/pantallas/ajustes.ts`, SEC-02, #483) |
| A09 | Registro y alertas | Parcial | Aviso si falla el registro del SW; sin telemetría por diseño |
| A10 | Condiciones excepcionales | Cumple | Tests de límites y entradas inválidas |

## 5. Hallazgos y recomendaciones
| ID | Gravedad | Hallazgo | Recomendación |
|---|---|---|---|
| SEC-01 | Baja | Sin Content-Security-Policy | Añadir `<meta http-equiv="Content-Security-Policy">` compatible con el SW y probar en iPhone |
| SEC-02 | Baja (cerrado) | El límite de 1 MB se comprobaba tras leer el fichero | Resuelto: se comprueba `File.size` antes de leer (#483) |

## 6. Controles técnicos ENS / ISO 27001
No aplica (contexto personal); sección omitida.

## 7. Cómo repetir las comprobaciones
```
npm ci
npm audit
npm run lint
npm run secretos
npm test
npm run build
npm run e2e
```
