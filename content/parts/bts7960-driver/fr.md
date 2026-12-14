<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une carte **BTS7960** est un gros pont en H pour un seul gros moteur à courant continu. Elle supporte jusqu'à 43 A et 27 V, c'est pourquoi elle a un dissipateur.

Mets R_EN et L_EN à l'état haut pour l'activer. Envoie de la PWM sur RPWM pour tourner dans un sens, avec LPWM à l'état bas. Envoie de la PWM sur LPWM pour tourner dans l'autre sens.

VCC est l'alimentation logique de 5 V qui vient de la carte. B+ et B− reçoivent la batterie du moteur. M+ et M− vont au moteur.

Sans 5 V sur VCC, la carte ne fait rien du tout.
