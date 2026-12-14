<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Tourner sur place

## summary

Fais tourner une roue vers l’avant et l’autre vers l’arrière : le robot tourne sur place.

## complete

Ton robot a tourné sur place. Ses roues ont tourné à la même vitesse, mais dans des sens opposés, alors son centre n’a pas bougé. C’est comme ça qu’un robot à deux roues motrices tourne sans s’éloigner.

## step:join-enables

Le pilote de moteur ne marche que si ses broches d’**activation** (enable) sont à HIGH. La carte met ses broches 5 et 6 à HIGH. Ajoute deux Fils : un de la broche 5 de la carte à la broche 1 du pilote, et un de la broche 6 à la broche 9 du pilote.

## step:spin

Ouvre l’**Arène** et appuie sur **Lancer**. La roue gauche tourne vers l’arrière et la roue droite vers l’avant. Regarde le robot faire au moins un tour complet, sans partir ailleurs.

## tip:spin

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:left-enable-missing

Relie la broche 5 de la carte à la broche 1 du pilote, là où l’indice transparent le montre.

## hint:right-enable-missing

Relie la broche 6 de la carte à la broche 9 du pilote, là où l’indice transparent le montre.

## hint:not-spinning

Le robot n’a pas encore fait un tour complet. Vérifie que tu as lancé dans l’Arène, et que les deux Fils d’activation sont en place.

## hint:wandered-off

Le robot s’est éloigné au lieu de tourner sur place. Les deux roues doivent tourner à la même vitesse, dans des sens opposés.

## deeper:turn-radius

Quand les deux roues vont dans le même sens à des vitesses différentes, le robot suit une courbe. Plus la différence est grande, plus la courbe est serrée. Quand les vitesses sont égales et opposées, la courbe devient un point : le milieu de l’essieu. C’est un tour sur place.
