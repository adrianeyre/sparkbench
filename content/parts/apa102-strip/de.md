<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **APA102-LED-Streifen** ist eine Reihe von Farb-LEDs, jede mit ihrem eigenen winzigen Chip. Anders als ein Streifen im WS2812B-Stil hat er zwei Eingangsdrähte: **CI**, einen Takt, und **DI**, die Daten. Das macht ihn zu SPI: Jedes Bit wird gelesen, wenn der Takt tickt, also muss das Timing nicht genau sein, und die LEDs lassen sich sehr schnell aktualisieren.

Ein Datenrahmen beginnt mit 32 Null-Bits. Dann nimmt jede LED 32 Bits: eine Helligkeit von 0 bis 31, dann Blau, Grün und Rot. Die erste LED behält den ersten Rahmen und reicht den Rest weiter.

Lange Streifen ziehen viel Strom, gib ihnen also eine eigene 5-V-Versorgung und verbinde ihre Masse mit der des Boards.

Er wird für schnelle Lichteffekte und POV-Anzeigen (Bilder durch schnelle Bewegung) verwendet.
