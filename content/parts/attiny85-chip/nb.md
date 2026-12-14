<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85** er en bitteliten mikrokontroller i en brikke med 8 pinner. Den har fem I/O-pinner, nummerert 0 til 4, og kjører programmer i C eller Python på sin egen klokke på 8 MHz.

Pinne 0, 1 og 4 kan gi PWM, og pinne 2, 3 og 4 kan lese analoge spenninger. Den har ingen seriellport, og den snakker I2C gjennom USI-maskinvaren sin, med biblioteket **TinyWireM** i stedet for Wire.

Gi den 5 V på VCC (pinne 8) og GND på pinne 4, så starter programmet.
