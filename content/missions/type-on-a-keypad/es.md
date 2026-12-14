## title

Escribir en un teclado

## summary

Un teclado 4×4 son dieciséis teclas en una cuadrícula. Una placa escanea las filas y las columnas para saber qué tecla pulsaste.

## complete

La placa vio tu tecla e imprimió su leyenda. Un teclado 4×4 tiene 8 cables, no 16. Cada tecla une un cable de fila con un cable de columna. La placa pone las columnas en bajo de una en una y busca la fila que se pone en bajo con ella.

## step:start-board

Una placa de **microcontrolador**, un **teclado 4×4** y un LED verde están conectados. Pulsa **Ejecutar** y abre el **Monitor Serie**. La placa dice “Press a key.”

## step:press-key

Selecciona el **teclado** y pulsa la tecla **5**. La placa imprime “Key: 5”.

## tip:start-board

Pulsa **Ejecutar** y abre el **Monitor Serie**.

## tip:press-key

Selecciona el teclado y pulsa la tecla 5.

## hint:needs-keypad

Falta el teclado. Arrastra un **teclado 4×4** desde el cajón **Piezas** hasta el banco y conéctalo a la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:program-silent

Pulsa **Ejecutar** y espera un momento a que la placa inicie su Programa.

## hint:key-not-seen

La placa no ha visto la tecla. Pulsa **Ejecutar**, luego selecciona el teclado y pulsa la tecla **5**. Revisa los ocho cables.

## deeper:scanning

Dieciséis teclas en dieciséis pines agotarían una placa pequeña. Una cuadrícula solo necesita filas más columnas: 4 + 4 = 8 pines. La biblioteca Keypad pone una columna en bajo cada vez. Si una fila también lee bajo, la tecla donde se cruzan está pulsada. Un teclado 3×4, como el de un teléfono, usa el mismo truco con 7 cables.
