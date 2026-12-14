<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module oscillateur à quartz** est un quartz et le circuit qui le fait vibrer, enfermés dans un boîtier métallique avec quatre broches placées aux coins de l'empreinte d'une puce à 14 broches.

Donne-lui 5 V sur VCC et 0 V sur GND, et sa broche OUT donne un signal carré à sa fréquence. Il n'a besoin ni de condensateurs ni de résistances.

Relie OUT au XTAL1 d'un microcontrôleur pour lui donner son horloge, ou à une puce logique qui a besoin d'une horloge. Son réglage **Fréquence** choisit de 1 MHz à 20 MHz.
