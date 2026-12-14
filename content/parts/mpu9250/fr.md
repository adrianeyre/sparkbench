<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MPU9250** est un capteur de mouvement à neuf axes : un accéléromètre trois axes (inclinaison et secousses), un gyroscope trois axes (vitesse de rotation) et une boussole trois axes (un AK8963 dans le même boîtier), le tout dans une seule puce.

La carte GY-9250 a dix broches : VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS et FSYNC. Son régulateur lui permet de fonctionner de 3 V à 5 V. Il répond à l'adresse I2C 0x68, ou 0x69 avec AD0 à l'état haut. La boussole répond à 0x0C une fois que la carte active le contournement (bypass) de la puce, comme le font les bibliothèques. NCS est tirée vers le haut pour l'I2C.

Il convient aux drones, aux robots qui tiennent en équilibre et aux boussoles qui marchent encore quand on les penche. Sur un robot dans l'Arène, il sent la vraie inclinaison, la rotation et le cap du robot.
