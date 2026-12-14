<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Pro Micro** es una pequeña placa de 5 V construida alrededor del ATmega32U4. A diferencia de la mayoría de las placas, su chip tiene USB incorporado, así que no necesita un chip USB-serie.

Eso significa que puede hacerse pasar por un **teclado o ratón USB**. Con las bibliotecas Keyboard y Mouse, un programa puede escribir texto y pulsar teclas en el ordenador, o mover el puntero y hacer clic. Mira lo que escribe en el ordenador de mentira.

Su puerto Serial es el propio USB; los pines TXO y RXI son un segundo puerto, Serial1. Sus dos LED muestran el tráfico USB; el LED RX del pin 17 se enciende cuando el pin está en LOW.
