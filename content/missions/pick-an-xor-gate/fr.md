## title

Choisir une porte XOR

## summary

N’importe quelle puce XOR allume une LED quand les deux boutons sont différents.

## complete

XOR veut dire «OU exclusif». La LED s’allume quand un seul bouton est maintenu. Si les deux sont maintenus, ou aucun, elle reste sombre. Le 74HCT86 et le CD4070 fonctionnent tous les deux ainsi.

## step:add-chip

Deux **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce **porte OU exclusif** au-dessus de la rainure centrale, près des boutons. N’importe quelle puce XOR convient: un 74HCT86 ou un CD4070.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce vers le côté −. Appuie sur **Lancer** et maintiens seulement le premier bouton. La LED s’allume.

## hint:needs-gate

Fais glisser la puce de porte du tiroir **Composants** vers la rainure centrale de la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu’elle est là où l’indice fantôme le montre, et que la LED est dans le bon sens.

## deeper:checking-bits

Le XOR te dit quand deux bits sont différents. Les ordinateurs s’en servent pour additionner des bits et pour vérifier que deux nombres sont égaux: si toutes les sorties XOR sont à l’état bas, les nombres sont identiques.
