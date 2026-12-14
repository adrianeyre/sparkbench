<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AHT20** est un capteur de température et d'humidité bon marché. Il mesure la température à environ ±0,3 °C près et l'humidité à environ ±2 % près, ce qui suffit largement pour une pièce, un placard ou un pot de fleurs.

Il a quatre broches : VIN, GND, SCL et SDA. Il fonctionne de 2,2 V à 5,5 V et répond toujours à l'adresse I2C 0x38, donc un seul peut se trouver sur un bus. Une carte lui demande de mesurer, attend environ 80 ms pendant qu'un indicateur d'occupation est actif, puis lit ensemble la température et l'humidité.

Il remplace l'ancien AHT10, et les bibliothèques de l'un marchent souvent avec l'autre.
