<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet **afficheur à 4 chiffres** montre des nombres sur quatre chiffres à 7 segments, avec deux-points au milieu pour les horloges.

Il utilise son propre protocole à deux fils sur CLK et DIO. La puce TM1637 au dos garde les chiffres allumés, donc la carte n'envoie un message que quand ils changent.

On l'utilise pour des horloges, des minuteurs et des tableaux de score.
