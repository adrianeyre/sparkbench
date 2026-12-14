<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4040** est un compteur binaire à 12 étages. Il compte chaque fois que CLK passe de l'état haut à l'état bas.

Q1 change à chaque coup, Q2 tous les deux coups, Q3 tous les quatre, et ainsi de suite jusqu'à Q12. Lis Q1 à Q12 comme un nombre binaire et tu obtiens le compte, jusqu'à 4095.

Chaque sortie va deux fois moins vite que la précédente, il peut donc aussi ralentir une horloge : Q4 donne l'horloge ÷ 16.

Un état haut sur RST le remet à 0. C'est une puce CMOS qui fonctionne de 3 V à 15 V. Relie les entrées inutilisées au −.
