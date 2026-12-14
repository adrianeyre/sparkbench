## title

Reproduce un módulo de sonido

## summary

Un módulo de sonido suena solo cuando tiene energía. Una caja de música, una sirena o un timbre solo necesitan una alimentación y un interruptor.

## complete

El módulo suena mientras el interruptor está encendido. Estos módulos llevan la melodía o el sonido incorporados. VCC les da energía, GND completa el lazo y el interruptor los enciende y los apaga. Cambia por una sirena, una campanada de reloj o un timbre de teléfono y el Circuito sigue igual.

## step:add-module

Añade un **módulo de sonido**. Un **módulo de caja de música** es un buen comienzo. Un **módulo de tono**, un **módulo de sirena**, un **timbre eléctrico**, un **timbre de teléfono** o un **módulo de campanada de reloj** también sirven. Su pata GND va junto al cable negro. Deja su pata VCC en una columna aparte por ahora.

## step:add-switch

Añade un **interruptor de palanca** desde el cable rojo hasta la pata VCC del módulo. Pulsa **Ejecutar**. Selecciona el interruptor y ponlo en **encendido**. El módulo empieza a sonar.

## hint:needs-module

Arrastra un **módulo de sonido**, como un módulo de caja de música, desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:module-ground

La pata GND del módulo debe compartir columna con el cable negro.

## hint:needs-switch

Arrastra un **interruptor de palanca** desde el cajón **Piezas**.

## hint:switch-not-in-chain

El interruptor va entre el cable rojo y la pata VCC del módulo. Una pata del interruptor comparte columna con cada uno.

## hint:module-current

El módulo todavía no recibe la corriente correcta.

## hint:module-silent

No circula corriente. Selecciona el interruptor y ponlo en **encendido**.

## deeper:inside-the-module

Cada módulo es una placa diminuta con su propio chip. Reproduce el mismo sonido mientras tenga energía. Por dentro, una carga parecida a una resistencia consume una corriente constante. A 5 V, un módulo con una carga de 250 Ω consume unos

$$ I = 5 V / 250 Ω = 20 mA $$

Así que un interruptor y una pila pequeña es todo lo que necesita.
