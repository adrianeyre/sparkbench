<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **interruptor óptico ranurado**, o fotointerruptor, tiene un hueco en el centro. A un lado hay un LED infrarrojo. Al otro lado hay un fototransistor.

Une A a 5 V a través de 220 Ω y K a GND. Une C a un pin de la placa con una resistencia pull-up de 10 kΩ, y E a GND.

Cuando la ranura está libre, la luz llega al transistor y el pin lee LOW. Cuando hay algo en la ranura, la luz queda bloqueada y el pin lee HIGH. Cuenta las ranuras de una rueda que gira para medir su velocidad.

En el Banco, márcalo como bloqueado durante una ejecución.
