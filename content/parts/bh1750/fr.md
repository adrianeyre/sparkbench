<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BH1750** est un luxmètre sur une puce. Il mesure l'intensité de la lumière en lux, de 1 lux dans une pièce sombre jusqu'à 65535 lux en plein soleil, et envoie le nombre à une carte en I2C. En mode haute résolution, il lit par pas de 1 lux (ou 0,5 lux en mode plus fin) ; le mode basse résolution, plus rapide, lit par pas de 4 lux.

Il est monté sur une petite carte bleue avec un connecteur à cinq broches : VCC, GND, SCL, SDA et ADDR. Le minuscule capteur noir est près du bord opposé. Laisse ADDR en l'air ou au niveau bas et il répond à l'adresse 0x23 ; mets ADDR au niveau haut et il répond à 0x5C, donc deux capteurs peuvent partager un même bus.

Il convient aux lampes automatiques, aux écrans qui s'assombrissent dans le noir, et aux enregistreurs pour plantes ou météo qui ont besoin de vrais lux, pas juste de « clair » ou « sombre ».
