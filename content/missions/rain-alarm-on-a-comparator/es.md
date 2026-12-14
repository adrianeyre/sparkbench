## title

Alarma de lluvia con un comparador

## summary

Un comparador vigila un sensor de lluvia y enciende un LED cuando el sensor se moja. Dos chips pueden hacer este trabajo.

## complete

Tu alarma de lluvia funciona. El comparador solo pregunta qué entrada es más alta. Cuando el sensor mojado sube la entrada − por encima de la referencia de 4,5 V, la salida se tira a bajo y el LED se enciende. Un LM393 o un LM2903 podría hacer este trabajo.

## step:add-comparator

Una referencia de 4,5 V y un sensor de lluvia están listos. Añade un **comparador doble**. Un **LM393** es un buen comienzo. Un **LM2903** también sirve. Su pin de alimentación (**vcc**) va al cable rojo y su pin **gnd** al cable negro. Su entrada + va junto a la referencia. Su entrada − va junto al sensor de lluvia.

## step:add-led

Añade un **LED** desde la resistencia de 1 kΩ hasta la salida del comparador. Su pata larga mira hacia la resistencia. Pulsa **Ejecutar**. Está seco, así que el LED está apagado. Selecciona el sensor de lluvia y desliza la **Humedad** hasta 80.

## hint:needs-comparator

Arrastra un comparador doble desde el cajón **Piezas**. Un LM393 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El pin **vcc** del comparador debe compartir columna con el cable rojo. Su pin **gnd** va al cable negro.

## hint:minus-not-on-sensor

La entrada − del comparador debe compartir columna con la pata inferior del sensor de lluvia, donde va la resistencia de 10 kΩ.

## hint:reference-wrong

La entrada + debería estar a unos 4,5 V. Comprueba que comparte columna con las dos resistencias de 10 kΩ que forman la referencia.

## hint:led-not-to-output

La resistencia y el LED deben formar una cadena desde el cable rojo hasta la salida del comparador, con la pata corta del LED en la salida.

## hint:led-current

El LED todavía no hace lo que debería.

## hint:still-dry

El LED está apagado. Moja el sensor: selecciónalo y sube la **Humedad** mientras el Circuito está en marcha.

## deeper:open-collector

Estos comparadores tienen una salida en colector abierto. Solo puede tirar hacia abajo. Cuando − es más alta que +, une la salida con 0 V y el LED se enciende. En otro caso suelta, y el LED no tiene camino. Seco, el sensor es de unos 40 kΩ y − está cerca de 1,8 V. Con un 80 % de humedad baja a unos 4 kΩ y − sube a unos 6,4 V.
