<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cette **boussole de type QMC5883L** est un magnétomètre à trois axes. Elle mesure le champ magnétique de la Terre et, à partir des deux composantes horizontales, une carte peut calculer vers où le module est tourné : son cap, de 0° (nord) en passant par 90° (est).

Elle est montée sur une petite carte avec cinq broches : VCC, GND, SCL, SDA et DRDY. Elle répond à l'adresse I2C 0x0D, a son propre régulateur et ses propres résistances de rappel, donc elle fonctionne en 3,3 V ou en 5 V, et DRDY passe à l'état haut quand une nouvelle mesure est prête. Les cartes plus anciennes portent le HMC5883L, qui répond à 0x1E avec une autre table de registres ; la plupart des modules vendus aujourd'hui portent le QMC5883L.

Tiens-la à plat, la flèche X pointée dans la direction dont tu veux le cap. Les moteurs, les aimants et l'acier proches la dérangent. Elle convient aux caps de robots, aux boussoles numériques et pour trouver le nord.
