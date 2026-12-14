<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im Due-Stil** ist ein großes, schnelles Board rund um den SAM3X8E, einen 32-Bit-ARM-Chip mit 84 MHz. Sie hat dieselbe Pinbelegung wie die Platine im Mega-Stil, arbeitet aber mit **3,3 V**: Ein 5-V-Signal an einem Pin beschädigt sie.

Sie hat 12 Analogeingänge, A0 bis A11, und zwei **DAC**-Pins, DAC0 und DAC1. Ein DAC (Digital-Analog-Wandler) liefert eine echte, gleichmäßige Spannung, keinen PWM-Impuls: analogWrite an einem DAC-Pin stellt einen Pegel zwischen etwa 0,55 V und 2,75 V ein.

Über ihren nativen USB-Anschluss kann sie sich wie eine Tastatur oder Maus verhalten. Versorge sie über USB oder mit 7–12 V an VIN.
