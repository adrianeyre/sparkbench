<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **MQ-7**-Modul trägt einen Gassensor, der **Kohlenmonoxid (CO)** riecht. Unter der Gitterkappe wird eine Zinndioxid-Perle auf einige hundert Grad erhitzt; je mehr von dem Gas in der Luft ist, desto niedriger wird ihr Widerstand. Er misst von etwa 20 bis 2000 ppm.

Das Modul hat vier Pins: **VCC** (5 V), **GND**, **AO** und **DO**. **AO** ist die Spannung über einem Lastwiderstand in Reihe mit dem Sensor und steigt daher mit dem Gas: Lies sie mit `analogRead`. **DO** geht auf LOW, wenn AO den mit dem blauen Knopf eingestellten Pegel überschreitet, für einen einfachen Alarm ganz ohne Programm.

Die Heizung zieht etwa 150 mA, zu viel für den 3,3-V-Pin einer Platine, und braucht etwa 30 s zum Aufwärmen: Bis dahin ist AO hoch. Der echte MQ-7 soll seine Heizung zwischen 5 V und 1,4 V wechseln lassen; dieser hier lässt sie an, so wie die meisten Hobby-Module benutzt werden. Nutze ihn als Kohlenmonoxid-Warnung neben einem Heizkessel oder Ofen, aber nie als einzigen Alarm in einem Zuhause.
