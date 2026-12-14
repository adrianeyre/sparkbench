<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC4067** est un multiplexeur analogique à seize canaux, ici sur une petite carte d'adaptation. Quatre lignes d'adresse, S0 à S3, choisissent l'un des canaux C0 à C15 et le relient à SIG, dans les deux sens. Une seule broche analogique peut alors lire seize boutons, curseurs ou capteurs, un à la fois.

La carte a les seize broches de canal sur un bord, et SIG, S3, S2, S1, S0, EN, VCC et GND sur l'autre. Elle fonctionne de 2 à 6 V. EN doit être à l'état bas pour qu'un canal soit actif. Chaque interrupteur vaut environ 70 Ω quand il est passant à 5 V.

Pour lire le canal 5, mets S0 à l'état haut, S1 bas, S2 haut et S3 bas (5 en binaire), puis lis SIG.
