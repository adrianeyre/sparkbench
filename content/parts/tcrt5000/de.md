<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Reflexsensor** hat eine Infrarot-LED und einen Fototransistor nebeneinander in einem schwarzen Block, beide schauen in dieselbe Richtung. Das Licht der LED erreicht den Transistor nur, wenn es an etwas davor abprallt. Eine weiße Fläche wenige Millimeter entfernt wirft viel Licht zurück; eine schwarze oder weit entfernte sehr wenig.

Er hat vier Anschlüsse: Anode (A) und Kathode (K) der LED sowie Kollektor (C) und Emitter (E) des Transistors. Er hat keine eigenen Widerstände. Setze einen Widerstand in Reihe zur LED (etwa 220 Ω bei 5 V) und einen Pull-up-Widerstand von der Versorgung zum Kollektor. Die Spannung am Kollektor ist dann über einer weißen Fläche niedrig und über einer schwarzen hoch. Er arbeitet am besten etwa 2 bis 3 mm von der Fläche entfernt.

Er ist der Sensor in den meisten Linienverfolgungsmodulen und wird benutzt, um einer Linie zu folgen, Markierungen auf einem Rad zu zählen und Papier in einem Drucker zu erkennen.
