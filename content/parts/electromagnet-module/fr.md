<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module électroaimant** est un petit électroaimant rond sur une carte avec son propre transistor.

Relie VCC au 5 V, GND à GND et S à une broche de la carte. Mets S à HIGH et la bobine prend environ 200 mA et retient un palet d'acier. Mets-le à LOW et le palet tombe.

Quand la bobine s'éteint, elle produit un coup de tension. Le module a une diode de roue libre intégrée pour l'absorber, donc ta carte ne risque rien.

Sur l'établi, retire le palet ou remets-le avec son stimulus.
