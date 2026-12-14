<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **PAJ7620** est un capteur de gestes. Une LED infrarouge éclaire ta main et une minuscule caméra avec son propre processeur la regarde, à environ 5 à 15 cm. Il reconnaît neuf gestes : haut, bas, gauche, droite, vers lui, loin de lui, un cercle dans le sens des aiguilles d'une montre, un cercle dans l'autre sens et un salut de la main.

La carte a cinq broches : VCC, GND, SCL, SDA et INT. Son régulateur lui permet de fonctionner en 3,3 V ou en 5 V. Il répond à l'adresse I2C 0x73, et INT passe à l'état bas chaque fois qu'il voit un geste, pour que la carte puisse demander lequel.

Il convient aux interrupteurs sans contact, aux lampes et aux lecteurs de musique que tu commandes d'un geste de la main.
