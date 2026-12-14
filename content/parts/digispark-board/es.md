<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo Digispark** es una placa diminuta construida alrededor del ATtiny85, un chip de ocho pines. No tiene conector USB: el extremo de la placa tiene forma de clavija USB, así que se enchufa directamente al ordenador.

Tiene seis pines, de P0 a P5, y ningún puerto serie. En su lugar, la biblioteca DigiKeyboard la convierte en un **teclado USB**: un Programa puede escribir texto y pulsar teclas en el ordenador. DigiKeyboard.delay espera manteniendo vivo el USB.

P3 y P4 llevan las señales USB; P3 tiene una resistencia pull-up de 1,5 kΩ, así que lee alto si no hay nada conectado. Su LED está en P1. Aliméntala por USB o con 7–16 V en VIN.
