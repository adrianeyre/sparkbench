## title

Sumas con amplificadores operacionales cuádruples y comparadores

## summary

El TL074 sigue las reglas del LM324. El LM2903 y el LM2901 ponen sus salidas en bajo.

## question:tl074-follower

Un amplificador operacional de un TL074 es un seguidor. Su entrada viene de 10 kΩ sobre 20 kΩ a 9 V. ¿Cuál es el voltaje en su salida (pin 1)?

## explain:tl074-follower

La entrada es dos tercios de 9 V: 6 V. El seguidor la copia, así que la salida es 6 V.

## question:tl074-gain-load

Un amplificador operacional de un TL074 tiene una ganancia de 2 y una entrada de 1,5 V. ¿Qué corriente pasa por una carga de 2,2 kΩ en su salida?

## explain:tl074-gain-load

La salida es 2 × 1,5 V = 3 V. La carga lleva 3 V ÷ 2200 Ω, unos 1,4 mA.

## question:lm2903-plus

La entrada + de un LM2903 viene de 10 kΩ sobre 4,7 kΩ, a 9 V. ¿Cuál es el voltaje en su entrada +?

## explain:lm2903-plus

Los 4,7 kΩ se llevan 4,7 ÷ 14,7 de 9 V, que son unos 2,9 V.

## question:lm2903-led

La entrada + del LM2903 (2,9 V) está por debajo de su entrada − (4,5 V), así que su salida se pone en bajo. Un LED amarillo y 1 kΩ cuelgan de +9 V a la salida. ¿Qué corriente pasa por el LED?

## explain:lm2903-led

Una salida en bajo actúa como un interruptor a −. La resistencia se lleva unos 9 − 1,8 = 7,2 V, así que 7,2 V ÷ 1000 Ω son unos 7,2 mA.

## question:lm2901-led

Un LM2901 está montado igual, con su LED verde en 470 Ω. Su salida se pone en bajo. ¿Qué corriente pasa por el LED?

## explain:lm2901-led

La resistencia se lleva unos 9 − 2 = 7 V, así que 7 V ÷ 470 Ω son unos 15 mA.

## question:lm2901-resistor

Con la salida del LM2901 en bajo, ¿cuál es el voltaje en la resistencia de 470 Ω del LED?

## explain:lm2901-resistor

El LED verde toma unos 2 V de los 9 V, y la salida en bajo toma casi nada. La resistencia se lleva unos 7 V.
