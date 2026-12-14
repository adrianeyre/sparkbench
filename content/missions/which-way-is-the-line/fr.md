<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

De quel côté est la ligne ?

## summary

Place une barrette de capteurs de ligne sous le robot. Elle voit de quel côté se trouve la ligne noire, et le robot tourne vers elle.

## complete

Ton robot a trouvé la ligne et l’a suivie jusqu’au bout. Au départ, seul le capteur à gauche du milieu voyait le ruban. Le programme a arrêté la roue gauche, alors le robot a tourné à gauche sur la ligne.

## step:add-array

Ajoute la **barrette de capteurs de ligne à 5 canaux**. Ses cinq capteurs sont alignés sous l’avant du robot. Chaque sortie passe à HIGH au-dessus d’une ligne noire. Ses Fils vers la carte sont déjà là.

## step:find-the-line

Ouvre l’**Arène** et appuie sur **Lancer**. Le robot part juste à droite de la ligne. Il doit tourner à gauche sur la ligne, puis la suivre jusqu’à la zone de but au bout.

## tip:find-the-line

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:needs-array

Ajoute la barrette de capteurs de ligne à 5 canaux depuis le tiroir à composants.

## hint:array-unpowered

La broche VCC de la barrette doit être reliée au 5V de la carte. Place la barrette là où l’indice transparent la montre.

## hint:left-not-on-board

La sortie D2 de la barrette doit être reliée à la broche 3 de la carte. Place la barrette là où l’indice transparent la montre.

## hint:middle-not-on-board

La sortie D3 de la barrette doit être reliée à la broche 10 de la carte. Place la barrette là où l’indice transparent la montre.

## hint:right-not-on-board

La sortie D4 de la barrette doit être reliée à la broche 11 de la carte. Place la barrette là où l’indice transparent la montre.

## hint:missed-the-end

Le robot n’a pas atteint le bout de la ligne. Vérifie que tu as lancé dans l’Arène.

## hint:lost-the-line

Le robot est sorti de la ligne. Vérifie les Fils de la barrette : le capteur de gauche doit aller à la broche 3 et celui de droite à la broche 11.

## deeper:infrared-reflection

Chaque capteur a une LED infrarouge et un capteur de lumière côte à côte. Le ruban blanc et un sol clair renvoient presque toute la lumière. Le ruban noir l’absorbe. Un comparateur sur la barrette transforme chaque mesure en HIGH (sombre) ou LOW (clair). Le bouton **Sensibilité** règle le point où il bascule.
