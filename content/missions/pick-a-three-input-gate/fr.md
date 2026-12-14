## title

Choisir une porte à trois entrées

## summary

Une porte ET à trois entrées n’allume une LED que lorsque les trois boutons sont maintenus.

## complete

La porte ET à 3 entrées a besoin des trois boutons. Maintiens-en seulement deux et la LED reste éteinte. Le 74HC10 (NON-ET) et le 74HC27 (NON-OU) ont aussi trois entrées, mais ils répondent autrement.

## step:add-chip

Trois **boutons-poussoirs** et leurs résistances de 10 kΩ sont prêts. Ajoute une puce de porte à trois entrées à cheval sur l’espace central. Cette mission utilise la porte ET, le 74HC11. Le 74HC10 et le 74HC27 sont dans le même groupe.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** verte de la sortie de la puce au côté −. Appuie sur **Lancer** et maintiens les trois boutons. La LED s’allume.

## hint:needs-gate

Fais glisser la puce de porte à 3 entrées du tiroir **Composants** dans l’espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:needs-led

Fais glisser une LED depuis le tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Maintiens les trois boutons et vérifie que la puce est la porte ET (74HC11).

## deeper:wider

Une porte avec plus d’entrées pose simplement plus de questions. La porte NON-ET à 3 entrées n’est au niveau bas que lorsque les trois sont au niveau haut. La porte NON-OU à 3 entrées n’est au niveau haut que lorsque les trois sont au niveau bas.
