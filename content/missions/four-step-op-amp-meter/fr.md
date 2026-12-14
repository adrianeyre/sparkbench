## title

Mesureur à ampli-op en quatre étapes

## summary

Un quadruple ampli-op compare un bouton à quatre paliers d’une échelle de résistances et allume plus de LED quand le bouton monte.

## complete

Ton mesureur fonctionne. Chaque ampli-op pose une question : le bouton est-il au-dessus de mon palier ? Le bouton est à 4,5 V, au-dessus des deux premiers paliers, donc deux LED s’allument. Monte le bouton et d’autres les rejoignent. Un LM324 ou un TL074 ferait ce travail.

## step:add-op-amp

Un bouton et une échelle de cinq résistances de 10 kΩ sont prêts. Ajoute un **quadruple ampli-op**. Un **LM324** est un bon début. Un **TL074** convient aussi. La broche 4 va au fil rouge et la broche 11 au fil noir. Ses quatre entrées + (broches 3, 5, 10 et 12) vont toutes près de la patte du milieu du bouton. Ses quatre entrées − vont aux quatre paliers de l’échelle.

## step:add-leds

Ajoute quatre **LED**, une de chaque résistance de 1 kΩ au fil noir. Chaque patte longue est tournée vers sa résistance. Appuie sur **Lancer**. Le bouton est à 4,5 V, donc les deux premières LED s’allument. Sélectionne le bouton et fais glisser la **Position du bouton** vers le haut pour en allumer plus.

## hint:needs-op-amp

Fais glisser un quadruple ampli-op du tiroir **Composants**. Un LM324 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche 4 doit partager une colonne avec le fil rouge. La broche 11 doit partager une colonne avec le fil noir.

## hint:input-not-on-knob

La broche 3, l’entrée + du premier ampli-op, doit partager une colonne avec la patte du milieu du bouton.

## hint:step-wrong

La broche 2 doit se trouver sur le premier palier de l’échelle, à environ 1,8 V. Vérifie que l’ampli-op est dans les bonnes colonnes.

## hint:needs-four-leds

Ajoute quatre LED, une pour chaque sortie d’ampli-op.

## hint:first-step-low

La première sortie devrait être à l’état haut. Vérifie que le bouton est à 4,5 V, au-dessus du premier palier.

## hint:second-step-low

La deuxième sortie devrait être à l’état haut. Vérifie que le bouton est à 4,5 V, au-dessus du deuxième palier.

## hint:third-step-high

La troisième sortie devrait être à l’état bas. Son palier est à 5,4 V, au-dessus du bouton. Vérifie que la **Position du bouton** est au milieu.

## deeper:four-in-one

Un quadruple ampli-op, ce sont quatre ampli-op dans une seule puce, qui partagent les deux mêmes pattes d’alimentation. Ici, aucun n’a de rétroaction, donc chacun est un comparateur. Leurs sorties passent à l’état haut quand le bouton est au-dessus de leur palier. L’échelle découpe 9 V en paliers de 1,8 V, donc les paliers sont à 1,8, 3,6, 5,4 et 7,2 V.
