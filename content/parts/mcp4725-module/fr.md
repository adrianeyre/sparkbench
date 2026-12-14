<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **MCP4725** est un convertisseur numérique-analogique. Une carte lui envoie un nombre de 0 à 4095 en I2C, et **OUT** donne une tension stable de 0 V jusqu'à l'alimentation en 4096 pas. À 5 V, chaque pas vaut environ 1,2 mV.

Il peut aussi enregistrer le nombre dans sa propre EEPROM. Il démarre alors avec cette tension à chaque mise sous tension, avant qu'aucune carte ne lui ait parlé. L'enregistrement prend environ 25 ms.

**A0** choisit entre deux adresses : 0x62 quand il est à l'état bas (comme le module le laisse) et 0x63 quand il est à HIGH. Le module a ses propres résistances de rappel sur SDA et SCL. Il fonctionne de 2,7 V à 5,5 V.

On l'utilise pour faire des tensions fixes stables, des formes d'onde lentes et des signaux de test pour des circuits analogiques.
