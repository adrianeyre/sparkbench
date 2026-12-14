## title

Pannes de puces logiques

## summary

Des compteurs, des bascules, des tampons et des optocoupleurs ont chacun une erreur. Trouve-la.

## question:counter-clear-high

L'horloge clignote, mais les LED du compteur ne changent jamais. Quel fil est mauvais ?

## hint:counter-clear-high

L'entrée d'effacement d'un compteur doit rester basse pour compter.

## explain:counter-clear-high

Le fil en trop maintient l'entrée d'effacement du compteur à l'état haut. Un compteur maintenu en effacement ne peut pas compter : ses sorties restent basses.

## question:counter-unpowered

L'horloge clignote, mais les LED du compteur restent éteintes. Quel fil est mauvais ?

## hint:counter-unpowered

La broche 14 est l'alimentation + de la puce.

## explain:counter-unpowered

Le fil vers la broche 14 est décalé d'une colonne, donc le compteur n'a pas d'alimentation.

## question:flip-flop-no-feedback

La bascule devrait faire clignoter sa LED à la moitié de la vitesse de l'horloge. La LED reste éteinte. Quel fil pose problème ?

## hint:flip-flop-no-feedback

La sortie Q̄ est ramenée sur l'entrée D.

## explain:flip-flop-no-feedback

Le fil de D (broche 2) est sorti de sa rangée. Sans rien sur D, la bascule n'alterne pas.

## question:flip-flop-ground-wrong

L'horloge jaune clignote, mais la LED de la bascule reste éteinte. Quel fil est mauvais ?

## hint:flip-flop-ground-wrong

La broche 7 est l'alimentation − de la puce.

## explain:flip-flop-ground-wrong

Le fil de la broche 7 va au rail +. Les deux broches d'alimentation sont à +, donc la bascule n'a pas d'alimentation.

## question:schmitt-nand-disabled

Ce clignotant à NON-ET Schmitt devrait faire clignoter sa LED. La LED reste éteinte. Quel composant est mal réglé ?

## hint:schmitt-nand-disabled

L'interrupteur active la porte.

## explain:schmitt-nand-disabled

L'interrupteur d'activation est éteint. Avec une entrée basse, la sortie du NON-ET reste haute, donc l'horloge ne tourne pas.

## question:buffer-unpowered

Le capteur lit clair, mais la LED du tampon reste éteinte. Quel fil est mauvais ?

## hint:buffer-unpowered

La broche 1 est l'alimentation + de cette puce.

## explain:buffer-unpowered

Le fil vers la broche 1 est décalé d'une colonne, donc le tampon n'a pas d'alimentation.

## question:buffer-led-backwards

La sortie d'un tampon 74HC4050 est haute, mais sa LED reste éteinte. Qu'est-ce qui ne va pas ?

## hint:buffer-led-backwards

Vérifie dans quel sens la LED est tournée.

## explain:buffer-led-backwards

La LED est dans le mauvais sens, donc aucun courant ne passe.

## question:opto-input-open

L'interrupteur est allumé, mais la LED de l'optocoupleur reste éteinte. Quel fil pose problème ?

## hint:opto-input-open

La LED interne de la puce a besoin d'un chemin de retour vers −.

## explain:opto-input-open

Le fil de la cathode de la puce (broche 2) vers − est sorti de sa rangée. La LED interne n'a pas de chemin de retour, donc elle ne s'allume jamais et rien ne traverse l'espace.

## question:opto-weak-input

L'interrupteur est allumé, mais la LED de sortie de ce 4N35 est presque éteinte. Quel composant a la mauvaise valeur ?

## hint:opto-weak-input

Lis la valeur de la résistance d'entrée.

## explain:opto-weak-input

La résistance d'entrée est de 1 MΩ, donc seulement quelques µA traversent la LED interne de la puce. Presque aucune lumière ne traverse l'espace.
