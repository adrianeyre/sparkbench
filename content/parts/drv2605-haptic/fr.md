<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV2605** est une puce qui fait vibrer un petit moteur vibreur de différentes façons. Il a 123 effets intégrés, comme des clics, des bourdonnements et des pulsations lentes.

Il communique en I2C à l'adresse 0x5A. Relie SDA et SCL aux broches I2C de la carte, avec des résistances de rappel.

Choisis les effets par leur numéro, charge-les dans sa séquence et envoie GO. Le moteur sur M+ et M− les joue.

Utilise la bibliothèque Adafruit_DRV2605 en C, ou adafruit_drv2605 en Python.
