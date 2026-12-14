<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **INA219** misst Strom und Spannung und sendet beides über I2C an ein Board. Der Strom fließt bei **VIN+** hinein, durch einen 0,1-Ω-Shunt-Widerstand und bei **VIN−** wieder heraus. Der Chip misst die winzige Spannung am Shunt und berechnet daraus den Strom.

Er misst auch die Spannung an VIN−, kann also ebenfalls die Leistung berechnen. Er liest bis zu 3,2 A und 26 V. Lötbrücken stellen seine Adresse auf 0x40, 0x41, 0x44 oder 0x45.

Er wird verwendet, um zu sehen, was ein Motor, ein LED-Streifen oder ein Solarmodul zieht, und in Batteriemonitoren.
