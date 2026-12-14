<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MOC3021** est un opto-TRIAC. Dans la puce, une LED infrarouge éclaire un minuscule TRIAC. Environ 15 mA dans la LED déclenchent le TRIAC. Il n'y a aucun fil entre les deux moitiés, seulement de la lumière.

C'est une puce à 6 broches, avec un point qui marque la broche 1. La broche 1 est l'anode de la LED et la broche 2 sa cathode. Les broches 4 et 6 sont le TRIAC. Les broches 3 et 5 ne servent pas. La LED a besoin d'une résistance en série.

Utilise-le pour qu'une broche de carte déclenche un TRIAC plus gros, comme un BT136, qui commute une lampe sur le secteur. L'espace traversé par la lumière isole la carte du secteur.

Sur l'établi, c'est une simulation, alors tu peux essayer sans danger. Ne travaille jamais sur le vrai secteur. Il peut tuer.
