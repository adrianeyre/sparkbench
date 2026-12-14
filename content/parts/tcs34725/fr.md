<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **TCS34725** est un capteur de couleur. Derrière sa minuscule fenêtre, il y a des photodiodes avec des filtres rouge, vert et bleu et une sans filtre (clair). Il compte la lumière que reçoit chacune et envoie les quatre comptes à une carte en I2C, à l'adresse 0x29.

Il se trouve sur une petite carte avec une LED blanche à côté du capteur. La LED éclaire ce qu'on tient devant lui, donc les couleurs se lisent pareil dans une boîte sombre ; tire la broche de la LED vers le bas pour l'éteindre. Tu peux régler le gain (1×, 4×, 16× ou 60×) et la durée de collecte de la lumière (2,4 ms à 614 ms). Sa broche INT peut passer à l'état bas quand la lumière sort d'une plage que tu as réglée.

Il convient aux trieurs de couleurs, aux jeux d'assortiment de couleurs et aux lampes qui copient la couleur d'une carte.
