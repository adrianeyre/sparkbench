## title

Pannes de lampes à capteur

## summary

Chaque capteur allume une LED au repos. Une erreur l’en empêche. Trouve l’erreur dans chaque circuit.

## question:ldr-lamp-backwards

La GL5516 laisse passer le courant en lumière ambiante, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:ldr-lamp-backwards

Vérifie dans quel sens la LED est tournée.

## explain:ldr-lamp-backwards

La LED est à l’envers, donc elle bloque le courant.

## question:ldr-lamp-huge-resistor

La LED est bien trop faible pour être vue. Quelle pièce a la mauvaise valeur ?

## hint:ldr-lamp-huge-resistor

Lis la valeur de la résistance.

## explain:ldr-lamp-huge-resistor

La résistance est de 10 MΩ, bien trop grande. Environ 330 Ω laissent la LED s’allumer quand la LDR est en lumière ambiante.

## question:ntc-loose

La LED reste éteinte. Quelle pièce est au mauvais endroit ?

## hint:ntc-loose

Vérifie les deux pattes de la thermistance.

## explain:ntc-loose

Une patte de la thermistance est dans une rangée à part, donc la boucle est coupée.

## question:heat-led-backwards

Le module interrupteur thermique maintient OUT à l’état bas dans une pièce fraîche, donc la LED devrait s’allumer. Elle reste éteinte. Qu’est-ce qui ne va pas ?

## hint:heat-led-backwards

Vérifie dans quel sens la LED est tournée.

## explain:heat-led-backwards

La LED est à l’envers, donc elle bloque le courant.

## question:gas-ground-loose

Dans l’air pur, le module capteur de gaz maintient OUT à l’état bas, donc la LED devrait s’allumer. Elle reste éteinte. Qu’est-ce qui ne va pas ?

## hint:gas-ground-loose

Vérifie la broche GND du module.

## explain:gas-ground-loose

La broche GND du module est dans une rangée à part. OUT n’a aucun chemin vers la masse, donc aucun courant ne traverse la LED.

## question:water-out-loose

Avec des plaques sèches, le module capteur d’eau maintient OUT à l’état bas, donc la LED devrait s’allumer. Elle reste éteinte. Qu’est-ce qui ne va pas ?

## hint:water-out-loose

Suis la broche OUT du module jusqu’à la LED.

## explain:water-out-loose

La broche OUT du module est dans une rangée à part. Elle ne rejoint rien, donc aucun courant n’atteint la LED.
