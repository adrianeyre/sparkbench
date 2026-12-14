<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **IRF9540** es un MOSFET de canal P. Funciona al revés que uno de canal N. Se enciende cuando su puerta está bastante por debajo de su fuente. Así que conmuta el lado + de una carga, lo que se llama conmutación en el lado alto.

Viene en una cápsula TO-220 con una lengüeta metálica. Con las letras hacia ti y las patas hacia abajo, las patas son puerta, drenador y fuente. La lengüeta metálica está unida al drenador.

Conecta la fuente a + y la carga del drenador a tierra. Una resistencia de la puerta a la fuente lo mantiene apagado. Baja la puerta unos 10 V para encenderlo.

Un pin de una placa no puede hacerlo solo cuando la alimentación es mayor que la tensión de la propia placa. Usa un pequeño MOSFET de canal N o un transistor NPN para bajar la puerta.
