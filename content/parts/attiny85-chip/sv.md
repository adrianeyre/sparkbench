<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85** är en pytteliten mikrokontroller i ett chip med 8 ben. Den har fem I/O-Ben, numrerade 0 till 4, och kör Program i C eller Python på sin egen klocka på 8 MHz.

Ben 0, 1 och 4 kan göra PWM, och Ben 2, 3 och 4 kan läsa analoga spänningar. Den har ingen serieport, och den pratar I2C via sin USI-hårdvara, med biblioteket **TinyWireM** i stället för Wire.

Ge den 5 V på VCC (Ben 8) och GND på Ben 4, så startar dess Program.
