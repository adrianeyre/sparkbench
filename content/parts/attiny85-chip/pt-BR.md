<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **ATtiny85** é um microcontrolador minúsculo num chip de 8 pinos. Tem cinco pinos de E/S, numerados de 0 a 4, e roda Programas em C ou Python com seu próprio clock de 8 MHz.

Os pinos 0, 1 e 4 fazem PWM, e os pinos 2, 3 e 4 leem tensões analógicas. Ele não tem porta Serial e conversa por I2C com seu hardware USI, usando a biblioteca **TinyWireM** em vez da Wire.

Dê a ele 5 V em VCC (pino 8) e GND no pino 4, e seu Programa começa.
