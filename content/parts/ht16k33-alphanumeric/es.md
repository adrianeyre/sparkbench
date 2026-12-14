<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Este display tiene cuatro caracteres hechos de **14 segmentos** cada uno. Con 14 segmentos puede mostrar letras además de números.

Un chip HT16K33 lo maneja por I2C. Su dirección va de 0x70 a 0x77, fijada con puentes de soldadura, así que hasta ocho pueden compartir los mismos dos cables.

Se usa para palabras y códigos cortos, como el nombre de un menú o un error.
