<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dieser **Kompass im Stil des QMC5883L** ist ein dreiachsiges Magnetometer. Er misst das Magnetfeld der Erde, und aus den beiden waagerechten Anteilen kann eine Platine berechnen, in welche Richtung das Modul zeigt: seine Himmelsrichtung, von 0° (Norden) über 90° (Osten) weiter im Kreis.

Er sitzt auf einer kleinen Platine mit einer fünfpoligen Stiftleiste: VCC, GND, SCL, SDA und DRDY. Er antwortet unter der I2C-Adresse 0x0D, hat einen eigenen Regler und eigene Pull-ups und läuft deshalb mit 3,3 V oder 5 V. DRDY geht auf HIGH, solange ein frischer Messwert bereitliegt. Ältere Platinen tragen den HMC5883L, der unter 0x1E mit einer anderen Registerbelegung antwortet; die meisten heute verkauften Module tragen den QMC5883L.

Halte ihn waagerecht, mit dem X-Pfeil in die Richtung, deren Himmelsrichtung du wissen willst. Motoren, Magnete und Stahl in der Nähe bringen ihn durcheinander. Er eignet sich für die Ausrichtung von Robotern, digitale Kompasse und um Norden zu finden.
