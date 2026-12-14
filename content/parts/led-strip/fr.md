<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ruban de LED RVB** est un long ruban souple de LED de couleur, chacune réglée sur sa propre couleur par un seul fil de données. Dans Sparkbench, tu peux choisir de 8 à 60 LED.

En blanc total, chaque LED tire jusqu'à 60 mA. Un ruban de 60 peut tirer 3,6 A, bien plus que ce que la broche 5 V d'une carte peut donner. Un long ruban a besoin de sa propre alimentation, avec sa masse reliée à la masse de la carte.

Depuis une carte en 3,3 V, le signal de données est tout juste assez haut pour un ruban 5 V. Cela peut marcher, ou les couleurs peuvent clignoter.
