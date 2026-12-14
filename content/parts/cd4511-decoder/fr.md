<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4511** transforme un nombre de 4 bits en chiffre sur un afficheur 7 segments. Il pilote un afficheur à cathode commune, avec une résistance sur chaque segment.

Mets le nombre sur A, B, C et D en binaire. A vaut 1, B 2, C 4 et D 8. Les nombres au-dessus de 9 n'affichent rien.

Garde LT̄ et BĪ à l'état haut, sinon tous les segments s'allument ou aucun. Tant que LE est à l'état bas, l'afficheur suit les entrées. Mets LE à l'état haut et il garde le nombre.

Il fonctionne de 3 V à 15 V. Regarde ses 6 et 9 : ils n'ont pas de queue, alors le 6 ressemble à un petit b.
