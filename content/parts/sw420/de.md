<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **SW-420** ist ein Vibrationssensor-Modul. Sein Sensor ist eine winzige Dose mit einer Feder darin: Ist das Modul ruhig, berührt die Feder den Kontakt und der Schalter ist geschlossen; wird es geschüttelt, unterbricht der Kontakt immer wieder. Ein Komparator auf der Platine vergleicht das mit dem blauen Empfindlichkeits-Poti.

Es hat drei Pins: VCC, GND und DO. Es läuft mit 3,3 V bis 5 V. DO ist LOW, solange das Modul ruhig ist, und geht auf HIGH, solange es stärker geschüttelt wird, als das Poti eingestellt ist; das grüne Licht zeigt, wenn DO LOW ist. Drehe am Poti, um es mehr oder weniger empfindlich zu machen.

Es sagt einer Platine, dass etwas gewackelt hat, nicht wie stark. Es eignet sich für Klopfalarme, Waschmaschinenwächter und Diebstahlalarme.
