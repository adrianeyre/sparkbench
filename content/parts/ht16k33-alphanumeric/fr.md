<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cet afficheur a quatre caractères faits chacun de **14 segments**. Avec 14 segments, il peut afficher des lettres aussi bien que des chiffres.

Une puce HT16K33 le pilote en I2C. Son adresse va de 0x70 à 0x77, réglée par des cavaliers à souder, donc jusqu'à huit peuvent partager les deux mêmes fils.

On l'utilise pour de courts mots et codes, comme le nom d'un menu ou une erreur.
