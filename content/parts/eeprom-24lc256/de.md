<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **24LC256** ist ein EEPROM: Er behält 32 KB Daten, also 32.768 Bytes, auch ohne Strom. Eine Platine schreibt und liest ihn über I2C, mit einer zwei Byte langen Adresse für jedes Byte.

Er schreibt in Seiten zu 64 Bytes. Ein Schreibvorgang, der über das Ende einer Seite hinausgeht, springt an den Anfang derselben Seite zurück. Nach jedem Schreiben ist der Chip bis zu 5 ms beschäftigt und antwortet nicht am Bus, sodass das Programm warten oder es erneut versuchen muss.

**A0**, **A1** und **A2** legen seine Adresse von 0x50 bis 0x57 fest. Solange **WP** auf HIGH liegt, ignoriert er Schreibvorgänge. Er läuft mit 2,5 V bis 5,5 V, und jedes Byte lässt sich etwa eine Million Mal beschreiben.

Man nutzt ihn, um Einstellungen, Highscores und aufgezeichnete Messwerte über einen Stromausfall hinweg zu behalten.
