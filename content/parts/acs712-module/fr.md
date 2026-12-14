<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **ACS712** mesure le courant grâce à l'effet Hall : le courant passe par un épais chemin de cuivre dans la puce, et un capteur à côté mesure le champ magnétique qu'il crée. Ce chemin est isolé du reste de la puce, donc le circuit mesuré reste séparé de la carte.

Le courant passe par le bornier à vis, de **IP+** à **IP−**. La sortie est à la moitié de l'alimentation sans courant et bouge de 185 mV par ampère, vers le haut pour un courant dans un sens et vers le bas pour l'autre. Une carte la lit sur une broche analogique.

On l'utilise pour mesurer des courants jusqu'à 5 A dans des moniteurs de moteurs et de chargeurs.
