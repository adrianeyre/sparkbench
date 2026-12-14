<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **SCD40** ist ein winziger CO₂-Sensor, der echtes Kohlendioxid mit Schall misst: Ein Lichtimpuls erwärmt das CO₂ in seiner Kammer, und ein winziges Mikrofon hört es (photoakustische Messung). Er misst auch Temperatur und Luftfeuchtigkeit und liest 400 bis 2000 ppm.

Er sitzt auf einer kleinen Platine mit VIN, GND, SCL und SDA und spricht I2C unter Adresse 0x62, wobei auf jedes Wort ein Prüfsummen-Byte folgt. Starte die periodische Messung, dann liefert er alle 5 Sekunden einen neuen Messwert; frage nach, ob Daten bereit sind, bevor du sie liest.

Er passt zu kleinen CO₂-Messgeräten für Schlafzimmer und Klassenzimmer.
