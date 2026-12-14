<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **N20-Getriebemotor mit Encoder** ist ein winziger Gleichstrommotor mit Getriebe und einem Sensor, der zählt, wie weit er sich dreht. Ein Magnet am Motor läuft an zwei Hallsensoren vorbei und liefert Impulse auf den Kanälen A und B: 3 pro Motorumdrehung, 300 pro Umdrehung der Abtriebswelle.

Das Zählen der Impulse sagt dir, wie weit sich ein Rad gedreht hat, und der Vergleich von A mit B sagt dir, in welche Richtung. Der Motor selbst braucht einen Treiber wie den TB6612FNG.

Er wird für Roboterräder verwendet, die eine genaue Strecke fahren müssen.
