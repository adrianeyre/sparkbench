<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le convertisseur de niveau **TXS0108** relie deux tensions logiques sur huit lignes à la fois, dans les deux sens, sans broche de direction. Le côté A fonctionne à la tension la plus basse, de 1,2 à 3,6 V sur VA ; le côté B à la plus haute, de 1,65 à 5,5 V sur VB. Un niveau haut sur A1 ressort en niveau haut à la tension de VB sur B1, et un niveau haut de 5 V sur B1 ressort sur A1 à VA au plus.

Il est monté sur une petite carte à deux rangées : VA, A1 à A8 et OE sur l'une, VB, B1 à B8 et GND sur l'autre. OE doit être à l'état haut (relie-le à VA) pour que les canaux fonctionnent ; à l'état bas, les deux côtés flottent. VA doit toujours être l'alimentation la plus basse.

Chaque canal fait passer les signaux par un interrupteur avec de faibles résistances de rappel, donc il convient aux entrées logiques, comme la sortie d'un capteur 5 V vers une carte 3,3 V, mais pas aux LED ni aux autres charges qui demandent du courant.
