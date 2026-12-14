<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module capteur de gaz MQ-2** détecte la **fumée** et les gaz inflammables comme le GPL, le propane, le méthane et l'hydrogène, d'environ 200 à 10000 ppm. Il fait partie de la famille MQ : la même carte et les mêmes broches que le MQ-7 et le MQ-135, avec un élément sensible réglé pour la fumée et les gaz combustibles.

Sous le capuchon grillagé, un chauffage réchauffe un élément en oxyde d'étain ; quand du gaz le touche, sa résistance baisse et la tension AO monte. Le chauffage consomme environ 150 mA en 5 V et il faut environ 20 secondes avant que les mesures veuillent dire quelque chose. DO passe à l'état bas quand AO dépasse le niveau réglé avec le potentiomètre d'ajustement bleu.

Il sert seulement à apprendre : ne l'utilise jamais à la place d'un vrai détecteur de fumée ou de gaz.
