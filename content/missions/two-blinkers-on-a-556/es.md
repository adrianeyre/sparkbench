## title

Dos intermitentes en un 556

## summary

Un 556 contiene dos temporizadores 555. Dos chips pueden hacer este trabajo, y cada mitad hace parpadear su propio LED.

## complete

Las dos mitades parpadean. Comparten alimentación, pero cada una tiene sus propias resistencias y su propio condensador, así que cada una lleva su propio tiempo. Un 556 o un ICM7556 podría hacer este trabajo.

## step:add-chip

Dos juegos de resistencias están listos, uno para cada temporizador. Añade un **temporizador doble**. Un **556** es un buen comienzo. Un **ICM7556** también sirve. El pin 14 va al cable rojo y el pin 7 al cable negro. Los pines 4 y 10 también van al cable rojo. El temporizador uno usa los pines 1, 2, 5 y 6. El temporizador dos usa los pines 8, 9, 12 y 13.

## step:add-capacitors

Añade dos **condensadores**, uno al final de cada resistencia larga, hasta el cable negro. Cada pata + va junto a su resistencia. Selecciona cada uno y pon su **Capacidad** en 22 µF. Añade también los dos **LED**, desde cada resistencia de 470 Ω hasta el cable negro. Pulsa **Ejecutar** y mira cómo parpadean los dos.

## hint:needs-chip

Arrastra un temporizador doble desde el cajón **Piezas**. Un 556 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El pin 14 debe compartir columna con el cable rojo.

## hint:no-ground

El pin 7 debe compartir columna con el cable negro.

## hint:first-timer-wrong

El pin 1, el pin de descarga del primer temporizador, debe compartir columna con la resistencia de 1 kΩ.

## hint:needs-two-capacitors

Añade dos condensadores, uno para cada temporizador.

## hint:needs-two-leds

Añade dos LED, uno para cada temporizador.

## hint:first-cap-plus

La pata + de un condensador debe unirse al extremo de la resistencia de 22 kΩ, en el pin de umbral del primer temporizador (pin 2).

## hint:second-cap-plus

La pata + de un condensador debe unirse al extremo de la resistencia de 47 kΩ, en el pin de umbral del segundo temporizador (pin 12).

## hint:keep-running

Déjalo en marcha unos segundos para ver parpadear los LED.

## hint:never-on

El LED no se ha encendido. Comprueba que su pata larga esté junto a la resistencia.

## hint:never-off

El LED se queda encendido. Comprueba que los condensadores estén en 22 µF.

## deeper:two-halves

Un 556 son dos temporizadores 555 en un chip, con alimentación compartida. El primero tiene una resistencia de 22 kΩ, así que parpadea el doble de rápido que el segundo, que tiene una de 47 kΩ. El ICM7556 es la versión CMOS de bajo consumo, con las mismas patas.
