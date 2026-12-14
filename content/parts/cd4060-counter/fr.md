<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4060** est un compteur avec sa propre horloge. Ajoute deux résistances et un condensateur et il bat tout seul.

Mets une résistance entre φŌ (broche 10) et un point de jonction, un condensateur entre φO (broche 9) et ce même point, et une résistance plus grande entre ce point et φI (broche 11). Il bat à environ 1 ÷ (2,2 × R × C).

Chaque sortie bat deux fois moins vite que la précédente. Q4 donne l'horloge ÷ 16, et Q14 ÷ 16 384. Un battement rapide devient ainsi un clignotement lent, ou une longue minuterie.

Un état haut sur MR arrête l'horloge et remet le compte à 0. C'est une puce CMOS qui fonctionne de 3 V à 15 V.
