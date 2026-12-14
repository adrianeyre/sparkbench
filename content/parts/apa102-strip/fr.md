<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ruban de LED APA102** est une rangée de LED de couleur, chacune avec sa propre petite puce. Contrairement à un ruban de type WS2812B, il a deux fils d'entrée : **CI**, une horloge, et **DI**, les données. Cela en fait du SPI : chaque bit est lu au tic de l'horloge, donc le timing n'a pas besoin d'être exact et les LED peuvent être mises à jour très vite.

Une trame commence par 32 bits à zéro. Ensuite, chaque LED prend 32 bits : une luminosité de 0 à 31, puis le bleu, le vert et le rouge. La première LED garde la première trame et passe le reste à la suivante.

Les longs rubans consomment beaucoup de courant, alors donne-leur leur propre alimentation 5 V et relie sa masse à celle de la carte.

Il sert aux effets lumineux rapides et aux afficheurs à persistance rétinienne.
