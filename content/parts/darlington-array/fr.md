<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **ULN2003** contient sept interrupteurs Darlington dans une seule puce. Chacun permet à un signal logique faible de commander une charge bien plus grosse, et chacun a une diode de roue libre intégrée pour absorber la pointe de tension des bobines.

C'est une puce à 16 broches. Les sept entrées sont sur les broches 1 à 7, et chaque sortie est juste en face de son entrée de l'autre côté de la puce. La broche 8 va à la masse et la broche 9 à l'alimentation de la charge, pour les diodes. Chaque sortie commute le côté masse de sa charge.

Utilise-le pour piloter des relais, de petits moteurs pas à pas et des rangées de LED depuis un microcontrôleur ou une puce logique.
