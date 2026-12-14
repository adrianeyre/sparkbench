<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**IRF540N** est un gros MOSFET canal N qui peut commuter des charges jusqu'à 100 V. Ce n'est pas un composant à niveau logique.

Il se présente dans un boîtier TO-220 avec une languette métallique. Inscriptions vers toi et pattes vers le bas, les pattes sont la grille, le drain et la source. La languette métallique est reliée au drain.

Voici le piège. Il lui faut environ 10 V sur la grille pour conduire à fond. Depuis une broche de carte en 5 V ou en 3,3 V, il ne conduit qu'en partie, alors il gaspille de la puissance et chauffe. Commande-le en 10 V ou en 12 V, ou choisis un MOSFET à niveau logique comme l'IRLZ44N.
