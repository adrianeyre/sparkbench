<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **lector RFID RC522** lee tarjetas y llaveros que se acercan a unos centímetros, por radio a 13,56 MHz. El lazo de cobre alrededor de la placa es su antena. Cada tarjeta tiene un ID único, su UID, que una placa lee por SPI para distinguir una tarjeta de otra.

Las tarjetas son MIFARE Classic 1K: además del UID, cada una tiene 1 KB de memoria en 64 bloques de 16 bytes. Un Programa puede leer y escribir los bloques una vez que da la clave correcta, así que una tarjeta puede llevar un nombre, un saldo o una cuenta. El bloque 0 guarda el UID y no se puede cambiar.

En el simulador, el Estímulo **Etiqueta en el lector** acerca al lector la tarjeta, el llavero o una tarjeta desconocida, o nada. Cada uno tiene su propio UID, y lo que un Programa escribe en una tarjeta se queda en ella el resto de la Ejecución.

Funciona solo a 3,3 V: 5 V en su Pin 3.3V lo daña. Su Pin SDA es la selección de chip de SPI.

Sirve para cerraduras, para identificarse y para todo lo que se abre con la tarjeta correcta.
