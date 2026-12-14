<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relé** es un interruptor accionado por un electroimán. Este tiene una bobina de 12 V: cuando hay unos 12 V en la bobina, tira de un brazo metálico y el interruptor conmuta.

Es una pequeña caja con dos pines de bobina y tres pines de interruptor: COM (común), NO (normalmente abierto) y NC (normalmente cerrado). COM se une a NC cuando la bobina está apagada y a NO cuando está encendida. La bobina necesita más corriente de la que puede dar un pin de chip, así que exítala mediante un transistor, con un diodo sobre la bobina para absorber el pico al apagarse.

Úsalo para que un circuito de 12 V conmute una carga mayor y separada.
