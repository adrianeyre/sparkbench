<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345** er et accelerometer med tre akser. Det mærker, hvilken vej tyngdekraften trækker, så et kort kan se, hvor meget det hælder, og det kan selv opdage et skarpt tryk eller et dobbelttryk og sætte en afbrydelsespin.

Det sidder på et lille print med en otte-polet stikliste: GND, VCC, CS, INT1, INT2, SDO, SDA og SCL. Med CS høj (modulet trækker den op) taler det I2C: SDO lav eller åben svarer på adresse 0x53, SDO høj på 0x1D. Træk CS lav, og det taler SPI i stedet, med SDA som dataind, SDO som dataud og SCL som clock.

Dets område er ±2 g, ±4 g, ±8 g eller ±16 g, og i fuld opløsning er hvert trin omkring 4 mg. Det passer til hældningsalarmer, trykstyring, vaterpas og faldregistrering.
