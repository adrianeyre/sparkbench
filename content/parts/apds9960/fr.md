<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**APDS-9960** réunit trois capteurs dans un petit boîtier. Il dit à quelle distance se trouve un objet (un nombre de proximité de 0, loin, à 255, tout près), lit la lumière rouge, verte, bleue et claire, et voit une main passer vers le haut, le bas, la gauche ou la droite. Il parle à une carte en I2C à l'adresse 0x39.

Il est monté sur une petite carte violette avec un boîtier sombre et allongé à deux fenêtres : une pour une LED infrarouge et une pour les capteurs. Sa broche INT passe à l'état bas quand il se passe quelque chose, comme un geste ou une main qui s'approche. Il fonctionne en 3,3 V seulement : 5 V sur VCC l'abîme.

Il convient aux interrupteurs sans contact, aux lampes qu'on commande d'un geste, et aux téléphones qui éteignent l'écran près de l'oreille.
