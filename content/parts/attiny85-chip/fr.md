<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ATtiny85** est un minuscule microcontrôleur dans une puce à 8 broches. Il a cinq broches d'E/S, numérotées de 0 à 4, et fait tourner des programmes en C ou en Python sur sa propre horloge de 8 MHz.

Les broches 0, 1 et 4 savent faire de la PWM, et les broches 2, 3 et 4 peuvent lire des tensions analogiques. Il n'a pas de port série, et il parle en I2C grâce à son circuit USI, avec la bibliothèque **TinyWireM** au lieu de Wire.

Donne-lui 5 V sur VCC (broche 8) et GND sur la broche 4, et son programme démarre.
