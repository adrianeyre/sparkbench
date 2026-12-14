## title

Cambia el interruptor PNP

## summary

Un transistor PNP conmuta en el lado +. Muchos transistores PNP pequeños hacen el mismo trabajo.

## complete

Tu interruptor PNP funciona. La base empieza en alto, así que el LED está apagado. El botón tira de la base a bajo, la corriente sale por la base y el LED se enciende. Un BC557, BC558, BC327, 2N2907, 2N4403, S8550 o 2N5401 podría hacer este trabajo.

## step:add-pnp

Añade un **transistor PNP** pequeño. Un **BC557** es un buen comienzo. Un **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** o **2N5401** también sirve. Su emisor (E) va al cable rojo. Su base (B) va entre las dos resistencias de 10 kΩ. Su colector (C) va junto a la resistencia del LED. Pulsa **Ejecutar**. El LED se queda apagado.

## step:add-button

Añade un **pulsador** desde la resistencia de 10 kΩ inferior hasta el cable negro. Pulsa **Ejecutar** y mantenlo pulsado con **Mantener pulsado**. La base se tira a bajo y el LED se enciende.

## hint:needs-pnp

Arrastra un transistor PNP pequeño desde el cajón **Piezas**. Un BC557 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:emitter-not-to-plus

El emisor (E) de un PNP va a +. Ponlo en la columna del cable rojo.

## hint:base-not-to-divider

La base (B) debe compartir columna con el punto entre las dos resistencias de 10 kΩ.

## hint:collector-not-to-led

El colector (C) debe compartir columna con la resistencia del LED.

## hint:led-on-too-soon

El LED está encendido antes de pulsar el botón. Comprueba las patas del PNP: emisor a +, base a las resistencias.

## hint:needs-button

Arrastra un pulsador desde el cajón **Piezas**.

## hint:led-current

La corriente del LED todavía no es la correcta.

## hint:led-off

El LED está apagado. Mantén el botón con **Mantener pulsado**.

## deeper:pairs

Muchos transistores PNP tienen una pareja NPN del mismo tamaño y ganancia. El BC557 hace pareja con el BC547, el BC327 con el BC337 y el 2N2907 con el 2N2222. Una pareja te permite construir circuitos que empujan y tiran.
