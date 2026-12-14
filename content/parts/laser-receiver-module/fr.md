<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module récepteur laser** te dit quand un faisceau laser l'atteint.

Relie VCC au 5 V, GND à GND et OUT à une broche de la carte. OUT est à HIGH tant qu'un laser allumé vise sa fenêtre. Il passe à LOW quand le laser est éteint, visé ailleurs, ou quand quelque chose bloque le faisceau.

Dans les propriétés, le réglage de visée indique si un laser pointe vers lui. Sur l'établi, bloque le faisceau pendant une exécution pour le couper, comme le ferait une main ou une voiture.
