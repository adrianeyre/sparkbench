<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Uhrenquarz** ist ein winziger Quarz in einem dünnen Metallröhrchen. Er schwingt 32.768-mal pro Sekunde. Diese Zahl ist 2 hoch 15, also 15 Zweien miteinander malgenommen. Ein Zähler, der sie 15-mal halbiert, tickt also genau einmal pro Sekunde.

Deshalb nutzen ihn Uhren. Er ist zu langsam, um den Hauptquarzoszillator eines Mikrocontrollers zu takten, der 0,4 MHz oder mehr braucht.

Mit einem NOT-Gatter, einem Rückkopplungswiderstand und zwei kleinen Kondensatoren bildet er einen **Pierce-Oszillator**: Der Ausgang des Gatters wird zu einer Rechteckwelle mit der Frequenz des Quarzes.
