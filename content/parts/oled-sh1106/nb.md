<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **OLED-skjermen** er 1,3 tommer på tvers, litt større enn den vanlige på 0,96 tommer. Den har 128 ganger 64 piksler og snakker over I2C.

Brikken er SH1106, ikke SSD1306. SH1106 har 132 kolonner med minne og viser kolonne 2 til 129. Hvis du bruker en driver for SSD1306, flytter bildet seg to piksler og lar det stå igjen en stripe i kanten. Bruk SH1106-driveren i stedet.

Den brukes til større tekst og ikoner.
