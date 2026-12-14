<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **BCD-Daumenradschalter** zeigt eine Ziffer von 0 bis 9. Klicke auf + oder −, um sie zu ändern. Seine vier Pins geben die Ziffer als Binärzahl aus: Pin 1, Pin 2, Pin 4 und Pin 8.

Jedes Bit, das an ist, verbindet seinen Pin mit dem gemeinsamen Pin C. Verbinde C mit GND und nutze INPUT_PULLUP, dann liest ein Bit, das an ist, LOW.

Zähle die Werte der Pins zusammen, die LOW lesen, und du hast die Ziffer. Bei 6 lesen Pin 2 und Pin 4 LOW.
