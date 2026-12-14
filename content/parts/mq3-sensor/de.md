<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MQ-3**-Modul trägt einen Gassensor, der **Alkoholdampf** riecht. Unter der Gitterkappe wird eine Zinndioxid-Perle auf einige hundert Grad erhitzt; je mehr von dem Gas in der Luft ist, desto niedriger wird ihr Widerstand. Er misst von etwa 0,05 bis 10 mg/L Alkohol in der Luft.

Das Modul hat vier Pins: **VCC** (5 V), **GND**, **AO** und **DO**. **AO** ist die Spannung über einem Lastwiderstand in Reihe mit dem Sensor und steigt daher mit dem Gas: Lies sie mit `analogRead`. **DO** geht auf LOW, wenn AO den mit dem blauen Knopf eingestellten Pegel überschreitet, für einen einfachen Alarm ganz ohne Programm.

Die Heizung zieht etwa 150 mA, zu viel für den 3,3-V-Pin einer Platine, und braucht etwa 10 s zum Aufwärmen: Bis dahin ist AO hoch. Alkoholtester für den Atem nutzen denselben Sensor, mit einer Kalibrierung gegen bekannte Proben. Nutze ihn für Alkoholtester-Projekte und um verschüttete Spirituosen zu erkennen.
