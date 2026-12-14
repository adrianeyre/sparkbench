<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **teclado AD** pone 5 botones en un solo pin analógico. Detrás de los botones hay una cadena de resistencias, así que cada botón baja OUT a su propia tensión.

Sin ningún botón pulsado, OUT está a la tensión de alimentación y analogRead da 1023. El botón 1 lo baja hasta casi 0. Los otros botones dan unos 145, 330, 505 y 740. El programa lee OUT y comprueba en qué rango está la lectura.

Si se pulsan dos botones a la vez, gana el más cercano al principio de la cadena.

En el Banco, pulsa un botón durante una ejecución para mantenerlo apretado.
