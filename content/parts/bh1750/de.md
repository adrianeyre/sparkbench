<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **BH1750** ist ein Lichtmesser auf einem Chip. Er misst die Helligkeit in Lux, von 1 Lux in einem dunklen Raum bis 65535 Lux in greller Sonne, und schickt die Zahl über I2C an ein Board. Im hochauflösenden Modus liest er in Schritten von 1 Lux (oder 0,5 Lux im feineren Modus); der schnellere niedrig auflösende Modus liest in Schritten von 4 Lux.

Er sitzt auf einer kleinen blauen Platine mit einer fünfpoligen Stiftleiste: VCC, GND, SCL, SDA und ADDR. Der winzige schwarze Sensor liegt nahe am fernen Rand. Lässt du ADDR offen oder auf low, antwortet er unter Adresse 0x23; legst du ADDR auf high, antwortet er unter 0x5C, sodass zwei einen Bus teilen können.

Er passt zu automatischen Lampen, Bildschirmen, die im Dunkeln dimmen, und Pflanzen- oder Wetterloggern, die echte Lux brauchen, nicht nur „hell“ oder „dunkel“.
