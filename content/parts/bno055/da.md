<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055** er en absolut orienteringssensor. Som andre niakse-sensorer har den et accelerometer, et gyroskop og et kompas, men den har også en lille processor, der kombinerer deres målinger. Så den giver kurs, krængning og hældning med det samme, i grader, uden at boardet skal regne.

Printet har ni ben: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 og PS1. Dets regulator lader det køre på 3 V til 5 V. Den svarer på I2C-adresse 0x28 eller 0x29 med ADR høj. Den er ca. to tredjedele af et sekund om at starte; holdes RST lav, nulstilles den.

Den passer til robotter, der skal vide, hvilken vej de vender, kamera-gimbals og bevægelsesmålere. På en robot i Arena aflæser den robottens virkelige stilling.
