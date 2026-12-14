<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **SGP30** te dit à quel point l'air est frais. Il a une minuscule plaque chauffante dont la résistance change quand des gaz la touchent. À partir de là, il estime deux nombres : l'eCO₂, un niveau équivalent de dioxyde de carbone en ppm (environ 400 dehors, plus de 1000 dans une pièce étouffante), et le TVOC, le total des autres gaz comme les odeurs et les solvants, en ppb.

Il a quatre broches : VIN, GND, SCL et SDA, avec un régulateur pour 3,3 V ou 5 V. Il répond à l'adresse I2C 0x58. La plaque chauffante consomme environ 48 mA, bien plus que la plupart des capteurs.

Une fois qu'une carte l'a démarré, le SGP30 lit des 400 ppm et 0 ppb fixes pendant les 15 premières secondes, le temps que la plaque chauffe. Ensuite, il faut le lire une fois par seconde, pour qu'il puisse suivre à quoi ressemble l'air propre.
