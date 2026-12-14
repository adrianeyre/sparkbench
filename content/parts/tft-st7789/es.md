<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **pantalla TFT** muestra todo el color. Esta mide 1,3 pulgadas, es cuadrada y tiene 240 por 240 píxeles en un panel IPS, así que se ve nítida desde cualquier ángulo.

Habla por SPI en SCL (el reloj) y SDA (los datos). DC indica orden o datos, y RES la reinicia. Este módulo **no tiene pin CS**, así que siempre está escuchando: no puede compartir sus cables SPI con otro dispositivo. BLK apaga la retroiluminación cuando se pone en bajo; si se deja al aire, sigue encendida.

Cada píxel es un color RGB565 de 16 bits. Los paneles IPS necesitan la orden «invert» para mostrar los colores reales, y la biblioteca la envía por ti.

Se usa para indicadores luminosos, caras de reloj e imágenes.
