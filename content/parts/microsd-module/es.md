<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo de tarjeta microSD** sostiene una tarjeta microSD para que una placa guarde archivos en ella, como un registro de lecturas cada pocos segundos. La placa habla con la tarjeta por SPI: SCK, MOSI, MISO y CS. Los archivos que escribes aparecen en el panel **Tarjeta SD** mientras sigue la Ejecución, donde puedes leerlos o descargarlos.

Va en una placa pequeña azul con seis pines: GND, VCC, MISO, MOSI, SCK y CS. Una tarjeta necesita 3,3 V, así que la placa lleva un regulador y un adaptador de nivel. Da 5 V a VCC: con 3,3 V el regulador no da abasto y la tarjeta se queda callada. Los pines de entrada admiten señales de 5 V, y MISO responde a 3,3 V, que las placas de 5 V aún leen como alto.

La tarjeta aquí es de mentira: tiene un sistema de archivos tipo FAT que vive en la Ejecución. Pulsa **Reiniciar** y la tarjeta vuelve a estar vacía. Sacar la tarjeta o cortar la corriente mantiene sus archivos. Una tarjeta se escribe en bloques de 512 bytes, así que el texto le llega cuando el archivo se vacía o se cierra.
