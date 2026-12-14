<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **TF-Luna** est un petit lidar : il envoie des impulsions de lumière infrarouge invisible et mesure le temps de leur retour pour mesurer une distance de **0,2 à 8 m**, 100 fois par seconde. Il indique aussi la force du reflet et sa propre température.

Son câble à six fils a 5V, RXD/SDA, TXD/SCL, GND, CONFIG et MUX. Il fonctionne de 3,7 V à 5,2 V, mais ses lignes de signal sont en 3,3 V. Avec CONFIG laissé en l'air, il envoie une trame de 9 octets sur TXD à 115200 bauds (elle commence par 0x59 0x59). Avec CONFIG relié à GND, il devient à la place un appareil I2C à l'adresse 0x10 ; il n'a pas de résistances de rappel à lui, donc le bus en a besoin.

Il convient aux capteurs d'aide au stationnement, aux drones qui gardent leur hauteur et aux robots qui cartographient une pièce. Sur un robot dans l'Arène, il mesure la vraie distance devant lui.
