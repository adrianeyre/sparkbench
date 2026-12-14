<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **TFT-scherm** toont volledige kleur. Dit scherm is 1,8 inch, met 128 bij 160 pixels.

Het praat via SPI. CS kiest het, A0 (ook DC genoemd) zegt commando of data, en RESET start het opnieuw. De LED-pin zet de achtergrondverlichting aan; zonder blijft het scherm donker.

Elke pixel is een 16-bits kleur die RGB565 heet: 5 bits rood, 6 groen en 5 blauw. Sommige panelen wisselen rood en blauw om, daarom vraagt de bibliotheek welke tabkleur je scherm heeft.

Het wordt gebruikt voor kleurenpictogrammen, meters en kleine plaatjes.
