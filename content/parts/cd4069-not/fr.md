<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4069** contient six portes NON, aussi appelées inverseurs. Chacune donne l'opposé de son entrée : haut en entrée donne bas en sortie, et bas en entrée donne haut en sortie.

C'est une puce à 14 broches, avec la broche 14 à l'alimentation positive et la broche 7 à la masse. C'est une puce CMOS de la série 4000, donc elle fonctionne de 3 V à 15 V. Contrairement au 74HC14, ses entrées ne sont pas des entrées Schmitt, donc des signaux lents ou bruités peuvent la faire vaciller.

Utilise-la pour inverser des signaux et faire de simples oscillateurs avec une résistance et un condensateur, directement sur une pile de 9 V.
