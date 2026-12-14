<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **séquenceur pas à pas** joue un motif de huit notes, une à la fois. Chaque fois que sa broche CLK (horloge) passe à l'état haut, il passe à la note suivante. Après la huitième note, il recommence.

Il a trois broches : VCC et GND pour l'alimentation, et CLK. La vitesse du motif dépend de la rapidité avec laquelle tu fais pulser CLK. Un temporisateur 555 qui fait des impulsions est un bon moyen de le cadencer et de jouer une boucle régulière.

Les séquenceurs pas à pas servent en musique électronique pour jouer des boucles répétées, des lignes de basse et des arpèges, c'est-à-dire les notes d'un accord jouées l'une après l'autre.
