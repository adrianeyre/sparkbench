<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **medidor digital de panel** muestra voltios y amperios a la vez: los voltios en la fila de arriba en rojo, los amperios en la fila de abajo en azul. Mide hasta 100 V y 10 A.

Necesita su propia alimentación: de 4,5 a 30 V en VCC, con GND al negativo de la alimentación. V+ va a la tensión que quieres medir. Para la corriente, el negativo de la carga va a LOAD: la corriente pasa por un diminuto shunt interno hasta GND, y el medidor lee la pequeña tensión que cae en él.

Hace una lectura nueva unas tres veces por segundo.

Se usa para mostrar juntas la tensión y la corriente de una fuente de alimentación.
