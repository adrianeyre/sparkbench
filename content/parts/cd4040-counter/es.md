<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4040** es un contador binario de 12 etapas. Cuenta cada vez que CLK pasa de alto a bajo.

Q1 cambia en cada cuenta, Q2 cada dos, Q3 cada cuatro, y así hasta Q12. Lee Q1 a Q12 como un número binario y obtienes la cuenta, hasta 4095.

Cada salida va a la mitad de velocidad que la anterior, así que también puede hacer un reloj más lento: Q4 es el reloj ÷ 16.

Un alto en RST lo devuelve a 0. Es un chip CMOS que funciona de 3 V a 15 V. Conecta a − las entradas que no uses.
