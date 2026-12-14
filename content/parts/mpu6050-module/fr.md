<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MPU6050** est un capteur de mouvement à six axes : un accéléromètre à trois axes, qui sent dans quelle direction tire la gravité et donc de combien la carte est inclinée, et un gyroscope à trois axes, qui mesure la vitesse à laquelle elle tourne. Il a aussi un capteur de température, et envoie tout à une carte en I2C.

Il est monté sur une petite carte bleue avec huit broches : VCC, GND, SCL, SDA, XDA, XCL, AD0 et INT. La carte a son propre régulateur 3,3 V et ses résistances de rappel, donc il fonctionne en 3,3 V ou en 5 V. Laisse AD0 en l'air ou à l'état bas et il répond à l'adresse 0x68 ; mets AD0 à l'état haut et il répond à 0x69, donc deux peuvent partager un bus. INT passe à l'état haut quand la puce a une nouvelle pour la carte, comme un mouvement brusque. XDA et XCL servent à un second capteur que tu utiliseras rarement.

La puce se réveille endormie : le begin() d'une bibliothèque la réveille. Son accéléromètre mesure jusqu'à ±2 g par défaut, son gyroscope jusqu'à ±250 °/s. Il convient aux robots équilibristes, aux niveaux à bulle, aux manettes gestuelles et aux podomètres.
