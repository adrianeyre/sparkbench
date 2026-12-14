## title

Pannes de puces d’ampli-op

## summary

Chaque ampli-op devrait allumer une LED. Trouve l’unique erreur de chaque circuit.

## question:tl072-unpowered

La LED reste éteinte. Quel fil est au mauvais endroit ?

## hint:tl072-unpowered

La broche 8 de la puce est son alimentation. Suis son fil.

## explain:tl072-unpowered

Le fil vers la broche 8 est une colonne plus loin, donc le TL072 n’a pas d’alimentation et sa sortie reste à 0 V.

## question:ne5532-led-backwards

La sortie du NE5532 est au niveau haut, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:ne5532-led-backwards

Vérifie dans quel sens la LED est tournée.

## explain:ne5532-led-backwards

La LED est à l’envers, donc elle bloque le courant de la sortie.

## question:mcp6002-ground

La LED reste éteinte. Quel fil va au mauvais rail ?

## hint:mcp6002-ground

La broche 4 de la puce doit aller à −.

## explain:mcp6002-ground

Le fil de la broche 4 va au rail +. Les deux broches d’alimentation sont à +, donc le MCP6002 n’a pas d’alimentation.

## question:lm2904-reference

Le LM2904 n’allume jamais la LED. Quelle pièce a le mauvais réglage ?

## hint:lm2904-reference

L’entrée − doit rester sous l’entrée +, qui est à environ 4,1 V.

## explain:lm2904-reference

Le bouton est tourné à fond, donc l’entrée − est près de 4,75 V. C’est au-dessus de l’entrée + à 4,1 V, donc la sortie reste au niveau bas.

## question:tl071-follower-loose

La LED du suiveur TL071 reste éteinte. Quelle pièce est au mauvais endroit ?

## hint:tl071-follower-loose

Vérifie que chaque patte de la résistance de la LED partage une rangée avec quelque chose.

## explain:tl071-follower-loose

Une patte de la résistance de la LED est dans une rangée à part, donc la sortie ne peut pas atteindre la LED.
