<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MCP3008** est un convertisseur analogique-numérique (CAN) à huit entrées. Il mesure la tension sur n'importe lequel de ses canaux, de CH0 à CH7, sous forme d'un nombre de 0 à 1023, où 1023 est la tension sur sa broche VREF. Il envoie ce nombre à une carte en SPI. Deux canaux peuvent aussi être lus par paire, pour mesurer la différence entre eux.

C'est une puce à 16 broches avec une encoche du côté de la broche 1. Les huit canaux sont alignés d'un côté. De l'autre côté se trouvent son alimentation (VDD et VREF, puis AGND et DGND) et ses quatre broches SPI : CLK, DOUT, DIN et CS. Une mesure commence quand CS passe à LOW et qu'un bit de départ arrive sur DIN. La réponse revient sur DOUT, un bit par coup d'horloge.

Il donne huit entrées analogiques à une carte qui n'en a pas, comme l'ordinateur de type Pi. Utilise-le pour des boutons rotatifs, des manettes et des capteurs de lumière ou de température. Alimente-le en 3,3 V pour une carte en 3,3 V, pour que DOUT ne dépasse jamais ce que les broches de la carte supportent.
