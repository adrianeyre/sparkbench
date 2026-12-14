<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MQ-135**-Modul trägt einen Gassensor, der **Ammoniak, Benzol, Rauch und Kohlendioxid (CO2)** riecht. Unter der Gitterkappe wird eine Zinndioxid-Perle auf einige hundert Grad erhitzt; je mehr von dem Gas in der Luft ist, desto niedriger wird ihr Widerstand. Er misst von etwa 10 bis 1000 ppm Ammoniak, und frische Luft entspricht etwa 400 ppm CO2.

Das Modul hat vier Pins: **VCC** (5 V), **GND**, **AO** und **DO**. **AO** ist die Spannung über einem Lastwiderstand in Reihe mit dem Sensor und steigt daher mit dem Gas: Lies sie mit `analogRead`. **DO** geht auf LOW, wenn AO den mit dem blauen Knopf eingestellten Pegel überschreitet, für einen einfachen Alarm ganz ohne Programm.

Die Heizung zieht etwa 150 mA, zu viel für den 3,3-V-Pin einer Platine, und braucht etwa 20 s zum Aufwärmen: Bis dahin ist AO hoch. Die MQ135-Bibliothek macht aus dem Messwert eine CO2-Schätzung: Frische Außenluft hat etwa 400 ppm, und über etwa 1000 ppm fühlt sich ein Raum stickig an. Nutze ihn, um zu merken, wann ein Raum frische Luft braucht.
