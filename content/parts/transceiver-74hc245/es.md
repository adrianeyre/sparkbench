<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC245** pasa ocho señales entre dos lados, A y B. Se llama transceptor de bus.

Cuando DIR está en alto, B0 a B7 copian A0 a A7. Cuando DIR está en bajo, A copia B. Cada salida es fuerte, así que puede reforzar señales débiles.

Cuando OĒ está en alto, suelta los dos lados. Entonces otros chips pueden usar los mismos cables. Así es como muchos chips comparten un bus de datos.

Funciona de 2 V a 6 V, y tiene 20 pines.
