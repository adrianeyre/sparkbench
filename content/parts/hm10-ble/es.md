<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **HM-10** es un módulo serie Bluetooth Low Energy (BLE, o Bluetooth 4.0). Como el HC-05, pasa el puerto serie de una placa a 9600 baudios a un móvil o a otro HM-10, pero usa el tipo más nuevo de Bluetooth de bajo consumo, con el que los móviles hablan a través de apps y que gasta mucha menos energía.

Como BLE es un tipo de radio distinto, un HM-10 no puede conectarse a un HC-05 ni a un HC-06. Tiene seis pines: STATE (HIGH mientras está conectado), VCC, GND, TXD, RXD y BRK. Poner BRK en LOW corta el enlace. VCC admite de 3,6 a 6 V y RXD y TXD son de 3,3 V, así que el TX de una placa de 5 V necesita un divisor.

Responde a órdenes AT mientras no hay nada conectado: `AT+NAME?` da OK+NAME: y su nombre, y `AT+ROLE1` lo convierte en central (maestro) que se conecta a otro HM-10 con el mismo nombre. Va bien para apps de móvil y proyectos con pilas.
