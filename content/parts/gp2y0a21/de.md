<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **GP2Y0A21** ist ein Infrarot-Abstandssensor. Ein Fenster sendet einen Infrarotstrahl aus; das andere sieht, wo der reflektierte Punkt landet, und der Winkel verrät, wie weit das Objekt entfernt ist. Daraus macht er eine Spannung an Vo: etwa 0,4 V bei 80 cm, ansteigend auf etwa 2,3 V bei 10 cm und bis zu seinem Höchstwert von etwa 3,1 V bei 7 cm.

Die Kurve ist keine Gerade: Die Spannung folgt ungefähr eins geteilt durch den Abstand, daher rechnet eine Platine sie mit einer Formel oder einer Tabelle wieder in Zentimeter um. Sein Messbereich ist 10 bis 80 cm. Näher als etwa 7 cm fällt die Spannung wieder, sodass ein sehr nahes Objekt aussieht, als wäre es weiter weg. Halte Dinge aus diesem Bereich fern oder montiere den Sensor etwas weiter hinten am Rand deines Roboters.

Er hat drei Pins, Vo, GND und VCC, und läuft mit etwa 5 V. Lies Vo mit analogRead. Er eignet sich für Hinderniserkennung bei Robotern, Wandfolgen und automatische Wasserhähne.
