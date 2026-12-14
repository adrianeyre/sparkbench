<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4013** contiene dos biestables D. Cada uno recuerda un bit.

Cuando CLK pasa de bajo a alto, Q copia D. En cualquier otro momento Q conserva su valor. Q̄ es siempre lo contrario de Q.

SET y RST actúan al instante, sin el reloj. Un alto en SET pone Q en alto, y un alto en RST lo pone en bajo. Mantenlos en − cuando no los uses.

Une Q̄ a D y cada pulso de reloj invierte Q. Eso divide el reloj entre 2, o hace un interruptor de pulsar para encender y pulsar para apagar. Es un chip CMOS que funciona de 3 V a 15 V.
