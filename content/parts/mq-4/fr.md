<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module capteur de gaz MQ-4** détecte le **méthane** (gaz naturel, CH₄), d'environ 300 à 10000 ppm. Il fait partie de la famille MQ : la même carte et les mêmes broches, mais son élément réagit beaucoup plus au méthane qu'à l'alcool ou à la fumée, donc sa courbe est plus plate que celle du MQ-2.

Sous le capuchon grillagé, un chauffage réchauffe un élément en oxyde d'étain ; quand du méthane le touche, sa résistance baisse et la tension AO monte. Le chauffage a besoin de 5 V et d'environ 30 secondes pour chauffer. DO passe à l'état bas quand AO dépasse le niveau réglé avec le potentiomètre d'ajustement bleu.

Il sert seulement à apprendre : ne l'utilise jamais à la place d'un vrai détecteur de gaz.
