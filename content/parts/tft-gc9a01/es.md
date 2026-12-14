<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **pantalla TFT redonda** muestra todo el color en un círculo de 1,28 pulgadas de diámetro. Su memoria sigue guardando una imagen cuadrada de 240 por 240 píxeles, pero solo se ve el círculo del centro: lo que dibujes en las esquinas queda fuera del cristal.

Habla por SPI en SCL (el reloj) y SDA (los datos). CS la selecciona, DC indica orden o datos, y RST la reinicia. BL apaga la retroiluminación cuando se pone en bajo.

Dibuja las cosas redondas centradas en el píxel (120, 120): las esferas, los indicadores y las agujas de reloj encajan a la perfección.

Se usa para esferas, indicadores y caras de relojes inteligentes.
