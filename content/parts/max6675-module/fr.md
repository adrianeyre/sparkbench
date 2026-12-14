<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MAX6675** lit un **thermocouple de type K** : deux métaux différents soudés ensemble au bout, qui produisent une minuscule tension, environ 41 µV par degré. La puce l'amplifie, corrige la température de ses propres bornes et la transforme en un nombre de **0 à 1023,75 °C** par quarts de degré.

Il ne fait qu'envoyer, en SPI : la carte met **CS** à l'état bas et fait sortir 16 bits de **SO** avec **SCK**. Le bit 2 est à 1 quand le thermocouple est ouvert, débranché ou cassé, et la bibliothèque lit alors NaN. Une nouvelle mesure est prête toutes les 0,22 s.

Les thermocouples mesurent là où les autres capteurs fondent : fours, fours de potier, fumoirs, fers à souder et buses d'imprimantes 3D.
