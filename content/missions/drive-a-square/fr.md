<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Dessiner un carré

## summary

Avance, fais un quart de tour, et recommence quatre fois : le robot dessine un carré.

## complete

Ton robot a fait un carré et a fini près de son point de départ. Chaque côté était une ligne droite. Chaque coin était un quart de tour sur place. Le programme fixe la durée de chacun.

## step:join-right-motor

On ne peut pas encore dire au moteur droit dans quel sens tourner. Ajoute deux Fils : un de la broche 8 de la carte à la broche 10 du pilote, et un de la broche 2 à la broche 15 du pilote.

## step:square

Ouvre l’**Arène** et appuie sur **Lancer**. Le robot avance, puis tourne à gauche sur place, quatre fois de suite. Il doit passer sur la zone de but dans le coin du fond et faire un tour complet.

## tip:square

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:right-input-a-missing

Relie la broche 8 de la carte à la broche 10 du pilote, là où l’indice transparent le montre.

## hint:right-input-b-missing

Relie la broche 2 de la carte à la broche 15 du pilote, là où l’indice transparent le montre.

## hint:missed-corner

Le robot n’a pas atteint le coin du fond. Vérifie que les deux roues tournent vers l’avant dans les lignes droites.

## hint:not-turned-round

Le robot n’a pas fait un tour complet. Vérifie qu’à chaque coin, la roue droite tourne vers l’avant pendant que la gauche tourne vers l’arrière.

## deeper:dead-reckoning

Le robot ne sait pas où il est. Il roule pendant un temps, puis tourne pendant un temps. On appelle ça la **navigation à l’estime**. À chaque coin, de petites erreurs s’additionnent, alors après beaucoup de carrés, il dérive. Les vrais robots vérifient avec des capteurs, comme des compteurs de tours de roue ou une boussole, pour rester sur le bon chemin.
