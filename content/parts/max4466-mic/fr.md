<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module micro MAX4466** est un micro électret avec un petit amplificateur dont tu règles le gain avec un potentiomètre d'ajustement, de 25× à 125× (le réglage **Gain**).

Ses trois broches sont OUT, GND et VCC (2,4–5,5 V). OUT reste au repos à la moitié de l'alimentation et monte et descend avec le son, jusqu'aux limites de l'alimentation. Pour mesurer à quel point c'est fort, lis OUT sur une broche analogique de nombreuses fois pendant environ 50 ms et fais la plus grande mesure moins la plus petite : l'amplitude crête à crête.

Règle le **Niveau sonore** (dB) et la **Hauteur du son** pendant une exécution. Le simulateur n'utilise jamais le micro de ton ordinateur.
