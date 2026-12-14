<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **INA219** mesure le courant et la tension et envoie les deux à une carte en I2C. Le courant entre par **VIN+**, traverse une résistance shunt de 0,1 Ω et ressort par **VIN−**. La puce mesure la minuscule tension aux bornes du shunt et en déduit le courant.

Il mesure aussi la tension sur VIN−, donc il peut calculer la puissance. Il lit jusqu'à 3,2 A et 26 V. Des cavaliers à souder règlent son adresse sur 0x40, 0x41, 0x44 ou 0x45.

On l'utilise pour voir ce que consomme un moteur, un ruban de LED ou un panneau solaire, et dans les moniteurs de batterie.
