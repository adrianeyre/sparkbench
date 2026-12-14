## title

Diodes et afficheurs en panne

## summary

Chaque circuit devrait fonctionner, mais une chose ne va pas. Trouve-la.

## question:guard-1n4007

Une diode 1N4007 protège cette LED, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:guard-1n4007

Regarde la bande sur la diode. De quel côté doit-elle être tournée ?

## explain:guard-1n4007

La 1N4007 est à l’envers, donc elle bloque le courant. La bande (la cathode) doit être tournée vers la LED, loin de la pile.

## question:guard-bat85

Une diode Schottky BAT85 alimente cette LED, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:guard-bat85

Une diode Schottky reste une diode. De quel côté est tournée sa bande ?

## explain:guard-bat85

La BAT85 est retournée, donc elle bloque le courant. Remets-la dans le bon sens et la LED s’allume.

## question:zener-backwards

Une diode Zener de 5,1 V devrait tenir 5,1 V pour la LED, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:zener-backwards

Une Zener ne tient sa tension qu’en inverse : bande vers +.

## explain:zener-backwards

La Zener est à l’envers. En direct, elle se comporte comme une diode ordinaire et ne tient que 0,7 V, ce qui est trop peu pour la LED. En inverse, elle tient 5,1 V.

## question:anode-common-to-minus

Le segment a d’un afficheur à anode commune et une LED sont en série, et tous deux devraient briller, mais ils restent éteints. Qu’est-ce qui ne va pas ?

## hint:anode-common-to-minus

Où doit aller la patte commune d’un afficheur à anode commune ?

## explain:anode-common-to-minus

La patte commune est sur −, mais un afficheur à anode commune la veut sur +. Alors chaque segment s’allume quand il est tiré vers − à travers sa résistance.

## question:rgb-common-to-minus

La patte rouge d’une LED RVB à anode commune et une LED sont en série, et toutes deux devraient briller, mais elles restent éteintes. Qu’est-ce qui ne va pas ?

## hint:rgb-common-to-minus

Où doit aller la patte commune d’une LED RVB à anode commune ?

## explain:rgb-common-to-minus

La patte commune est sur −, mais une LED à anode commune la veut sur +. Avec les deux bouts sur −, aucun courant ne peut passer.

## question:bar-loose

Un segment d’un bargraphe et une LED sont en série, et tous deux devraient briller, mais ils restent éteints. Qu’est-ce qui ne va pas ?

## hint:bar-loose

Vérifie que chaque patte du segment allumé partage une colonne avec un Fil.

## explain:bar-loose

La patte cathode du segment est dans une colonne à part. Rien ne la relie à la LED, donc aucun courant ne peut passer dans le segment.

## question:bridge-ac-open

Un pont redresseur devrait allumer la LED, mais la LED reste éteinte. Qu’est-ce qui ne va pas ?

## hint:bridge-ac-open

Regarde les deux pattes ~ du pont.

## explain:bridge-ac-open

Une patte ~ du pont n’est pas reliée à l’alimentation. Le pont a besoin des deux pattes ~ connectées, sinon aucun courant ne peut le traverser.
