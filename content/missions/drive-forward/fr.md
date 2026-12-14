<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Avancer tout droit

## summary

Ajoute le pilote de moteur à un robot, puis regarde-le rouler jusqu’à une zone de but dans l’Arène.

## complete

Ton robot a roulé jusqu’à la zone de but. Les deux roues ont tourné vers l’avant à la même vitesse, alors il est allé tout droit. En route, sa tête a regardé à gauche et à droite.

## step:add-driver

Le robot a besoin d’un **pilote de moteur** entre la carte et ses moteurs. Une broche de la carte ne peut pas donner assez de courant à un moteur, mais le pilote, oui. Place la puce du pilote de moteur au milieu de la plaque d’essai. Ses Fils sont déjà là.

## step:drive

Ouvre l’**Arène** et appuie sur **Lancer**. Le robot avance pendant deux secondes. Il doit s’arrêter sur la zone de but verte, et regarder à gauche et à droite en route.

## tip:drive

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:needs-driver

Ajoute la puce du pilote de moteur depuis le tiroir à composants.

## hint:left-motor-not-on-driver

Le Fil du moteur gauche doit arriver à la broche 3 du pilote. Place la puce là où l’indice transparent la montre.

## hint:right-motor-not-on-driver

Le Fil du moteur droit doit arriver à la broche 11 du pilote. Place la puce là où l’indice transparent la montre.

## hint:driver-not-on-board

La broche 2 du pilote doit être reliée à la broche 4 de la carte. Place la puce là où l’indice transparent la montre.

## hint:missed-goal

Le robot n’a pas atteint la zone de but. Vérifie que tu as lancé dans l’Arène, et que les deux roues tournent vers l’avant.

## hint:head-still

La tête n’a pas tourné. Vérifie le Fil entre la broche 9 de la carte et le servomoteur.

## deeper:h-bridge

Dans le pilote de moteur, il y a deux **ponts en H**, un pour chaque moteur. Un pont en H a quatre interrupteurs autour du moteur. Ferme une paire : le courant passe dans un sens, et le moteur tourne vers l’avant. Ferme l’autre paire : le courant passe dans l’autre sens, et le moteur tourne vers l’arrière. La carte choisit seulement quelle paire est fermée. C’est la pile qui donne le courant.
