## title

Medidor de cuatro pasos con amplificadores operacionales

## summary

Un amplificador operacional cuádruple compara un mando con cuatro escalones de una escalera de resistencias y enciende más LED a medida que el mando sube.

## complete

Tu medidor funciona. Cada amplificador operacional hace una pregunta: ¿está el mando por encima de mi escalón? El mando está a 4,5 V, por encima de los dos primeros escalones, así que se encienden dos LED. Sube el mando y se les unen más. Un LM324 o un TL074 podría hacer este trabajo.

## step:add-op-amp

Un mando y una escalera de cinco resistencias de 10 kΩ están listos. Añade un **amplificador operacional cuádruple**. Un **LM324** es un buen comienzo. Un **TL074** también sirve. El pin 4 va al cable rojo y el pin 11 al cable negro. Sus cuatro entradas + (pines 3, 5, 10 y 12) van todas junto a la pata central del mando. Sus cuatro entradas − van a los cuatro escalones de la escalera.

## step:add-leds

Añade cuatro **LED**, uno desde cada resistencia de 1 kΩ hasta el cable negro. Cada pata larga mira hacia su resistencia. Pulsa **Ejecutar**. El mando está a 4,5 V, así que se encienden los dos primeros LED. Selecciona el mando y desliza la **Posición del mando** hacia arriba para encender más.

## hint:needs-op-amp

Arrastra un amplificador operacional cuádruple desde el cajón **Piezas**. Un LM324 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El pin 4 debe compartir columna con el cable rojo. El pin 11 debe compartir columna con el cable negro.

## hint:input-not-on-knob

El pin 3, la entrada + del primer amplificador operacional, debe compartir columna con la pata central del mando.

## hint:step-wrong

El pin 2 debe estar en el primer escalón de la escalera, a unos 1,8 V. Comprueba que el amplificador operacional esté en las columnas correctas.

## hint:needs-four-leds

Añade cuatro LED, uno para cada salida de los amplificadores operacionales.

## hint:first-step-low

La primera salida debería estar en alto. Comprueba que el mando esté a 4,5 V, por encima del primer escalón.

## hint:second-step-low

La segunda salida debería estar en alto. Comprueba que el mando esté a 4,5 V, por encima del segundo escalón.

## hint:third-step-high

La tercera salida debería estar en bajo. Su escalón está a 5,4 V, por encima del mando. Comprueba que la **Posición del mando** esté en el medio.

## deeper:four-in-one

Un amplificador operacional cuádruple son cuatro amplificadores operacionales en un chip, que comparten las mismas dos patas de alimentación. Aquí ninguno tiene realimentación, así que cada uno es un comparador. Sus salidas pasan a alto cuando el mando está por encima de su escalón. La escalera divide 9 V en escalones de 1,8 V, así que los escalones están en 1,8, 3,6, 5,4 y 7,2 V.
