<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le module **MQ-3** porte un capteur de gaz qui sent **les vapeurs d'alcool**. Sous le capuchon en maille, une perle de dioxyde d'étain est chauffée à quelques centaines de degrés ; plus il y a de gaz dans l'air, plus sa résistance baisse. Il détecte d'environ 0,05 à 10 mg/L d'alcool dans l'air.

Le module a quatre broches : **VCC** (5 V), **GND**, **AO** et **DO**. **AO** est la tension aux bornes d'une résistance de charge en série avec le capteur, donc elle monte quand le gaz augmente : lis-la avec `analogRead`. **DO** passe à l'état bas quand AO dépasse le niveau réglé par le bouton bleu, pour une alarme simple sans programme.

Le chauffage consomme environ 150 mA, trop pour la broche 3,3 V d'une carte, et il lui faut environ 10 s pour chauffer : jusque-là, AO est élevé. Les éthylotests utilisent le même capteur, avec une calibration sur des échantillons connus. Utilise-le pour des projets d'éthylotest et pour détecter de l'alcool renversé.
