<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module 4 relais** a quatre relais, chacun avec sa propre entrée. Il permet à une carte de commuter des lampes, des pompes et d'autres charges.

Relie VCC au 5 V, GND à GND et IN1 à IN4 à des broches de la carte. Les entrées sont actives à l'état bas : mets une broche à LOW et son relais colle avec un clic. Sa LED rouge s'allume aussi.

Chaque relais a trois bornes à vis. COM est relié à NC quand le relais est au repos, et à NO quand il est activé.

Les entrées passent par des optocoupleurs. Le cavalier JD-VCC relie l'alimentation des relais à VCC. Retire-le et alimente JD-VCC avec son propre 5 V pour isoler les relais de la carte.
