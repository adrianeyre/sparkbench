## title

Une lampe solaire

## summary

Un panneau solaire transforme le soleil en électricité. Un onduleur en fait du courant secteur pour une lampe.

## overview

Un **panneau solaire** est fait de nombreuses **cellules solaires**. Chaque cellule transforme la lumière en une petite tension continue, environ un demi-volt. Soixante à la suite donnent environ 30 V.

Une lampe secteur a besoin de courant alternatif, pas de continu. Un **onduleur** transforme le continu en courant secteur.

En plein soleil, le panneau donne beaucoup de puissance et la lampe brille. Mais quand le soleil se couche, le panneau ne donne plus rien et la lampe s'éteint. C'est le piège de l'énergie solaire.

## components

- **Panneau solaire** : 100 W en plein soleil.
- **Onduleur** : continu à l'entrée, courant secteur à la sortie. Il lui faut au moins 21,6 V pour démarrer.
- **Lampe** : 25 W.

## circuit

Appuie sur **Lancer**. En plein soleil, l'onduleur démarre et la lampe s'allume.

Sélectionne le panneau solaire et baisse son **Soleil** à 0, comme si la nuit tombait. La tension du panneau chute, l'onduleur s'arrête et la lampe s'éteint.

## maths

La puissance du panneau est sa tension multipliée par son courant :

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

L'onduleur perd un peu de puissance en chaleur, donc le panneau doit donner plus que ce que la lampe consomme.

## deeper:garden-lights

Une lampe solaire de jardin règle le problème de la nuit avec une batterie. Le jour, son petit panneau charge la batterie. Quand un capteur de lumière voit qu'il fait nuit, un petit circuit allume une LED, qui marche sur la batterie toute la nuit. Les LED ne demandent que quelques centièmes de watt, donc un tout petit panneau suffit.
