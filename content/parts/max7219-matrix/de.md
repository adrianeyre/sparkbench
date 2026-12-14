<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Diese **LED-Matrix** hat 64 rote LEDs in einem Quadrat von 8 mal 8. Ein MAX7219-Chip auf der Platine lässt sie leuchten, eine Zeile nach der anderen, schneller, als das Auge sehen kann.

Sie spricht über SPI an DIN, CLK und CS. Ihr Pin DOUT gibt Daten an das nächste Modul weiter, sodass du vier oder mehr in einer Reihe verketten kannst. Verkettete Module können eine Nachricht von einem zum nächsten scrollen.

Sie wird für Lauftexte, Symbole und einfache Spiele verwendet.
