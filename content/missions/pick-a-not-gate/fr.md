## title

Choisir une porte NON

## summary

N'importe quelle puce NON allume une LED jusqu'à ce que tu maintiennes le bouton.

## complete

Une porte NON inverse son entrée. Avec le bouton relevé, l'entrée est à l'état bas, donc la sortie est à l'état haut et la LED s'allume. Le 74HCT04, le 74LS04 et le CD4069 font tous cela, six fois chacun.

## step:add-chip

Un **bouton-poussoir** et sa résistance de 10 kΩ sont prêts. Ajoute une puce **porte NON** au-dessus de l'espace central, près du bouton. N'importe quelle puce NON convient : un 74HCT04, un 74LS04 ou un CD4069.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** rouge de la sortie de la puce au côté −. Appuie sur **Lancer**. Le bouton est relevé, donc la LED est allumée. Maintiens le bouton et elle s'éteint.

## hint:needs-gate

Fais glisser la puce porte NON du tiroir **Composants** vers l'espace central de la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu'elle est là où l'indice fantôme la montre, et que la LED est dans le bon sens.

## deeper:six

Une puce inverseuse hexagonale contient six portes NON. Nous n'utilisons que la première ici. Les cinq autres restent inactives, leurs entrées non connectées.
