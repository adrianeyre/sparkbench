## title

Disparar un módulo de sonido

## summary

Algunos módulos esperan un disparo. Pulsar un botón hace que un módulo de efectos de sonido o una batería suene una vez.

## complete

El módulo suena una vez cuando pulsas el botón. Mientras el botón está arriba, una resistencia débil dentro del módulo mantiene TRIG a 0 V. Al pulsar el botón se une TRIG a +, así que pasa a alto y el módulo empieza su sonido. Un timbre, una batería, un pad de bombo o un módulo láser funcionan todos igual.

## step:add-module

Añade un **módulo de sonido con disparo**. Un **Módulo de efectos de sonido** es un buen comienzo. Un **Timbre de puerta**, un **Módulo de batería**, un **Pad de bombo** o un **Módulo de sonido láser** también sirven. Su pata VCC va al cable rojo y su pata GND al cable negro. Deja su pata TRIG en una columna propia por ahora.

## step:add-button

Añade un **pulsador** desde el cable rojo hasta la pata TRIG del módulo. Pulsa **Ejecutar**, luego selecciona el pulsador y usa **Mantener pulsado**.

## hint:needs-module

Arrastra un **módulo de sonido con disparo** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el cable que los une.

## hint:module-power

La pata VCC del módulo debe compartir columna con el cable rojo.

## hint:module-ground

La pata GND del módulo debe compartir columna con el cable negro.

## hint:needs-button

Arrastra un **pulsador** del cajón de **Piezas**.

## hint:trigger-low

El disparo sigue en bajo. Mantén pulsado el pulsador con **Mantener pulsado** y comprueba que une + con la pata TRIG.

## deeper:edge-trigger

Estos módulos arrancan en el flanco ascendente, el instante en que TRIG pasa de bajo a alto. Luego suenan hasta el final, aunque sueltes enseguida. La resistencia débil de dentro mantiene TRIG a 0 V, así que la entrada nunca queda flotando y el módulo nunca suena solo.
