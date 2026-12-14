<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **compteur binaire 74HCT393** contient deux compteurs de 4 bits séparés. Chacun compte en binaire les impulsions sur son entrée d'horloge, de 0 jusqu'à 15, puis repart à 0.

C'est une puce à 14 broches avec une encoche du côté de la broche 1. Chaque compteur a une entrée d'horloge, une broche de remise à zéro qui le ramène à 0 quand elle passe au niveau haut, et quatre sorties. Le compte augmente quand l'horloge passe de haut à bas. Les puces HCT fonctionnent en 5 V et acceptent les niveaux de signal TTL.

Chaque sortie va deux fois moins vite que la précédente, donc il est pratique pour diviser une horloge.
