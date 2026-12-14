<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **conmutador de rueda BCD** muestra un dígito del 0 al 9. Haz clic en + o − para cambiarlo. Sus cuatro pines dan el dígito como un número binario: pin 1, pin 2, pin 4 y pin 8.

Cada bit activado une su pin al pin común C. Conecta C a GND y usa INPUT_PULLUP, así un bit activado lee LOW.

Suma los valores de los pines que leen LOW para obtener el dígito. Para el 6, los pines 2 y 4 leen LOW.
