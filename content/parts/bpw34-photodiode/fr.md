<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **photodiode BPW34** est un capteur de lumière plat avec une grande fenêtre carrée. La lumière qui tombe dessus produit un petit courant.

Branche-la à l'envers : la cathode (K) au +, et l'anode (A) à GND à travers une résistance. Son courant augmente alors avec la lumière. Dans une pièce bien éclairée, il fait environ 70 µA. Avec 10 kΩ, cela donne environ 0,7 V aux bornes de la résistance, ce qu'analogRead peut mesurer.

Toute seule, sans rien d'autre dans le circuit, elle produit environ 0,35 V en pleine lumière, comme une minuscule cellule solaire.

Sur l'établi, fais glisser vers le haut ou vers le bas dessus pendant une exécution pour changer la lumière.
