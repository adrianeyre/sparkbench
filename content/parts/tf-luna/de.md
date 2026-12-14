<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **TF-Luna** ist ein kleines Lidar: Er sendet Impulse aus unsichtbarem Infrarotlicht und misst die Zeit, bis sie zurückkommen, um Entfernungen von **0,2 bis 8 m** zu messen, 100-mal pro Sekunde. Er meldet auch, wie stark die Reflexion war, und seine eigene Temperatur.

Sein sechsadriges Kabel hat 5V, RXD/SDA, TXD/SCL, GND, CONFIG und MUX. Er läuft mit 3,7 V bis 5,2 V, aber seine Signalleitungen haben 3,3 V. Bleibt CONFIG offen, schickt er auf TXD einen Rahmen aus 9 Bytes mit 115200 Baud (er beginnt mit 0x59 0x59). Ist CONFIG mit GND verbunden, wird er stattdessen ein I2C-Gerät mit Adresse 0x10; er hat keine eigenen Pull-up-Widerstände, also braucht der Bus welche.

Er passt zu Einparkhilfen, Drohnen, die ihre Höhe halten, und Robotern, die einen Raum vermessen. Auf einem Roboter in der Arena misst er die echte Entfernung nach vorn.
