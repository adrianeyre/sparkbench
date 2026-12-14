<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4051** est un multiplexeur analogique : un commutateur rotatif électronique à huit positions. Trois lignes d'adresse, A, B et C, choisissent l'un des canaux 0 à 7 et le relient à COM. Les signaux passent dans les deux sens, donc il peut partager une broche analogique entre huit boutons ou capteurs, ou envoyer un signal vers l'un de huit endroits.

C'est une puce à 16 broches qui fonctionne de 3 à 18 V entre VDD et VSS. INH à l'état haut coupe tous les interrupteurs. VEE est la tension la plus basse qu'un signal peut atteindre ; relie-le à VSS pour des signaux entre 0 V et VDD. Chaque interrupteur vaut environ une centaine d'ohms quand il est passant, donc il convient aux tensions et aux petits courants, pas aux moteurs ni aux lampes puissantes.

Pour lire un canal, mets A, B et C à son numéro en binaire, attends un instant que l'interrupteur commute, puis lis COM.
