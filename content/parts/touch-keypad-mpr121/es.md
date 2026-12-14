<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **teclado táctil** tiene 12 pads, del 0 al 11, que sienten tu dedo sin piezas móviles. Un chip estilo MPR121 mide cada pad. Un dedo cerca de un pad cambia la carga que retiene, y su lectura baja.

El chip habla por **I2C** en la dirección 0x5A, o de 0x5B a 0x5D si la cambias. Su pin **IRQ** pasa a BAJO cuando empieza o termina un toque. Lo suelta cuando el Programa lee qué pads están tocados.

Funciona con 3,3 V. Conectarlo a 5 V puede dañarlo.

En el Banco, toca un pad durante una ejecución para mantenerlo.
