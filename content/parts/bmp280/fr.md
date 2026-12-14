<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BMP280** mesure la pression de l'air et la température. La pression de l'air est le poids de l'air au-dessus de toi : environ 1013 hPa au niveau de la mer, et moins quand tu montes. Une carte qui connaît la pression peut donc calculer son altitude, environ 1 m pour 0,12 hPa. La pression baisse aussi avant le mauvais temps, ce qui explique pourquoi les baromètres prévoient la pluie.

Il est monté sur une petite carte violette avec six broches : VCC, GND, SCL, SDA, CSB et SDO. Il n'y a pas de régulateur, donc il fonctionne uniquement en 3,3 V : 5 V sur VCC l'abîme. Avec CSB laissé tranquille, il parle I2C, à l'adresse 0x76, ou 0x77 si tu mets SDO à l'état haut. Mets CSB à l'état bas et il passe en SPI jusqu'à ce que tu l'éteignes : SCL devient l'horloge, SDA l'entrée de données et SDO la sortie de données.

La puce garde ses propres nombres de calibration. Une bibliothèque les lit une fois et s'en sert pour transformer chaque mesure brute en degrés et en pascals.
