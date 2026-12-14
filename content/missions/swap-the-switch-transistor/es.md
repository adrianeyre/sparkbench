## title

Cambia el transistor del interruptor

## summary

Muchos transistores NPN pequeños hacen el mismo trabajo. Usa cualquiera para conmutar un LED desde un pulsador.

## complete

Tu LED se enciende. Un BC337, un BC548, un BC549, un BC550, un 2N4401, un S8050, un 2N5551 o un MPSA42 harían todos este trabajo. Se diferencian en la ganancia, en la corriente que llevan y en la tensión que aguantan. Para un interruptor de LED pequeño, cualquiera sirve.

## step:add-transistor

Añade un **transistor NPN** pequeño. Un **BC337** es un buen comienzo. Un **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** o **MPSA42** también sirve. Su emisor (E) va al cable negro. Su base (B) va junto a la resistencia de 10 kΩ. Su colector (C) va junto a la pata corta del LED.

## step:add-button

Añade un **pulsador** desde el cable rojo hasta la resistencia de 10 kΩ. Pulsa **Ejecutar** y mantenlo con **Mantener pulsado**. El LED se enciende.

## hint:needs-transistor

Arrastra un transistor NPN pequeño del cajón de **Piezas**. Un BC337 es una buena opción.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:emitter-not-to-minus

El emisor (E) debe compartir columna con el cable negro, para que se una a −.

## hint:base-not-to-resistor

La base (B, la pata del medio) debe compartir columna con la resistencia de 10 kΩ.

## hint:collector-not-to-led

El colector (C) debe compartir columna con la pata corta del LED.

## hint:needs-button

Arrastra un pulsador del cajón de **Piezas**.

## hint:led-current

La corriente del LED aún no es correcta.

## hint:led-off

El LED está apagado. Mantén el pulsador con **Mantener pulsado**. Comprueba que el pulsador une el cable rojo con la resistencia de 10 kΩ.

## deeper:lookalikes

Estos transistores se parecen y todos usan las mismas tres patas: E, B y C. Sus números muestran las diferencias. El BC337 lleva hasta 800 mA. El 2N5551 y el MPSA42 aguantan una tensión mucho mayor, de más de 100 V. El 2N4401 y el S8050 son buenos para todo. Nada de eso importa para un LED pequeño, así que cualquiera sirve.
