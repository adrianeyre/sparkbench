<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **pantalla OLED** mide 1,3 pulgadas, algo mayor que la habitual de 0,96 pulgadas. Tiene 128 por 64 píxeles y habla por I2C.

Su chip es el SH1106, no el SSD1306. El SH1106 tiene 132 columnas de memoria y muestra las columnas 2 a 129. Si usas un controlador para el SSD1306, la imagen se desplaza dos píxeles y deja una franja en el borde. Usa en su lugar el controlador SH1106.

Se usa para texto e iconos más grandes.
