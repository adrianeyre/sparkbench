<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Synhwyrydd symudiad naw echelin yw'r **MPU9250**: cyflymiadur tair echelin (gogwydd ac ysgwyd), gyrosgop tair echelin (pa mor gyflym y mae'n troi) a chwmpawd tair echelin (AK8963 y tu mewn i'r un pecyn), i gyd mewn un sglodyn.

Mae gan fwrdd GY-9250 ddeg pin: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS ac FSYNC. Mae ei reolydd yn gadael iddo redeg o 3 V i 5 V. Mae'n ateb yn y cyfeiriad I2C 0x68, neu 0x69 gydag AD0 yn uchel. Mae'r cwmpawd yn ateb yn 0x0C unwaith y bydd y bwrdd yn troi ffordd osgoi (bypass) y sglodyn ymlaen, fel y mae'r llyfrgelloedd yn ei wneud. Mae NCS wedi'i dynnu'n uchel ar gyfer I2C.

Mae'n addas ar gyfer dronau, robotiaid sy'n cydbwyso a chwmpawdau sy'n dal i weithio pan fyddan nhw wedi gogwyddo. Ar robot yn yr Arena mae'n teimlo gogwydd, troi a chyfeiriad go iawn y robot.
