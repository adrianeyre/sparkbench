<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **BT136** es un TRIAC. Es como dos SCR espalda con espalda, así que puede conmutar corriente en los dos sentidos. Eso lo hace un interruptor para corriente alterna.

Un pulso en la puerta lo enciende. Sigue encendido hasta que la corriente pasa por cero, cosa que la alterna hace dos veces en cada ciclo. Entonces se apaga solo.

Viene en una cápsula TO-220 con una lengüeta metálica. Con las letras hacia ti y las patas hacia abajo, las patas son terminal principal 1 (T1), terminal principal 2 (T2) y puerta (G). La lengüeta está unida a T2.

Se usa en reguladores de luz y controles de velocidad de motores. Un DIAC o un opto-TRIAC lo dispara a mitad de cada semiciclo. Cuanto más tarde se dispara, más tenue es la lámpara. En el Banco todo esto es una simulación. Nunca trabajes con la red eléctrica real.
