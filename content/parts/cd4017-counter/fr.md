<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **CD4017** est un compteur décimal. Il a dix sorties, Q0 à Q9, et une seule est à l'état haut à la fois.

Chaque fois que CLK passe de l'état bas à l'état haut, la sortie haute avance d'un cran. Après Q9, elle revient à Q0. Mets une LED sur chaque sortie et la lumière court le long de la rangée. C'est un chenillard à LED.

Garde CLK INH à l'état haut pour l'arrêter. Un état haut sur RST le renvoie à Q0. Relie Q5 à RST et il ne compte que jusqu'à 4. CO est à l'état haut pour les valeurs 0 à 4, il peut donc servir d'horloge à une deuxième puce.

C'est une puce CMOS. Elle fonctionne de 3 V à 15 V et elle est lente, environ 300 ns. Relie les entrées inutilisées au + ou au −.
