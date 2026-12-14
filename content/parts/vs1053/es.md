<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **VS1053** es un decodificador de MP3 en un chip. Toma los bytes de un archivo MP3 (o WAV, Ogg o MIDI), los vuelve a convertir en música y los reproduce por su toma de auriculares, así que la placa solo tiene que pasarle el archivo. Este módulo también tiene una ranura para **tarjeta microSD**, así que los archivos están en la tarjeta. En el Banco la tarjeta tiene cuatro pistas, de track001.mp3 a track004.mp3: un ding-dong, un mensaje hablado, las campanadas de Westminster y una melodía.

Habla con una placa por SPI, con tres pines de selección de chip: **XCS** para sus registros de órdenes (volumen, modo, estado), **XDCS** para los datos de música y **SDCS** para la tarjeta. **DREQ** se pone en HIGH cuando está listo para más datos, y **XRST** en LOW lo reinicia. La tira de pines tiene VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ y XRST, y funciona de 3,3 a 5 V.

Va bien para reproductores de música, timbres que hablan y efectos de sonido. Un programa usa la biblioteca **Adafruit_VS1053** en C o el controlador **vs1053_syn** en MicroPython: lo inicia, ajusta el volumen y reproduce un archivo por su nombre.
