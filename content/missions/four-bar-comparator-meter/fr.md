## title

Indicateur à quatre barres avec comparateurs

## summary

Un quadruple comparateur allume plus de LED quand on monte un bouton. Deux puces peuvent faire ce travail.

## complete

Ton indicateur fonctionne. Chaque comparateur pose une question : le bouton est-il au-dessus de mon palier ? Quand c’est le cas, sa sortie tire vers le bas et sa LED s’allume. Un LM339 ou un LM2901 ferait ce travail.

## step:add-comparator

Un bouton et une échelle de cinq résistances de 10 kΩ sont prêts. Ajoute un **quadruple comparateur**. Un **LM339** est un bon début. Un **LM2901** convient aussi. La broche 3 va au fil rouge et la broche 12 au fil noir. Ses quatre entrées − (broches 4, 6, 8 et 10) vont toutes à côté de la patte du milieu du bouton. Ses quatre entrées + vont aux quatre paliers de l’échelle.

## step:add-leds

Ajoute quatre **LED**, une de chaque résistance de 1 kΩ vers la sortie de son comparateur. Chaque patte longue regarde vers sa résistance. Appuie sur **Lancer**. Le bouton est à 4,5 V, donc les deux premières LED s’allument. Sélectionne le bouton et monte la **Position du bouton** pour en allumer plus.

## hint:needs-comparator

Fais glisser un quadruple comparateur depuis le tiroir **Composants**. Un LM339 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche 3 doit partager une colonne avec le fil rouge. La broche 12 doit partager une colonne avec le fil noir.

## hint:input-not-on-knob

La broche 4, l’entrée − du premier comparateur, doit partager une colonne avec la patte du milieu du bouton.

## hint:step-wrong

La broche 5 doit se trouver sur le premier palier de l’échelle, environ 1,8 V. Vérifie que la puce est dans les bonnes colonnes.

## hint:needs-four-leds

Ajoute quatre LED, une pour chaque sortie de comparateur.

## hint:first-not-low

La première sortie doit tirer vers le bas. Vérifie que la patte courte de la LED est sur la sortie et que le bouton est à 4,5 V.

## hint:second-not-low

La deuxième sortie doit tirer vers le bas. Vérifie que la patte courte de la LED est sur la sortie et que le bouton est à 4,5 V.

## hint:third-not-off

La troisième sortie doit être éteinte, car son palier est à 5,4 V, au-dessus du bouton. Vérifie que la **Position du bouton** est au milieu.

## deeper:pull-low

La sortie d’un comparateur ne fait que tirer vers le bas. Sa LED pend du fil rouge à la sortie, donc la LED s’allume quand la sortie tire vers le bas. Cela arrive quand le bouton (−) est au-dessus du palier (+). L’échelle donne des paliers à 1,8, 3,6, 5,4 et 7,2 V. À 4,5 V, deux paliers sont dépassés.
