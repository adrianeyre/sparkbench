<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module capteur de gaz MQ-9** détecte le **monoxyde de carbone** et les gaz inflammables comme le méthane et le GPL. Il fait partie de la famille MQ : la même carte et les mêmes broches, avec un élément qui réagit au CO dès environ 10 ppm, plus bas que ce que les autres membres atteignent.

Sous le capuchon grillagé, un chauffage réchauffe un élément en oxyde d'étain ; quand du gaz le touche, sa résistance baisse et la tension AO monte. Le chauffage a besoin de 5 V et d'environ 30 secondes pour chauffer. DO passe à l'état bas quand AO dépasse le niveau réglé avec le potentiomètre d'ajustement bleu.

Il sert seulement à apprendre : ne l'utilise jamais à la place d'un vrai détecteur de monoxyde de carbone.
