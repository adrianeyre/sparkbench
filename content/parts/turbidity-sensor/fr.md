<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **capteur de turbidité** dit à quel point l'eau est trouble. Dans sa sonde transparente, une LED infrarouge éclaire à travers un espace vers un phototransistor : la boue et les particules dans l'eau bloquent la lumière, donc il en passe moins.

Ses trois broches sont OUT, VCC (5 V) et GND. OUT vaut environ 4,2 V dans l'eau claire (0 NTU) et descend jusqu'à environ 2,6 V à 3000 NTU, selon la courbe NTU = −1120,4 V² + 5742,3 V − 4352,9. Relie OUT à une broche analogique. Avec une alimentation plus basse, les tensions baissent avec elle.

Règle la **Turbidité de l'eau** en NTU pendant une exécution : l'eau de rinçage d'un lave-vaisselle et les mares boueuses donnent des centaines à des milliers.
