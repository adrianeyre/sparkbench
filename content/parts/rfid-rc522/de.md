<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **RC522-RFID-Leser** liest Karten und Schlüsselanhänger, die ein paar Zentimeter entfernt gehalten werden, per Funk mit 13,56 MHz. Die Kupferschleife rund um die Platine ist seine Antenne. Jede Karte hat eine eindeutige ID, ihre UID, die eine Platine über SPI liest, um eine Karte von der anderen zu unterscheiden.

Die Karten sind MIFARE Classic 1K: Außer der UID enthält jede 1 KB Speicher in 64 Blöcken zu 16 Bytes. Ein Programm kann die Blöcke lesen und schreiben, sobald es den richtigen Schlüssel angegeben hat, sodass eine Karte einen Namen, ein Guthaben oder einen Zählerstand tragen kann. Block 0 enthält die UID und kann nicht geändert werden.

Im Simulator hält der Stimulus **Tag am Leser** die Karte, den Schlüsselanhänger oder eine unbekannte Karte an den Leser, oder keine. Jede hat ihre eigene UID, und was ein Programm auf eine Karte schreibt, bleibt für den Rest des Laufs darauf.

Er läuft nur mit 3,3 V: 5 V an seinem 3.3V-Pin beschädigen ihn. Sein SDA-Pin ist die SPI-Chipauswahl.

Er eignet sich für Türschlösser, Anmeldungen und alles, was sich für die richtige Karte öffnet.
