<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Touch-Tastenfeld** hat 12 Felder, 0 bis 11, die deinen Finger ohne bewegliche Teile spüren. Ein Chip im MPR121-Stil misst jedes Feld. Ein Finger nahe einem Feld ändert, wie viel Ladung es hält, und sein Messwert sinkt.

Der Chip spricht über **I2C** unter der Adresse 0x5A, oder 0x5B bis 0x5D, wenn du sie änderst. Sein Pin **IRQ** geht auf LOW, wenn eine Berührung beginnt oder endet. Er lässt wieder los, wenn das Programm liest, welche Felder berührt sind.

Er läuft mit 3,3 V. An 5 V angeschlossen kann er beschädigt werden.

Berühre auf der Werkbank während eines Starts ein Feld, um es zu halten.
