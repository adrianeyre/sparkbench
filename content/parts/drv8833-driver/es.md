<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV8833** es una placa pequeña con dos puentes H. Puede mover dos motores de corriente continua pequeños, o un motor paso a paso, de 2,7 V a 10,8 V.

Cada motor tiene dos entradas. Una en alto y otra en bajo hace girar el motor en un sentido. Cámbialas y gira en el otro sentido. Las dos en bajo lo dejan girar libre, y las dos en alto lo frenan.

Para la velocidad, manda PWM a una entrada y deja la otra en bajo.

EEP tiene que estar en alto, o el chip se duerme. Cada salida da hasta unos 1,5 A.
