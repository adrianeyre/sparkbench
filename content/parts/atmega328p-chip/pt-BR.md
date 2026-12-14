<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ATmega328P** é o microcontrolador de um Arduino Uno, sozinho num chip de 28 pinos. Ele roda os mesmos Programas, em C ou Python, usando os mesmos números de pino, D0 a D13 e A0 a A5.

Numa protoboard, você precisa dar a ele o que a placa do Uno dá: 5 V em VCC (pino 7) e AVCC (pino 20), GND nos pinos 8 e 22, e um pull-up de 10 kΩ de RESET (pino 1) até 5 V.

Seu Ajuste **Clock** pode ser **Interno 8 MHz**, que não precisa de mais nada, ou **Cristal externo**: aí ele precisa de um cristal de 16 MHz entre XTAL1 e XTAL2 (pinos 9 e 10), com um capacitor de 22 pF de cada um até GND.
