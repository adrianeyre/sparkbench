<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADS1115** est un convertisseur analogique-numérique à résultats de 16 bits. Il mesure l'une de ses quatre entrées, de **A0** à **A3**, par rapport à la masse, ou une entrée par rapport à une autre, et envoie le résultat à une carte en I2C.

Un réglage de gain choisit la pleine échelle, de ±6,144 V à ±0,256 V, pour mesurer finement de petites tensions. Une entrée ne peut jamais dépasser l'alimentation ni descendre sous la masse, quel que soit le gain. Il convertit de 8 à 860 fois par seconde : plus c'est lent, moins il y a de bruit.

**ADDR** fixe son adresse : en l'air ou à GND, 0x48 ; à VDD, 0x49 ; à SDA, 0x4A ; à SCL, 0x4B. **ALRT** peut signaler qu'une mesure est prête ou qu'elle dépasse une limite. Le module a ses propres résistances de rappel sur SDA et SCL. Il fonctionne de 2 V à 5,5 V.

On l'utilise pour des mesures précises de capteurs, de batteries et de ponts, et pour donner des entrées analogiques à des cartes qui n'en ont pas.
