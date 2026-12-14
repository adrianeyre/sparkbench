<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le module **MQ-7** porte un capteur de gaz qui sent **le monoxyde de carbone (CO)**. Sous le capuchon en maille, une perle de dioxyde d'étain est chauffée à quelques centaines de degrés ; plus il y a de gaz dans l'air, plus sa résistance baisse. Il détecte d'environ 20 à 2000 ppm.

Le module a quatre broches : **VCC** (5 V), **GND**, **AO** et **DO**. **AO** est la tension aux bornes d'une résistance de charge en série avec le capteur, donc elle monte quand le gaz augmente : lis-la avec `analogRead`. **DO** passe à l'état bas quand AO dépasse le niveau réglé par le bouton bleu, pour une alarme simple sans programme.

Le chauffage consomme environ 150 mA, trop pour la broche 3,3 V d'une carte, et il lui faut environ 30 s pour chauffer : jusque-là, AO est élevé. Le vrai MQ-7 doit alterner son chauffage entre 5 V et 1,4 V ; celui-ci le garde allumé, comme la plupart des modules de loisir sont utilisés. Utilise-le pour un avertissement de monoxyde de carbone près d'une chaudière ou d'un chauffage, jamais comme seule alarme d'une maison.
