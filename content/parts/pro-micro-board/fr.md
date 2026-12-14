<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Pro Micro** est une petite carte en 5 V construite autour de l'ATmega32U4. Contrairement à la plupart des cartes, sa puce a l'USB intégré, donc elle n'a pas besoin de puce USB-série.

Cela veut dire qu'elle peut se faire passer pour un **clavier ou une souris USB**. Avec les bibliothèques Keyboard et Mouse, un programme peut taper du texte et appuyer sur des touches de l'ordinateur, ou déplacer le pointeur et cliquer. Regarde ce qu'elle tape dans le faux ordinateur.

Son port Serial est l'USB lui-même ; les broches TXO et RXI forment un second port, Serial1. Ses deux LED montrent le trafic USB ; la LED RX sur la broche 17 s'allume quand la broche est LOW.
