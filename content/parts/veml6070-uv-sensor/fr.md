<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **capteur UV** mesure la lumière ultraviolette, la partie de la lumière du soleil qui donne des coups de soleil. Celui-ci est une petite carte avec la puce VEML6070, qui compte la lumière UV tombant sur sa petite fenêtre et donne le compte sous forme de nombre. Un compte plus élevé veut dire un indice UV plus élevé.

Ses broches sont VIN, GND, SCL, SDA et ACK. Il communique en I2C, aux adresses 0x38 et 0x39. Cette carte n'a pas de résistances de rappel, donc SDA et SCL ont chacune besoin d'une résistance vers l'alimentation (4,7 kΩ est courant). Le temps d'intégration, réglé par une commande de la carte, est la durée pendant laquelle la puce compte pour chaque mesure : un temps plus long donne des mesures plus grandes, plus sensibles, mais qui arrivent plus lentement. ACK est une sortie d'alerte que tu peux laisser débranchée.

On l'utilise dans les stations météo et les appareils UV portables, pour prévenir quand il est temps de chercher de l'ombre.
