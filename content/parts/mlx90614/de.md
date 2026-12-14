<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MLX90614** ist ein Infrarot-Thermometer: Er misst die Temperatur von allem, worauf er zeigt, ohne es zu berühren, von −70 bis 380 °C, und auch seine eigene Temperatur (die des Raums). Er schaut durch ein kleines Fenster oben in seinem runden Metallgehäuse, mit einem Blickfeld von etwa 90°, also geh nah an kleine Gegenstände heran.

Er sitzt auf einer kleinen Platine (oft mit GY-906 beschriftet) mit vier Pins: VIN, GND, SCL und SDA. Er spricht I2C unter der Adresse 0x5A und benutzt SMBus-Nachrichten mit einem Prüfsummen-Byte (PEC) am Ende. Messwerte sind eine Viertelsekunde nach dem Einschalten bereit.

Er passt zu Stirnthermometern, zum Prüfen einer Tasse oder eines Heizkörpers und zum Finden heißer Stellen in einer Schaltung.
