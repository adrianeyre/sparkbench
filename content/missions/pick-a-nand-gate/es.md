## title

Elige una puerta NAND

## summary

Cualquier chip NAND mantiene un LED encendido, hasta que mantienes pulsados los dos pulsadores.

## complete

NAND significa “no AND”. Es lo contrario de AND: el LED está encendido salvo que se mantengan pulsados los dos pulsadores. El 74HCT00, el 74LS00 y el CD4011 funcionan igual.

## step:add-chip

Dos **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de **puerta NAND** sobre la ranura central, junto a los pulsadores. Sirve cualquier chip NAND: un 74HCT00, un 74LS00 o un CD4011.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar**. Sin pulsar ningún botón, el LED está encendido. Mantén los dos pulsados y se apaga.

## hint:needs-gate

Arrastra el chip de puerta desde el cajón **Piezas** hasta la ranura central de la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tenga alimentación, que esté donde lo muestra la pista fantasma y que el LED esté en el sentido correcto.

## deeper:universal

Una puerta NAND puede construir todas las demás puertas. Une las dos entradas de una y tienes una puerta NOT. Pon una NOT después de una NAND y tienes una AND. Por eso les encanta a los fabricantes de chips.
