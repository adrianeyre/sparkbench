<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADXL345** est un accéléromètre à trois axes. Il sent dans quelle direction tire la gravité, donc une carte peut savoir de combien elle est inclinée, et il peut repérer tout seul un tapotement ou un double tapotement et activer une broche d'interruption.

Il est monté sur une petite carte avec huit broches : GND, VCC, CS, INT1, INT2, SDO, SDA et SCL. Avec CS à l'état haut (le module le tire vers le haut), il parle I2C : SDO bas ou en l'air répond à l'adresse 0x53, SDO haut à 0x1D. Mets CS à l'état bas et il parle SPI, avec SDA en entrée de données, SDO en sortie de données et SCL comme horloge.

Sa plage est de ±2 g, ±4 g, ±8 g ou ±16 g, et en pleine résolution chaque pas vaut environ 4 mg. Il convient aux alarmes d'inclinaison, aux commandes par tapotement, aux niveaux à bulle et aux détecteurs de chute.
