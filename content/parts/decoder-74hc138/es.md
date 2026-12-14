<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC138** es un decodificador de 3 a 8. Tiene tres entradas de dirección, A0 a A2, y ocho salidas, Ȳ0 a Ȳ7.

La dirección es un número del 0 al 7. La salida con ese número pasa a bajo, y todas las demás siguen en alto. Así tres pines pueden elegir una de ocho cosas.

Solo funciona cuando Ē1 y Ē2 están en bajo y E3 está en alto. Si no, todas las salidas están en alto.

Un LED desde + a través de una resistencia hasta una salida se enciende cuando esa salida es la elegida. Funciona de 2 V a 6 V.
