<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **BMP280** misst Luftdruck und Temperatur. Der Luftdruck ist das Gewicht der Luft über dir: etwa 1013 hPa auf Meereshöhe, und je höher du kommst, desto weniger. Eine Platine, die den Druck kennt, kann also ihre Höhe berechnen, ungefähr 1 m pro 0,12 hPa. Vor schlechtem Wetter fällt der Druck außerdem, deshalb sagen Barometer Regen voraus.

Er sitzt auf einer kleinen lila Platine mit sechs Pins: VCC, GND, SCL, SDA, CSB und SDO. Es gibt keinen Spannungsregler, deshalb läuft er nur mit 3,3 V: 5 V an VCC beschädigen ihn. Lässt du CSB in Ruhe, spricht er I2C unter Adresse 0x76 oder 0x77, wenn du SDO auf HIGH legst. Ziehst du CSB auf LOW, wechselt er zu SPI, bis du ihn ausschaltest: SCL wird der Takt, SDA der Dateneingang und SDO der Datenausgang.

Der Chip trägt seine eigenen Kalibrierwerte. Eine Bibliothek liest sie einmal aus und wandelt damit jeden Rohwert in Grad und Pascal um.
