<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **HX711** is een versterker en omzetter gemaakt voor weegcellen. De uitgang van een weegcel is heel klein, ongeveer een duizendste van zijn voeding bij volle belasting, dus de HX711 versterkt hem 128 keer en zet hem om in een 24-bits getal.

Hij praat met een board via twee eigen draden, niet via I2C: het board pulseert **SCK** en leest elke bit op **DT**. Kanaal A (A+ en A−) leest met een versterking van 128 of 64, kanaal B (B+ en B−) met 32. Hij doet 10 metingen per seconde. **E+** en **E−** voeden de brug van de weegcel.

Het is het hart van keukenweegschalen, bagageweegschalen en bijenkorfweegschalen.
