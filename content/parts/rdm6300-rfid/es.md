<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **RDM6300** lee etiquetas EM4100 de **125 kHz**, el tipo más antiguo de tarjeta y llavero que se usa en puertas y relojes de fichar. No necesita ninguna biblioteca para ponerse en marcha: cuando una etiqueta se acerca a su bobina de antena plana, envía el ID de la etiqueta por **TX** a **9600 baudios**, una y otra vez mientras la etiqueta siga ahí.

Cada mensaje tiene 14 bytes: **0x02** para empezar, **10 caracteres hexadecimales** (un byte de versión y el ID de 4 bytes), **2 caracteres hexadecimales** de suma de comprobación (los cinco bytes combinados con XOR) y **0x03** para terminar. Une su TX con el RX de la placa; su RX no se usa.

Funciona solo con **5 V**. Sus etiquetas no son las mismas que las tarjetas MIFARE de 13,56 MHz: un RC522 o un PN532 no puede leerlas, y él no puede leer las suyas. Usa el estímulo **Etiqueta junto al lector** para elegir una etiqueta. Va bien para entradas de puertas, relojes de fichar y comederos de mascotas que reconocen cada etiqueta.
