## title

Quatre touches, quatre lampes

## summary

Un clavier 1×4 a un fil commun et un fil pour chaque touche. Chaque touche allume la lampe à côté d'elle.

## complete

Chaque touche a allumé sa propre LED. Le fil commun va à la masse, et chaque fil de touche va à une broche avec un pull-up. Appuyer sur une touche relie sa broche à la masse, donc la broche lit bas.

## step:start-board

Une carte **microcontrôleur**, un **clavier 1×4** et quatre LED sont câblés. Appuie sur **Lancer**. Les LED restent éteintes.

## step:press-key

Sélectionne le **clavier** et appuie sur la touche **3**. La carte affiche « Key 3 » et la troisième LED s'allume.

## tip:start-board

Appuie sur **Lancer**.

## tip:press-key

Sélectionne le clavier et appuie sur la touche 3.

## hint:needs-keys

Il manque le clavier. Fais glisser un **clavier à membrane 1×4** du tiroir **Composants** vers l'établi et relie-le à la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:led-lit-early

Une LED est allumée avant qu'on appuie sur une touche. Vérifie les fils du clavier.

## hint:key-not-seen

La carte n'a pas vu la touche. Appuie sur **Lancer**, puis sélectionne le clavier et appuie sur la touche **3**. Vérifie les cinq fils.

## deeper:pull-up

Les broches de la carte sont réglées sur INPUT_PULLUP, ce qui tire chacune vers 5 V avec une grosse résistance dans la puce. Une touche enfoncée relie la broche à la masse, et la masse l'emporte. Donc la broche lit **bas** tant que la touche est enfoncée.
