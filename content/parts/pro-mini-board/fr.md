<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Pro Mini** est une minuscule carte construite autour de l'ATmega328P, la même puce que la carte de type Uno, mais sans prise USB ni puce USB-série. Elle reste ainsi petite et bon marché pour les montages où la carte reste à l'intérieur.

Pour téléverser un programme ou utiliser le moniteur série, relie un **adaptateur USB-série** à son connecteur de programmation à six broches : le TXD de l'adaptateur au RXI de la carte, son RXD au TXO de la carte, et GND à GND. Sans adaptateur, le texte série de la carte ne va nulle part.

Alimente-la avec un 5 V ou un 3,3 V stable sur VCC, ou avec 6–12 V sur RAW à travers son propre régulateur. Son réglage choisit 5 V ou 3,3 V. Plus de 5,5 V sur VCC, plus de 12 V sur RAW, ou une alimentation branchée à l'envers l'abîme.
