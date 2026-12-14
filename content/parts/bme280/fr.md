<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BME280** est une petite station météo sur une seule puce. Il mesure la température, l'humidité (la quantité de vapeur d'eau dans l'air, en pourcentage) et la pression de l'air, qui donne aussi ton altitude au-dessus du niveau de la mer.

Il ressemble au BMP280 et a les mêmes six broches : VCC, GND, SCL, SDA, CSB et SDO. Il fonctionne uniquement en 3,3 V. Il parle I2C à 0x76 (0x77 avec SDO à l'état haut), ou SPI quand CSB est mis à l'état bas. Son identifiant de puce est différent de celui du BMP280, donc une bibliothèque de BMP280 ne démarre pas un BME280, et inversement.

Comme le BMP280, il mesure quand tu le demandes (mode forcé) ou tout seul de temps en temps (mode normal), et une bibliothèque transforme ses nombres bruts en vraies unités grâce aux nombres de calibration stockés dans la puce.
