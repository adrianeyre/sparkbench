<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieses **OLED-Display** ist 1,3 Zoll groß, etwas größer als das übliche 0,96-Zoll-Display. Es hat 128 mal 64 Pixel und spricht über I2C.

Sein Chip ist der SH1106, nicht der SSD1306. Der SH1106 hat 132 Spalten Speicher und zeigt die Spalten 2 bis 129. Nutzt du einen Treiber für den SSD1306, verschiebt sich das Bild um zwei Pixel und lässt am Rand einen Streifen. Nutze stattdessen den SH1106-Treiber.

Es wird für größeren Text und Symbole verwendet.
