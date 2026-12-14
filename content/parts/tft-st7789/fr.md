<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran TFT** affiche toutes les couleurs. Celui-ci mesure 1,3 pouce, il est carré, avec 240 sur 240 pixels sur une dalle IPS, donc il paraît net sous tous les angles.

Il communique en SPI sur SCL (l'horloge) et SDA (les données). DC dit si c'est une commande ou des données, et RES le redémarre. Ce module n'a **pas de broche CS**, donc il écoute tout le temps : il ne peut pas partager ses fils SPI avec un autre appareil. BLK éteint le rétroéclairage quand elle est mise à l'état bas ; laissée en l'air, il reste allumé.

Chaque pixel est une couleur RGB565 sur 16 bits. Les dalles IPS ont besoin de la commande « invert » pour montrer les vraies couleurs, que la bibliothèque envoie pour toi.

Il sert aux jauges lumineuses, aux cadrans de montre et aux images.
