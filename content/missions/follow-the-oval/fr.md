<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Suis l’ovale

## summary

Relie les capteurs gauche et droit de la barrette à la carte, et le robot fait tout le tour d’un ovale de ruban noir.

## complete

Ton robot a fait un tour complet de l’ovale sans perdre la ligne. Dans les lignes droites, le capteur du milieu voyait le ruban. Dans les virages, le ruban glissait sous un capteur de côté, et le robot tournait de ce côté.

## step:join-sides

Le programme ne voit pas encore les capteurs de chaque côté du milieu. Ajoute deux Fils : un de **D2** sur la barrette à la broche 3 de la carte, et un de **D4** à la broche 11.

## step:lap

Ouvre l’**Arène** et appuie sur **Lancer**. Le robot doit faire tout le tour de l’ovale et revenir à son point de départ, avec ses capteurs au-dessus de la ligne tout du long.

## tip:lap

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:left-missing

Relie D2 de la barrette à la broche 3 de la carte, là où l’indice transparent le montre.

## hint:right-missing

Relie D4 de la barrette à la broche 11 de la carte, là où l’indice transparent le montre.

## hint:lost-the-line

Le robot est sorti de la ligne dans un virage. Il ne peut tourner que si un capteur de côté dit à la carte où est la ligne. Vérifie les deux Fils.

## hint:no-lap

Le robot n’est pas encore revenu à son point de départ. Laisse-le rouler dans l’Arène, et vérifie qu’il suit les virages.

## deeper:bang-bang

Ce programme ne fait qu’arrêter une roue ou faire avancer les deux. Il ne tourne jamais en douceur. On appelle ça une commande **tout ou rien**, comme un chauffage qui est soit allumé, soit éteint. Ça marche, mais le robot zigzague. Les meilleurs suiveurs de ligne utilisent les sorties analogiques pour tourner plus fort quand la ligne est plus loin du milieu.
