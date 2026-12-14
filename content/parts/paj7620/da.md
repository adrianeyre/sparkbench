<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620** er en gestussensor. En infrarød LED lyser på din hånd, og et lillebitte kamera med sin egen processor holder øje med den, ca. 5 til 15 cm væk. Den genkender ni gestus: op, ned, venstre, højre, hen mod, væk fra, en cirkel med uret, en cirkel mod uret og et vink.

Printet har fem ben: VCC, GND, SCL, SDA og INT. Dets regulator lader det køre på 3,3 V eller 5 V. Den svarer på I2C-adresse 0x73, og INT går lav, hver gang den ser en gestus, så boardet kan spørge hvilken.

Den passer til berøringsfri kontakter, lamper og musikafspillere, som du styrer med et vink med hånden.
