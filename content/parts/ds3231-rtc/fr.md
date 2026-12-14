<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **DS3231** est une horloge temps réel précise. Comme le DS1307, il garde la date et l'heure et les donne à une carte en I2C à l'adresse 0x68, et une pile bouton CR2032 le fait continuer à compter quand le courant est coupé. Son quartz est dans la puce et reste précis quand la température change, donc il ne dérive que d'une minute environ par an.

Il a aussi un thermomètre, lu au quart de degré, et deux alarmes. Quand l'heure d'une alarme arrive, sa Broche INT/SQW passe à LOW jusqu'à ce que le Programme l'efface, ce qui peut réveiller une carte ou déclencher un buzzer. Réglée autrement, la même Broche donne un signal carré. La Broche 32K donne un 32,768 kHz régulier.

Il fonctionne en 3,3 V ou en 5 V. Sans sa pile, il oublie l'heure à une coupure de courant et le dit : `lostPower()` est true jusqu'à ce qu'un Programme règle de nouveau l'heure.

Il convient aux horloges précises, aux réveils et aux enregistreurs qui datent chaque mesure.
