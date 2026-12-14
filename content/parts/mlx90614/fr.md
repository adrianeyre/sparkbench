<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MLX90614** est un thermomètre infrarouge : il mesure la température de ce qu'il vise sans le toucher, de −70 à 380 °C, et aussi sa propre température (celle de la pièce). Il regarde à travers une petite fenêtre en haut de son boîtier métallique rond, avec un champ de vision d'environ 90°, alors approche-toi des petits objets.

Il est monté sur une petite carte (souvent marquée GY-906) à quatre broches : VIN, GND, SCL et SDA. Il parle en I2C à l'adresse 0x5A, avec des messages SMBus qui se terminent par un octet de contrôle (PEC). Les mesures sont prêtes un quart de seconde après la mise sous tension.

Il convient aux thermomètres frontaux, pour vérifier une tasse ou un radiateur, et pour trouver les points chauds dans un circuit.
