<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV8833** est une petite carte avec deux ponts en H. Il peut faire tourner deux petits moteurs à courant continu, ou un moteur pas à pas, de 2,7 V à 10,8 V.

Chaque moteur a deux entrées. Une à l'état haut et l'autre à l'état bas font tourner le moteur dans un sens. Inverse-les et il tourne dans l'autre sens. Les deux à l'état bas le laissent tourner en roue libre, et les deux à l'état haut le freinent.

Pour régler la vitesse, envoie de la PWM sur une entrée et garde l'autre à l'état bas.

EEP doit être à l'état haut, sinon la puce dort. Chaque sortie donne jusqu'à environ 1,5 A.
