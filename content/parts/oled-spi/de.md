<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieses **OLED-Display** ist das 0,96-Zoll-Display mit 128 mal 64 Pixeln, spricht aber über SPI statt I2C. SPI ist schneller, Animationen laufen also flüssig.

Es hat sieben Pins. D0 ist der Takt (SCK) und D1 der Dateneingang (MOSI). CS wählt das Display, DC sagt, ob ein Byte ein Befehl oder ein Bild ist, und RES startet es neu.

Es wird für schnelle Diagramme und Animationen verwendet.
