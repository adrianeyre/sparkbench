<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **relais reed** est un interrupteur à lames souples placé dans une petite bobine, le tout dans un boîtier de puce à 8 broches.

Mets 5 V aux bornes de la bobine, de COIL+ (broche 1) à COIL− (broche 8), et son champ magnétique rapproche les lames, ce qui ferme l'interrupteur entre les broches 4 et 5. Les deux côtés sont séparés, il peut donc commuter un circuit séparé.

Sa bobine n'a besoin que d'environ 10 mA et contient une diode, donc une broche de microcontrôleur peut la piloter directement. Ses contacts peuvent faire passer jusqu'à 0,5 A.
