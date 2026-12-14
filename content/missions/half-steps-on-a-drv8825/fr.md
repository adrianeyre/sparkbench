## title

Demi-pas avec un DRV8825

## summary

Un DRV8825 peut faire des pas plus petits quand tu mets sa broche M0 à l’état haut. Relie-la à 5 V et compte les tours.

## complete

M0 à l’état haut met le DRV8825 en mode demi-pas: 400 pas font un tour. Le moteur est plus doux, et le programme a compté les tours sur le Moniteur série. Le DRV8825 fabrique sa propre alimentation logique à partir des 12 V du moteur, donc il n’a pas besoin de fil VDD.

## step:add-driver

Ajoute un **pilote DRV8825**. Ses broches STEP et DIR vont aux broches 3 et 4 de la carte. Sa broche VMOT va près du fil rouge et sa broche GND près du fil noir. Ses quatre broches de bobine vont au NEMA 17.

## step:join-m0

Ajoute un Fil de la broche **M0** du pilote à la broche **5V** de la carte. Appuie sur **Lancer**: le Moniteur série compte les tours, et le moteur fait des demi-pas.

## hint:needs-driver

Fais glisser un **pilote DRV8825** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:step-not-on-pin

Le STEP du pilote doit partager une colonne avec la broche 3 de la carte.

## hint:dir-not-on-pin

Le DIR du pilote doit partager une colonne avec la broche 4 de la carte.

## hint:vmot-not-to-plus

Le VMOT du pilote doit partager une colonne avec le fil rouge.

## hint:gnd-not-to-minus

Le GND du pilote doit partager une colonne avec le fil noir.

## hint:m0-not-high

Le M0 du pilote doit être relié par un Fil à la broche 5V de la carte.

## hint:motor-current

Le moteur ne reçoit pas encore le bon courant.

## hint:motor-still

Aucun courant n’arrive au moteur. Vérifie que les quatre broches de bobine rejoignent le NEMA 17.

## hint:no-turns

Le nombre de tours n’a pas encore atteint 1. Laisse tourner un peu plus longtemps.

## deeper:m-pins

Les trois broches M0, M1 et M2 choisissent la taille du pas. Toutes à l’état bas, ce sont des pas entiers. M0 à l’état haut, ce sont des demi-pas. Avec plus de broches à l’état haut, on obtient des quarts, huitièmes, seizièmes et trente-deuxièmes de pas. Chaque division par deux donne deux fois plus de pas pour un tour.
