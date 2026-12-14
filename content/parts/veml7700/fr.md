<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **VEML7700** est un capteur de lumière qui mesure en lux, de la faible lumière d'une pièce sombre (environ 0,004 lx par pas) jusqu'au grand soleil (environ 120 000 lx). Sa photodiode a un filtre qui imite l'œil humain, et un deuxième canal blanc voit toute la lumière visible.

La carte a cinq broches : VIN, 3Vo, GND, SCL et SDA. Son régulateur lui permet de fonctionner en 3,3 V ou en 5 V, et 3Vo est la sortie de ce régulateur. Il répond toujours à l'adresse I2C 0x10. Une carte choisit un gain et un temps d'intégration : un temps plus long et un gain plus haut voient une lumière plus faible.

Il convient aux luxmètres, aux lampes pour plantes et aux écrans qui suivent la luminosité d'une pièce.
