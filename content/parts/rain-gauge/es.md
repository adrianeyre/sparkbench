<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **pluviómetro de cubeta basculante** mide la lluvia que cae. Un embudo deja gotear la lluvia en un pequeño balancín con una cubeta a cada lado. Cuando una se llena con 0,2794 mm de lluvia, se vuelca, se vacía y pone la otra bajo el embudo, y un imán que lleva cierra un interruptor de lengüeta por un momento.

Tiene dos cables, A y B: los dos extremos del interruptor. Conecta uno a un pin de la placa configurado como INPUT_PULLUP y el otro a GND, y cuenta cada pulso corto en LOW, mejor con una interrupción: lluvia en mm = vuelcos × 0,2794.

Ajusta la **Lluvia** en mm/h durante una ejecución; la lluvia fuerte es de 10 mm/h o más.
