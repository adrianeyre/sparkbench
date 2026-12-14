<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**OV7670** est un petit module caméra : un capteur d'image de 640 × 480 derrière un objectif dans un support fileté. Une carte le configure en écrivant ses registres en SCCB (de l'I2C à l'adresse 0x21, sur SIOC et SIOD), lui donne une horloge sur XCLK, et lit chaque image un octet à la fois sur D0–D7, au rythme de PCLK, HREF et VSYNC.

Son connecteur 2 × 9 a 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET et PWDN. SIOC et SIOD ont besoin de résistances de rappel de 4,7 kΩ vers 3,3 V, que le module n'a pas. Il fonctionne uniquement en 3,3 V : 5 V l'abîme. RESET est tirée vers le haut et PWDN vers le bas sur la carte.

Choisis l'**Image devant la caméra** pendant une exécution ; un programme qui lit une image voit cette image-là.
