## title

Elige un altavoz

## summary

Un altavoz es una bobina de cable. Uno de 4 Ω, 8 Ω o 16 Ω necesita una resistencia para que el 555 pueda moverlo.

## complete

Tu altavoz toca una nota. La resistencia de 100 Ω limita la corriente, así que el temporizador puede mover la bobina. Un altavoz de 4 Ω tomaría más corriente, y uno de 16 Ω menos, porque la bobina es lo único que la limita. El tamaño del altavoz cambia lo fuerte que suena, no lo aguda que es la nota.

## step:add-resistor

El temporizador 555 está listo y hace una nota. Añade una **resistencia** desde la salida del temporizador (pin 3) a una columna libre. Selecciónala y pon la **Resistencia** en 100 Ω.

## step:add-speaker

Añade un **altavoz** desde la pata libre de la resistencia al carril −. Un **altavoz (16 Ω)** es un buen comienzo. Un **altavoz (4 Ω)**, un **mini altavoz** o el altavoz normal también sirven. Su pata + va a la resistencia. Pulsa **Ejecutar**.

## hint:needs-resistor

Arrastra una **resistencia** desde el cajón **Piezas** y ponla en 100 Ω.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:resistor-not-on-output

Una pata de la resistencia debe compartir columna con la salida del temporizador, pin 3.

## hint:needs-speaker

Arrastra un **altavoz** desde el cajón **Piezas**.

## hint:speaker-not-in-chain

La cadena debe ser: pin 3, la resistencia, la pata + del altavoz, la pata − del altavoz, el carril −.

## hint:keep-running

Deja el circuito funcionando un poco más.

## hint:no-sound

Casi no circula corriente por el altavoz. Revisa las patas del altavoz y la resistencia.

## hint:stuck-on

La corriente circula todo el tiempo. Comprueba que el temporizador tiene su condensador.

## deeper:coil-and-resistor

En CC un altavoz es solo su bobina. La resistencia de 100 Ω y la bobina de 16 Ω están en serie, así que cuando la salida está alta

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Un altavoz de 4 Ω tomaría unos 41 mA aquí. La resistencia hace casi toda la limitación, así que una bobina pequeña sola sacaría demasiada corriente del temporizador.
