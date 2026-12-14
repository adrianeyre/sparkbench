<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **AS7341** ist ein Spektral-Farbsensor. Statt nur Rot, Grün und Blau teilt er Licht in acht schmale Farbbänder auf, von Violett (415 nm) bis Tiefrot (680 nm), und misst auch klares Licht und nahes Infrarot: insgesamt elf Kanäle. Er liest die Farbe vor sich.

Die Platine hat sieben Pins: VIN, 3Vo, GND, SCL, SDA, INT und GPIO. Dank ihres Spannungsreglers läuft sie mit 3,3 V oder 5 V, und sie antwortet unter I2C-Adresse 0x39. Der Chip hat sechs Wandler, also liest ein Board zuerst F1 bis F4 und dann F5 bis F8 und schaltet sie dabei im Chip um.

Er passt zum Farbabgleich, zum Prüfen von Pflanzenlampen und für einfache Spektrometer.
