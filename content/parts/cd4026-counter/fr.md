<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4026** est un compteur décimal qui pilote tout seul un afficheur 7 segments. Relie ses sorties a à g à un afficheur à cathode commune.

Chaque fois que CLK passe de l'état bas à l'état haut, il compte un de plus et affiche le nouveau chiffre. Après 9, il affiche de nouveau 0.

DEI doit être à l'état haut pour allumer l'afficheur. CO passe à l'état haut quand il passe de 9 à 0, il peut donc servir d'horloge à la puce du chiffre suivant. RST à l'état haut le remet à 0.

C'est une puce CMOS qui fonctionne de 3 V à 15 V. Ses sorties sont faibles, donc un afficheur branché dessus éclaire peu, mais il n'a pas besoin de résistances.
