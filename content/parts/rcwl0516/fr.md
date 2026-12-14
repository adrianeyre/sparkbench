<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **RCWL-0516** est un capteur de mouvement radar à micro-ondes. Il émet un faible signal radio à environ 3 GHz et écoute le minuscule changement de fréquence que provoque une personne qui bouge. Il voit à travers les murs fins, le plastique et le bois, donc on peut le cacher dans une boîte.

Il est monté sur une longue carte verte avec cinq broches : 3V3, GND, OUT, VIN et CDS. Alimente-le par VIN avec 4 à 28 V ; la broche 3V3 fournit le 3,3 V propre à la carte pour une petite charge. OUT passe à l'état haut, à 3,3 V, quand il voit un mouvement, et reste haut environ 2 s après la fin du mouvement. Mets CDS à l'état bas pour éteindre la détection, comme le fait un capteur de lumière monté là en plein jour.

Il porte à environ 7 m et ne sait pas à quelle distance se trouve le mouvement. Il convient aux détecteurs de mouvement cachés, aux lumières automatiques et aux alarmes.
