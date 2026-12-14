<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **pantalla TFT** muestra todo el color. Esta es de 1,8 pulgadas, con 128 por 160 píxeles.

Habla por SPI. CS la elige, A0 (también llamado DC) dice orden o dato, y RESET la reinicia. El pin LED enciende la retroiluminación; sin él la pantalla queda oscura.

Cada píxel es un color de 16 bits llamado RGB565: 5 bits de rojo, 6 de verde y 5 de azul. Algunos paneles intercambian rojo y azul, por eso la biblioteca pregunta qué color de pestaña tiene tu pantalla.

Se usa para iconos en color, indicadores e imágenes pequeñas.
