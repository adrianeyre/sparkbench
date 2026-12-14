<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MAX31865** lit une sonde **PT100** : un fin fil de platine dont la résistance vaut 100 Ω à 0 °C et monte d'environ 0,39 Ω par degré. La puce fait passer un petit courant dans la sonde et la compare à une résistance de référence précise de 430 Ω, puis envoie le rapport en SPI sous forme d'un nombre de 15 bits. C'est précis à une fraction de degré près, de −200 à 550 °C.

La carte a VIN, GND, 3V3 (la sortie de son propre régulateur), CLK, SDO, SDI et CS, plus DRDY, qui passe à l'état bas quand une mesure est prête. La sonde se branche dans le bornier vert à vis avec deux, trois ou quatre fils : dis à la bibliothèque lequel. Une conversion prend environ 60 ms. Si la sonde se débranche, le registre de défauts le signale.

Il convient aux thermomètres précis pour le brassage, la cuisine, les fours et les expériences de sciences.
