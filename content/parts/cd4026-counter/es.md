<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4026** es un contador de décadas que maneja él solo un display de 7 segmentos. Une sus salidas a a g a un display de cátodo común.

Cada vez que CLK pasa de bajo a alto, cuenta uno más y muestra el nuevo dígito. Después del 9 vuelve a mostrar 0.

DEI tiene que estar en alto para que se encienda el display. CO pasa a alto al ir del 9 al 0, así que puede dar reloj al chip del siguiente dígito. RST en alto lo pone a 0.

Es un chip CMOS que funciona de 3 V a 15 V. Sus salidas son débiles, así que un display conectado a él brilla poco, pero no necesita resistencias.
