<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **SHT31** misst Temperatur und Luftfeuchtigkeit und ist einer der genaueren günstigen Sensoren: etwa ±0,3 °C und ±2 % Feuchtigkeit. Er schickt jeden Messwert mit einer Prüfsumme, sodass eine Platine erkennen kann, ob die Nachricht unterwegs durcheinandergeraten ist.

Er sitzt auf einer kleinen blauen Platine mit VIN, GND, SCL, SDA, AD und AL. Ein Regler lässt ihn mit 3,3 V oder 5 V laufen. Er spricht I2C unter 0x44, oder 0x45, wenn du AD auf HIGH legst, sodass sich zwei einen Bus teilen können. AL ist ein Alarmausgang, für den die Platine Grenzwerte setzen kann.

Im Inneren steckt eine kleine Heizung. Schaltest du sie ein, wärmt sich der Messwert um ein paar Grad auf: Sie dient dazu, den Sensor zu trocknen, nachdem er in sehr feuchter Luft war.
