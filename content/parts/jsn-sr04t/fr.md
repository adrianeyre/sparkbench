<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **JSN-SR04T** est un capteur de distance à ultrasons étanche. Un transducteur scellé au bout d'un câble de 2,5 m envoie une salve de son et écoute son écho avec le même transducteur ; une carte de commande mesure le temps. Il utilise les mêmes broches que le HC-SR04 : une impulsion de 10 µs sur **Trig** lance une mesure, et **Echo** reste à l'état haut pendant l'aller-retour du son.

La carte de commande a quatre broches : 5V, Trig, Echo et GND, et fonctionne de 3 V à 5,5 V. Il mesure d'environ **25 cm à 4,5 m**. Plus près que 25 cm, le transducteur vibre encore de sa propre salve, donc il ne peut pas entendre l'écho : c'est sa zone aveugle.

Il convient pour mesurer le niveau d'une cuve d'eau, aux capteurs d'aide au stationnement et aux robots d'extérieur. Sur un robot dans l'Arène, il mesure la vraie distance devant lui.
