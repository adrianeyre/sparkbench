<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **TSL2561** est un capteur de lumière qui mesure en lux, l'unité qui dit à quel point la lumière paraît forte aux gens. À l'intérieur, il y a deux photodiodes : l'une voit la lumière visible et l'infrarouge, l'autre seulement l'infrarouge. En soustrayant l'une de l'autre, il reste la lumière que voit l'œil, donc il mesure correctement sous le soleil, les ampoules et les LED.

La petite carte a six broches : VCC, GND, SCL, SDA, ADDR et INT. Elle n'a pas de régulateur, donc il lui faut **3,3 V** : 5 V l'abîme. ADDR choisit son adresse I2C : reliée à GND, c'est 0x29, laissée en l'air, c'est 0x39, et reliée à VCC, c'est 0x49, donc jusqu'à trois capteurs peuvent partager un même bus. INT passe à l'état bas quand la lumière sort d'une plage réglée par la carte.

Il convient aux luxmètres, aux lampes qui s'allument à la tombée de la nuit et aux écrans qui s'assombrissent dans le noir.
