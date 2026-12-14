## title

Balayer avec un servomoteur de loisir

## summary

Un servomoteur de loisir tourne jusqu'à un angle. Un petit MG90S ou un gros MG996R font le même travail à partir d'un seul fil de signal.

## complete

Le servomoteur balance à 0° puis à 180°. La carte envoie une impulsion toutes les 20 ms, et la largeur de l'impulsion fixe l'angle. Un petit servomoteur comme le MG90S et un costaud comme le MG996R utilisent les mêmes trois fils. Le gros tire simplement plus de courant.

## step:add-servo

Ajoute un **servomoteur de loisir**. Un **micro servomoteur MG90S** est un bon début ; un **servomoteur à engrenages métal MG996R** ou un **servomoteur** simple convient aussi. Sa patte de signal va à la broche 9 de la carte. Sa patte d'alimentation va près du fil rouge et sa patte de masse près du fil noir.

## step:run-it

Appuie sur **Lancer**. Le servomoteur balance d'une extrémité à l'autre, une fois par seconde. Sélectionne-le pour voir le courant qu'il prend.

## tip:run-it

Appuie sur **Lancer**. Le servomoteur balance à 0°, attend, puis balance à 180°.

## hint:needs-servo

Fais glisser un **servomoteur de loisir**, comme le micro servomoteur MG90S, du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:signal-not-on-pin

La patte de signal du servomoteur doit partager une colonne avec la broche 9 de la carte.

## hint:power-not-to-plus

La patte d'alimentation du servomoteur doit partager une colonne avec le fil rouge.

## hint:ground-not-to-minus

La patte de masse du servomoteur doit partager une colonne avec le fil noir.

## hint:servo-current

Le servomoteur ne tire pas encore le bon courant.

## hint:servo-still

Le servomoteur n'est pas alimenté. Vérifie ses trois pattes.

## hint:program-silent

Appuie sur **Lancer** et attends un moment que le Programme arrive à l'autre bout.

## deeper:pulse-width

Un servomoteur de loisir attend une impulsion toutes les 20 ms. Une impulsion de 0,6 ms signifie 0°, 1,5 ms signifie le milieu et 2,4 ms signifie 180°. À l'intérieur, un petit moteur tourne jusqu'à ce qu'un capteur dise qu'il a atteint cet angle.

## deeper:big-and-small

Le MG90S est un petit servomoteur à engrenages en plastique ou en métal. Le MG996R est plus gros et plus fort. Un gros servomoteur peut prendre plus d'un ampère quand il pousse fort, donc donne-lui sa propre alimentation et pas la broche 5 V de la carte.
