<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC161** es un contador binario de 4 bits. Q0 a Q3 dan la cuenta, de 0 a 15.

Cuenta cuando CP pasa de bajo a alto, pero solo mientras CEP y CET están los dos en alto. Los cuatro bits cambian en el mismo instante.

Un bajo en MR̄ lo pone a 0 al momento. Un bajo en PĒ carga el número de D0 a D3 en el siguiente pulso de reloj. TC pasa a alto en 15, listo para dar reloj al siguiente chip.

Funciona de 2 V a 6 V. Conecta las entradas que no uses a + o a −.
