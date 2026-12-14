<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** er et skifteregister med latch: en chip med 16 ben, der gør tre ben til otte udgange. Du sender den en byte én bit ad gangen. Hver stigende flanke på clockbenet (SRCLK) skifter databenet (SER) ind, og en stigende flanke på latchbenet (RCLK) kopierer alle otte bit til udgangene QA til QH på én gang.

Output enable (OE) skal være lav, for at udgangene kan drive. QH' sender bit videre til en anden 595, så du kan kæde dem sammen.

På motor-shieldet holder den de otte retningsbit for de fire motorer, sat af `AFMotor`-biblioteket på ben 8, 4 og 12.
