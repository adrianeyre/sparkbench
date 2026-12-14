## title

Medidor de cuatro barras con comparador

## summary

Un comparador cuádruple enciende más LED según sube un mando. Dos chips pueden hacer este trabajo.

## complete

Tu medidor funciona. Cada comparador hace una pregunta: ¿está el mando por encima de mi escalón? Cuando lo está, su salida tira hacia abajo y su LED se enciende. Un LM339 o un LM2901 haría este trabajo.

## step:add-comparator

Ya hay un mando y una escalera de cinco resistencias de 10 kΩ. Añade un **comparador cuádruple**. Un **LM339** es un buen comienzo. Un **LM2901** también sirve. El pin 3 va al cable rojo y el pin 12 al cable negro. Sus cuatro entradas − (pines 4, 6, 8 y 10) van todas junto a la pata central del mando. Sus cuatro entradas + van a los cuatro escalones de la escalera.

## step:add-leds

Añade cuatro **LED**, uno desde cada resistencia de 1 kΩ hasta la salida de su comparador. Cada pata larga mira hacia su resistencia. Pulsa **Ejecutar**. El mando está en 4,5 V, así que se encienden los dos primeros LED. Selecciona el mando y sube la **Posición del mando** para encender más.

## hint:needs-comparator

Arrastra un comparador cuádruple desde el cajón **Piezas**. Un LM339 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El pin 3 debe compartir columna con el cable rojo. El pin 12 debe compartir columna con el cable negro.

## hint:input-not-on-knob

El pin 4, la entrada − del primer comparador, debe compartir columna con la pata central del mando.

## hint:step-wrong

El pin 5 debería estar en el primer escalón de la escalera, unos 1,8 V. Comprueba que el chip esté en las columnas correctas.

## hint:needs-four-leds

Añade cuatro LED, uno para cada salida del comparador.

## hint:first-not-low

La primera salida debería tirar hacia abajo. Comprueba que la pata corta del LED está en la salida y que el mando está en 4,5 V.

## hint:second-not-low

La segunda salida debería tirar hacia abajo. Comprueba que la pata corta del LED está en la salida y que el mando está en 4,5 V.

## hint:third-not-off

La tercera salida debería estar apagada, porque su escalón está en 5,4 V, por encima del mando. Comprueba que la **Posición del mando** está en el medio.

## deeper:pull-low

La salida de un comparador solo tira hacia abajo. Su LED cuelga del cable rojo a la salida, así que el LED se enciende cuando la salida tira hacia abajo. Eso ocurre cuando el mando (−) está por encima del escalón (+). La escalera da escalones de 1,8, 3,6, 5,4 y 7,2 V. Con 4,5 V se han superado dos escalones.
