## title

Choisis une porte ET

## summary

N’importe quelle puce ET allume une LED seulement quand tu maintiens les deux boutons.

## complete

La puce ET a vérifié les deux boutons. Maintiens-en un seul et la LED reste éteinte. La 74HCT08, la 74LS08 et la CD4081 font toutes le même travail, donc n’importe laquelle aurait fonctionné.

## step:add-chip

Deux **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce **porte ET** au-dessus de la rainure centrale, près des boutons. N’importe quelle puce ET convient : une 74HCT08, une 74LS08 ou une CD4081.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer** et maintiens les deux boutons avec **Maintenir appuyé**. La LED s’allume.

## hint:needs-gate

Fais glisser la puce de porte du tiroir **Composants** vers la rainure centrale de la plaque.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée, qu’elle se trouve là où l’indice transparent la montre, et que la LED est dans le bon sens.

## deeper:many-chips

Le même travail existe dans plusieurs puces. La **74HCT08** et la **74LS08** sont des puces de la série 74 issues de deux familles différentes. La **CD4081** est une puce de la série 4000. Elles demandent des tensions d’alimentation légèrement différentes et donnent un niveau haut légèrement différent, mais chacune contient quatre portes ET.
