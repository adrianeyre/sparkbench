<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BNO055** est un capteur d'orientation absolue. Comme d'autres capteurs à neuf axes, il a un accéléromètre, un gyroscope et une boussole, mais il a aussi un petit processeur qui combine leurs mesures. Il donne donc directement le cap, le roulis et le tangage, en degrés, sans calcul sur la carte.

La carte a neuf broches : VIN, GND, SDA, SCL, RST, INT, ADR, PS0 et PS1. Son régulateur lui permet de fonctionner de 3 V à 5 V. Il répond à l'adresse I2C 0x28, ou 0x29 avec ADR à l'état haut. Il met environ deux tiers de seconde à démarrer ; maintenir RST à l'état bas le réinitialise.

Il convient aux robots qui doivent savoir dans quelle direction ils regardent, aux stabilisateurs de caméra et aux suiveurs de mouvement. Sur un robot dans l'Arène, il lit la vraie position du robot.
