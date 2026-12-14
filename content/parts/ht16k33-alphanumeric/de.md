<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Diese Anzeige hat vier Zeichen aus je **14 Segmenten**. Mit 14 Segmenten kann sie neben Zahlen auch Buchstaben zeigen.

Ein HT16K33-Chip steuert sie über I2C an. Ihre Adresse liegt zwischen 0x70 und 0x77 und wird durch Lötbrücken eingestellt, sodass sich bis zu acht dieselben zwei Drähte teilen können.

Sie wird für kurze Wörter und Codes verwendet, etwa einen Menünamen oder einen Fehler.
