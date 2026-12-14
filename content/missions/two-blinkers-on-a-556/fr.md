## title

Deux clignotants sur un 556

## summary

Un 556 contient deux temporisateurs 555. Deux puces peuvent faire ce travail, et chaque moitié fait clignoter sa propre LED.

## complete

Les deux moitiés clignotent. Elles partagent l’alimentation, mais chacune a ses propres résistances et son propre condensateur, donc chacune garde son propre temps. Un 556 ou un ICM7556 ferait ce travail.

## step:add-chip

Deux jeux de résistances sont prêts, un pour chaque temporisateur. Ajoute un **double temporisateur**. Un **556** est un bon début. Un **ICM7556** convient aussi. La broche 14 va au fil rouge et la broche 7 au fil noir. Les broches 4 et 10 vont aussi au fil rouge. Le temporisateur un utilise les broches 1, 2, 5 et 6. Le temporisateur deux utilise les broches 8, 9, 12 et 13.

## step:add-capacitors

Ajoute deux **condensateurs**, un au bout de chaque longue résistance, vers le fil noir. Chaque patte + est près de sa résistance. Sélectionne chacun et règle sa **Capacité** sur 22 µF. Ajoute aussi les deux **LED**, de chaque résistance de 470 Ω au fil noir. Appuie sur **Lancer** et regarde les deux clignoter.

## hint:needs-chip

Fais glisser un double temporisateur du tiroir **Composants**. Un 556 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche 14 doit partager une colonne avec le fil rouge.

## hint:no-ground

La broche 7 doit partager une colonne avec le fil noir.

## hint:first-timer-wrong

La broche 1, la broche de décharge du premier temporisateur, doit partager une colonne avec la résistance de 1 kΩ.

## hint:needs-two-capacitors

Ajoute deux condensateurs, un pour chaque temporisateur.

## hint:needs-two-leds

Ajoute deux LED, une pour chaque temporisateur.

## hint:first-cap-plus

La patte + d’un condensateur doit rejoindre le bout de la résistance de 22 kΩ, à la broche de seuil du premier temporisateur (broche 2).

## hint:second-cap-plus

La patte + d’un condensateur doit rejoindre le bout de la résistance de 47 kΩ, à la broche de seuil du deuxième temporisateur (broche 12).

## hint:keep-running

Laisse tourner quelques secondes pour voir les LED clignoter.

## hint:never-on

La LED ne s’est pas allumée. Vérifie que sa patte longue est près de la résistance.

## hint:never-off

La LED reste allumée. Vérifie que les condensateurs sont réglés sur 22 µF.

## deeper:two-halves

Un 556 est composé de deux temporisateurs 555 dans une seule puce, avec une alimentation partagée. Le premier a une résistance de 22 kΩ, donc il clignote environ deux fois plus vite que le second, qui a une résistance de 47 kΩ. L’ICM7556 est la version CMOS à faible consommation, avec les mêmes pattes.
