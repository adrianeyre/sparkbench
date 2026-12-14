<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **23LC1024** ist ein Speicherchip: 1 Mbit statischer RAM, das sind 131072 Byte. Ein Board speichert Bytes darin und liest sie über SPI wieder aus. Wie jeder RAM vergisst er alles, wenn der Strom weg ist.

Er ist ein Chip mit 8 Pins, der mit 2,5 V bis 5,5 V läuft. CS, SCK, SI und SO sind seine SPI-Pins. **HOLD** muss auf HIGH gelegt werden, sonst pausiert der Chip und ignoriert den Takt. Zum Schreiben ziehst du CS auf LOW und schickst 0x02, eine Adresse aus drei Bytes und dann die Daten. Zum Lesen schickst du 0x03 und die Adresse und taktest dann weiter, um die Bytes zurückzubekommen. In seinem üblichen sequenziellen Modus zählt die Adresse von selbst hoch, sodass ein langer Block von Bytes in einer Nachricht hineinpasst.

Er gibt einem kleinen Board viel mehr Speicher, als es selbst hat, für Klangproben, Bildschirmpuffer oder ein Protokoll von Messwerten.
