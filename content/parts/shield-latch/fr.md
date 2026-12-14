<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC595** est un registre à décalage avec verrou : une puce à 16 broches qui transforme trois broches en huit sorties. Tu lui envoies un octet un bit à la fois. Chaque front montant sur la broche d'horloge (SRCLK) fait entrer la broche de données (SER), et un front montant sur la broche de verrou (RCLK) copie les huit bits sur les sorties QA à QH d'un coup.

L'activation des sorties (OE) doit être à l'état bas pour que les sorties pilotent. QH' passe les bits à un second 595, donc tu peux les chaîner.

Sur le shield moteurs, il garde les huit bits de sens des quatre moteurs, réglés par la bibliothèque `AFMotor` sur les broches 8, 4 et 12.
