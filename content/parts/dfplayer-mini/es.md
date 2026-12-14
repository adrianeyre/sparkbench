<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **DFPlayer Mini** es un diminuto reproductor de MP3. Reproduce pistas numeradas de una tarjeta microSD y lleva un amplificador de 3 W, así que un altavoz pequeño va directo entre SPK_1 y SPK_2. Una placa lo controla por serie a 9600 baudios, con comandos de 10 bytes como "reproduce la pista 3" o "volumen 20". El reproductor responde, por ejemplo cuando termina una pista. BUSY está en LOW mientras suena una pista.

Aquí, la tarjeta guarda las melodías de la app como pistas 1, 2, 3 y así sucesivamente, y suenan como notas de onda cuadrada por el altavoz. Desmarca **Tarjeta microSD puesta** en sus Ajustes para ver qué hace un Programa cuando falta la tarjeta. IO_1 e IO_2 saltan a la pista anterior y a la siguiente cuando los conectas un momento a GND.

Funciona de 3,2 V a 5 V. Con una placa de 5 V, pon una resistencia de 1 kΩ en la línea del TX de la placa al RX del reproductor. Sin ella, el reproductor puede captar ruido de la placa, que oyes como siseo.
