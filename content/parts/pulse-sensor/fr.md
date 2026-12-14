<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **capteur de pouls** est un petit disque rond avec une LED verte et un capteur de lumière côte à côte. Appuie le bout d'un doigt dessus et la lumière verte entre dans la peau ; à chaque battement de cœur, le sang dans le doigt gonfle un peu et absorbe plus de lumière, donc moins de lumière revient vers le capteur.

Son fil de signal (S) donne une tension analogique qui reste à la moitié de l'alimentation quand rien n'est dessus, et monte et descend d'environ un tiers de l'alimentation dès qu'un doigt est posé : une montée rapide à chaque battement, une descente plus lente et une petite bosse (l'onde dicrote) quand la valve du cœur se ferme. Il se branche avec trois fils : S, + (de 3 à 5 V) et −. Lis S avec analogRead environ 50 fois par seconde et compte les pics pour calculer les battements par minute.

Il convient aux moniteurs de fréquence cardiaque et aux projets de sport. Il sert seulement à apprendre, pas à un usage médical.
