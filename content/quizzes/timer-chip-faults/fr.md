## title

Pannes de puces timer

## summary

Chaque puce timer devrait faire clignoter une LED. Trouve l’erreur de chaque circuit.

## question:icm7555-reset

La LED ne clignote jamais. Quel fil va au mauvais rail ?

## hint:icm7555-reset

La broche 4 (reset) doit être maintenue au niveau haut pour que le timer fonctionne.

## explain:icm7555-reset

Le fil de la broche 4 va au rail −. Un reset au niveau bas arrête l’ICM7555, et sa sortie reste au niveau bas.

## question:tlc555-no-power

La LED ne clignote jamais. Quel fil est au mauvais endroit ?

## hint:tlc555-no-power

La broche 8 est l’alimentation de la puce. Suis son fil.

## explain:tlc555-no-power

Le fil vers la broche 8 est une colonne plus loin, donc le TLC555 n’a pas d’alimentation.

## question:lmc555-led-backwards

Le LMC555 fonctionne, mais la LED ne s’allume jamais. Qu’est-ce qui ne va pas ?

## hint:lmc555-led-backwards

Vérifie dans quel sens la LED est tournée.

## explain:lmc555-led-backwards

La LED est à l’envers, donc elle bloque le courant de la sortie.

## question:icm7556-second-reset

La LED verte clignote, mais la rouge jamais. Quel fil va au mauvais rail ?

## hint:icm7556-second-reset

Chaque timer a sa propre broche de reset : 4 et 10.

## explain:icm7556-second-reset

La broche 10 est câblée à −, donc le deuxième timer de l’ICM7556 est maintenu en reset. Le premier timer fonctionne toujours.

## question:icm7556-no-power

Aucune des deux LED ne clignote. Quel fil est au mauvais endroit ?

## hint:icm7556-no-power

La broche 14 est l’alimentation de la puce.

## explain:icm7556-no-power

Le fil vers la broche 14 est une colonne plus loin, donc aucun des deux timers n’a d’alimentation.
