<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **BT136** ist ein TRIAC. Er ist wie zwei Thyristoren gegeneinander geschaltet, kann also Strom in beide Richtungen schalten. Damit ist er ein Schalter für Wechselstrom.

Ein Impuls am Gate schaltet ihn ein. Er bleibt an, bis der Strom durch null geht, was Wechselstrom zweimal in jeder Periode tut. Dann schaltet er sich von selbst aus.

Er steckt in einem TO-220-Gehäuse mit einer Metalllasche. Mit der Schrift zu dir und den Beinchen nach unten sind die Beinchen Hauptanschluss 1 (T1), Hauptanschluss 2 (T2) und Gate (G). Die Lasche ist mit T2 verbunden.

Er wird in Lampendimmern und Drehzahlreglern für Motoren verwendet. Ein DIAC oder ein Opto-TRIAC zündet ihn mitten in jeder Halbwelle. Je später er zündet, desto dunkler die Lampe. Auf der Werkbank ist das alles eine Simulation. Arbeite niemals am echten Stromnetz.
