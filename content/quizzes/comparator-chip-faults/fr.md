## title

Pannes de puces comparateurs

## summary

Chaque comparateur devrait tirer sa sortie au niveau bas et allumer la LED. Trouve ce qui l’en empêche.

## question:lm2903-unpowered

La LED reste éteinte. Quel fil est au mauvais endroit ?

## hint:lm2903-unpowered

Une puce a besoin d’énergie sur sa broche d’alimentation. Suis-la jusqu’au rail +.

## explain:lm2903-unpowered

Le fil vers la broche d’alimentation du LM2903 est une colonne plus loin. Sans alimentation, il ne peut pas tirer sa sortie au niveau bas.

## question:lm2903-led-backwards

Le LM2903 tire au niveau bas, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:lm2903-led-backwards

Dans quel sens la LED doit-elle être tournée, entre + et la sortie ?

## explain:lm2903-led-backwards

La LED est à l’envers, donc elle bloque le courant vers la sortie.

## question:lm2901-reference

La LED reste éteinte. Quelle résistance a la mauvaise valeur ?

## hint:lm2901-reference

L’entrée + doit être sous l’entrée −. Quelle résistance fixe l’entrée + ?

## explain:lm2901-reference

La résistance du bas sur l’entrée + fait 47 kΩ, pas 4,7 kΩ. Cela relève l’entrée + au-dessus de l’entrée −, donc la sortie du LM2901 reste éteinte.

## question:lm2901-unpowered

La LED reste éteinte. Quel fil est au mauvais endroit ?

## hint:lm2901-unpowered

La broche 3 de la puce est son alimentation.

## explain:lm2901-unpowered

Le fil vers la broche 3 est une colonne plus loin, donc le LM2901 n’a pas d’alimentation.
