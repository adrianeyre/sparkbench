<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im XIAO-Stil** ist ein daumengroßes 3,3-V-Board rund um den SAMD21, einen ARM-Chip. Sie hat 11 Pins, D0 bis D10, an zwei Kanten, mit halben Löchern, sodass man sie auch flach auf eine andere Platine löten kann.

Pin A0 (D0) ist ein **DAC**: analogWrite darauf liefert eine echte Spannung von 0 bis 3,3 V. Jeder andere Pin kann analoge Spannungen lesen, und die meisten können PWM.

Sie führt C oder MicroPython aus, wobei MicroPython ihre Pins A0_D0 bis A10_D10 nennt. Ihre gelbe Benutzer-LED leuchtet, wenn ihr Pin LOW ist. Ihre Pins vertragen nur 3,3 V.
