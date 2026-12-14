## title

Choisir une porte OU

## summary

N’importe quelle puce OU allume une LED quand tu maintiens l’un des boutons.

## complete

La puce OU allume la LED quand l’un des boutons est maintenu. Une sonnette avec deux portes fonctionne ainsi. Le 74HCT32, le 74LS32 et le CD4071 donnent tous les mêmes réponses.

## step:add-chip

Deux **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce **porte OU** à cheval sur l’espace central, près des boutons. N’importe quelle puce OU convient : un 74HCT32, un 74LS32 ou un CD4071.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer** et maintiens seulement le premier bouton. La LED s’allume.

## hint:needs-gate

Fais glisser la puce de porte du tiroir **Composants** dans l’espace central de la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:needs-led

Fais glisser une LED depuis le tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu’elle est là où l’indice fantôme la montre, et que la LED est dans le bon sens.

## deeper:truth-table

OU est au niveau haut quand une entrée quelconque est au niveau haut :

- A bas, B bas : bas
- A haut, B bas : haut
- A bas, B haut : haut
- A haut, B haut : haut
