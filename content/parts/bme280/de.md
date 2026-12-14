<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **BME280** ist eine kleine Wetterstation auf einem Chip. Er misst Temperatur, Luftfeuchtigkeit (wie viel Wasserdampf die Luft enthält, in Prozent) und Luftdruck, aus dem sich auch die Höhe über dem Meeresspiegel ableiten lässt.

Er sieht aus wie der BMP280 und hat dieselben sechs Pins: VCC, GND, SCL, SDA, CSB und SDO. Er läuft nur mit 3,3 V. Er spricht I2C unter 0x76 (0x77 mit SDO auf HIGH) oder SPI, sobald CSB auf LOW gezogen wird. Seine Chip-ID unterscheidet sich von der des BMP280, daher startet eine BMP280-Bibliothek keinen BME280 und umgekehrt.

Wie der BMP280 misst er, wenn du es verlangst (Forced Mode) oder von selbst in regelmäßigen Abständen (Normal Mode). Eine Bibliothek wandelt seine Rohwerte mit den im Chip gespeicherten Kalibrierwerten in echte Einheiten um.
