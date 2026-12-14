## title

Choisis une porte NON-ET

## summary

N’importe quelle puce NON-ET garde une LED allumée, jusqu’à ce que tu maintiennes les deux boutons.

## complete

NON-ET veut dire « pas ET ». C’est l’opposé du ET : la LED est allumée sauf si les deux boutons sont maintenus. La 74HCT00, la 74LS00 et la CD4011 fonctionnent toutes de la même façon.

## step:add-chip

Deux **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce **porte NON-ET** au-dessus de la rainure centrale, près des boutons. N’importe quelle puce NON-ET convient : une 74HCT00, une 74LS00 ou une CD4011.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer**. Sans maintenir aucun bouton, la LED est allumée. Maintiens les deux boutons et elle s’éteint.

## hint:needs-gate

Fais glisser la puce de porte du tiroir **Composants** vers la rainure centrale de la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu’elle se trouve là où l’indice transparent la montre, et que la LED est dans le bon sens.

## deeper:universal

Une porte NON-ET peut construire toutes les autres portes. Relie les deux entrées de l’une et tu as une porte NON. Mets une porte NON après une NON-ET et tu as un ET. C’est pourquoi les fabricants de puces l’adorent.
