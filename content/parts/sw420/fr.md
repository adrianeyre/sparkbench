<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **SW-420** est un module capteur de vibrations. Son capteur est une minuscule capsule avec un ressort à l'intérieur : quand le module est immobile, le ressort touche le contact et l'interrupteur est fermé ; quand il est secoué, le contact s'ouvre sans cesse. Un comparateur sur la carte compare cela au potentiomètre bleu de sensibilité.

Il a trois broches : VCC, GND et DO. Il fonctionne de 3,3 V à 5 V. DO est à l'état bas tant que le module est immobile et passe à l'état haut quand il est secoué plus fort que ce que règle le potentiomètre ; la lumière verte s'allume quand DO est à l'état bas. Tourne le potentiomètre pour le rendre plus ou moins sensible.

Il dit à une carte que quelque chose a bougé, pas avec quelle force. Il convient aux alarmes de choc, aux moniteurs de machine à laver et aux alarmes antivol.
