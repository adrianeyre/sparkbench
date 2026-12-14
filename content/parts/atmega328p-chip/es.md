<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ATmega328P** es el microcontrolador de un Arduino Uno, solo, en un chip de 28 pines. Ejecuta los mismos programas, en C o Python, con los mismos números de pin D0 a D13 y A0 a A5.

En una protoboard tienes que darle lo que le da la placa del Uno: 5 V en VCC (pin 7) y AVCC (pin 20), GND en los pines 8 y 22, y una resistencia pull-up de 10 kΩ de RESET (pin 1) a 5 V.

Su ajuste **Reloj** es **Interno 8 MHz**, que no necesita nada más, o **Cristal externo**: entonces necesita un cristal de 16 MHz entre XTAL1 y XTAL2 (pines 9 y 10), con un condensador de 22 pF de cada uno a GND.
