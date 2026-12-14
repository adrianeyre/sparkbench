<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ACS712** misst Strom mit dem Hall-Effekt: Der Strom fließt durch eine dicke Kupferbahn im Chip, und ein Sensor daneben misst das Magnetfeld, das sie erzeugt. Die Bahn ist vom Rest des Chips isoliert, sodass der gemessene Stromkreis von der Platine getrennt bleibt.

Der Strom fließt durch die Schraubklemme, von **IP+** nach **IP−**. Der Ausgang liegt ohne Strom bei der halben Versorgungsspannung und bewegt sich um 185 mV pro Ampere, nach oben für Strom in die eine Richtung und nach unten für die andere. Ein Board liest ihn an einem analogen Pin.

Er misst Ströme bis 5 A in Motor- und Ladegerät-Überwachungen.
