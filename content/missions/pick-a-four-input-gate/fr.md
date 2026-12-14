## title

Choisis une porte à quatre entrées

## summary

Une porte ET à quatre entrées allume une LED seulement quand les quatre interrupteurs sont allumés.

## complete

Le ET à 4 entrées a besoin des quatre interrupteurs allumés. Les portes à quatre entrées existent en ET, NON-ET, OU et NON-OU, dans les séries 74HC et CD4000.

## step:add-chip

Un **interrupteur DIP** à quatre interrupteurs est prêt, tous allumés. Ajoute une puce de porte à quatre entrées au-dessus de la rainure centrale. Cette Mission utilise la porte ET, la 74HC21. La CD4082 est la même porte dans la série 4000.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer**. Les quatre entrées sont à l’état haut, donc la LED s’allume.

## hint:needs-gate

Fais glisser la puce de porte à 4 entrées du tiroir **Composants** vers la rainure centrale.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que les quatre interrupteurs sont allumés et que la puce est celle de la porte ET (74HC21).

## deeper:unused

Une porte à 4 entrées n’a pas d’entrée libre : les quatre doivent être fixées. Sur une vraie puce, une entrée laissée en l’air peut capter du bruit. Maintiens toujours chaque entrée à l’état haut ou bas.
