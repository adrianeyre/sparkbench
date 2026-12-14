<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ATtiny85** ist ein winziger Mikrocontroller in einem Chip mit 8 Pins. Er hat fünf I/O-Pins, nummeriert von 0 bis 4, und führt Programme in C oder Python mit seinem eigenen 8-MHz-Takt aus.

Pin 0, 1 und 4 können PWM, und Pin 2, 3 und 4 können analoge Spannungen lesen. Er hat keine serielle Schnittstelle, und I2C spricht er über seine USI-Hardware, mit der Bibliothek **TinyWireM** statt Wire.

Gib ihm 5 V an VCC (Pin 8) und GND an Pin 4, dann startet sein Programm.
