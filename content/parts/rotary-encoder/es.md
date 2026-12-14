<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **codificador rotatorio** es un mando que gira y gira sin tope final. Hace clic al girar. Cada clic es un **detent** (tope).

Dentro hay dos contactos de interruptor. Al girar un clic, los pines CLK y DT pasan a BAJO y vuelven a ALTO, uno justo antes que el otro. Cuál cambia primero le dice al Programa en qué sentido has girado. Esto se llama señal en **cuadratura**. La placa tiene pull-ups de 10 kΩ en CLK y DT, así que conecta también + y GND.

Pulsa el mando y el pin SW se une a GND. SW no tiene pull-up, así que usa INPUT_PULLUP.

En el Banco, arrastra el mando o usa la rueda del ratón sobre él durante una ejecución para girarlo un clic cada vez. La biblioteca Encoder cuenta cuatro pasos por cada clic.
