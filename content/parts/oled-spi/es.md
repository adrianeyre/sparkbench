<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **pantalla OLED** es la de 0,96 pulgadas y 128 por 64 píxeles, pero habla por SPI en vez de I2C. SPI es más rápido, así que las animaciones son fluidas.

Tiene siete pines. D0 es el reloj (SCK) y D1 es la entrada de datos (MOSI). CS elige la pantalla, DC dice si un byte es una orden o una imagen, y RES la reinicia.

Se usa para gráficas rápidas y animaciones.
