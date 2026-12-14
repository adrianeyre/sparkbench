## title

Choisis une NON-ET à trigger de Schmitt

## summary

Un clignotant à porte NON-ET Schmitt qui ne tourne que tant que son interrupteur est allumé.

## complete

L’interrupteur est l’entrée d’activation de la porte. Quand il est allumé, la NON-ET agit comme un inverseur et le clignotant tourne. Quand il est éteint, la sortie reste au niveau haut et la LED reste éteinte. Le 74HC132 et le CD4093 fonctionnent tous les deux ainsi.

## step:add-chip

Un **interrupteur à bascule** et sa résistance de 10 kΩ sont prêts. Ajoute une puce **porte NON-ET à trigger de Schmitt** en travers de l’espace central, près de l’interrupteur. L’une ou l’autre convient : un 74HC132 ou un CD4093.

## step:add-timing

Ajoute une **résistance** de 47 kΩ de la sortie de la porte à sa deuxième entrée. Ajoute un **condensateur** de 10 µF de cette entrée au côté −, patte + sur l’entrée. Ajoute une **LED** bleue et une **résistance** de 330 Ω du côté + à la sortie. Sélectionne l’interrupteur et coche **Allumé**. Appuie sur **Lancer**.

## hint:needs-gate

Fais glisser la puce NON-ET Schmitt du tiroir **Composants** vers l’espace central.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-resistor

Fais glisser les résistances du tiroir **Composants**.

## hint:needs-capacitor

Fais glisser un condensateur du tiroir **Composants**.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:keep-running

Laisse tourner quelques secondes pour la voir clignoter.

## hint:never-on

La LED ne s’est pas allumée. **Allumé** est-il coché, et la LED est-elle dans le bon sens ?

## hint:never-off

La LED reste allumée. Vérifie que la résistance et le condensateur sont réglés sur 47 kΩ et 10 µF.

## deeper:enable

Une porte NON-ET dont une entrée est maintenue au niveau haut agit comme une porte NON. Avec cette entrée au niveau bas, la sortie reste bloquée au niveau haut. La deuxième entrée est donc une **activation** : elle laisse l’horloge tourner, ou l’arrête.
