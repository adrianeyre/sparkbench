<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **tube nixie** est un tube de verre rempli de gaz néon. À l'intérieur, dix fines cathodes en métal, chacune pliée en forme d'un chiffre de 0 à 9, sont empilées l'une derrière l'autre, avec une fine anode en grillage autour. Celui-ci a aussi deux minuscules points décimaux.

Mets environ **170 V** sur l'anode à travers une résistance (de 10 à 15 kΩ), et tire une cathode vers 0 V : le gaz autour de cette cathode brille en orange, avec la forme de son chiffre. La lueur a besoin d'environ 140 V à ses bornes, et la résistance règle un courant d'environ 2,5 mA. Sans la résistance, le courant s'emballe et brûle la cathode.

Une carte ne peut pas commuter 170 V avec ses propres broches. Les vraies horloges utilisent une puce de commande ou des transistors haute tension pour tirer chaque cathode vers le bas.

**Sécurité :** 170 V peuvent donner une décharge douloureuse et dangereuse. Dans la vraie vie, ne touche jamais l'anode ni les fils du tube quand il est alimenté.

Il sert aux horloges rétro à la lueur chaleureuse.
