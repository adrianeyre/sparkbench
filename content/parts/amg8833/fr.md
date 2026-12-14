<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**AMG8833** (Grid-EYE) est une caméra thermique de 64 pixels : une grille de 8 × 8 thermomètres infrarouges derrière une minuscule lentille. Elle voit la chaleur des personnes, des animaux, des tasses et des radiateurs de 0 à 80 °C, dix images par seconde, même dans le noir.

Elle est montée sur une carte avec VIN, GND, SCL et SDA, plus INT (une alarme quand un pixel dépasse un niveau choisi) et AD0. Avec AD0 à l'état haut (comme la carte le laisse), elle répond à l'adresse I2C 0x69 ; relie AD0 à la masse pour 0x68. Chaque pixel se lit en quarts de degré ; la thermistance de la puce donne la température de la carte.

Elle convient pour afficher des images de chaleur sur un petit écran, compter des personnes et trouver des objets chauds.
