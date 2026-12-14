<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **afficheur 16 segments** montre un caractère avec seize LED en forme de barres et un point. En plus du contour d'un chiffre à 7 segments (avec ses barres du haut, du bas et du milieu coupées en deux), il a six traits intérieurs : trois qui montent depuis le milieu et trois qui descendent.

Avec eux, il peut dessiner des lettres aussi bien que des chiffres, comme les lettres d'une enseigne à l'ancienne.

Dans cette version à cathode commune, toutes les cathodes des LED sont reliées à la broche COM. Relie COM à 0 V et mets chaque broche de segment à l'état haut à travers sa propre résistance. Plusieurs afficheurs peuvent être multiplexés, un caractère à la fois, comme un afficheur à 4 chiffres.

Il sert à afficher des lettres et des mots courts.
