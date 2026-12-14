## title

Choisis une bascule JK

## summary

Avec J et K maintenus à l'état haut, une bascule JK change d'état à chaque front d'horloge.

## complete

Chaque appui a fait basculer la LED : allumée, puis éteinte, puis de nouveau allumée. Avec J et K tous deux à l'état haut, la bascule JK alterne. Le 74HCT112 et le 74LS112 en contiennent chacun deux.

## step:add-chip

Un **bouton-poussoir** est prêt à servir d'horloge. Ajoute une puce **bascule JK** en travers de l'espace au milieu, près de lui. N'importe laquelle convient : un 74HCT112 ou un 74LS112.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** rouge de la sortie Q vers le côté −. Appuie sur **Lancer**. Appuie une fois sur le bouton avec **Maintenir appuyé**. La LED s'allume. Appuie encore et elle s'éteint.

## hint:needs-chip

Fais glisser la puce bascule JK du tiroir **Composants** vers l'espace du milieu.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:did-not-toggle

La LED est éteinte. Appuie une fois sur le bouton d'horloge, puis relâche. Cette puce bascule quand l'horloge descend, au moment où tu relâches.

## deeper:toggle

Une bascule JK a deux entrées de commande. J=1, K=0 met Q à l'état haut. J=0, K=1 le met à l'état bas. J=1, K=1 le fait **alterner**. Cette puce réagit quand l'horloge passe de l'état haut à l'état bas.
