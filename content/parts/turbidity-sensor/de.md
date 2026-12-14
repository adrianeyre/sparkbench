<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Trübungssensor** zeigt, wie trüb Wasser ist. In seiner durchsichtigen Sonde leuchtet eine Infrarot-LED über einen Spalt auf einen Fototransistor: Schlamm und Teilchen im Wasser blockieren das Licht, sodass weniger hinüberkommt.

Seine drei Pins sind OUT, VCC (5 V) und GND. OUT hat in klarem Wasser (0 NTU) etwa 4,2 V und fällt bei 3000 NTU auf etwa 2,6 V, entlang der Kurve NTU = −1120,4 V² + 5742,3 V − 4352,9. Verbinde OUT mit einem analogen Pin. Bei einer niedrigeren Versorgung werden die Spannungen entsprechend kleiner.

Stelle während eines Starts die **Trübung des Wassers** in NTU ein: Spülwasser aus der Spülmaschine und schlammige Teiche haben Hunderte bis Tausende.
