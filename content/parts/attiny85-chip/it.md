<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ATtiny85** è un minuscolo microcontrollore in un chip a 8 pin. Ha cinque pin di I/O, numerati da 0 a 4, ed esegue programmi in C o Python con il suo clock da 8 MHz.

I pin 0, 1 e 4 possono fare PWM, e i pin 2, 3 e 4 possono leggere tensioni analogiche. Non ha una porta seriale, e parla I2C tramite il suo hardware USI, usando la libreria **TinyWireM** invece di Wire.

Dagli 5 V su VCC (pin 8) e GND sul pin 4, e il suo programma parte.
