<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MAX6675** lee un **termopar tipo K**: dos metales distintos soldados en la punta, que producen una tensión diminuta, unos 41 µV por grado. El chip la amplifica, corrige la temperatura de sus propios terminales y la convierte en un número de **0 a 1023,75 °C** en cuartos de grado.

Solo envía, por SPI: la placa pone **CS** en bajo y saca 16 bits por **SO** con **SCK**. El bit 2 se activa cuando el termopar está abierto, desenchufado o roto, y entonces la biblioteca lee NaN. Hay una lectura nueva cada 0,22 s.

Los termopares miden donde otros sensores se funden: hornos, hornos de cerámica, ahumadores, soldadores y boquillas de impresoras 3D.
