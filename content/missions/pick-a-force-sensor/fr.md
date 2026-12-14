## title

Choisir un capteur de force

## summary

La résistance d’un capteur de force baisse quand tu appuies dessus. Construis un diviseur qui montre la force de l’appui.

## complete

Ton indicateur de pression fonctionne. Au repos, le capteur fait quelques centaines de kilohms et la tension du milieu est proche de 0 V. Pressé avec 20 N, il tombe à environ 500 Ω, donc il prend presque aucune tension et le milieu saute à presque 5 V. Un petit patch et un grand patch fonctionnent ainsi.

## step:add-pad

Ajoute un **capteur de force** au-dessus de la résistance de 10 kΩ. Le **Capteur de force (FSR)** ou le **Grand capteur de force** conviennent. Une patte va près du fil rouge et l’autre près de la résistance. Appuie sur **Lancer**. Personne n’appuie, donc le milieu reste sous 0,5 V.

## step:press-it

Sélectionne le capteur de force et monte la **Force** à 20 N, comme si tu montais dessus. La tension du milieu saute au-dessus de 4 V.

## tip:press-it

Sélectionne le capteur de force, puis fais glisser **Force** vers le haut pendant que le circuit tourne.

## hint:needs-pad

Fais glisser un **capteur de force** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:pad-not-to-plus

Une patte du capteur de force doit partager une colonne avec le fil rouge.

## hint:pad-not-at-mid

L’autre patte doit partager une colonne avec la résistance de 10 kΩ.

## hint:rest-voltage

La tension du milieu est trop élevée alors que personne n’est sur le patch. Vérifie les deux pattes du capteur de force.

## hint:pressed-voltage

La tension du milieu n’est pas encore assez élevée.

## hint:not-pressed

La tension du milieu est encore basse. Sélectionne le capteur de force et monte la **Force** à 20 N.

## deeper:not-a-scale

Un capteur de force te dit avec quelle intensité, mais pas combien, en grammes. Sa résistance change selon une courbe, pas une droite, et elle dérive avec le temps. Il est bon pour «y a-t-il quelqu’un?» et «plus fort ou plus doux?». Pour peser, utilise une cellule de charge.
