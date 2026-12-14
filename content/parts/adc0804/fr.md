<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADC0804** est un convertisseur analogique-numérique (CAN) 8 bits. Il transforme la tension entre VIN(+) et VIN(−) en un nombre de 0 à 255, et met les huit bits sur ses broches DB0 à DB7 en même temps. C'est une sortie parallèle : pas de bus, juste huit fils.

C'est une puce à 20 broches qui fonctionne en 5 V. Trois lignes de commande parlent à la carte. Une impulsion sur **WR** lance une mesure, **INTR** passe à l'état BAS quand elle est finie, et mettre **RD** à l'état BAS place le nombre sur les broches de données. **CS** doit être à l'état BAS pour tout cela. VREF/2 règle la pleine échelle : laissée en l'air, elle se place à la moitié de VCC, donc 5 V donne 255. Son horloge vient d'une résistance et d'un condensateur sur CLK R et CLK IN, et une mesure prend environ 100 µs.

Il montre comment un convertisseur transmet son résultat. Avec WR relié à INTR, et CS et RD à la masse, il fonctionne tout seul, et des LED sur ses broches de données comptent en montant quand la tension augmente. Ses sorties montent jusqu'à 5 V, ce qui est trop pour une carte en 3,3 V.
