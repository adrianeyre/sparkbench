## title

Choisis une diode

## summary

Beaucoup de diodes laissent passer le courant dans un seul sens. Mets-en une devant une LED et vois ce que ça coûte.

## complete

La diode a laissé la LED s'allumer, et elle a consommé un peu de la tension de la pile. Les diodes au silicium comme la 1N4004, la 1N4007 et la 1N914 prennent environ 0,7 V. Les diodes Schottky et la diode au germanium en prennent moins. Si la pile était à l'envers, n'importe laquelle la bloquerait.

## step:add-diode

Une résistance de 470 Ω et une LED sont sur la plaque. Ajoute une **diode** du fil rouge vers la résistance, avec sa bague tournée vers la résistance. Une **1N4007** est un bon début. Une **1N4004**, **1N914**, **UF4007**, **diode Schottky** ou **diode au germanium** convient aussi.

## step:light-led

Ajoute la **LED** après la résistance, avec sa patte longue près de la résistance et sa patte courte vers −. Appuie sur **Lancer**. La LED s'allume, et la diode consomme un peu de la tension.

## hint:needs-diode

Fais glisser une diode du tiroir **Composants** vers la plaque. N'importe quel type convient.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:diode-not-in-place

La diode doit pointer de + vers la résistance : sa bague (la cathode) du côté de la résistance.

## hint:needs-led

Fais glisser une LED du tiroir **Composants** vers la plaque.

## hint:led-not-in-place

La diode, la résistance et la LED doivent former une seule boucle : +, diode, résistance, LED, −.

## hint:led-current

Le courant de la LED n'est pas encore bon.

## hint:led-dark

La LED est éteinte. Vérifie que la diode et la LED sont dans le bon sens.

## hint:diode-drop

La tension de la diode n'est pas celle qu'on attend.

## hint:diode-backwards

La diode ne conduit pas. Sa bague (la cathode) doit être tournée vers la résistance, loin de la pile.

## hint:diode-too-much

La diode prend beaucoup trop de tension. Est-elle dans le bon sens ?

## deeper:diode-families

Une diode de redressement au silicium (1N4004, 1N4007) prend environ 0,7 V et est faite pour la puissance. Une petite diode de signal (1N914) prend à peu près pareil, mais commute plus vite. Une diode rapide (UF4007) commute encore plus vite. Une diode Schottky (1N5822, BAT85) ne gaspille que 0,2 à 0,4 V environ, donc elle convient aux basses tensions. Une diode au germanium prend environ 0,3 V. Toutes bloquent le courant dans le mauvais sens.
