<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **DRV2605** ist ein Chip, der einen kleinen Vibrationsmotor auf verschiedene Arten brummen lässt. Er hat 123 eingebaute Effekte, etwa Klicks, Brummen und langsame Pulse.

Er spricht über I2C unter der Adresse 0x5A. Verbinde SDA und SCL mit den I2C-Pins des Boards, mit Pull-ups.

Wähle Effekte nach Nummer, lade sie in seine Abfolge und sende GO. Der Motor an M+ und M− spielt sie ab.

Nutze in C die Bibliothek Adafruit_DRV2605 oder in Python adafruit_drv2605.
