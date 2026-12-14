## title

Choisir une porte NON-OU

## summary

N’importe quelle puce NON-OU garde une LED allumée, jusqu’à ce que tu maintiennes l’un des boutons.

## complete

NON-OU veut dire « pas OU ». La LED n’est allumée que lorsqu’aucun bouton n’est maintenu. Le 74HCT02 et le CD4001 font tous les deux cela, même si leurs broches sont à des endroits différents.

## step:add-chip

Deux **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce **porte NON-OU** à cheval sur l’espace central, près des boutons. N’importe quelle puce NON-OU convient : un 74HCT02 ou un CD4001.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer**. Sans bouton maintenu, la LED est allumée. Maintiens l’un des boutons et elle s’éteint.

## hint:needs-gate

Fais glisser la puce de porte du tiroir **Composants** dans l’espace central de la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:needs-led

Fais glisser une LED depuis le tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu’elle est là où l’indice fantôme la montre, et que la LED est dans le bon sens.

## deeper:pins

Le 74HCT02 a sa sortie en premier, sur la broche 1. Le CD4001 a ses entrées en premier, sur les broches 1 et 2. Lis toujours la fiche technique de la puce que tu tiens en main. Ne suppose pas que toutes les portes ont la même disposition.
