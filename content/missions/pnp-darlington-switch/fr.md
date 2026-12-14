## title

Interrupteur Darlington PNP

## summary

Un Darlington PNP commute du côté +. Tire sa base vers le bas et un gros courant circule.

## complete

Ton interrupteur Darlington fonctionne. La base est maintenue au niveau haut, donc la LED démarre éteinte. Le bouton tire la base vers le bas, et l’énorme gain du Darlington laisse passer environ 15 mA dans la LED. Un TIP127 ou le Darlington PNP simple feraient ce travail.

## step:add-darlington

Ajoute un **Transistor Darlington PNP**. Un **TIP127** est un bon début. Le **Darlington PNP** simple convient aussi. Son émetteur (E) va au fil rouge. Sa base (B) va entre les deux résistances de 10 kΩ. Son collecteur (C) va près de la résistance de la LED. Appuie sur **Lancer**. La LED reste éteinte.

## step:add-button

Ajoute un **bouton-poussoir** de la résistance de 10 kΩ du bas au fil noir. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. La base est tirée vers le bas, et la LED s’allume.

## hint:needs-darlington

Fais glisser un transistor Darlington PNP du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:emitter-not-to-plus

L’émetteur (E) d’un PNP va à +. Mets-le dans la colonne du fil rouge.

## hint:base-not-to-divider

La base (B) doit partager une colonne avec le point entre les deux résistances de 10 kΩ.

## hint:collector-not-to-led

Le collecteur (C) doit partager une colonne avec la résistance de la LED.

## hint:led-on-too-soon

La LED est allumée avant que le bouton soit pressé. Vérifie les pattes : émetteur à +, base entre les deux résistances.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:led-current

Le courant de la LED n’est pas encore bon.

## hint:led-off

La LED est éteinte. Maintiens le bouton avec **Maintenir appuyé**.

## deeper:mirror

Un Darlington PNP est le miroir d’un NPN : un TIP127 va avec un TIP122. Les deux supportent jusqu’à 5 A, et les deux ont besoin d’environ 1,4 V entre l’émetteur et la base pour s’activer.
