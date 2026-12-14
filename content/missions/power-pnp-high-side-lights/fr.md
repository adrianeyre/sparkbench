## title

Lumières en côté haut avec un PNP de puissance

## summary

Un transistor PNP de puissance commute des charges depuis le côté +. Utilise-en un pour allumer deux LED à la fois.

## complete

Tes lumières fonctionnent. La base est maintenue à l'état haut, donc elles démarrent éteintes. Le bouton tire la base vers le bas, et le transistor PNP de puissance laisse passer le courant de + vers les deux LED. Un TIP32C, un TIP42C ou un BD140 feraient tous ce travail.

## step:add-pnp

Ajoute un **transistor PNP de puissance**. Un **TIP32C** est un bon début. Un **TIP42C** ou **BD140** convient aussi. Son émetteur (E) va au fil rouge. Sa base (B) va entre les deux résistances de 4,7 kΩ. Son collecteur (C) va là où les deux résistances de 470 Ω se rejoignent. Appuie sur **Lancer**. Les LED restent éteintes.

## step:add-button

Ajoute un **bouton-poussoir** de la résistance de 4,7 kΩ du bas au fil noir. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. Les deux LED s'allument.

## hint:needs-pnp

Fais glisser un transistor PNP de puissance du tiroir **Composants**. Un TIP32C est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:emitter-not-to-plus

L'émetteur (E) d'un PNP va à +. Mets-le dans la colonne du fil rouge.

## hint:base-not-to-divider

La base (B) doit partager une colonne avec le point entre les deux résistances de 4,7 kΩ.

## hint:collector-not-to-leds

Le collecteur (C) doit partager une colonne avec les résistances de 470 Ω des LED.

## hint:led-on-too-soon

Les LED sont allumées avant l'appui sur le bouton. Vérifie les pattes : émetteur sur +, base sur les résistances.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:led-current

Le courant des LED n'est pas encore bon.

## hint:led-off

Les LED sont éteintes. Maintiens le bouton avec **Maintenir appuyé**.

## deeper:complementary

Un NPN de puissance et un PNP de puissance forment une **paire complémentaire** : le TIP31C et le TIP32C, le TIP41C et le TIP42C, le BD139 et le BD140. L'un commute côté − et l'autre côté +. Mets-les ensemble et un circuit peut pousser du courant dehors et le tirer en retour.
