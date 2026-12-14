<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **pluviomètre à augets basculants** mesure la pluie. Un entonnoir fait goutter la pluie dans une petite bascule avec un auget de chaque côté. Quand l'un se remplit de 0,2794 mm de pluie, il bascule, se vide et amène l'autre sous l'entonnoir, et un aimant fixé dessus ferme un interrupteur à lames souples un court instant.

Il a deux fils, A et B : les deux bouts de l'interrupteur. Relie l'un à une broche de la carte réglée en INPUT_PULLUP et l'autre à GND, et compte chaque courte impulsion LOW, de préférence avec une interruption : pluie en mm = bascules × 0,2794.

Règle la **Pluie** en mm/h pendant une exécution ; une forte pluie, c'est 10 mm/h ou plus.
