<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85** er en bitte lille mikrocontroller i en chip med 8 ben. Den har fem I/O-ben, nummereret 0 til 4, og kører programmer i C eller Python på sin egen 8 MHz-klokke.

Ben 0, 1 og 4 kan lave PWM, og ben 2, 3 og 4 kan læse analoge spændinger. Den har ingen seriel port, og den taler I2C gennem sin USI-hardware med biblioteket **TinyWireM** i stedet for Wire.

Giv den 5 V på VCC (ben 8) og GND på ben 4, så starter dens program.
