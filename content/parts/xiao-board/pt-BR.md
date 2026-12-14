<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo XIAO** é uma placa de 3,3 V do tamanho de um polegar, feita em torno do SAMD21, um chip ARM. Ela tem 11 pinos, de D0 a D10, ao longo de duas bordas, com meios-furos para que também possa ser soldada deitada sobre outra placa.

O pino A0 (D0) é um **DAC**: analogWrite nele dá uma tensão de verdade de 0 a 3,3 V. Todos os outros pinos conseguem ler tensões analógicas, e a maioria consegue fazer PWM.

Ela roda C ou MicroPython, que chama os seus pinos de A0_D0 a A10_D10. Seu LED amarelo de usuário acende quando o pino dele está em BAIXO. Seus pinos aguentam só 3,3 V.
