## title

Activar un solenoide desde un chip

## summary

Un ULN2803 lleva ocho interruptores de transistor y los diodos que los protegen. Una entrada atrae un solenoide de 12 V.

## complete

Mantuviste el pulsador y el solenoide se atrajo. El ULN2803 es una matriz de ocho interruptores Darlington. Cada uno puede arrastrar una carga grande hacia el raíl −. Su pin COM une diodos integrados a +, así que el pico de tensión del solenoide al apagarse queda atrapado. No necesitaste ningún diodo extra.

## step:add-driver

Añade un **chip controlador ULN2803**. Ponlo sobre la ranura central. Su Pin 1 va junto a la resistencia de 10 kΩ. Su Pin 9 va junto al cable negro. Su pin COM, el Pin 10, va junto al cable rojo.

## step:add-solenoid

Añade un **solenoide**. Uno de **12 V** es adecuado para esta alimentación. Una pata va junto al cable rojo. La otra va al Pin 18 del chip. Pulsa **Ejecutar**, selecciona el pulsador y usa **Mantener pulsado**: el solenoide se atrae.

## hint:needs-driver

Arrastra un **controlador ULN2803** del cajón de **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:input-not-on-resistor

El Pin 1 debe compartir columna con la resistencia de 10 kΩ.

## hint:ground-not-low

El Pin 9 debe compartir columna con el cable negro.

## hint:com-not-high

El Pin 10 (COM) debe compartir columna con el cable rojo.

## hint:needs-solenoid

Arrastra un **solenoide** del cajón de **Piezas**.

## hint:solenoid-not-to-plus

Una pata del solenoide debe compartir columna con el cable rojo.

## hint:solenoid-not-on-chip

La otra pata del solenoide debe compartir columna con el Pin 18 del chip.

## hint:solenoid-current

El solenoide aún no recibe la corriente correcta.

## hint:solenoid-off

El solenoide está quieto. Selecciona el pulsador y usa **Mantener pulsado**. Comprueba que los Pin 9 y Pin 10 del chip están cableados.

## deeper:arrays-of-switches

El ULN2003 lleva siete de estos interruptores y el ULN2803 lleva ocho. Usa uno para una carga grande, o todos para una fila de cargas: relés, lámparas o las bobinas de un motor paso a paso. Cada salida puede absorber unos 500 mA.
