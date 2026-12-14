<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ATtiny85** es un diminuto microcontrolador en un chip de 8 pines. Tiene cinco pines de E/S, numerados del 0 al 4, y ejecuta programas en C o Python con su propio reloj de 8 MHz.

Los pines 0, 1 y 4 pueden hacer PWM, y los pines 2, 3 y 4 pueden leer tensiones analógicas. No tiene puerto serie, y habla I2C con su hardware USI, usando la biblioteca **TinyWireM** en lugar de Wire.

Dale 5 V en VCC (pin 8) y GND en el pin 4, y su programa arranca.
