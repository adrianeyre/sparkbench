<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le module **MQ-135** porte un capteur de gaz qui sent **l'ammoniac, le benzène, la fumée et le dioxyde de carbone (CO2)**. Sous le capuchon en maille, une perle de dioxyde d'étain est chauffée à quelques centaines de degrés ; plus il y a de gaz dans l'air, plus sa résistance baisse. Il détecte d'environ 10 à 1000 ppm d'ammoniac, et l'air frais se lit comme environ 400 ppm de CO2.

Le module a quatre broches : **VCC** (5 V), **GND**, **AO** et **DO**. **AO** est la tension aux bornes d'une résistance de charge en série avec le capteur, donc elle monte quand le gaz augmente : lis-la avec `analogRead`. **DO** passe à l'état bas quand AO dépasse le niveau réglé par le bouton bleu, pour une alarme simple sans programme.

Le chauffage consomme environ 150 mA, trop pour la broche 3,3 V d'une carte, et il lui faut environ 20 s pour chauffer : jusque-là, AO est élevé. La bibliothèque MQ135 transforme la mesure en estimation de CO2 : l'air frais extérieur est à environ 400 ppm, et au-dessus d'environ 1000 ppm une pièce paraît étouffante. Utilise-le pour savoir quand une pièce a besoin d'air frais.
