<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran TFT rond** affiche toutes les couleurs dans un cercle de 1,28 pouce de diamètre. Sa mémoire contient quand même une image carrée de 240 sur 240 pixels, mais seul le cercle du milieu est visible : tout ce que tu dessines dans les coins tombe en dehors de la vitre.

Il communique en SPI sur SCL (l'horloge) et SDA (les données). CS le sélectionne, DC dit si c'est une commande ou des données, et RST le redémarre. BL éteint le rétroéclairage quand elle est mise à l'état bas.

Dessine les choses rondes centrées sur le pixel (120, 120) : les cadrans, les jauges et les aiguilles d'horloge lui vont parfaitement.

Il sert aux cadrans, aux jauges et aux faces de montres connectées.
