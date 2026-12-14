<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module capteur de gaz MQ-8** détecte l'**hydrogène** (H₂), d'environ 100 à 10000 ppm, et réagit à peine aux autres gaz. Il fait partie de la famille MQ : la même carte et les mêmes broches, mais la résistance de son élément baisse très fortement quand l'hydrogène augmente, donc un peu d'hydrogène fait beaucoup bouger AO.

Sous le capuchon grillagé, un chauffage réchauffe l'élément ; le chauffage a besoin de 5 V et d'environ 30 secondes pour chauffer. DO passe à l'état bas quand AO dépasse le niveau réglé avec le potentiomètre d'ajustement bleu.

Il sert seulement à apprendre : ne l'utilise jamais à la place d'un vrai détecteur de gaz.
