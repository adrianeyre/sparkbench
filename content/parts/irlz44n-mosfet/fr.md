<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRLZ44N** est un gros MOSFET canal N pour les charges lourdes. C'est un composant à niveau logique. Cela veut dire que 5 V venant d'une broche de carte le font conduire à fond. Quand il conduit, il a une très faible résistance, donc il peut faire passer beaucoup d'ampères et rester froid.

Il se présente dans un boîtier TO-220 avec une languette métallique. Inscriptions vers toi et pattes vers le bas, les pattes sont la grille, le drain et la source. La languette métallique est reliée au drain.

Utilise-le pour commuter des moteurs, des bandes de LED et des éléments chauffants. Mets-le côté bas : la source à la masse, et la charge entre le drain et le +. Ajoute une résistance de 10 kΩ entre la grille et la source, et une petite résistance entre la broche de la carte et la grille.

Un moteur ou une bobine de relais a aussi besoin d'une diode à ses bornes, pour absorber le coup de tension quand il s'éteint.
