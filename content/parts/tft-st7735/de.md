<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **TFT-Display** zeigt volle Farbe. Dieses misst 1,8 Zoll und hat 128 mal 160 Pixel.

Es spricht über SPI. CS wählt es aus, A0 (auch DC genannt) sagt Befehl oder Daten, und RESET startet es neu. Der Pin LED schaltet die Hintergrundbeleuchtung ein; ohne sie bleibt das Display dunkel.

Jeder Pixel ist eine 16-Bit-Farbe namens RGB565: 5 Bit Rot, 6 Grün und 5 Blau. Manche Displays vertauschen Rot und Blau, deshalb fragt die Bibliothek, welche Reiterfarbe dein Display hat.

Es wird für farbige Symbole, Anzeigeinstrumente und kleine Bilder verwendet.
