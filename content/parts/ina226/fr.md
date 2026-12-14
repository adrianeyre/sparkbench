<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**INA226** est un moniteur de courant et de puissance. Le courant passe de IN+ à IN− à travers une résistance de shunt de 0,1 Ω sur la carte, et la puce mesure la minuscule tension à ses bornes (2,5 µV par pas). Il mesure aussi la tension sur VBUS, jusqu'à 36 V (1,25 mV par pas), et multiplie les deux pour donner la puissance.

La carte a huit broches : VCC, GND, SCL, SDA, ALE (alerte), VBS, IN+ et IN−. Elle fonctionne de 2,7 V à 5,5 V et répond à l'adresse I2C 0x40 telle qu'elle est livrée ; les pastilles à souder A0 et A1 en choisissent d'autres. Relie VBS à IN− pour surveiller l'alimentation de la charge elle-même. ALE passe à l'état bas quand une mesure dépasse une limite réglée par la carte.

Il convient aux moniteurs de batterie, aux chargeurs solaires et pour mesurer combien de puissance consomme un projet.
