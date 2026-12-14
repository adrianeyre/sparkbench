## title

Kicker de flipper

## summary

Un bouton et un transistor déclenchent un solénoïde 5 V, comme le kicker d’un flipper. Une diode protège le transistor.

## complete

Le solénoïde est une bobine avec un noyau en métal. Le courant dans la bobine tire le noyau avec un clic. Quand tu relâches, la bobine envoie un pic de tension. La diode donne à ce pic un chemin autour de la bobine, donc le transistor ne souffre pas.

## step:add-solenoid

Ajoute un **solénoïde**. Un **5 V** convient à cette pile. Une patte va du côté du fil rouge. L’autre va du côté du collecteur (C) du transistor. Appuie sur **Lancer**, sélectionne le bouton et utilise **Maintenir appuyé** : le solénoïde se rétracte.

## step:add-flyback

Ajoute une **diode** aux bornes du solénoïde, sa bague vers le fil rouge. Elle capte le pic quand le solénoïde se relâche.

## hint:needs-solenoid

Fais glisser un **solénoïde** du tiroir **Composants**.

## hint:solenoid-not-to-plus

Une patte du solénoïde doit partager une colonne avec le fil rouge.

## hint:solenoid-not-on-collector

L’autre patte du solénoïde doit partager une colonne avec le collecteur (C) du transistor.

## hint:solenoid-current

Le solénoïde ne reçoit pas encore le bon courant.

## hint:solenoid-off

Le solénoïde ne bouge pas. Sélectionne le bouton et utilise **Maintenir appuyé**.

## hint:diode-not-on-coil

L’extrémité sans bague de la diode doit rejoindre la patte du solénoïde du côté du transistor.

## hint:diode-not-to-plus

L’extrémité à bague de la diode doit atteindre le fil rouge.

## deeper:plunger-force

La force d’un solénoïde augmente avec le courant et le nombre de tours de fil. Un solénoïde 5 V comme celui-ci prend environ 200 mA. Un 12 V a plus de tours de fil plus fin, donc il tire plus fort avec une alimentation plus élevée.
