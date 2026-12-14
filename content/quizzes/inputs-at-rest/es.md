## title

¿Qué lee cada entrada en reposo?

## summary

Los teclados y los módulos de entrada tiran de un cable hacia un lado cuando se pulsan. Di qué lee cada uno en reposo.

## question:keypad-1x4-rest

Un teclado 1×4 tiene su cable COM en −. La tecla 1 tiene una resistencia pull-up de 10 kΩ a una alimentación de 5 V. No hay ninguna tecla pulsada. ¿Cuál es el voltaje en K1?

## explain:keypad-1x4-rest

Sin ninguna tecla pulsada, nada une K1 con −. La pull-up lo mantiene en 5 V. Una tecla pulsada lo tiraría a 0 V.

## question:keypad-4x4-rest

Un teclado 4×4 tiene la fila 1 subida a 5 V por una resistencia de 10 kΩ. La columna 1 está en −. No hay ninguna tecla pulsada. ¿Cuál es el voltaje en R1?

## explain:keypad-4x4-rest

Cada tecla es un interruptor entre una fila y una columna. Sin ninguna pulsada, la fila 1 no está unida a la columna 1. La pull-up mantiene R1 en 5 V.

## question:keypad-3x4-rest

Un teclado 3×4 tiene la fila 2 subida a 5 V por una resistencia de 10 kΩ. La columna 3 está en −. No hay ninguna tecla pulsada. ¿Cuál es el voltaje en R2?

## explain:keypad-3x4-rest

Una tecla une su fila con su columna solo mientras está pulsada. En reposo, la pull-up mantiene R2 en 5 V. Pulsar la tecla 6 lo tiraría a 0 V.

## question:nav-rest

Un interruptor de 5 vías tiene COM en −. Su pin UP tiene una pull-up de 10 kΩ a 5 V. Nadie lo empuja. ¿Cuál es el voltaje en UP?

## explain:nav-rest

Empujar UP une su pin con COM, que está a 0 V. Nadie empuja, así que la pull-up mantiene el pin en 5 V.

## question:joystick-centre

Un módulo de joystick está en una alimentación de 5 V, con la palanca en el centro. ¿Cuál es el voltaje en VRx?

## explain:joystick-centre

Cada eje es un potenciómetro con la palanca en su cursor. En el centro, el cursor está a medio camino, así que VRx es la mitad de 5 V: 2,5 V.

## question:ad-keypad-rest

Un teclado AD está en una alimentación de 5 V. No hay ningún botón pulsado. ¿Cuál es el voltaje en OUT?

## explain:ad-keypad-rest

OUT está subido a la alimentación mediante 2 kΩ. Sin ningún botón pulsado, nada lo tira hacia abajo, así que OUT queda en 5 V. Cada botón lo tiraría a un voltaje más bajo propio.

## question:encoder-rest

Un codificador rotatorio está en una alimentación de 5 V. Su botón está quieto. ¿Cuál es el voltaje en su pin CLK?

## explain:encoder-rest

El codificador tiene una pull-up de 10 kΩ en CLK. Mientras el botón está quieto, nada tira de CLK hacia abajo, así que lee 5 V.
