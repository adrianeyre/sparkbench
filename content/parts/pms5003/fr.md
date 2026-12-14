<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **PMS5003** compte les particules dans l'air. Un petit ventilateur aspire l'air à travers sa boîte en métal devant un laser, et un capteur de lumière compte les éclairs quand des grains de poussière, de fumée et de pollen passent. À partir de ces comptes, il calcule PM1.0, PM2.5 et PM10 : la masse des particules plus petites que 1, 2,5 et 10 millièmes de millimètre dans chaque mètre cube (µg/m³).

Il envoie un message de 32 octets en série à 9600 bauds une fois par seconde (mode actif), ou quand on le lui demande (mode passif). Son ventilateur a besoin de 5 V, mais ses broches série utilisent du 3,3 V. SET à l'état bas l'endort ; RESET à l'état bas le redémarre. Après la mise sous tension ou le réveil, le ventilateur met environ 30 secondes à se stabiliser avant que les mesures soient justes.

Il convient aux moniteurs de qualité de l'air qui préviennent de la fumée, du pollen ou des gaz d'échappement.
