<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **afficheur 7 segments à 4 chiffres** contient quatre chiffres dans un seul bloc, sur seulement 12 broches. Dans cette version à anode commune, chaque chiffre a sa propre broche commune (D1 à D4), reliée aux anodes de ses huit LED. Les broches des segments (a à g et dp) sont partagées par les quatre chiffres.

C'est la différence avec la version à cathode commune : ici, on choisit un chiffre en mettant sa broche à l'état **haut**, et un segment s'allume quand sa broche est mise à l'état **bas**. Un programme écrit pour l'une n'affiche pas ce qu'il faut sur l'autre tant que les niveaux ne sont pas inversés.

Pour afficher quatre chiffres différents, fais du **multiplexage** : choisis un chiffre, règle ses segments, attends quelques millisecondes, puis passe au suivant. Si c'est fait assez vite, ton œil les mélange en un nombre stable. Mets une résistance sur chaque broche de segment.

Il sert aux horloges, aux minuteries et aux compteurs.
