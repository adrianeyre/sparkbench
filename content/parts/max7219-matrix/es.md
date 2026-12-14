<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **matriz LED** tiene 64 LED rojos en un cuadrado de 8 por 8. Un chip MAX7219 de la placa los enciende, una fila cada vez, más rápido de lo que el ojo puede ver.

Habla por SPI en DIN, CLK y CS. Su pin DOUT pasa los datos al siguiente módulo, así que puedes encadenar cuatro o más en línea. Los módulos encadenados pueden desplazar un mensaje de uno al siguiente.

Se usa para letreros con texto en movimiento, iconos y juegos sencillos.
