<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **compteur binaire** compte des impulsions. Le 74HC393 contient deux compteurs de 4 bits. Chacun compte de 0 à 15 en binaire, en augmentant de un à chaque front descendant de l'horloge, puis repart à 0.

C'est une puce à 14 broches avec une encoche ou un point qui marque la broche 1. Chaque compteur a une entrée d'horloge, une broche de remise à zéro que tu maintiens au niveau bas pour compter, et quatre sorties.

Utilise-le pour compter des impulsions d'horloge, diviser une fréquence ou allumer une rangée de LED qui comptent en binaire.
