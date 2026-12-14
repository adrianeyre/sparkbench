<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P** er mikrocontrolleren på en Arduino Uno, alene i en chip med 28 ben. Den kører de samme programmer, i C eller Python, med de samme bennumre D0 til D13 og A0 til A5.

På et fumlebræt skal du give den det, som Uno'ens board giver den: 5 V på VCC (ben 7) og AVCC (ben 20), GND på ben 8 og 22 og en 10 kΩ pull-up fra RESET (ben 1) til 5 V.

Dens indstilling **Clock** er **Intern 8 MHz**, som ikke kræver mere, eller **Ekstern krystal**: Så skal den have en 16 MHz-krystal mellem XTAL1 og XTAL2 (ben 9 og 10) med en 22 pF-kondensator fra hver af dem til GND.
