<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo PN532** lee etiquetas **NFC de 13,56 MHz** y tarjetas MIFARE, las mismas etiquetas que el RC522, y puede leer el número de cada etiqueta (su UID) y su memoria. Su antena impresa es la bobina a la que acercas una etiqueta.

Puede hablar de tres maneras, que se eligen con sus dos **interruptores DIP** (el ajuste **Interfaz**): **I2C** en SDA y SCL con la dirección **0x24**, **SPI** en el conector de 8 pines (SCK, MISO, MOSI y SS), o **UART** a 115200 baudios con TXD en el pin SDA y RXD en SCL. El programa debe usar la misma manera que los interruptores.

Gracias a su regulador funciona con **3,3 V o 5 V**. Usa el estímulo **Etiqueta junto al lector** para elegir ninguna etiqueta, una tarjeta, un llavero o una tarjeta desconocida. Va bien para cerraduras de puertas, lectores al estilo del pago sin contacto y para leer pegatinas NFC.
