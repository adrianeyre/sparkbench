<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Pico 2** est la suite plus rapide de la carte de type Pico. Elle a la puce RP2350, les mêmes 40 broches dans le même ordre et la même logique 3,3 V, donc un circuit construit pour la Pico fonctionne aussi ici. Sa propre LED est sur GP25.

Sa grande différence, c'est que la plupart des broches GPIO supportent le 5 V : un signal de 5 V venant d'un capteur peut aller directement dans une broche sans l'abîmer. Les broches analogiques GP26, GP27 et GP28 ne le supportent pas, alors garde le 5 V loin d'elles. Elle pilote quand même ses sorties en 3,3 V.

Utilise-la pour des projets en MicroPython ou en C qui ont besoin de plus de vitesse, ou qui lisent des capteurs en 5 V comme l'écho d'un capteur de distance à ultrasons.
