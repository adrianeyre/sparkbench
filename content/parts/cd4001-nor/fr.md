<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4001** contient quatre portes NON-OU. La sortie d'une porte NON-OU passe à l'état haut seulement quand ses deux entrées sont basses. Si l'une des entrées est haute, la sortie est basse.

C'est une puce à 14 broches, avec la broche 14 à l'alimentation positive et la broche 7 à la masse. Comme le reste de la série CMOS 4000, elle fonctionne de 3 V à 15 V, donc une pile de 9 V convient. Relie les entrées inutilisées à l'alimentation ou à la masse.

Deux portes NON-OU reliées entre elles forment une bascule set-reset qui se souvient du dernier bouton pressé. On s'en sert aussi pour de simples oscillateurs.
