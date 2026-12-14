<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **clavier tactile** a 12 plages, de 0 à 11, qui sentent ton doigt sans aucune pièce mobile. Une puce de type MPR121 mesure chaque plage. Un doigt près d'une plage change la charge qu'elle retient, et sa mesure baisse.

La puce communique en **I2C** à l'adresse 0x5A, ou 0x5B à 0x5D si tu la changes. Sa broche **IRQ** passe à LOW quand un toucher commence ou finit. Elle se relâche quand le programme lit quelles plages sont touchées.

Il fonctionne en 3,3 V. Le relier à du 5 V peut l'abîmer.

Sur l'Établi, touche une plage pendant une exécution pour la maintenir.
