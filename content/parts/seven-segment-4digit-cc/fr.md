<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **afficheur 7 segments à 4 chiffres** contient quatre chiffres dans un seul bloc, sur seulement 12 broches. Dans cette version à cathode commune, chaque chiffre a sa propre broche commune (D1 à D4), reliée aux cathodes de ses huit LED. Les broches des segments (a à g et dp) sont partagées par les quatre chiffres.

Tu ne peux donc pas allumer les quatre chiffres en même temps avec des nombres différents. À la place, tu fais du **multiplexage** : mets la broche d'un chiffre à l'état bas, règle les segments pour son nombre, attends quelques millisecondes, puis passe au chiffre suivant. Si c'est fait assez vite, ton œil mélange les éclairs et les quatre chiffres semblent allumés. C'est ce qu'on appelle la persistance rétinienne.

Mets une résistance sur chaque broche de segment, pas sur les broches des chiffres, pour que chaque segment reçoive le même courant sans danger. Chaque chiffre n'est allumé qu'un quart du temps, donc il paraît un peu moins lumineux qu'un chiffre seul.

Il sert aux horloges, aux minuteries et aux compteurs.
