<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **HC-06** es un módulo serie Bluetooth, el primo más sencillo del HC-05. Conéctalo al puerto serie de una placa y lo que la placa envíe por TX irá por Bluetooth a un móvil, y lo que envíe el móvil llegará al RX de la placa, a 9600 baudios.

Tiene cuatro pines (VCC, GND, TXD y RXD) donde el HC-05 tiene seis: no tiene EN ni STATE. Solo puede ser esclavo, así que espera a que un móvil o un HC-05 maestro se conecte a él; nunca puede iniciar un enlace por sí mismo. VCC admite de 3,6 a 6 V y RXD y TXD funcionan a 3,3 V, así que el TX de una placa de 5 V pasa por un divisor (1 kΩ y 2 kΩ) hasta RXD.

Responde a órdenes AT siempre que no hay nada conectado, sin ningún botón que pulsar. Sus respuestas no llevan fin de línea: `AT` da OK, y `AT+NAMEROBOT` le cambia el nombre y da OKsetname. Va bien para proyectos controlados con el móvil en los que la placa solo espera a que la conecten.
