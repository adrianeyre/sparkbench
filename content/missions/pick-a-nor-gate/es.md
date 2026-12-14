## title

Elige una puerta NOR

## summary

Cualquier chip NOR mantiene un LED encendido hasta que mantienes pulsado alguno de los pulsadores.

## complete

NOR significa «no OR». El LED solo se enciende cuando no hay ningún pulsador apretado. El 74HCT02 y el CD4001 hacen lo mismo, aunque sus pines estén en sitios distintos.

## step:add-chip

Dos **pulsadores** y sus resistencias de 10 kΩ están listos. Añade un chip de **puerta NOR** a través del hueco central, junto a los pulsadores. Vale cualquier chip NOR: un 74HCT02 o un CD4001.

## step:add-led

Añade una **resistencia** de 330 Ω y un **LED** verde desde la salida del chip hasta el lado −. Pulsa **Ejecutar**. Sin ningún pulsador apretado, el LED está encendido. Mantén pulsado cualquiera y se apaga.

## hint:needs-gate

Arrastra el chip de puerta del cajón de **Piezas** al hueco central de la placa.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:needs-led

Arrastra un LED desde el cajón de **Piezas**.

## hint:led-off-when-it-should-be-on

El LED está apagado. Comprueba que el chip tiene alimentación, que está donde muestra la pista fantasma y que el LED mira hacia el lado correcto.

## deeper:pins

El 74HCT02 tiene su salida primero, en el pin 1. El CD4001 tiene sus entradas primero, en los pines 1 y 2. Lee siempre la hoja de datos del chip que tienes en la mano. No des por hecho que todas las puertas comparten la misma distribución.
