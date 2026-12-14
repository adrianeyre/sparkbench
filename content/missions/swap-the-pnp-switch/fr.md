## title

Remplace l’interrupteur PNP

## summary

Un transistor PNP commute côté +. Beaucoup de petits transistors PNP font le même travail.

## complete

Ton interrupteur PNP fonctionne. La base démarre à l’état haut, donc la LED est éteinte. Le bouton tire la base vers le bas, du courant sort de la base, et la LED s’allume. Un BC557, BC558, BC327, 2N2907, 2N4403, S8550 ou 2N5401 ferait ce travail.

## step:add-pnp

Ajoute un petit **transistor PNP**. Un **BC557** est un bon début. Un **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** ou **2N5401** convient aussi. Son émetteur (E) va au fil rouge. Sa base (B) va entre les deux résistances de 10 kΩ. Son collecteur (C) va près de la résistance de la LED. Appuie sur **Lancer**. La LED reste éteinte.

## step:add-button

Ajoute un **bouton-poussoir** de la résistance de 10 kΩ du bas au fil noir. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. La base est tirée vers le bas, et la LED s’allume.

## hint:needs-pnp

Fais glisser un petit transistor PNP du tiroir **Composants**. Un BC557 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:emitter-not-to-plus

L’émetteur (E) d’un PNP va à +. Mets-le dans la colonne du fil rouge.

## hint:base-not-to-divider

La base (B) doit partager une colonne avec le point entre les deux résistances de 10 kΩ.

## hint:collector-not-to-led

Le collecteur (C) doit partager une colonne avec la résistance de la LED.

## hint:led-on-too-soon

La LED est allumée avant d’appuyer sur le bouton. Vérifie les pattes du PNP : émetteur à +, base aux résistances.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:led-current

Le courant de la LED n’est pas encore bon.

## hint:led-off

La LED est éteinte. Maintiens le bouton avec **Maintenir appuyé**.

## deeper:pairs

Beaucoup de transistors PNP ont un partenaire NPN de même taille et de même gain. Le BC557 s’associe au BC547, le BC327 au BC337 et le 2N2907 au 2N2222. Une paire permet de construire des circuits qui poussent et tirent.
