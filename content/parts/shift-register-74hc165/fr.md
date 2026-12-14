<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC165** est un registre à décalage qui lit huit entrées avec trois broches de la carte. Mettre SH/LD̄ à l'état bas copie en même temps dans la puce les niveaux de A à H. Avec SH/LD̄ de nouveau à l'état haut, chaque front montant sur CLK décale chaque bit d'une place vers QH, donc la carte les lit l'un après l'autre sur une seule broche.

C'est une puce à 16 broches alimentée de 2 à 6 V. CLK INH doit être à l'état bas pour que l'horloge fonctionne ; Q̄H donne le même bit inversé. SER remplit le registre par l'autre bout : relie-le à QH d'un deuxième 74HC165 et la carte lit seize entrées d'un coup.

Chaque entrée a besoin d'un niveau bien défini, donc les boutons vont avec une résistance de rappel vers le haut ou vers le bas. Il convient aux panneaux de boutons, aux réglages d'interrupteurs DIP et aux claviers. En C, `shiftIn` lit un octet ; en MicroPython, tu l'actionnes avec `machine.Pin`.
