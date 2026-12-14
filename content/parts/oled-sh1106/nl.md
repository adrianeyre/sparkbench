<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dit **oled-scherm** is 1,3 inch groot, iets groter dan het gebruikelijke van 0,96 inch. Het heeft 128 bij 64 pixels en praat via I2C.

Zijn chip is de SH1106, niet de SSD1306. De SH1106 heeft 132 kolommen geheugen en toont kolom 2 tot 129. Als je een driver voor de SSD1306 gebruikt, schuift het beeld twee pixels op en blijft er een streep aan de rand. Gebruik in plaats daarvan de SH1106-driver.

Het wordt gebruikt voor grotere tekst en pictogrammen.
