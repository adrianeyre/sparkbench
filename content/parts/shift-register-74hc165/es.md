<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **74HC165** es un registro de desplazamiento que lee ocho entradas con tres pines de la placa. Al poner SH/LD̄ en bajo se copian a la vez en el chip los niveles de A a H. Con SH/LD̄ en alto otra vez, cada flanco de subida en CLK mueve cada bit un lugar hacia QH, así que la placa los lee uno tras otro en un solo pin.

Es un chip de 16 pines alimentado de 2 a 6 V. CLK INH debe estar en bajo para que funcione el reloj; Q̄H da el mismo bit invertido. SER llena el registro por el otro extremo: conéctalo a QH de un segundo 74HC165 y la placa lee dieciséis entradas de una vez.

Cada entrada necesita un nivel definido, así que los botones llevan una resistencia pull-up o pull-down. Sirve para paneles de botones, ajustes de interruptores DIP y teclados. En C, `shiftIn` lee un byte; en MicroPython lo manejas con `machine.Pin`.
