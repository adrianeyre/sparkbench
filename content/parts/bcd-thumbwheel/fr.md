<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **roue codeuse BCD** affiche un chiffre de 0 à 9. Clique sur le + ou le − pour le changer. Ses quatre broches donnent le chiffre sous forme de nombre binaire : broche 1, broche 2, broche 4 et broche 8.

Chaque bit actif relie sa broche à la broche commune C. Relie C à GND et utilise INPUT_PULLUP : un bit actif se lit alors LOW.

Additionne les valeurs des broches qui se lisent LOW pour obtenir le chiffre. Pour 6, les broches 2 et 4 se lisent LOW.
