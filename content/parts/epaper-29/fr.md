<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran e-paper** ressemble à du papier imprimé. De minuscules grains noirs et blancs bougent quand l'écran change, puis restent en place. Il garde son image même hors tension.

Celui-ci fait 2,9 pouces, avec 296 sur 128 pixels. Il parle en SPI. Un rafraîchissement complet prend environ 2 secondes et l'écran clignote en noir et blanc pendant qu'il s'efface. Un rafraîchissement partiel est plus rapide. Pendant qu'il travaille, la broche BUSY est à l'état haut. Attends que BUSY passe au niveau bas avant d'envoyer autre chose.

On l'utilise pour des panneaux et des tableaux météo qui changent rarement.
