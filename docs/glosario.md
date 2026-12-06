# Glosario

Términos de la app y su única traducción en UI, API y documentación (regla `producto/glosario`). Antes de usar un término nuevo en pantalla, se añade aquí. El código usa identificadores en castellano (EX-7).

| Término | Significado | No usar |
|---|---|---|
| aleatorizador | Cada herramienta que produce un resultado al azar (moneda, dado, decisiones). Módulo `src/randomizers/<id>/`. | aparato (como sinónimo), generador, herramienta |
| aparato | En la tienda y los logros, el aleatorizador físico con niveles (moneda, dado) que se mejora y equipa. | máquina, objeto |
| tirada | Una ejecución de un aleatorizador y su resultado. Es la unidad del histórico. | lanzamiento, jugada |
| tirar | Verbo de la acción de ejecutar una tirada (botón «Tirar»). | lanzar, echar |
| tirada rápida | Tirada de moneda o dado desde Inicio, sin entrar en el histórico. | lanzamiento rápido |
| decisión | Pregunta propia del usuario con opciones entre las que el aleatorizador elige («Decisiones»). | sorteo, elección |
| resultado | Valor que sale de una tirada (cara/cruz, número, opción elegida). | salida, respuesta |
| histórico | Lista de tiradas y decisiones pasadas (pantalla «Resultados»). | historial |
| logro | Hito desbloqueable por uso, con puntos. | medalla, trofeo |
| puntos | Moneda de la tienda; se ganan con logros. | monedas (ambiguo con la moneda que se tira) |
| tienda | Pantalla donde se gastan puntos en subir de nivel o equipar. | comercio |
| nivel | Escalón de mejora de un aparato; solo se sube al siguiente. | rango, tier |
| equipar | Elegir cuál de los niveles alcanzados de un aparato se usa. | activar, seleccionar |
| eliminar | Quitar un elemento del usuario (decisión, tirada), con confirmación si es destructivo. | borrar |
| vaciar | Quitar todo el histórico. | limpiar, borrar todo |

## Por confirmar
- «Resultados» da nombre a la pantalla del histórico y al valor de una tirada: propuesta, llamar a la pantalla «Histórico» (auditoría #464).
- «Lanzar moneda» / «Lanzar dado» en la tirada rápida frente a «Tirar»: propuesta, unificar en «Tirar» (#464).
- «Borrar» aún aparece en textos de la app: propuesta, sustituir por «eliminar» (#460).
