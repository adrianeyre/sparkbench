## title

Elige una puerta de cuatro entradas

## summary

Una AND de cuatro entradas enciende un LED solo cuando los cuatro interruptores están activados.

## complete

La AND de 4 entradas necesita los cuatro interruptores activados. Las puertas de cuatro entradas vienen como AND, NAND, OR y NOR, en las series 74HC y CD4000.

## step:add-chip

Un **interruptor DIP** con cuatro interruptores está listo, todos activados. Añade un chip de puerta de cuatro entradas sobre la ranura central. Esta Misión usa la AND, la 74HC21. La CD4082 es la misma puerta en la serie 4000.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar**. Las cuatro entradas están en alto, así que el LED se enciende.

## hint:needs-gate

Arrastra el chip de puerta de 4 entradas desde el cajón **Piezas** hasta la ranura central.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que los cuatro interruptores estén activados y que el chip sea el de la AND (74HC21).

## deeper:unused

Una puerta de 4 entradas no tiene entradas libres: las cuatro deben estar definidas. En un chip real, una entrada sin conectar puede captar ruido. Mantén siempre cada entrada en alto o en bajo.
