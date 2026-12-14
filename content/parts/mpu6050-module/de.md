<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MPU6050** ist ein sechsachsiger Bewegungssensor: ein dreiachsiger Beschleunigungssensor, der spürt, in welche Richtung die Schwerkraft zieht und damit wie stark die Platine geneigt ist, und ein dreiachsiges Gyroskop, das misst, wie schnell sie sich dreht. Er hat auch einen Temperatursensor und schickt alles über I2C an eine Platine.

Er sitzt auf einer kleinen blauen Platine mit einer achtpoligen Stiftleiste: VCC, GND, SCL, SDA, XDA, XCL, AD0 und INT. Die Platine hat einen eigenen 3,3-V-Regler und eigene Pull-ups, sodass er mit 3,3 V oder 5 V läuft. Lass AD0 offen oder auf LOW, dann antwortet er unter Adresse 0x68; legst du AD0 auf HIGH, antwortet er unter 0x69, sodass sich zwei einen Bus teilen können. INT geht auf HIGH, wenn der Chip der Platine etwas mitzuteilen hat, etwa eine plötzliche Bewegung. XDA und XCL sind für einen zweiten Sensor, den man selten braucht.

Der Chip wacht schlafend auf: Das begin() einer Bibliothek weckt ihn. Sein Beschleunigungssensor misst standardmäßig bis ±2 g, sein Gyroskop bis ±250 °/s. Er eignet sich für Balancier-Roboter, Wasserwaagen, Gestensteuerungen und Schrittzähler.
