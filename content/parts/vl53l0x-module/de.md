<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **VL53L0X** ist ein Laser-Abstandssensor. Er sendet einen Impuls unsichtbaren Infrarot-Laserlichts aus und misst, wie lange das Licht für den Rückweg braucht: seine Laufzeit. Das ergibt den Abstand in Millimetern, von ein paar Zentimetern bis etwa 2 m, und die Farbe des Ziels ist ihm egal.

Er sitzt auf einer kleinen Platine mit einer sechspoligen Stiftleiste: VIN, GND, SCL, SDA, GPIO1 und XSHUT. Er läuft mit 3,3 V oder 5 V und antwortet unter der I2C-Adresse 0x29. Hältst du XSHUT auf LOW, schaltet er ab; so gibst du zwei Sensoren verschiedene Adressen: Halte einen aus, ändere die Adresse des anderen und lass dann den ersten starten. GPIO1 geht auf LOW, wenn ein Messwert bereit ist.

Jede Messung dauert standardmäßig etwa 33 ms; ein längeres Zeitbudget liefert stabilere Messwerte. Er eignet sich für Hinderniserkennung bei Robotern, Handerkennung und das genaue Messen kurzer Abstände.
