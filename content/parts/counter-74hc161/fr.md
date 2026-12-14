<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC161** est un compteur binaire de 4 bits. Q0 à Q3 donnent le compte, de 0 à 15.

Il compte quand CP passe de l'état bas à l'état haut, mais seulement tant que CEP et CET sont tous deux à l'état haut. Les quatre bits changent au même moment.

Un état bas sur MR̄ le remet tout de suite à 0. Un état bas sur PĒ charge le nombre présent sur D0 à D3 au coup d'horloge suivant. TC passe à l'état haut à 15, prêt à servir d'horloge à la puce suivante.

Il fonctionne de 2 V à 6 V. Relie les entrées inutilisées au + ou au −.
