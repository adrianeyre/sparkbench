<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **CD4017** es un contador de décadas. Tiene diez salidas, Q0 a Q9, y solo una está en alto a la vez.

Cada vez que CLK pasa de bajo a alto, la salida en alto avanza una. Después de Q9 vuelve a Q0. Pon un LED en cada salida y la luz corre a lo largo de la fila. Eso es un LED secuencial.

Mantén CLK INH en alto para pararlo. Un alto en RST lo devuelve a Q0. Une Q5 a RST y solo cuenta hasta 4. CO está en alto en las cuentas 0 a 4, así que puede dar reloj a un segundo chip.

Es un chip CMOS. Funciona de 3 V a 15 V y es lento, unos 300 ns. Conecta las entradas que no uses a + o a −.
