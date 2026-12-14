<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345** er et treakset akselerometer. Det kjenner hvilken vei tyngdekraften drar, så et kort kan se hvor mye det er vippet, og det kan selv oppdage et kraftig trykk eller et dobbelttrykk og sette en avbruddspinne.

Det sitter på et lite kort med en åttepinners kontakt: GND, VCC, CS, INT1, INT2, SDO, SDA og SCL. Med CS høy (modulen trekker den opp) snakker det I2C: SDO lav eller åpen svarer på adresse 0x53, SDO høy på 0x1D. Trekk CS lav, så snakker det SPI i stedet, med SDA som datainn, SDO som datautgang og SCL som klokke.

Området er ±2 g, ±4 g, ±8 g eller ±16 g, og i full oppløsning er hvert trinn omtrent 4 mg. Det passer til vippealarmer, trykkstyring, vaterpass og falldetektorer.
