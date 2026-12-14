<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADXL335** est un accéléromètre trois axes à sorties analogiques. X, Y et Z sont chacun une tension : **1,65 V** sans attraction le long de cet axe, et **0,33 V de plus par g** (jusqu'à ±3 g). Posé à plat, Z ressent la gravité (1 g, donc environ 1,98 V) et X et Y donnent 1,65 V.

La carte GY-61 a cinq broches : VCC, X, Y, Z et GND. Son régulateur lui permet de fonctionner de 3 V à 5 V. Une carte lit chaque axe avec `analogRead`, donc aucune bibliothèque n'est nécessaire. Chaque sortie a derrière elle la résistance de 32 kΩ de la puce.

Il convient aux inclinomètres, aux détecteurs de secousses et aux manettes de jeu simples. Sur un robot dans l'Arène, il ressent la gravité quand le robot penche.
